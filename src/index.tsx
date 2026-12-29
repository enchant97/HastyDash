import path from 'node:path'
import crypto from 'node:crypto'
import { Hono } from 'hono'
import { trimTrailingSlash } from 'hono/trailing-slash'
import { serveStatic } from '@hono/bun'
import { clearSession, getSessionData, newSession, SessionData } from '@/lib/auth'
import { appData, loadAppData } from '@/lib/data'
import DashPage from '@/views/DashPage'
import SetupNeededPage from '@/views/SetupNeeded'
import SiteHeader from '@/components/SiteHeader'
import SiteFooter from '@/components/SiteFooter'
import PluginHead from '@/components/PluginHead'
import { SessionEnv, useSession } from '@hono/session'
import { setCookie } from 'hono/cookie'
import LoginPage from './views/LoginPage'
import { validator } from 'hono/validator'
import z from 'zod'
import { csrf } from 'hono/csrf'
import { bodyLimit } from 'hono/body-limit'
import { etag } from 'hono/etag'

await loadAppData()

const app = new Hono<SessionEnv<SessionData>>({ strict: true })

app.use(useSession<SessionData>({
  secret: appData.authConfig.sessionSecret ?? crypto.randomBytes(32),
  duration: { absolute: appData.authConfig.sessionDuration },
  setCookie(c, name, value, opt) {
    setCookie(c, name, value, {
      ...opt,
      httpOnly: true,
      secure: appData.appConfig.publicUrl.startsWith("https://"),
    })
  },
}))
app.use(csrf({ origin: appData.appConfig.publicUrl }))
app.use(trimTrailingSlash({ alwaysRedirect: true }))
app.use('/public/*', etag())
app.use('/public/*', serveStatic({ root: './' }))

// serve plugin static asset paths
for (const [_, plugin] of appData.plugins) {
  const prefix = `/public/plugins/${plugin.getPluginName()}`
  app.use(
    `${prefix}/*`,
    serveStatic({
      root: path.join(plugin.getRootPath(), "public"),
      rewriteRequestPath: (p) => p.slice(prefix.length),
    }),
  )
}

app.use(async (c, next) => {
  const appTitle = appData.appConfig.title
  const sessionData = await getSessionData(c)
  const plugins = Array.from(appData.plugins.values())
  c.setRenderer((children) => {
    return c.html(
      <html>
        <head>
          <link href="/public/style.css" rel="stylesheet" />
          <PluginHead plugins={plugins} />
        </head>
        <body>
          <SiteHeader appTitle={appTitle} hasSession={sessionData !== null} />
          <main>
            {children}
          </main>
          <SiteFooter />
        </body>
      </html>
    )
  })
  await next()
})

app.get('/', (c) => {
  return c.redirect('/dash/1')
})

app.get('/dash', (c) => {
  return c.redirect('/dash/1')
})

app.get('/dash/:page', async (c) => {
  const unsafeSssionData = await getSessionData(c)

  // check if auth is required
  if (!unsafeSssionData && appData.authConfig.requireSession) {
    await clearSession(c)
    return c.redirect('/auth/login')
  }

  let username: string

  if (!unsafeSssionData) {
    // no auth
    username = "public"
  } else {
    // has auth, so validate
    const sessionData = SessionData.parse(unsafeSssionData)
    const user = appData.appConfig.users.get(sessionData.username)
    // check if valid/enabled user
    if (!user || user.id !== sessionData.userId || !user.enable) {
      await clearSession(c)
      return c.redirect('/auth/login')
    }
    username = sessionData.username
  }

  // TODO need better validation (for page number)
  const pageNumber = Number.parseInt(c.req.param('page') ?? "1", 10)
  if (pageNumber <= 0 || Number.isNaN(pageNumber)) {
    return c.redirect('/dash/1')
  }
  const pageIndex = pageNumber - 1;
  const dashboard = (
    appData.dashboards.get(username) ??
    appData.dashboards.get("public") ??
    { pages: [] }
  )
  const dashboardPage = dashboard.pages.at(pageIndex)
  const appTitle = appData.appConfig.title

  if (!dashboardPage && pageIndex == 0) {
    return c.render(<SetupNeededPage title={appTitle} />)
  } else if (!dashboardPage) {
    return c.redirect('/dash/1')
  }

  return c.render(<DashPage
    title={appTitle}
    dashboard={dashboard}
    pageIndex={pageIndex}
  />)
})

app.get('/auth/login', (c) => {
  const appTitle = appData.appConfig.title

  return c.render(<LoginPage
    appTitle={appTitle}
  />)
})

const LoginForm = z.object({
  username: z.string(),
  password: z.string(),
})

app.post(
  '/auth/login',
  bodyLimit({
    maxSize: 2 * 1024, // 2kb
  }),
  validator('form', async (value, c) => {
    const parsed = LoginForm.safeParse(value)
    if (!parsed.success) { return c.text('Invalid', 401) }
    return parsed.data
  }), async (c) => {
    const { username, password } = c.req.valid('form')

    const user = appData.appConfig.users.get(username)

    if (!user || !user.enable) {
      // TODO security log here
      return c.redirect('/auth/login')
    }

    const passwordHash = appData.authConfig.usernamePasswordAuth.get(username)

    if (!passwordHash) {
      // TODO security log here
      return c.redirect('/auth/login')
    }

    if (!await Bun.password.verify(password, passwordHash)) {
      // TODO security log here
      return c.redirect('/auth/login')
    }

    await newSession(c, {
      username,
      userId: user.id,
    })

    return c.redirect('/dash/1')
  })

app.get('/auth/logout', async (c) => {
  await clearSession(c)
  return c.redirect('/auth/login')
})

export default app

import path from 'node:path'
import { Hono } from 'hono'
import { jsxRenderer } from 'hono/jsx-renderer'
import { trimTrailingSlash } from 'hono/trailing-slash'
import { serveStatic } from '@hono/bun'
import { contextStorage } from 'hono/context-storage'
import { appData, loadAppData } from '@/lib/data'
import DashPage from '@/views/DashPage'
import SetupNeededPage from '@/views/SetupNeeded'
import SiteHeader from '@/components/SiteHeader'
import SiteFooter from '@/components/SiteFooter'
import PluginHead from '@/components/PluginHead'

await loadAppData()

const app = new Hono({ strict: true })

app.use(contextStorage())
app.use(trimTrailingSlash({ alwaysRedirect: true }))
app.use('/public/*', serveStatic({ root: './' }))

// serve plugin static asset paths
for (const [_, plugin] of appData.plugins) {
  const prefix = `/public/${plugin.getPluginName()}`
  app.use(
    `${prefix}/*`,
    serveStatic({
      root: path.join(plugin.getRootPath(), "public"),
      rewriteRequestPath: (p) => p.slice(prefix.length),
    }),
  )
}

app.get('/dash/*', jsxRenderer(({ children }) => {
  const appTitle = appData.appConfig.title
  const plugins = Array.from(appData.plugins.values())
  return (
    <html>
      <head>
        <link href="/public/style.css" rel="stylesheet" />
        <PluginHead plugins={plugins} />
      </head>
      <body>
        <SiteHeader appTitle={appTitle} />
        <main>
          {children}
        </main>
        <SiteFooter />
      </body>
    </html>
  )
}))

app.get('/', (c) => {
  return c.redirect('/dash/1')
})

app.get('/dash', (c) => {
  return c.redirect('/dash/1')
})

app.get('/dash/:page', (c) => {
  // TODO need better validation
  const pageNumber = Number.parseInt(c.req.param('page') ?? "1", 10)
  if (pageNumber <= 0 || Number.isNaN(pageNumber)) {
    return c.redirect('/dash/1')
  }
  const pageIndex = pageNumber - 1;
  const dashboard = appData.dashboards.get("public") ?? { pages: [] }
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

export default app

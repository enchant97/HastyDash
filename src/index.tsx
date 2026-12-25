import { Hono } from 'hono'
import { jsxRenderer } from 'hono/jsx-renderer'
import { trimTrailingSlash } from 'hono/trailing-slash'
import { serveStatic } from '@hono/bun'
import { contextStorage } from 'hono/context-storage'
import { appData, loadAppData } from '@/lib/data'
import DashPage from '@/views/DashPage'
import SetupNeededPage from '@/views/SetupNeeded'
import Icon from '@/components/Icon'

loadAppData()

const app = new Hono({ strict: true })

app.use(contextStorage())
app.use(trimTrailingSlash({ alwaysRedirect: true }))
app.use('/public/*', serveStatic({ root: './' }))

app.get('/dash/*', jsxRenderer(({ children }) => {
  const appTitle = appData.appConfig.title
  return (
    <html>
      <head>
        <link href="/public/style.css" rel="stylesheet" />
      </head>
      <body>
        <header class="siteHeader box box-1">
          <span class="fs-xl">{appTitle}</span>
          <nav class="siteNav">
            <ul class="no-base">
              <li><a class="btn btn-square btn-lg" href="/dash/1" title="Home"><Icon name='home' /></a></li>
            </ul>
          </nav>
        </header>
        <main>
          {children}
        </main>
        <footer class="box box-1">
          <span class="fs-sm">
            Powered By <a href="https://github.com/enchant97/HastyDash" target="_blank">Hasty Dash</a>
          </span>
        </footer>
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

  return c.render(<DashPage title={appTitle} />)
})

export default app

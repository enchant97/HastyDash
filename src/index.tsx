import { Hono } from 'hono'
import { jsxRenderer } from 'hono/jsx-renderer'
import { trimTrailingSlash } from 'hono/trailing-slash'
import { serveStatic } from '@hono/bun'
import { contextStorage } from 'hono/context-storage'
import { appData, loadAppData } from '@/lib/data'
import DashPage from '@/views/DashPage'
import SetupNeededPage from '@/views/SetupNeeded'
import SiteHeader from './components/SiteHeader'
import SiteFooter from './components/SiteFooter'

await loadAppData()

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

import { Hono } from 'hono'
import DashPage from '@/views/DashPage'
import { jsxRenderer } from 'hono/jsx-renderer'
import { trimTrailingSlash } from 'hono/trailing-slash'
import { serveStatic } from '@hono/bun'
import { AppContext } from './lib/context'
import { contextStorage } from 'hono/context-storage'

const app = new Hono<AppContext>({ strict: true })

app.use(contextStorage())
app.use(trimTrailingSlash({ alwaysRedirect: true }))
app.use('/public/*', serveStatic({ root: './' }))

app.get('/dash/*', jsxRenderer(({ children }) => {
  return (
    <html>
      <head>
        <link href="/public/style.css" rel="stylesheet" />
      </head>
      <body>{children}</body>
    </html>
  )
}))

app.get('/', (c) => {
  return c.redirect('/dash')
})

app.get('/dash', (c) => {
  return c.render(<DashPage />)
})

export default app

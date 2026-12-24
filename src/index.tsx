import { Hono } from 'hono'
import DashPage from '@/views/DashPage'
import { jsxRenderer } from 'hono/jsx-renderer'
import { trimTrailingSlash } from 'hono/trailing-slash'

const app = new Hono({ strict: true })

app.use(trimTrailingSlash({ alwaysRedirect: true }))

app.get('/dash/*', jsxRenderer(({ children }) => {
  return (
    <html>
      <head>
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

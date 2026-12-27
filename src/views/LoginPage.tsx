import type { FC } from 'hono/jsx'

const LoginPage: FC<{
  appTitle: string,
}> = (props) => {
  return (<>
    <title>Login- {props.appTitle}</title>
    <form class="box box-1" action="/auth/login" method="post">
      <h1>Login Here</h1>
      <button class="btn btn-primary" type="submit">Login</button>
    </form>
  </>)
}

export default LoginPage

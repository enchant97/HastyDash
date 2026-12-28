import type { FC } from 'hono/jsx'

const LoginPage: FC<{
  appTitle: string,
}> = (props) => {
  return (<>
    <title>Login - {props.appTitle}</title>
    <form action="/auth/login" method="post">
      <fieldset class="formControl box box-1 box-lg">
        <legend class="fs-3xl">Login Here</legend>
        <label class="input">
          <span class="label">Username</span>
          <input type="text" name="username" autocomplete="username" required />
        </label>
        <label class="input">
          <span class="label">Password</span>
          <input type="password" name="password" autocomplete="current-password" required />
        </label>
        <button class="btn btn-primary" type="submit">Login</button>
      </fieldset>
    </form>
  </>)
}

export default LoginPage

import type { FC } from 'hono/jsx'

const DashPage: FC<{
  title: string,
}> = (props) => {
  return (<>
    <title>Home - {props.title}</title>
    <h1>Hello!</h1>
  </>)
}

export default DashPage

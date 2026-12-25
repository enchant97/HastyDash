import type { FC } from 'hono/jsx'

const SetupNeededPage: FC<{
  title: string,
}> = (props) => {
  return (<>
    <title>Setup Needed- {props.title}</title>
    <h1>Setup Needed</h1>
    <p>
      Hasty Dash needs further setup to display a dashboard.
    </p>
  </>)
}

export default SetupNeededPage

import type { FC } from 'hono/jsx'
import feather from 'feather-icons';
import { raw } from 'hono/html';

const Icon: FC<{
  name: string,
}> = (props) => {
  return (
    <svg
      width={20}
      height={20}
      fill="none"
      stroke="currentColor"
      stroke-width={"2"}
      stroke-linecap="round"
      stroke-linejoin="round"
      viewBox="0 0 24 24"
      class={"feather"}
    >{raw(feather.icons[props.name].contents)}</svg>
  )
}

export default Icon

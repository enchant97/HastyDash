import type { FC } from 'hono/jsx'
import Icon from '@/components/Icon'

const SiteHeader: FC<{
  appTitle: string,
}> = (props) => {
  return (
    <header class="siteHeader box box-1">
      <span class="fs-xl">{props.appTitle}</span>
      <nav class="siteNav">
        <ul class="no-base">
          <li><a class="btn btn-square btn-lg" href="/dash/1" title="Home"><Icon name='home' /></a></li>
        </ul>
      </nav>
    </header>
  )
}

export default SiteHeader

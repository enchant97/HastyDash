import type { FC } from 'hono/jsx'
import Icon from '@/components/Icon'

const SiteHeader: FC<{
  appTitle: string,
  hasSession: boolean,
}> = (props) => {
  return (
    <header class="siteHeader box box-1">
      <span class="fs-xl">{props.appTitle}</span>
      <nav class="siteNav">
        <ul class="no-base">
          <li><a class="btn btn-square btn-lg" href="/dash/1" title="Home"><Icon name='home' /></a></li>
          {props.hasSession
            ? <li><a class="btn btn-square btn-lg" href="/auth/logout" title="Logout"><Icon name='log-out' /></a></li>
            : <li><a class="btn btn-square btn-lg" href="/auth/login" title="Login"><Icon name='log-in' /></a></li>
          }
        </ul>
      </nav>
    </header>
  )
}

export default SiteHeader

import { memo, type FC } from 'hono/jsx'

const InternalSiteFooter: FC = () => {
  return (
    <footer class="box box-1">
      <span class="fs-sm">
        Powered By <a href="https://github.com/enchant97/HastyDash" target="_blank">Hasty Dash</a>
      </span>
    </footer>
  )
}

const SiteFooter = memo(() => <InternalSiteFooter />)

export default SiteFooter

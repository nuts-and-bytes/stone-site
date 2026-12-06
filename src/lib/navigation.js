export function isWorkPath(pathname) {
  return /^\/works\/[a-z0-9-]+$/i.test(pathname)
}

export function internalRoute(event, origin) {
  const link = event.target.closest?.('a[href]')
  if (
    !link ||
    event.defaultPrevented ||
    event.button !== 0 ||
    event.metaKey ||
    event.ctrlKey ||
    event.shiftKey ||
    event.altKey ||
    link.target ||
    link.hasAttribute('download')
  ) {
    return null
  }
  const url = new URL(link.href, origin)
  const isInternal =
    url.origin === origin &&
    (url.pathname === '/' || url.pathname === '/moments' || isWorkPath(url.pathname))
  return isInternal ? url : null
}

export function navigate(to) {
  const url = new URL(to, location.origin)
  if (url.href === location.href) {
    if (url.hash) {
      document.getElementById(decodeURIComponent(url.hash.slice(1)))?.scrollIntoView()
    } else if (!isWorkPath(url.pathname)) {
      window.scrollTo(0, 0)
    }
    return
  }
  history.pushState(null, '', url)
  window.dispatchEvent(new PopStateEvent('popstate'))
}

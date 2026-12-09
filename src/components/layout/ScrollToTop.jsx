import { useEffect } from 'react'
import { useLocation } from 'react-router-dom'

/** Jump to the top on route change, unless the URL points at an #anchor. */
export default function ScrollToTop() {
  const { pathname, hash } = useLocation()
  useEffect(() => {
    if (hash) {
      document.getElementById(hash.slice(1))?.scrollIntoView()
    } else {
      window.scrollTo(0, 0)
    }
  }, [pathname, hash])
  return null
}

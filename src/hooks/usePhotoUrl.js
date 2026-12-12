import { useEffect, useState } from 'react'
import { getMemberPhotoUrl } from '@/lib/storage'

const TTL = 50 * 60 * 1000 // signed URLs last an hour; refresh a little early
const cache = new Map()

const fresh = (path) => {
  const hit = cache.get(path)
  return hit && Date.now() - hit.at < TTL ? hit.url : null
}

/** Signed URL for a private member photo, or null while loading / if there is none. */
export function usePhotoUrl(path) {
  const [url, setUrl] = useState(() => (path ? fresh(path) : null))

  useEffect(() => {
    if (!path) { setUrl(null); return undefined }
    const hit = fresh(path)
    if (hit) { setUrl(hit); return undefined }
    let cancelled = false
    getMemberPhotoUrl(path)
      .then((u) => { cache.set(path, { url: u, at: Date.now() }); if (!cancelled) setUrl(u) })
      .catch(() => { if (!cancelled) setUrl(null) })
    return () => { cancelled = true }
  }, [path])

  return url
}

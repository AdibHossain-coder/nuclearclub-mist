import { supabase } from './supabase'

export const BUCKETS = {
  media: 'site-media',       // public — admin uploads (news, activities, panel, alumni, gallery, thumbnails)
  covers: 'article-covers',  // public — members upload into <user_id>/
  files: 'resource-files',   // private — members read through signed URLs
}

const IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/webp', 'image/avif']

/** Returns an error message, or null when the file is acceptable. */
export function validateImage(file, maxMB = 5) {
  if (!file) return 'Choose an image first.'
  if (!IMAGE_TYPES.includes(file.type)) return 'Use a JPG, PNG, WebP or AVIF image.'
  if (file.size > maxMB * 1024 * 1024) return `Image is larger than ${maxMB} MB.`
  return null
}

function extensionOf(file) {
  const fromName = file.name?.split('.').pop()?.toLowerCase()
  return fromName && fromName.length <= 5 ? fromName : 'bin'
}

/**
 * Upload a file under `folder` with a random name.
 * Returns { path, url } — `url` is the public URL for public buckets, otherwise null.
 */
export async function uploadFile({ bucket, folder, file }) {
  const path = `${folder.replace(/^\/|\/$/g, '')}/${crypto.randomUUID()}.${extensionOf(file)}`
  const { error } = await supabase.storage.from(bucket).upload(path, file, {
    contentType: file.type,
    cacheControl: '31536000',
    upsert: false,
  })
  if (error) throw error
  const isPublic = bucket !== BUCKETS.files
  const url = isPublic ? supabase.storage.from(bucket).getPublicUrl(path).data.publicUrl : null
  return { path, url }
}

export async function removeFiles(bucket, paths) {
  const list = paths.filter(Boolean)
  if (!list.length) return
  const { error } = await supabase.storage.from(bucket).remove(list)
  if (error) throw error
}

export async function removeFile(bucket, path) {
  if (!path) return
  const { error } = await supabase.storage.from(bucket).remove([path])
  if (error) throw error
}

/** Storage path of a public-bucket URL (so an old image can be deleted on replace). */
export function pathFromPublicUrl(bucket, url) {
  if (!url) return null
  const marker = `/storage/v1/object/public/${bucket}/`
  const i = url.indexOf(marker)
  return i === -1 ? null : decodeURIComponent(url.slice(i + marker.length))
}

/** Short-lived URL for a members-only file. Fails for non-members (RLS). */
export async function getSignedUrl(path, expiresInSeconds = 3600, { download = false } = {}) {
  const { data, error } = await supabase.storage
    .from(BUCKETS.files)
    .createSignedUrl(path, expiresInSeconds, download ? { download: true } : undefined)
  if (error) throw error
  return data.signedUrl
}

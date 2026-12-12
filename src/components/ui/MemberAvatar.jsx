import { usePhotoUrl } from '@/hooks/usePhotoUrl'
import Avatar from './Avatar'

/** Hexagonal avatar that loads a member's private photo. */
export default function MemberAvatar({ path, name, className }) {
  const url = usePhotoUrl(path)
  return <Avatar src={url} name={name} className={className} />
}

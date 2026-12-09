import { CircleAlert, CircleCheck, Clock } from 'lucide-react'
import { LABELS } from '@/lib/format'
import Badge from '@/components/ui/Badge'

const config = {
  pending: { tone: 'fuel', Icon: Clock },
  approved: { tone: 'ok', Icon: CircleCheck },
  rejected: { tone: 'danger', Icon: CircleAlert },
}

/** Icon + text, so the status never relies on colour alone. */
export default function StatusBadge({ status }) {
  const { tone, Icon } = config[status] ?? config.pending
  return (
    <Badge tone={tone}>
      <Icon className="size-3.5" aria-hidden="true" />
      {LABELS.status[status] ?? status}
    </Badge>
  )
}

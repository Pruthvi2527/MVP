import type { AppointmentStatus } from '@/types'
import { Badge } from '@/components/ui/badge'

const statusConfig: Record<
  AppointmentStatus,
  { label: string; variant: 'warning' | 'default' | 'success' | 'destructive' }
> = {
  pending: { label: 'Pending', variant: 'warning' },
  confirmed: { label: 'Confirmed', variant: 'default' },
  completed: { label: 'Completed', variant: 'success' },
  cancelled: { label: 'Cancelled', variant: 'destructive' },
}

export function StatusBadge({ status }: { status: AppointmentStatus }) {
  const config = statusConfig[status]
  return <Badge variant={config.variant}>{config.label}</Badge>
}

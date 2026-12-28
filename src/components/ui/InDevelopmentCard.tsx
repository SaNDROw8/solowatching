import type { LucideIcon } from 'lucide-react'
import { Card } from './Card'
import { EmptyState } from './EmptyState'

interface InDevelopmentCardProps {
  icon: LucideIcon
  title: string
  description: string
}

export function InDevelopmentCard({ icon, title, description }: InDevelopmentCardProps) {
  return (
    <Card>
      <EmptyState icon={icon} title={title} description={description} />
    </Card>
  )
}

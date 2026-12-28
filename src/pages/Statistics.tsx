import { ChartColumn } from 'lucide-react'
import { InDevelopmentCard } from '../components/ui/InDevelopmentCard'
import { useI18n } from '../i18n'

export function Statistics() {
  const { m } = useI18n()

  return (
    <InDevelopmentCard
      icon={ChartColumn}
      title={m.statistics.inDevelopmentTitle}
      description={m.statistics.inDevelopmentDescription}
    />
  )
}

import { BookOpen } from 'lucide-react'
import { InDevelopmentCard } from '../components/ui/InDevelopmentCard'
import { useI18n } from '../i18n'

export function Reading() {
  const { m } = useI18n()

  return (
    <InDevelopmentCard
      icon={BookOpen}
      title={m.reading.inDevelopmentTitle}
      description={m.reading.inDevelopmentDescription}
    />
  )
}

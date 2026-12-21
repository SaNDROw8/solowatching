import { Heart } from 'lucide-react'
import { Card } from '../components/ui/Card'
import { EmptyState } from '../components/ui/EmptyState'

export function Favorites() {
  return (
    <Card>
      <EmptyState
        icon={Heart}
        title="No favorites yet"
        description="Your library is currently empty. Titles you mark as favorites — movies, series, or anime — will be collected here."
      />
    </Card>
  )
}

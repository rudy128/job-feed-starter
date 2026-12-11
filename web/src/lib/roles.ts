import { BarChart3, Code2, Handshake, Megaphone, Palette, Rocket, Server, Trophy } from 'lucide-react'
import type { ComponentType } from 'react'

/** Each role maps to a title search, which is what the API supports. */
export const ROLES: { label: string; q: string; icon: ComponentType<{ className?: string }>; blurb: string }[] = [
  { label: 'Engineering', q: 'engineer', icon: Server, blurb: 'Backend and software roles' },
  { label: 'Frontend', q: 'developer', icon: Code2, blurb: 'Build what people click' },
  { label: 'Data', q: 'analyst', icon: BarChart3, blurb: 'Dashboards, SQL, insight' },
  { label: 'Design', q: 'designer', icon: Palette, blurb: 'Visual and graphic design' },
  { label: 'Product', q: 'product', icon: Rocket, blurb: 'Associate PM tracks' },
  { label: 'Marketing', q: 'marketing', icon: Megaphone, blurb: 'Campaigns and growth' },
  { label: 'Sales', q: 'sales', icon: Trophy, blurb: 'Close your first deal' },
  { label: 'Business', q: 'business', icon: Handshake, blurb: 'Partnerships and BD' },
]

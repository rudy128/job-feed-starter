import { BarChart3, Code2, Handshake, Megaphone, Palette, Rocket, Server, Trophy, type LucideIcon } from 'lucide-react'

/** Each role maps to a title search, which is what the API supports. */
export const ROLES: { label: string; q: string; icon: LucideIcon; blurb: string }[] = [
  { label: 'Engineering', q: 'engineer', icon: Server, blurb: 'Backend and software engineer roles' },
  { label: 'Frontend', q: 'developer', icon: Code2, blurb: 'Frontend developer roles' },
  { label: 'Data', q: 'analyst', icon: BarChart3, blurb: 'Data analyst roles' },
  { label: 'Design', q: 'designer', icon: Palette, blurb: 'Graphic and visual design' },
  { label: 'Product', q: 'product', icon: Rocket, blurb: 'Associate product manager tracks' },
  { label: 'Marketing', q: 'marketing', icon: Megaphone, blurb: 'Marketing internships' },
  { label: 'Sales', q: 'sales', icon: Trophy, blurb: 'Sales executive roles' },
  { label: 'Business', q: 'business', icon: Handshake, blurb: 'Business development associates' },
]

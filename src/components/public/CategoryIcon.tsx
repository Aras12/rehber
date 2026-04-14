import { 
  Truck, Sparkles, Hammer, Car, Heart, GraduationCap, Scale, Monitor,
  UtensilsCrossed, Scissors, Home, PartyPopper, Folder, Wrench, Zap,
  Shield, Camera, Plane, ShoppingBag, Baby, Stethoscope, Briefcase,
  Building2, Phone, Wifi, Palette, Music, Book, TreePine, Anchor,
  type LucideIcon
} from 'lucide-react'

const iconMap: Record<string, LucideIcon> = {
  Truck, Sparkles, Hammer, Car, Heart, GraduationCap, Scale, Monitor,
  UtensilsCrossed, Scissors, Home, PartyPopper, Folder, Wrench, Zap,
  Shield, Camera, Plane, ShoppingBag, Baby, Stethoscope, Briefcase,
  Building2, Phone, Wifi, Palette, Music, Book, TreePine, Anchor,
}

interface Props {
  name: string | null
  size?: number
  className?: string
}

export default function CategoryIcon({ name, size = 24, className = 'text-blue-600' }: Props) {
  const Icon = name && iconMap[name] ? iconMap[name] : Building2
  return <Icon size={size} className={className} />
}

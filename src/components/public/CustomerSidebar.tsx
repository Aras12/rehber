'use client'
import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import { User, Heart, Star, MessageSquare, LogOut, ChevronLeft } from 'lucide-react'
import { createClient } from '@/lib/supabase/client'

const menuItems = [
  { href: '/hesabim', label: 'Profilim', icon: User },
  { href: '/hesabim/favoriler', label: 'Favorilerim', icon: Heart },
  { href: '/hesabim/yorumlarim', label: 'Yorumlarım', icon: Star },
  { href: '/hesabim/mesajlarim', label: 'Mesajlarım', icon: MessageSquare },
]

export default function CustomerSidebar() {
  const pathname = usePathname()
  const router = useRouter()

  const handleLogout = async () => {
    await createClient().auth.signOut()
    router.push('/')
    router.refresh()
  }

  return (
    <aside className="lg:w-64 flex-shrink-0">
      <div className="bg-white rounded-xl border p-4 sticky top-20">
        <Link href="/" className="flex items-center gap-1 text-sm text-gray-500 hover:text-blue-600 mb-4"><ChevronLeft size={14} /> Ana Sayfa</Link>
        <h3 className="font-bold text-gray-900 mb-3">Hesabım</h3>
        <nav className="space-y-1">
          {menuItems.map(item => (
            <Link key={item.href} href={item.href} className={`flex items-center gap-2 px-3 py-2 rounded-lg text-sm transition ${pathname === item.href ? 'bg-blue-50 text-blue-600 font-medium' : 'text-gray-600 hover:bg-gray-50'}`}>
              <item.icon size={16} /> {item.label}
            </Link>
          ))}
          <button onClick={handleLogout} className="flex items-center gap-2 px-3 py-2 rounded-lg text-sm text-red-600 hover:bg-red-50 w-full"><LogOut size={16} /> Çıkış Yap</button>
        </nav>
      </div>
    </aside>
  )
}

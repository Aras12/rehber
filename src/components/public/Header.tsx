'use client'
import Link from 'next/link'
import { useState, useEffect } from 'react'
import { createClient } from '@/lib/supabase/client'
import { Menu, X, Search, User, LogIn, Building2, LogOut, Heart, Star, Home } from 'lucide-react'
import { useRouter } from 'next/navigation'

export default function Header({ logoUrl, siteName }: { logoUrl?: string | null; siteName?: string | null }) {
  const [open, setOpen] = useState(false)
  const [user, setUser] = useState<any>(null)
  const [profile, setProfile] = useState<any>(null)
  const [userMenu, setUserMenu] = useState(false)
  const [sq, setSq] = useState('')
  const supabase = createClient()
  const router = useRouter()

  useEffect(() => {
    supabase.auth.getUser().then(({ data: { user: u } }) => {
      setUser(u)
      if (u) supabase.from('profiles').select('*').eq('id', u.id).single().then(({ data }) => setProfile(data))
    })
  }, [])

  const logout = async () => { await supabase.auth.signOut(); setUser(null); setProfile(null); setUserMenu(false); router.push('/'); router.refresh() }

  return (
    <header className="bg-white shadow-sm sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4">
        <div className="flex items-center justify-between h-16">
          <div className="flex items-center gap-4">
            <Link href="/" className="flex items-center gap-2">
              {logoUrl ? <img src={logoUrl} alt={siteName || ''} className="h-9 object-contain" /> : <span className="text-xl font-bold text-blue-600">Firma<span className="text-yellow-500">Rehberi</span></span>}
            </Link>
          </div>

          <form action="/ara" className="hidden md:flex flex-1 max-w-md mx-6">
            <div className="relative w-full">
              <input name="q" value={sq} onChange={e => setSq(e.target.value)} placeholder="Firma veya hizmet ara..." className="w-full border rounded-full pl-4 pr-10 py-2 text-sm focus:ring-2 focus:ring-blue-500 outline-none" />
              <button type="submit" className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400"><Search size={18} /></button>
            </div>
          </form>

          <nav className="hidden md:flex items-center gap-3">
            <Link href="/" className="p-2 text-gray-500 hover:text-blue-600" title="Ana Sayfa"><Home size={20} /></Link>
            <Link href="/kategoriler" className="text-sm text-gray-600 hover:text-blue-600">Kategoriler</Link>
            <Link href="/blog" className="text-sm text-gray-600 hover:text-blue-600">Blog</Link>
            {user && profile ? (
              <div className="relative">
                <button onClick={() => setUserMenu(!userMenu)} className="flex items-center gap-2 text-sm bg-gray-100 px-3 py-2 rounded-full hover:bg-gray-200">
                  <User size={16} /> {profile.full_name || 'Hesabım'}
                </button>
                {userMenu && (
                  <>
                    <div className="fixed inset-0 z-40" onClick={() => setUserMenu(false)} />
                    <div className="absolute right-0 top-full mt-2 w-52 bg-white rounded-xl shadow-xl border py-2 z-50">
                      <div className="px-4 py-2 border-b mb-1"><p className="text-sm font-medium">{profile.full_name}</p><p className="text-xs text-gray-400">{profile.email}</p></div>
                      {profile.role === 'customer' && (<>
                        <Link href="/hesabim" onClick={() => setUserMenu(false)} className="flex items-center gap-2 px-4 py-2 text-sm hover:bg-gray-50"><User size={14} /> Profilim</Link>
                        <Link href="/hesabim/favoriler" onClick={() => setUserMenu(false)} className="flex items-center gap-2 px-4 py-2 text-sm hover:bg-gray-50"><Heart size={14} /> Favorilerim</Link>
                        <Link href="/hesabim/yorumlarim" onClick={() => setUserMenu(false)} className="flex items-center gap-2 px-4 py-2 text-sm hover:bg-gray-50"><Star size={14} /> Yorumlarım</Link>
                      </>)}
                      {profile.role === 'business' && <Link href="/hesabim" onClick={() => setUserMenu(false)} className="flex items-center gap-2 px-4 py-2 text-sm hover:bg-gray-50"><Building2 size={14} /> Panelim</Link>}
                      {profile.role === 'admin' && <Link href="/admin" onClick={() => setUserMenu(false)} className="flex items-center gap-2 px-4 py-2 text-sm hover:bg-gray-50"><Building2 size={14} /> Admin</Link>}
                      <hr className="my-1" />
                      <button onClick={logout} className="w-full flex items-center gap-2 px-4 py-2 text-sm text-red-600 hover:bg-red-50"><LogOut size={14} /> Çıkış</button>
                    </div>
                  </>
                )}
              </div>
            ) : (
              <div className="flex gap-2">
                <Link href="/giris" className="text-sm bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 flex items-center gap-1"><LogIn size={14} /> Giriş</Link>
                <Link href="/firma-kayit" className="text-sm border border-blue-600 text-blue-600 px-4 py-2 rounded-lg hover:bg-blue-50 flex items-center gap-1"><Building2 size={14} /> Firma Ekle</Link>
              </div>
            )}
          </nav>

          <button onClick={() => setOpen(!open)} className="md:hidden p-2">{open ? <X size={24} /> : <Menu size={24} />}</button>
        </div>

        {open && (
          <div className="md:hidden border-t py-4 space-y-3">
            <form action="/ara"><input name="q" placeholder="Firma ara..." className="w-full border rounded-lg pl-4 pr-10 py-2 text-sm" /></form>
            <Link href="/" onClick={() => setOpen(false)} className="flex items-center gap-2 py-2 text-gray-700"><Home size={16} /> Ana Sayfa</Link>
            <Link href="/kategoriler" onClick={() => setOpen(false)} className="block py-2 text-gray-700">Kategoriler</Link>
            <Link href="/blog" onClick={() => setOpen(false)} className="block py-2 text-gray-700">Blog</Link>
            {user ? (<>
              <Link href="/hesabim" onClick={() => setOpen(false)} className="block py-2 text-gray-700">Hesabım</Link>
              <button onClick={logout} className="block py-2 text-red-600">Çıkış Yap</button>
            </>) : (
              <div className="flex gap-2 pt-2">
                <Link href="/giris" onClick={() => setOpen(false)} className="flex-1 text-center bg-blue-600 text-white py-2 rounded-lg text-sm">Giriş</Link>
                <Link href="/firma-kayit" onClick={() => setOpen(false)} className="flex-1 text-center border border-blue-600 text-blue-600 py-2 rounded-lg text-sm">Firma Ekle</Link>
              </div>
            )}
          </div>
        )}
      </div>
    </header>
  )
}

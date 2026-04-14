'use client'
import { useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { LogIn, Building2, User, KeyRound, Check } from 'lucide-react'

export default function GirisPage() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const [resetMode, setResetMode] = useState(false)
  const [resetSent, setResetSent] = useState(false)
  const router = useRouter()

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true); setError('')
    const supabase = createClient()
    const { error: authError } = await supabase.auth.signInWithPassword({ email, password })
    if (authError) { setError('Email veya şifre hatalı!'); setLoading(false); return }
    const { data: { user } } = await supabase.auth.getUser()
    if (user) {
      const { data: profile } = await supabase.from('profiles').select('role, is_approved, is_active').eq('id', user.id).single()
      if (!profile?.is_active) { setError('Hesabınız askıya alınmış.'); await supabase.auth.signOut(); setLoading(false); return }
      if (!profile?.is_approved) { setError('Hesabınız henüz yönetici tarafından onaylanmamış.'); await supabase.auth.signOut(); setLoading(false); return }
      if (profile?.role === 'business') { router.push('/'); router.refresh(); return }
      if (profile?.role === 'admin') { router.push('/admin'); router.refresh(); return }
    }
    router.push('/'); router.refresh()
  }

  const handleReset = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!email) { setError('Email adresinizi girin.'); return }
    setLoading(true); setError('')
    const supabase = createClient()
    const { error } = await supabase.auth.resetPasswordForEmail(email, { redirectTo: `${window.location.origin}/giris` })
    if (error) { setError(error.message); setLoading(false); return }
    setResetSent(true); setLoading(false)
  }

  if (resetSent) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
        <div className="w-full max-w-md bg-white rounded-2xl shadow-lg p-8 text-center">
          <Check className="mx-auto text-green-500 mb-4" size={48} />
          <h1 className="text-xl font-bold mb-2">Email Gönderildi!</h1>
          <p className="text-gray-500 mb-4">Şifre sıfırlama bağlantısı email adresinize gönderildi.</p>
          <button onClick={() => { setResetMode(false); setResetSent(false) }} className="text-blue-600 hover:underline text-sm">Giriş sayfasına dön</button>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        <div className="bg-white rounded-2xl shadow-lg p-8">
          <h1 className="text-2xl font-bold text-center mb-6">{resetMode ? 'Şifre Sıfırla' : 'Giriş Yap'}</h1>
          <form onSubmit={resetMode ? handleReset : handleLogin} className="space-y-4">
            {error && <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg text-sm">{error}</div>}
            <div><label className="block text-sm font-medium mb-1">Email</label><input type="email" value={email} onChange={e => setEmail(e.target.value)} className="w-full border rounded-lg px-4 py-3 text-sm focus:ring-2 focus:ring-blue-500 outline-none" required /></div>
            {!resetMode && (
              <div><label className="block text-sm font-medium mb-1">Şifre</label><input type="password" value={password} onChange={e => setPassword(e.target.value)} className="w-full border rounded-lg px-4 py-3 text-sm focus:ring-2 focus:ring-blue-500 outline-none" required /></div>
            )}
            {!resetMode && (
              <div className="text-right"><button type="button" onClick={() => setResetMode(true)} className="text-sm text-blue-600 hover:underline">Şifremi Unuttum</button></div>
            )}
            <button type="submit" disabled={loading} className="w-full bg-blue-600 text-white py-3 rounded-lg font-medium hover:bg-blue-700 disabled:opacity-50 flex items-center justify-center gap-2">
              {resetMode ? <><KeyRound size={18} /> {loading ? 'Gönderiliyor...' : 'Sıfırlama Linki Gönder'}</> : <><LogIn size={18} /> {loading ? 'Giriş yapılıyor...' : 'Giriş Yap'}</>}
            </button>
            {resetMode && <button type="button" onClick={() => setResetMode(false)} className="w-full text-gray-500 text-sm hover:underline">Giriş sayfasına dön</button>}
          </form>
          {!resetMode && (
            <div className="mt-6 space-y-3">
              <Link href="/kayit" className="block text-center py-3 border rounded-lg text-sm text-gray-700 hover:bg-gray-50 flex items-center justify-center gap-2"><User size={16} /> Müşteri Kaydı</Link>
              <Link href="/firma-kayit" className="block text-center py-3 border rounded-lg text-sm text-blue-700 hover:bg-blue-50 flex items-center justify-center gap-2"><Building2 size={16} /> Firma Kaydı</Link>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

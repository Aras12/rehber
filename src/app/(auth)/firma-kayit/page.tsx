'use client'
import { useState, useEffect } from 'react'
import { createClient } from '@/lib/supabase/client'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { Building2, CheckCircle } from 'lucide-react'
import { slugify } from '@/lib/constants'

export default function FirmaKayitPage() {
  const [step, setStep] = useState(1)
  const [categories, setCategories] = useState<any[]>([])
  const [cities, setCities] = useState<any[]>([])
  const [districts, setDistricts] = useState<any[]>([])
  const [success, setSuccess] = useState(false)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const [fullName, setFullName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [phone, setPhone] = useState('')
  const [bizName, setBizName] = useState('')
  const [categoryId, setCategoryId] = useState('')
  const [cityId, setCityId] = useState('')
  const [districtId, setDistrictId] = useState('')
  const [address, setAddress] = useState('')
  const [shortDesc, setShortDesc] = useState('')
  const [website, setWebsite] = useState('')
  const [whatsapp, setWhatsapp] = useState('')
  const supabase = createClient()
  const router = useRouter()

  useEffect(() => {
    supabase.from('categories').select('id, name').eq('is_active', true).order('name').then(({ data }) => setCategories(data || []))
    supabase.from('cities').select('id, name').order('name').then(({ data }) => setCities(data || []))
  }, [])

  useEffect(() => {
    if (cityId) supabase.from('districts').select('id, name').eq('city_id', parseInt(cityId)).order('name').then(({ data }) => setDistricts(data || []))
  }, [cityId])

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true); setError('')
    const res = await fetch('/api/auth/signup', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password, full_name: fullName, role: 'business', phone }),
    })
    const data = await res.json()
    if (!res.ok) { setError(data.error); setLoading(false); return }
    const userId = data.userId
    if (!userId) { setError('Kayit hatasi'); setLoading(false); return }

    // Business oluştur - admin client ile (API üzerinden profile zaten oluştu)
    const supabase = createClient()
    // Login olarak business oluşturabilmek için önce giriş yap
    await supabase.auth.signInWithPassword({ email, password })
    const { error: bizError } = await supabase.from('businesses').insert({
      user_id: userId, name: bizName, slug: slugify(bizName),
      category_id: categoryId ? parseInt(categoryId) : null,
      city_id: cityId ? parseInt(cityId) : null,
      district_id: districtId ? parseInt(districtId) : null,
      address: address || null, short_description: shortDesc || null,
      phone, email, website: website || null, whatsapp: whatsapp || null,
    })
    if (bizError) { setError('Firma hatasi: ' + bizError.message); setLoading(false); return }
    setSuccess(true)
    await supabase.auth.signOut()
  }

  if (success) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
        <div className="w-full max-w-md bg-white rounded-2xl shadow-lg p-8 text-center">
          <CheckCircle className="mx-auto text-green-500 mb-4" size={64} />
          <h1 className="text-2xl font-bold mb-2">Başvurunuz Alındı!</h1>
          <p className="text-gray-500 mb-6">Firma kaydınız yönetici onayına gönderildi.</p>
          <Link href="/" className="bg-blue-600 text-white px-6 py-3 rounded-lg inline-block hover:bg-blue-700">Ana Sayfa</Link>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
      <div className="w-full max-w-lg bg-white rounded-2xl shadow-lg p-8">
        <div className="flex items-center gap-2 mb-6"><Building2 className="text-blue-600" size={28} /><h1 className="text-2xl font-bold">Firma Kaydı</h1></div>
        <div className="flex gap-2 mb-6"><div className={`flex-1 h-1 rounded ${step >= 1 ? 'bg-blue-600' : 'bg-gray-200'}`} /><div className={`flex-1 h-1 rounded ${step >= 2 ? 'bg-blue-600' : 'bg-gray-200'}`} /></div>

        <form onSubmit={handleRegister}>
          {error && <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg text-sm mb-4">{error}</div>}

          {step === 1 && (
            <div className="space-y-4">
              <h2 className="font-semibold text-gray-700">Kişisel Bilgiler</h2>
              <div><label className="block text-sm font-medium mb-1">Ad Soyad *</label><input value={fullName} onChange={e => setFullName(e.target.value)} className="w-full border rounded-lg px-4 py-3 text-sm focus:ring-2 focus:ring-blue-500 outline-none" required /></div>
              <div><label className="block text-sm font-medium mb-1">Email *</label><input type="email" value={email} onChange={e => setEmail(e.target.value)} className="w-full border rounded-lg px-4 py-3 text-sm focus:ring-2 focus:ring-blue-500 outline-none" required /></div>
              <div><label className="block text-sm font-medium mb-1">Telefon *</label><input value={phone} onChange={e => setPhone(e.target.value)} className="w-full border rounded-lg px-4 py-3 text-sm focus:ring-2 focus:ring-blue-500 outline-none" required /></div>
              <div><label className="block text-sm font-medium mb-1">Şifre *</label><input type="password" value={password} onChange={e => setPassword(e.target.value)} className="w-full border rounded-lg px-4 py-3 text-sm focus:ring-2 focus:ring-blue-500 outline-none" required minLength={6} /></div>
              <button type="button" onClick={() => { if (!fullName || !email || !password) { setError('Zorunlu alanları doldurun!'); return }; setError(''); setStep(2) }} className="w-full bg-blue-600 text-white py-3 rounded-lg font-medium hover:bg-blue-700">Devam</button>
            </div>
          )}

          {step === 2 && (
            <div className="space-y-4">
              <h2 className="font-semibold text-gray-700">Firma Bilgileri</h2>
              <div><label className="block text-sm font-medium mb-1">Firma Adı *</label><input value={bizName} onChange={e => setBizName(e.target.value)} className="w-full border rounded-lg px-4 py-3 text-sm focus:ring-2 focus:ring-blue-500 outline-none" required /></div>
              <div><label className="block text-sm font-medium mb-1">Kategori *</label><select value={categoryId} onChange={e => setCategoryId(e.target.value)} className="w-full border rounded-lg px-3 py-3 text-sm" required><option value="">Seçin</option>{categories.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}</select></div>
              <div className="grid grid-cols-2 gap-3">
                <div><label className="block text-sm font-medium mb-1">İl</label><select value={cityId} onChange={e => { setCityId(e.target.value); setDistrictId('') }} className="w-full border rounded-lg px-3 py-3 text-sm"><option value="">Seçin</option>{cities.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}</select></div>
                <div><label className="block text-sm font-medium mb-1">İlçe</label><select value={districtId} onChange={e => setDistrictId(e.target.value)} className="w-full border rounded-lg px-3 py-3 text-sm"><option value="">Seçin</option>{districts.map(d => <option key={d.id} value={d.id}>{d.name}</option>)}</select></div>
              </div>
              <div><label className="block text-sm font-medium mb-1">Adres</label><textarea value={address} onChange={e => setAddress(e.target.value)} className="w-full border rounded-lg px-4 py-3 text-sm focus:ring-2 focus:ring-blue-500 outline-none" rows={2} /></div>
              <div><label className="block text-sm font-medium mb-1">Kısa Açıklama</label><textarea value={shortDesc} onChange={e => setShortDesc(e.target.value)} className="w-full border rounded-lg px-4 py-3 text-sm focus:ring-2 focus:ring-blue-500 outline-none" rows={2} /></div>
              <div className="grid grid-cols-2 gap-3">
                <div><label className="block text-sm font-medium mb-1">Web Sitesi</label><input value={website} onChange={e => setWebsite(e.target.value)} className="w-full border rounded-lg px-4 py-3 text-sm focus:ring-2 focus:ring-blue-500 outline-none" /></div>
                <div><label className="block text-sm font-medium mb-1">WhatsApp</label><input value={whatsapp} onChange={e => setWhatsapp(e.target.value)} className="w-full border rounded-lg px-4 py-3 text-sm focus:ring-2 focus:ring-blue-500 outline-none" /></div>
              </div>
              <div className="flex gap-2">
                <button type="button" onClick={() => setStep(1)} className="flex-1 bg-gray-200 py-3 rounded-lg font-medium">Geri</button>
                <button type="submit" disabled={loading} className="flex-1 bg-blue-600 text-white py-3 rounded-lg font-medium hover:bg-blue-700 disabled:opacity-50">{loading ? 'Gönderiliyor...' : 'Başvur'}</button>
              </div>
            </div>
          )}
        </form>
        <p className="text-center text-sm text-gray-500 mt-4">Hesabınız var mı? <Link href="/giris" className="text-blue-600 hover:underline">Giriş Yap</Link></p>
      </div>
    </div>
  )
}

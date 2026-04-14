import { NextRequest, NextResponse } from 'next/server'
import { createAdminClient } from '@/lib/supabase/admin'

export async function POST(req: NextRequest) {
  const body = await req.json()
  const { email, password, full_name, role, phone } = body

  if (!email || !password || !full_name) {
    return NextResponse.json({ error: 'Zorunlu alanlar eksik' }, { status: 400 })
  }

  const supabase = createAdminClient()

  // Admin client ile kullanıcı oluştur - email otomatik onaylı
  const { data, error } = await supabase.auth.admin.createUser({
    email,
    password,
    email_confirm: true, // Otomatik onayla
    user_metadata: { full_name, role: role || 'customer' },
  })

  if (error) {
    if (error.message.includes('already')) {
      return NextResponse.json({ error: 'Bu email adresi zaten kayıtlı.' }, { status: 400 })
    }
    return NextResponse.json({ error: error.message }, { status: 400 })
  }

  // Telefon güncelle
  if (data.user && phone) {
    await supabase.from('profiles').update({ phone }).eq('id', data.user.id)
  }

  return NextResponse.json({ success: true, userId: data.user?.id })
}

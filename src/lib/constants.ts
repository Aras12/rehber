export const SITE_NAME = 'Firma Rehberi'
export const SITE_DOMAIN = 'firmarehberi.com'
export const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000'

export const SUPABASE_IMG_URL = `${process.env.NEXT_PUBLIC_SUPABASE_URL}/storage/v1/object/public/img`

export function getImageUrl(path: string | null): string {
  if (!path) return '/placeholder.jpg'
  if (path.startsWith('http')) return path
  return `${SUPABASE_IMG_URL}/${path}`
}

export function slugify(text: string): string {
  return text
    .toLowerCase()
    .replace(/ğ/g, 'g').replace(/ü/g, 'u').replace(/ş/g, 's')
    .replace(/ı/g, 'i').replace(/ö/g, 'o').replace(/ç/g, 'c')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '')
}

export const DAYS_TR = ['Pazartesi', 'Salı', 'Çarşamba', 'Perşembe', 'Cuma', 'Cumartesi', 'Pazar']

export function formatDate(date: string): string {
  return new Date(date).toLocaleDateString('tr-TR', {
    year: 'numeric', month: 'long', day: 'numeric'
  })
}

export function formatDateTime(date: string): string {
  return new Date(date).toLocaleDateString('tr-TR', {
    year: 'numeric', month: 'long', day: 'numeric',
    hour: '2-digit', minute: '2-digit'
  })
}

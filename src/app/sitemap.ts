import { MetadataRoute } from 'next'
import { createAdminClient } from '@/lib/supabase/admin'
import { SITE_URL } from '@/lib/constants'

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const supabase = createAdminClient()

  const [
    { data: categories },
    { data: cities },
    { data: businesses },
    { data: blogPosts },
  ] = await Promise.all([
    supabase.from('categories').select('slug, created_at').eq('is_active', true),
    supabase.from('cities').select('slug'),
    supabase.from('businesses').select('slug, updated_at').eq('is_approved', true).eq('is_active', true),
    supabase.from('blog_posts').select('slug, updated_at').eq('is_published', true),
  ])

  const staticPages = [
    { url: SITE_URL, lastModified: new Date(), changeFrequency: 'daily' as const, priority: 1.0 },
    { url: `${SITE_URL}/kategoriler`, lastModified: new Date(), changeFrequency: 'weekly' as const, priority: 0.9 },
    { url: `${SITE_URL}/ara`, lastModified: new Date(), changeFrequency: 'daily' as const, priority: 0.8 },
    { url: `${SITE_URL}/blog`, lastModified: new Date(), changeFrequency: 'daily' as const, priority: 0.8 },
  ]

  const categoryPages = (categories || []).map(c => ({
    url: `${SITE_URL}/kategori/${c.slug}`,
    lastModified: new Date(c.created_at),
    changeFrequency: 'weekly' as const,
    priority: 0.9,
  }))

  const cityPages = (cities || []).map(c => ({
    url: `${SITE_URL}/il/${c.slug}`,
    lastModified: new Date(),
    changeFrequency: 'weekly' as const,
    priority: 0.8,
  }))

  // Category + city combos
  const combos: MetadataRoute.Sitemap = []
  for (const cat of categories || []) {
    for (const city of cities || []) {
      combos.push({
        url: `${SITE_URL}/kategori/${cat.slug}/${city.slug}`,
        lastModified: new Date(),
        changeFrequency: 'weekly' as const,
        priority: 0.7,
      })
    }
  }

  const businessPages = (businesses || []).map(b => ({
    url: `${SITE_URL}/firma/${b.slug}`,
    lastModified: new Date(b.updated_at),
    changeFrequency: 'weekly' as const,
    priority: 0.8,
  }))

  const blogPages = (blogPosts || []).map(b => ({
    url: `${SITE_URL}/blog/${b.slug}`,
    lastModified: new Date(b.updated_at),
    changeFrequency: 'weekly' as const,
    priority: 0.7,
  }))

  return [...staticPages, ...categoryPages, ...cityPages, ...combos, ...businessPages, ...blogPages]
}

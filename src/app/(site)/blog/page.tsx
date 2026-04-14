import { createAdminClient } from '@/lib/supabase/admin'
import Link from 'next/link'
import { formatDate } from '@/lib/constants'
import { getPageSeo } from '@/lib/settings'
import { ArrowRight, Calendar } from 'lucide-react'
import Sidebar from '@/components/public/Sidebar'
import type { Metadata } from 'next'

export const dynamic = 'force-dynamic'
export async function generateMetadata(): Promise<Metadata> {
  const seo = await getPageSeo('blog')
  return { title: seo?.meta_title || 'Blog | Firma Rehberi', description: seo?.meta_description }
}

export default async function BlogPage() {
  const supabase = createAdminClient()
  const { data: posts } = await supabase.from('blog_posts').select('*').eq('is_published', true).order('created_at', { ascending: false })

  return (
    <div>
      <div className="bg-gradient-to-r from-purple-600 to-indigo-700 text-white py-10">
        <div className="max-w-7xl mx-auto px-4"><h1 className="text-3xl md:text-4xl font-bold">Blog</h1><p className="text-purple-200 mt-2">Güncel haberler ve bilgiler</p></div>
      </div>
      <div className="max-w-7xl mx-auto px-4 py-8">
        <div className="flex flex-col lg:flex-row gap-8">
          <div className="flex-1">
            {posts && posts.length > 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {posts.map(post => (
                  <Link key={post.id} href={`/blog/${post.slug}`} className="bg-white rounded-xl overflow-hidden shadow-sm hover:shadow-lg transition border group">
                    {post.image_url ? <img src={post.image_url} alt={post.title} className="w-full h-48 object-cover group-hover:scale-105 transition-transform duration-300" /> : <div className="w-full h-48 bg-gradient-to-br from-purple-100 to-indigo-50 flex items-center justify-center"><span className="text-4xl">📝</span></div>}
                    <div className="p-5"><div className="flex items-center gap-1 text-xs text-gray-400 mb-2"><Calendar size={12} /> {formatDate(post.created_at)}</div><h2 className="font-bold text-gray-900 group-hover:text-blue-600 line-clamp-2">{post.title}</h2>{post.excerpt && <p className="text-sm text-gray-600 mt-2 line-clamp-3">{post.excerpt}</p>}<span className="text-blue-600 text-sm mt-3 inline-flex items-center gap-1">Devamını Oku <ArrowRight size={14} /></span></div>
                  </Link>
                ))}
              </div>
            ) : <div className="text-center py-16 text-gray-400"><p>Henüz blog yazısı yok.</p></div>}
          </div>
          <div className="lg:w-72 flex-shrink-0">

            <Sidebar />
          </div>
        </div>
      </div>
    </div>
  )
}

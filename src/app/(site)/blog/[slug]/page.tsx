import { createAdminClient } from '@/lib/supabase/admin'
import { notFound } from 'next/navigation'
import { formatDate } from '@/lib/constants'
import { Calendar, ArrowLeft } from 'lucide-react'
import type { Metadata } from 'next'
import Link from 'next/link'
import Sidebar from '@/components/public/Sidebar'
import BlogComments from '@/components/public/BlogComments'

export const dynamic = 'force-dynamic'

export async function generateMetadata({ params }: { params: { slug: string } }): Promise<Metadata> {
  const supabase = createAdminClient()
  const { data } = await supabase.from('blog_posts').select('title, meta_title, meta_description, excerpt').eq('slug', params.slug).single()
  if (!data) return { title: 'Bulunamadi' }
  return { title: data.meta_title || data.title, description: data.meta_description || data.excerpt }
}

export default async function BlogDetailPage({ params }: { params: { slug: string } }) {
  const supabase = createAdminClient()
  const { data: post } = await supabase.from('blog_posts').select('*').eq('slug', params.slug).eq('is_published', true).single()
  if (!post) notFound()

  return (
    <div>
      <div className="relative">
        {post.image_url ? (
          <div className="h-56 md:h-72 w-full relative"><img src={post.image_url} alt={post.title} className="w-full h-full object-cover" /><div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/30 to-transparent" /></div>
        ) : <div className="h-48 md:h-56 w-full bg-gradient-to-r from-purple-600 to-indigo-700" />}
        <div className="absolute bottom-0 left-0 right-0">
          <div className="max-w-7xl mx-auto px-4 pb-6">
            <Link href="/blog" className="text-white/70 text-sm hover:text-white flex items-center gap-1 mb-3"><ArrowLeft size={14} /> Blog</Link>
            <h1 className="text-2xl md:text-4xl font-bold text-white drop-shadow-lg">{post.title}</h1>
            <div className="flex items-center gap-2 text-white/70 text-sm mt-3"><Calendar size={14} /> {formatDate(post.created_at)}</div>
          </div>
        </div>
      </div>
      <div className="max-w-7xl mx-auto px-4 py-8">
        <div className="flex flex-col lg:flex-row gap-8">
          <div className="flex-1">
            {post.excerpt && <p className="text-lg text-gray-600 mb-6 leading-relaxed">{post.excerpt}</p>}
            <div className="prose prose-lg max-w-none" dangerouslySetInnerHTML={{ __html: post.content || '' }} />
            <BlogComments postSlug={post.slug} />
          </div>
          <div className="lg:w-72 flex-shrink-0">

            <Sidebar />
          </div>
        </div>
      </div>
    </div>
  )
}

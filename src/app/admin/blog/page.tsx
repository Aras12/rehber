'use client'
import { useState, useEffect } from 'react'
import { createClient } from '@/lib/supabase/client'
import { FileText, Plus, Edit, Trash2, Save, X, Eye, EyeOff } from 'lucide-react'
import { slugify, formatDate } from '@/lib/constants'

import ImageUpload from '@/components/admin/ImageUpload'

export default function BlogPage() {
  const [posts, setPosts] = useState<any[]>([])
  const [editing, setEditing] = useState<any>(null)
  const [loading, setLoading] = useState(true)
  const supabase = createClient()

  const fetchData = async () => {
    const { data } = await supabase.from('blog_posts').select('*').order('created_at', { ascending: false })
    setPosts(data || [])
    setLoading(false)
  }

  useEffect(() => { fetchData() }, [])

  const emptyPost = { title: '', slug: '', content: '', excerpt: '', image_url: '', meta_title: '', meta_description: '', is_published: false }

  const handleSave = async () => {
    if (!editing.title) return
    const slug = editing.slug || slugify(editing.title)
    const payload = { ...editing, slug }
    delete payload.id; delete payload.created_at; delete payload.updated_at
    if (editing.id) {
      await supabase.from('blog_posts').update(payload).eq('id', editing.id)
    } else {
      await supabase.from('blog_posts').insert(payload)
    }
    setEditing(null); fetchData()
  }

  const handleDelete = async (id: number) => {
    if (!confirm('Silmek istediğinize emin misiniz?')) return
    await supabase.from('blog_posts').delete().eq('id', id); fetchData()
  }

  const togglePublish = async (id: number, current: boolean) => {
    await supabase.from('blog_posts').update({ is_published: !current }).eq('id', id); fetchData()
  }

  if (loading) return <div className="pt-8 lg:pt-0"><p>Yükleniyor...</p></div>

  return (
    <div className="space-y-6 pt-8 lg:pt-0">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-gray-900 flex items-center gap-2"><FileText className="text-purple-500" /> Blog</h1>
        <button onClick={() => setEditing({...emptyPost})} className="bg-blue-600 text-white px-4 py-2 rounded-lg flex items-center gap-2 text-sm"><Plus size={16} /> Yeni Yazı</button>
      </div>

      {editing && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl w-full max-w-2xl max-h-[90vh] overflow-y-auto p-6">
            <div className="flex justify-between mb-4"><h2 className="font-semibold">{editing.id ? 'Düzenle' : 'Yeni Yazı'}</h2><button onClick={() => setEditing(null)}><X size={20} /></button></div>
            <div className="space-y-3">
              <input value={editing.title} onChange={e => setEditing({...editing, title: e.target.value, slug: editing.id ? editing.slug : slugify(e.target.value)})} placeholder="Başlık" className="w-full border rounded-lg px-3 py-2 text-sm" />
              <input value={editing.slug} onChange={e => setEditing({...editing, slug: e.target.value})} placeholder="Slug" className="w-full border rounded-lg px-3 py-2 text-sm" />
              <textarea value={editing.excerpt || ''} onChange={e => setEditing({...editing, excerpt: e.target.value})} placeholder="Özet" className="w-full border rounded-lg px-3 py-2 text-sm" rows={2} />
              <textarea value={editing.content || ''} onChange={e => setEditing({...editing, content: e.target.value})} placeholder="İçerik (HTML)" className="w-full border rounded-lg px-3 py-2 text-sm font-mono" rows={12} />
              <ImageUpload label="Blog Görseli" value={editing.image_url || null} onChange={url => setEditing({...editing, image_url: url})} folder="blog" />
              <input value={editing.meta_title || ''} onChange={e => setEditing({...editing, meta_title: e.target.value})} placeholder="Meta Title" className="w-full border rounded-lg px-3 py-2 text-sm" />
              <textarea value={editing.meta_description || ''} onChange={e => setEditing({...editing, meta_description: e.target.value})} placeholder="Meta Description" className="w-full border rounded-lg px-3 py-2 text-sm" rows={2} />
              <label className="flex items-center gap-2"><input type="checkbox" checked={editing.is_published} onChange={e => setEditing({...editing, is_published: e.target.checked})} /> Yayınla</label>
              <button onClick={handleSave} className="w-full bg-blue-600 text-white py-2 rounded-lg text-sm flex items-center justify-center gap-2"><Save size={16} /> Kaydet</button>
            </div>
          </div>
        </div>
      )}

      <div className="bg-white rounded-xl shadow-sm overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-gray-50 border-b"><tr>
            <th className="text-left px-4 py-3 font-medium text-gray-600">Başlık</th>
            <th className="text-center px-4 py-3 font-medium text-gray-600">Durum</th>
            <th className="text-left px-4 py-3 font-medium text-gray-600">Tarih</th>
            <th className="text-right px-4 py-3 font-medium text-gray-600">İşlem</th>
          </tr></thead>
          <tbody>
            {posts.map(p => (
              <tr key={p.id} className="border-b hover:bg-gray-50">
                <td className="px-4 py-3 font-medium">{p.title}</td>
                <td className="px-4 py-3 text-center">
                  <button onClick={() => togglePublish(p.id, p.is_published)} className={`inline-flex items-center gap-1 text-xs px-2 py-1 rounded-full ${p.is_published ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-500'}`}>
                    {p.is_published ? <><Eye size={12} /> Yayında</> : <><EyeOff size={12} /> Taslak</>}
                  </button>
                </td>
                <td className="px-4 py-3 text-gray-400 text-xs">{formatDate(p.created_at)}</td>
                <td className="px-4 py-3 text-right">
                  <button onClick={() => setEditing({...p})} className="text-blue-600 p-1"><Edit size={16} /></button>
                  <button onClick={() => handleDelete(p.id)} className="text-red-600 p-1 ml-1"><Trash2 size={16} /></button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {posts.length === 0 && <p className="text-center text-gray-400 py-8">Henüz blog yazısı yok.</p>}
      </div>
    </div>
  )
}

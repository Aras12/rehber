'use client'
import { useState, useRef } from 'react'
import { createClient } from '@/lib/supabase/client'
import { Upload, X, Image as ImageIcon } from 'lucide-react'

interface Props {
  value: string | null
  onChange: (url: string | null) => void
  folder?: string
  label?: string
}

export default function ImageUpload({ value, onChange, folder = 'uploads', label = 'Görsel' }: Props) {
  const [uploading, setUploading] = useState(false)
  const [preview, setPreview] = useState<string | null>(value)
  const fileRef = useRef<HTMLInputElement>(null)
  const supabase = createClient()

  const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return

    setUploading(true)
    const ext = file.name.split('.').pop()
    const fileName = `${folder}/${Date.now()}-${Math.random().toString(36).slice(2)}.${ext}`

    const { data, error } = await supabase.storage.from('img').upload(fileName, file, {
      cacheControl: '3600',
      upsert: false,
    })

    if (error) {
      alert('Yükleme hatası: ' + error.message)
      setUploading(false)
      return
    }

    const { data: { publicUrl } } = supabase.storage.from('img').getPublicUrl(data.path)
    setPreview(publicUrl)
    onChange(publicUrl)
    setUploading(false)
  }

  const handleRemove = () => {
    setPreview(null)
    onChange(null)
    if (fileRef.current) fileRef.current.value = ''
  }

  return (
    <div>
      <label className="block text-sm font-medium text-gray-700 mb-1">{label}</label>
      {preview ? (
        <div className="relative inline-block">
          <img src={preview} alt="" className="w-full max-w-xs h-32 object-cover rounded-lg border" />
          <button
            type="button"
            onClick={handleRemove}
            className="absolute -top-2 -right-2 bg-red-500 text-white rounded-full p-1 hover:bg-red-600"
          >
            <X size={14} />
          </button>
        </div>
      ) : (
        <div
          onClick={() => fileRef.current?.click()}
          className="border-2 border-dashed border-gray-300 rounded-lg p-6 text-center cursor-pointer hover:border-blue-400 hover:bg-blue-50 transition-colors"
        >
          {uploading ? (
            <div className="flex flex-col items-center text-gray-400">
              <div className="animate-spin w-8 h-8 border-2 border-blue-500 border-t-transparent rounded-full mb-2" />
              <span className="text-sm">Yükleniyor...</span>
            </div>
          ) : (
            <div className="flex flex-col items-center text-gray-400">
              <Upload size={24} className="mb-2" />
              <span className="text-sm">Görsel Yükle</span>
              <span className="text-xs mt-1">PNG, JPG, WEBP</span>
            </div>
          )}
        </div>
      )}
      <input
        ref={fileRef}
        type="file"
        accept="image/*"
        onChange={handleUpload}
        className="hidden"
      />
    </div>
  )
}

'use client'
import { useState, useEffect } from 'react'
import { createClient } from '@/lib/supabase/client'
import { Heart } from 'lucide-react'

export default function FavoriteButton({ businessId }: { businessId: number }) {
  const [isFav, setIsFav] = useState(false)
  const [user, setUser] = useState<any>(null)
  const supabase = createClient()

  useEffect(() => {
    supabase.auth.getUser().then(({ data: { user } }) => {
      setUser(user)
      if (user) {
        supabase.from('favorites').select('id').eq('user_id', user.id).eq('business_id', businessId).single()
          .then(({ data }) => setIsFav(!!data))
      }
    })
  }, [businessId])

  const toggle = async () => {
    if (!user) return
    if (isFav) {
      await supabase.from('favorites').delete().eq('user_id', user.id).eq('business_id', businessId)
      setIsFav(false)
    } else {
      await supabase.from('favorites').insert({ user_id: user.id, business_id: businessId })
      setIsFav(true)
    }
  }

  if (!user) return null

  return (
    <button onClick={toggle} className="p-2 hover:bg-gray-100 rounded-full" title={isFav ? 'Favorilerden çıkar' : 'Favorilere ekle'}>
      <Heart size={22} className={isFav ? 'text-red-500 fill-red-500' : 'text-gray-400'} />
    </button>
  )
}

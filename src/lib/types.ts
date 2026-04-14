export interface Profile {
  id: string
  email: string
  full_name: string | null
  phone: string | null
  avatar_url: string | null
  role: 'customer' | 'business' | 'admin'
  is_approved: boolean
  is_active: boolean
  created_at: string
  updated_at: string
}

export interface Category {
  id: number
  name: string
  slug: string
  description: string | null
  icon: string | null
  image_url: string | null
  meta_title: string | null
  meta_description: string | null
  long_description: string | null
  og_image: string | null
  sort_order: number
  is_active: boolean
  created_at: string
}

export interface Subcategory {
  id: number
  category_id: number
  name: string
  slug: string
  sort_order: number
  is_active: boolean
  created_at: string
}

export interface City {
  id: number
  name: string
  slug: string
  meta_title: string | null
  meta_description: string | null
  description: string | null
  og_image: string | null
  is_active: boolean
  sort_order: number
}

export interface District {
  id: number
  city_id: number
  name: string
  slug: string
  meta_title: string | null
  meta_description: string | null
  is_active: boolean
  sort_order: number
}

export interface Business {
  id: number
  user_id: string
  category_id: number | null
  subcategory_id: number | null
  city_id: number | null
  district_id: number | null
  name: string
  slug: string
  description: string | null
  short_description: string | null
  logo_url: string | null
  cover_url: string | null
  phone: string | null
  phone2: string | null
  email: string | null
  website: string | null
  address: string | null
  map_embed: string | null
  latitude: number | null
  longitude: number | null
  facebook: string | null
  instagram: string | null
  twitter: string | null
  youtube: string | null
  linkedin: string | null
  whatsapp: string | null
  tax_number: string | null
  tax_office: string | null
  founded_year: number | null
  employee_count: string | null
  is_approved: boolean
  is_featured: boolean
  is_premium: boolean
  premium_order: number
  premium_expires_at: string | null
  premium_note: string | null
  is_active: boolean
  view_count: number
  avg_rating: number
  review_count: number
  meta_title: string | null
  meta_description: string | null
  created_at: string
  updated_at: string
  // Joined fields
  category?: Category
  city?: City
  district?: District
  subcategory?: Subcategory
}

export interface BusinessHours {
  id: number
  business_id: number
  day_of_week: number
  open_time: string | null
  close_time: string | null
  is_closed: boolean
}

export interface BusinessGallery {
  id: number
  business_id: number
  image_url: string
  caption: string | null
  sort_order: number
  created_at: string
}

export interface Review {
  id: number
  business_id: number
  user_id: string
  rating: number
  comment: string | null
  is_approved: boolean
  is_active: boolean
  created_at: string
  updated_at: string
  // Joined
  profile?: Profile
  business?: Business
  replies?: ReviewReply[]
}

export interface ReviewReply {
  id: number
  review_id: number
  user_id: string
  reply: string
  created_at: string
  profile?: Profile
}

export interface Message {
  id: number
  business_id: number
  sender_id: string
  subject: string | null
  content: string
  is_read: boolean
  created_at: string
  // Joined
  sender?: Profile
  business?: Business
  replies?: MessageReply[]
}

export interface MessageReply {
  id: number
  message_id: number
  sender_id: string
  content: string
  is_read: boolean
  created_at: string
  sender?: Profile
}

export interface Favorite {
  id: number
  user_id: string
  business_id: number
  created_at: string
  business?: Business
}

export interface BlogPost {
  id: number
  title: string
  slug: string
  content: string | null
  excerpt: string | null
  image_url: string | null
  meta_title: string | null
  meta_description: string | null
  is_published: boolean
  created_at: string
  updated_at: string
}

export interface Slider {
  id: number
  title: string | null
  description: string | null
  image_url: string
  link: string | null
  button_text: string | null
  sort_order: number
  is_active: boolean
  created_at: string
}

export interface PageSeo {
  id: number
  page_key: string
  page_title: string | null
  meta_title: string | null
  meta_description: string | null
  canonical_url: string | null
  og_image: string | null
  created_at: string
  updated_at: string
}

export interface DynamicPageSeo {
  id: number
  category_id: number | null
  city_id: number | null
  district_id: number | null
  meta_title: string | null
  meta_description: string | null
  page_content: string | null
  og_image: string | null
  created_at: string
  updated_at: string
  category?: Category
  city?: City
  district?: District
}

export interface SiteSettings {
  id: number
  site_name: string
  site_description: string | null
  logo_url: string | null
  favicon_url: string | null
  phone: string | null
  phone2: string | null
  email: string | null
  address: string | null
  facebook: string | null
  instagram: string | null
  twitter: string | null
  youtube: string | null
  whatsapp: string | null
  google_verification: string | null
  yandex_verification: string | null
  bing_verification: string | null
  google_analytics: string | null
  footer_text: string | null
  topbar_text: string | null
  og_image: string | null
  schema_type: string | null
  homepage_premium_title: string | null
  homepage_premium_count: number
  updated_at: string
}

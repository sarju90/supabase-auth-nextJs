// Database types for Supabase tables

export interface Profile {
  id: string
  email: string | null
  full_name: string | null
  phone_number: string | null
  avatar_url: string | null
  bio: string | null
  profile_completed: boolean
  role: 'user' | 'admin'
  is_active: boolean
  auth_provider?: string
  created_at: string
  updated_at: string
}

export interface AdminProfile extends Profile {
  is_email_verified: boolean
}

export interface ProfileUpdate {
  full_name?: string
  phone_number?: string
  avatar_url?: string
  bio?: string
  profile_completed?: boolean
  role?: 'user' | 'admin'
  is_active?: boolean
}

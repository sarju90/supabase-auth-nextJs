import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'

export async function requireUser() {
  const supabase = await createClient()

  // 1. Check Auth (Session)
  const { data: { user }, error: authError } = await supabase.auth.getUser()

  if (authError || !user) {
    redirect('/login')
  }

  // 2. Refresh Auth & Check Profile Status
  const { data: profile, error: profileError } = await supabase
    .from('profiles')
    .select('profile_completed, is_active, role')
    .eq('id', user.id)
    .single()

  // If profile doesn't exist yet (e.g. race condition), we just return the user 
  // and let the client-side hook handle creation, OR we could handle it here.
  // Ideally, we let the client hook handle creation if it's missing to avoid double logic.
  if (!profile) {
    return { user, profile: null }
  }

  // 3. Check Active Status
  // If inactive, force redirect to /account-inactive
  if (profile.is_active === false) {
    redirect('/account-inactive')
  }

  // 4. Check Profile Completion
  // If incomplete, force redirect to /complete-profile
  if (!profile.profile_completed) {
    redirect('/complete-profile')
  }

  return { user, profile }
}

// Special check for the "Account Inactive" page
// If they are actually ACTIVE, send them back to dashboard
export async function checkInactivePage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  
  if (!user) redirect('/login')

  const { data: profile } = await supabase
    .from('profiles')
    .select('is_active')
    .eq('id', user.id)
    .single()

  if (profile?.is_active === true) {
    redirect('/dashboard')
  }
}

// Special check to protect Admin routes
export async function requireAdmin() {
  const { user, profile } = await requireUser()

  if (profile?.role !== 'admin') {
    redirect('/dashboard')
  }

  return { user, profile }
}

export async function requireGuest() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (user) {
    redirect('/dashboard')
  }
}

'use client'

import { useEffect, useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import { Profile, ProfileUpdate } from '@/lib/types/database'

export function useProfile(userId: string | undefined) {
  const [profile, setProfile] = useState<Profile | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const supabase = createClient()

  useEffect(() => {
    if (!userId) {
      setLoading(false)
      return
    }

    fetchProfile()
  }, [userId])

  const fetchProfile = async () => {
    if (!userId) return

    try {
      setLoading(true)
      const { data, error } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', userId)
        .single()

      if (error) {
        // If profile doesn't exist (PGRST116), try to create it
        if (error.code === 'PGRST116') {
          console.log('Profile missing, attempting to create...')
          // Get user metadata to prepopulate
          const { data: { user } } = await supabase.auth.getUser()
          
          if (user) {
            const { data: newProfile, error: createError } = await supabase
              .from('profiles')
              .insert({
                id: userId,
                email: user.email,
                full_name: user.user_metadata?.full_name || user.user_metadata?.name || '',
                // Do not send role/is_active, let DB defaults handle it to avoid RLS violation
                auth_provider: user.app_metadata?.provider || 'email',
                profile_completed: false
              })
              .select()
              .single()

            if (createError) {
               console.error('Failed to auto-create profile:', createError)
               throw createError
            }
            
            setProfile(newProfile)
            return
          }
        }
        
        console.error('Supabase fetch error:', error)
        throw new Error(error.message)
      }
      setProfile(data)
    } catch (err: any) {
      console.error('Error fetching profile:', err)
      const message = err.message || (typeof err === 'object' ? JSON.stringify(err) : 'Failed to fetch profile')
      setError(message)
    } finally {
      setLoading(false)
    }
  }

  const updateProfile = async (updates: ProfileUpdate) => {
    if (!userId) {
      setError('No user ID provided')
      return { data: null, error: new Error('No user ID') }
    }

    try {
      setLoading(true)
      setError(null)

      const { data, error } = await supabase
        .from('profiles')
        .update(updates)
        .eq('id', userId)
        .select()
        .single()

      if (error) {
        // Handle specific RLS failure (PGRST116: 0 rows returned)
        if (error.code === 'PGRST116') {
          const msg = 'Unable to update profile. Your account may be inactive or you do not have permission.'
          setError(msg)
          return { data: null, error: new Error(msg) }
        }

        console.error('Supabase update error:', error)
        throw new Error(error.message)
      }
      
      setProfile(data)
      return { data, error: null }
    } catch (err: any) {
      // Check for same error structure if it comes through exception
      if (err.code === 'PGRST116' || err.message?.includes('single JSON object')) {
         const msg = 'Unable to update profile. Your account may be inactive or you do not have permission.'
         setError(msg)
         return { data: null, error: new Error(msg) }
      }

      const errorMessage = err.message || 'Failed to update profile'
      console.error('Error updating profile:', err)
      setError(errorMessage)
      return { data: null, error: new Error(errorMessage) }
    } finally {
      setLoading(false)
    }
  }

  const createProfile = async (profileData: Partial<Profile>) => {
    if (!userId) {
      setError('No user ID provided')
      return { data: null, error: new Error('No user ID') }
    }

    try {
      setLoading(true)
      setError(null)

      const { data, error } = await supabase
        .from('profiles')
        .insert({
          id: userId,
          ...profileData,
        })
        .select()
        .single()

      if (error) throw error
      
      setProfile(data)
      return { data, error: null }
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to create profile'
      console.error('Error creating profile:', err)
      setError(errorMessage)
      return { data: null, error: err as Error }
    } finally {
      setLoading(false)
    }
  }

  return {
    profile,
    loading,
    error,
    updateProfile,
    createProfile,
    refetch: fetchProfile,
  }
}

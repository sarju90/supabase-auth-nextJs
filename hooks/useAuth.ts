'use client'

import { useEffect, useState } from 'react'
import { User, Session, AuthError } from '@supabase/supabase-js'
import { createClient } from '@/lib/supabase/client'

export function useAuth() {
  const [user, setUser] = useState<User | null>(null)
  const [session, setSession] = useState<Session | null>(null)
  const [loading, setLoading] = useState(true)
  const supabase = createClient()

  useEffect(() => {
    // Get initial session
    supabase.auth.getSession().then(({ data: { session } }) => {
      setSession(session)
      setUser(session?.user ?? null)
      setLoading(false)
    })

    // Listen for auth changes
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      setSession(session)
      setUser(session?.user ?? null)
      setLoading(false)
    })

    return () => subscription.unsubscribe()
  }, [])

  return { user, session, loading, supabase }
}

export function useSignIn() {
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const supabase = createClient()

  const signInWithEmail = async (email: string, password: string) => {
    setLoading(true)
    setError(null)
    
    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password,
    })

    setLoading(false)
    if (error) {
      setError(error.message)
      return { data: null, error }
    }
    return { data, error: null }
  }

  const signInWithGoogle = async () => {
    setLoading(true)
    setError(null)
    
    try {
      const { data, error } = await supabase.auth.signInWithOAuth({
        provider: 'google',
        options: {
          redirectTo: `${window.location.origin}/auth/callback`,
          queryParams: {
            access_type: 'offline',
            prompt: 'consent',
          },
          scopes: 'email profile',
        },
      })

      if (error) {
        console.error('Google OAuth error:', error)
        setError(error.message)
        setLoading(false)
        return { data: null, error }
      }
      
      // Note: loading state will be reset when user returns from OAuth
      return { data, error: null }
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'An unexpected error occurred'
      console.error('Google sign-in error:', err)
      setError(errorMessage)
      setLoading(false)
      return { data: null, error: { message: errorMessage } as AuthError }
    }
  }

  return { signInWithEmail, signInWithGoogle, loading, error }
}

export function useSignUp() {
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const supabase = createClient()

  const signUpWithEmail = async (email: string, password: string, metadata?: Record<string, any>) => {
    setLoading(true)
    setError(null)
    
    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: metadata,
      },
    })

    setLoading(false)
    if (error) {
      setError(error.message)
      return { data: null, error }
    }
    return { data, error: null }
  }

  return { signUpWithEmail, loading, error }
}

export function useSignOut() {
  const [loading, setLoading] = useState(false)
  const supabase = createClient()

  const signOut = async () => {
    setLoading(true)
    await supabase.auth.signOut()
    setLoading(false)
  }

  return { signOut, loading }
}

export function useResetPassword() {
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const supabase = createClient()

  const resetPassword = async (email: string) => {
    setLoading(true)
    setError(null)
    
    const { data, error } = await supabase.auth.resetPasswordForEmail(email, {
      redirectTo: `${window.location.origin}/auth/reset-password`,
    })

    setLoading(false)
    if (error) {
      setError(error.message)
      return { data: null, error }
    }
    return { data, error: null }
  }

  const updatePassword = async (newPassword: string) => {
    setLoading(true)
    setError(null)
    
    const { data, error } = await supabase.auth.updateUser({
      password: newPassword,
    })

    setLoading(false)
    if (error) {
      setError(error.message)
      return { data: null, error }
    }
    return { data, error: null }
  }

  return { resetPassword, updatePassword, loading, error }
}

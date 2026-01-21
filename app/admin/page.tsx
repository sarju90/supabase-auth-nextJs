'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { useAuth } from '@/hooks/useAuth'
import { createClient } from '@/lib/supabase/client'
import { Profile } from '@/lib/types/database'
import { Button } from '@/components/ui/Button'
import { Card } from '@/components/ui/Card'
import Link from 'next/link'

export default function AdminDashboardPage() {
  const { user, loading: authLoading } = useAuth()
  const router = useRouter()
  const supabase = createClient()
  
  const [profiles, setProfiles] = useState<any[]>([]) // Using any[] to handle extra fields like is_email_verified
  const [loading, setLoading] = useState(true)
  const [updateLoading, setUpdateLoading] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [currentUserProfile, setCurrentUserProfile] = useState<Profile | null>(null)

  useEffect(() => {
    fetchData()
  }, [user])

  const fetchData = async () => {
    if (!user) return

    try {
      setLoading(true)
      
      // 1. Get current user's profile
      const { data: currentProfile, error: profileError } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', user.id)
        .single()
      
      if (profileError) throw profileError
      setCurrentUserProfile(currentProfile)

      if (currentProfile.role !== 'admin') {
        router.push('/dashboard')
        return
      }

      // 2. Fetch all profiles using RPC function to get email status
      // We use the RPC function we created to get auth.users data safely
      const { data: allProfiles, error: fetchError } = await supabase
        .rpc('get_full_user_profiles')
      
      if (fetchError) throw fetchError
      setProfiles(allProfiles || [])
      
    } catch (err) {
      console.error('Error fetching admin data:', err)
      setError('Failed to load users')
    } finally {
      setLoading(false)
    }
  }

  const toggleUserStatus = async (userId: string, currentStatus: boolean, targetRole: string) => {
    // Prevent deactivating other admins
    if (targetRole === 'admin' && userId !== user?.id) {
      alert('You cannot change the status of another administrator.')
      return
    }

    try {
      setUpdateLoading(userId)
      const { error } = await supabase
        .from('profiles')
        .update({ is_active: !currentStatus })
        .eq('id', userId)
      
      if (error) {
         console.error('Supabase update error:', error)
         throw new Error(error.message)
      }
      
      // Update local state
      setProfiles(profiles.map(p => 
        p.id === userId ? { ...p, is_active: !currentStatus } : p
      ))
      
    } catch (err: any) {
      console.error('Error updating user status:', err)
      const message = err.message || 'Failed to update user status'
      alert(message)
    } finally {
      setUpdateLoading(null)
    }
  }

  if (authLoading || loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-white"></div>
      </div>
    )
  }

  if (!currentUserProfile || currentUserProfile.role !== 'admin') {
    return null
  }

  return (
    <div className="min-h-screen p-4">
      <div className="max-w-7xl mx-auto animate-fade-in">
        <div className="flex items-center justify-between mb-8">
          <div>
            <Link 
              href="/dashboard"
              className="text-white/60 hover:text-white flex items-center gap-2 mb-2 transition-colors"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
              </svg>
              Back to Dashboard
            </Link>
            <h1 className="text-4xl font-bold text-white">Admin Dashboard</h1>
            <p className="text-white/70">Manage users and permissions</p>
          </div>
        </div>

        {error && (
          <div className="bg-red-500/20 border border-red-500/50 text-white px-4 py-3 rounded-lg mb-6">
            {error}
          </div>
        )}

        <div className="grid gap-6">
          <Card className="overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left">
                <thead>
                  <tr className="border-b border-white/10">
                    <th className="p-4 text-white/60 font-medium">User</th>
                    <th className="p-4 text-white/60 font-medium">Provider</th>
                    <th className="p-4 text-white/60 font-medium">Verified</th>
                    <th className="p-4 text-white/60 font-medium">Role</th>
                    <th className="p-4 text-white/60 font-medium">Status</th>
                    <th className="p-4 text-white/60 font-medium">Joined</th>
                    <th className="p-4 text-white/60 font-medium text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/5">
                  {profiles.map((profile) => (
                    <tr key={profile.id} className="hover:bg-white/5 transition-colors">
                      <td className="p-4">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 rounded-full bg-white/10 flex items-center justify-center overflow-hidden">
                            {profile.avatar_url ? (
                              <img src={profile.avatar_url} alt="" className="w-full h-full object-cover" />
                            ) : (
                              <span className="text-white font-bold">
                                {(profile.full_name || profile.email || '?').charAt(0).toUpperCase()}
                              </span>
                            )}
                          </div>
                          <div>
                            <div className="font-medium text-white">
                              {profile.full_name || 'No Name'}
                              {profile.id === user?.id && (
                                <span className="ml-2 text-xs bg-blue-500/20 text-blue-300 px-2 py-0.5 rounded-full">You</span>
                              )}
                            </div>
                            <div className="text-sm text-white/60">{profile.email}</div>
                          </div>
                        </div>
                      </td>
                      <td className="p-4">
                        <div className="flex items-center gap-2">
                           {profile.auth_provider === 'google' ? (
                             <>
                               <svg className="w-4 h-4 text-white" viewBox="0 0 24 24">
                                 <path fill="currentColor" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" />
                                 <path fill="currentColor" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
                                 <path fill="currentColor" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" />
                                 <path fill="currentColor" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" />
                               </svg>
                               <span className="text-white/80 text-sm">Google</span>
                             </>
                           ) : (
                             <>
                               <svg className="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                                </svg>
                               <span className="text-white/80 text-sm">Email</span>
                             </>
                           )}
                        </div>
                      </td>
                      <td className="p-4">
                        {profile.is_email_verified ? (
                          <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-green-500/20 text-green-400">Verified</span>
                        ) : (
                          <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-yellow-500/20 text-yellow-400">Pending</span>
                        )}
                      </td>
                      <td className="p-4">
                        <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                          profile.role === 'admin' 
                            ? 'bg-purple-500/20 text-purple-300' 
                            : 'bg-white/10 text-white/70'
                        }`}>
                          {profile.role}
                        </span>
                      </td>
                      <td className="p-4">
                        <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                          profile.is_active 
                            ? 'bg-green-500/20 text-green-400' 
                            : 'bg-red-500/20 text-red-400'
                        }`}>
                          {profile.is_active ? 'Active' : 'Inactive'}
                        </span>
                      </td>
                      <td className="p-4 text-sm text-white/60">
                        {new Date(profile.created_at).toLocaleDateString()}
                      </td>
                      <td className="p-4 text-right">
                        {profile.id !== user?.id && profile.role !== 'admin' && (
                          <Button 
                            size="sm"
                            variant={profile.is_active ? 'outline' : 'primary'}
                            onClick={() => toggleUserStatus(profile.id, profile.is_active, profile.role)}
                            isLoading={updateLoading === profile.id}
                            className={profile.is_active ? 'border-red-500/50 text-red-400 hover:bg-red-500/10' : ''}
                          >
                            {profile.is_active ? 'Deactivate' : 'Activate'}
                          </Button>
                        )}
                        {profile.role === 'admin' && profile.id !== user?.id && (
                           <span className="text-xs text-white/30 italic">Cannot edit admin</span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            
            {profiles.length === 0 && !loading && (
               <div className="p-8 text-center text-white/40">No users found.</div>
            )}
          </Card>
        </div>
      </div>
    </div>
  )
}

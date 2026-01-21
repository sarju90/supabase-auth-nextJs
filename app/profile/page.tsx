'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { useAuth, useSignOut } from '@/hooks/useAuth'
import { useProfile } from '@/hooks/useProfile'
import { Button } from '@/components/ui/Button'
import { Input } from '@/components/ui/Input'
import { Card } from '@/components/ui/Card'
import Link from 'next/link'

export default function ProfilePage() {
  const { user } = useAuth()
  const { profile, loading: profileLoading, updateProfile, refetch } = useProfile(user?.id)
  const { signOut, loading: signOutLoading } = useSignOut()
  const router = useRouter()

  const [isEditing, setIsEditing] = useState(false)
  const [formData, setFormData] = useState({
    fullName: '',
    phoneNumber: '',
    bio: ''
  })
  const [loading, setLoading] = useState(false)
  const [message, setMessage] = useState<{ type: 'success' | 'error', text: string } | null>(null)

  useEffect(() => {
    if (profile) {
      setFormData({
        fullName: profile.full_name || '',
        phoneNumber: profile.phone_number || '',
        bio: profile.bio || ''
      })
    }
  }, [profile])

  const handleSignOut = async () => {
    await signOut()
    router.push('/login')
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setMessage(null)
    setLoading(true)

    const { error: updateError } = await updateProfile({
      full_name: formData.fullName,
      phone_number: formData.phoneNumber,
      bio: formData.bio
    })

    if (updateError) {
      setMessage({ type: 'error', text: updateError.message })
    } else {
      setMessage({ type: 'success', text: 'Profile updated successfully!' })
      setIsEditing(false)
      refetch()
    }
    setLoading(false)
  }

  if (profileLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center p-4">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-white"></div>
      </div>
    )
  }

  return (
    <div className="min-h-screen p-4">
      <div className="max-w-4xl mx-auto animate-fade-in">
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
            <h1 className="text-4xl font-bold text-white">My Profile</h1>
          </div>
          <Button
            variant="outline"
            onClick={handleSignOut}
            isLoading={signOutLoading}
          >
            Sign Out
          </Button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {/* Profile Overview Card */}
          <Card className="md:col-span-1 h-fit">
            <div className="flex flex-col items-center text-center">
              <div className="w-32 h-32 rounded-full bg-gradient-to-r from-blue-500 to-purple-500 p-[2px] mb-4">
                <div className="w-full h-full rounded-full bg-black/50 backdrop-blur-sm flex items-center justify-center overflow-hidden">
                  {profile?.avatar_url ? (
                    <img 
                      src={profile.avatar_url} 
                      alt="Avatar" 
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <span className="text-4xl font-bold text-white">
                      {profile?.full_name?.charAt(0).toUpperCase() || user?.email?.charAt(0).toUpperCase()}
                    </span>
                  )}
                </div>
              </div>
              <h2 className="text-2xl font-bold text-white mb-1">
                {profile?.full_name || 'User'}
              </h2>
              <p className="text-white/60 text-sm mb-4">{user?.email}</p>
              
              <div className="w-full pt-4 border-t border-white/10 mt-4 space-y-3">
                <div className="flex justify-between items-center text-sm">
                  <span className="text-white/60">Status</span>
                  <span className="text-green-400 font-medium">Active</span>
                </div>
                <div className="flex justify-between items-center text-sm">
                  <span className="text-white/60">Verified</span>
                  <span className={user?.email_confirmed_at ? "text-green-400 font-medium" : "text-yellow-400 font-medium"}>
                    {user?.email_confirmed_at ? "Yes" : "No"}
                  </span>
                </div>
                <div className="flex justify-between items-center text-sm">
                  <span className="text-white/60">Member since</span>
                  <span className="text-white">
                    {new Date(user?.created_at || '').toLocaleDateString()}
                  </span>
                </div>
              </div>
            </div>
          </Card>

          {/* Profile Details/Edit Form */}
          <Card className="md:col-span-2">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-xl font-bold text-white">Profile Details</h3>
              <Button
                variant={isEditing ? 'ghost' : 'secondary'}
                size="sm"
                onClick={() => {
                  if (isEditing) {
                    // Reset form on cancel
                    if (profile) {
                      setFormData({
                        fullName: profile.full_name || '',
                        phoneNumber: profile.phone_number || '',
                        bio: profile.bio || ''
                      })
                    }
                  }
                  setIsEditing(!isEditing)
                  setMessage(null)
                }}
              >
                {isEditing ? 'Cancel' : 'Edit Profile'}
              </Button>
            </div>

            {message && (
              <div className={`p-4 rounded-lg mb-6 ${
                message.type === 'success' 
                  ? 'bg-green-500/20 border border-green-500/50 text-green-200' 
                  : 'bg-red-500/20 border border-red-500/50 text-red-200'
              }`}>
                {message.text}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <Input
                    label="Full Name"
                    value={formData.fullName}
                    onChange={(e) => setFormData({ ...formData, fullName: e.target.value })}
                    disabled={!isEditing}
                    placeholder="Enter full name"
                  />
                </div>
                <div>
                  <Input
                    label="Phone Number"
                    value={formData.phoneNumber}
                    onChange={(e) => setFormData({ ...formData, phoneNumber: e.target.value })}
                    disabled={!isEditing}
                    placeholder="Enter phone number"
                  />
                </div>
              </div>

              <div>
                <Input
                  label="Email"
                  value={user?.email || ''}
                  disabled={true}
                  placeholder="Email address"
                  className="opacity-70 cursor-not-allowed"
                />
                <p className="text-xs text-white/40 mt-1">Email cannot be changed</p>
              </div>

              <div>
                <label className="block text-sm font-medium text-white/80 mb-2">
                  Bio
                </label>
                <textarea
                  className={`w-full px-4 py-3 bg-white/5 border border-white/10 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-white placeholder-white/40 outline-none transition-all resize-none ${
                    !isEditing ? 'opacity-70 cursor-not-allowed' : ''
                  }`}
                  rows={4}
                  value={formData.bio}
                  onChange={(e) => setFormData({ ...formData, bio: e.target.value })}
                  disabled={!isEditing}
                  placeholder="Tell us about yourself..."
                />
              </div>

              {isEditing && (
                <div className="flex justify-end pt-4 border-t border-white/10">
                  <Button
                    type="submit"
                    variant="primary"
                    isLoading={loading}
                    className="min-w-[120px]"
                  >
                    Save Changes
                  </Button>
                </div>
              )}
            </form>
          </Card>
        </div>
      </div>
    </div>
  )
}

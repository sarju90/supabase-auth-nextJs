'use client'

import { useSignOut } from '@/hooks/useAuth'
import { Button } from '@/components/ui/Button'
import { Card } from '@/components/ui/Card'
import { useRouter } from 'next/navigation'

export default function AccountInactivePage() {
  const { signOut, loading } = useSignOut()
  const router = useRouter()

  const handleSignOut = async () => {
    await signOut()
    router.push('/login')
  }

  return (
    <div className="min-h-screen flex items-center justify-center p-4">
      <div className="w-full max-w-md animate-fade-in">
        <Card className="text-center">
          <div className="mb-6 flex justify-center">
            <div className="bg-red-500/20 p-4 rounded-full">
              <svg className="w-12 h-12 text-red-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
              </svg>
            </div>
          </div>
          
          <h1 className="text-3xl font-bold text-white mb-4">Account Deactivated</h1>
          
          <p className="text-white/70 mb-8 leading-relaxed">
            Your account is currently inactive. You have been logged out essentially, but to switch accounts you can click below.
            <br />
            Please contact an administrator to reactivate your account.
          </p>

          <Button
            variant="outline"
            className="w-full"
            onClick={handleSignOut}
            isLoading={loading}
          >
            Sign Out & Return to Login
          </Button>
        </Card>
      </div>
    </div>
  )
}

'use client'

import { GoogleLogin } from '@react-oauth/google'
import { useState } from 'react'

interface SignInButtonProps {
  onLoginSuccess?: () => void
}

type CredentialResponse = {
  credential?: string
  clientId?: string
  select_by?: string
}

export default function SignInButton({ onLoginSuccess }: SignInButtonProps) {
  const [isLoading, setIsLoading] = useState(false)

  const handleSuccess = async (credentialResponse: CredentialResponse) => {
    setIsLoading(true)
    try {
      const id_token = credentialResponse?.credential
      if (!id_token) throw new Error('No credential received')

      const signInResponse = await fetch('/api/signin', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id_token }),
      })

      if (!signInResponse.ok) {
        const errData = await signInResponse.json()
        throw new Error(errData.error || 'Sign-in failed')
      }

      onLoginSuccess?.()
    } catch (err) {
      console.error('Sign in error:', err)
      alert('Login gagal. Silakan coba lagi.')
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="flex flex-col items-center gap-4 w-full max-w-xs mx-auto">
      
      {/* Google Button dengan Loading State */}
      <div className="relative w-full">
        {isLoading ? (
          // Loading State - Replace Google Button
          <button 
            disabled
            className="w-full py-3 px-4 bg-gray-100 border border-gray-300 rounded-lg shadow-sm transition-all duration-200 flex items-center justify-center gap-3 cursor-not-allowed"
          >
            <div className="flex items-center justify-center gap-3">
              <div className="w-6 h-6 border-3 border-gray-400 border-t-blue-500 rounded-full animate-spin" />
            </div>
          </button>
        ) : (
          // Normal Google Button
          <GoogleLogin
            onSuccess={handleSuccess}
            onError={() => console.error('Google Login Failed')}
            useOneTap={false}
            shape="rectangular"
            size="large"
            width="100%"
            text="continue_with"
            theme="filled_blue"
            logo_alignment="center"
          />
        )}
      </div>

      {/* Loading Indicator di bawah button */}
      {isLoading && (
        <div className="flex items-center justify-center gap-2 animate-pulse">
          <div className="flex space-x-1">
            <div className="w-2 h-2 bg-blue-500 rounded-full animate-bounce" style={{ animationDelay: '0ms' }}></div>
            <div className="w-2 h-2 bg-blue-500 rounded-full animate-bounce" style={{ animationDelay: '150ms' }}></div>
            <div className="w-2 h-2 bg-blue-500 rounded-full animate-bounce" style={{ animationDelay: '300ms' }}></div>
          </div>
        
        </div>
      )}


    </div>
  )
}
// /src/components/SignInButton.tsx
// 'use client';

// import { useRouter } from 'next/navigation';
// import { useState } from 'react';
// import { GoogleLogin } from '@react-oauth/google';

// export default function SignInButton() {
//   const router = useRouter();
//   const [isLoading, setIsLoading] = useState(false);

//   const handleSuccess = async (credentialResponse: any) => {
//     setIsLoading(true);
    
//     try {
//       console.log('Google auth success:', credentialResponse);

//       // credentialResponse.credential adalah id_token yang dibutuhkan backend
//       if (!credentialResponse.credential) {
//         throw new Error('No credential received from Google');
//       }

//       const signInResponse = await fetch('/api/signin', {
//         method: 'POST',
//         headers: {
//           'Content-Type': 'application/json',
//         },
//         body: JSON.stringify({ 
//           id_token: credentialResponse.credential  // Ini id_token, bukan access_token
//         }),
//       });

//       const data = await signInResponse.json();

//       if (signInResponse.ok) {
//         if (data.is_profile_complete) {
//           router.push('/dashboard');
//         } else {
//           router.push('/complete-profile');
//         }
//       } else {
//         console.error('Backend authentication failed:', data.error);
//         alert(`Authentication failed: ${data.error}`);
//       }
//     } catch (error) {
//       console.error('Sign in error:', error);
//       alert('Sign in error occurred. Please try again.');
//     } finally {
//       setIsLoading(false);
//     }
//   };

//   return (
//     <div className="flex flex-col items-center gap-4">
//       <GoogleLogin
//         onSuccess={handleSuccess}
//         onError={() => {
//           console.error('Google Login Failed');
//           setIsLoading(false);
//         }}
//         useOneTap={false}
//         shape="rectangular"
//         size="large"
//         width={250}
//         text="continue_with"
//       />
      
//       {isLoading && (
//         <div className="text-sm text-gray-500 flex items-center gap-2">
//           <div className="w-4 h-4 border-2 border-gray-300 border-t-blue-500 rounded-full animate-spin" />
//           Processing...
//         </div>
//       )}
//     </div>
//   );
// }

// /src/components/SignInButton.tsx
'use client'

import { GoogleLogin } from '@react-oauth/google'
import { useState } from 'react'

interface SignInButtonProps {
  onLoginSuccess?: () => void
}

export default function SignInButton({ onLoginSuccess }: SignInButtonProps) {
  const [isLoading, setIsLoading] = useState(false)

  const handleSuccess = async (credentialResponse: any) => {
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

      // ✅ Beri tahu parent bahwa login berhasil
      onLoginSuccess?.()

    } catch (err) {
      console.error('Sign in error:', err)
      alert('Login gagal. Silakan coba lagi.')
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="flex flex-col items-center gap-2">
      <GoogleLogin
        onSuccess={handleSuccess}
        onError={() => console.error('Google Login Failed')}
        useOneTap={false}
        shape="rectangular"
        size="large"
        width={250}
        text="continue_with"
      />

      {isLoading && (
        <div className="text-sm text-gray-500 flex items-center gap-2">
          <div className="w-4 h-4 border-2 border-gray-300 border-t-blue-500 rounded-full animate-spin" />
          Processing...
        </div>
      )}
    </div>
  )
}

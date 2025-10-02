'use client';

import { useEffect } from 'react';

export default function DebugPage() {
  useEffect(() => {
    console.log('🔧 Debug Info:');
    console.log('Google Client ID:', process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID);
    console.log('Client ID Length:', process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID?.length);
  }, []);

  return (
    <div className="min-h-screen bg-gray-100 p-8">
      <div className="max-w-md mx-auto bg-white p-6 rounded-lg shadow">
        <h1 className="text-2xl font-bold mb-4">Debug Information</h1>
        <div className="space-y-2">
          <p><strong>Google Client ID:</strong></p>
          <p className="text-sm bg-gray-100 p-2 rounded break-all">
            {process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID || 'Not set'}
          </p>
          <p><strong>Length:</strong> {process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID?.length} characters</p>
          <p><strong>Backend URL:</strong> {process.env.BACKEND_URL}</p>
        </div>
      </div>
    </div>
  );
}
'use client'

import { useState } from 'react'
import SignInButton from './SignInButton'

interface LoginRequiredModalProps {
  open: boolean
  onClose: () => void
  onLoginSuccess?: () => void
}

export default function LoginRequiredModal({ open, onClose, onLoginSuccess }: LoginRequiredModalProps) {
  if (!open) return null

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-2xl p-6 w-full max-w-md text-center shadow-xl">
        <h2 className="text-xl font-semibold mb-4">Login Diperlukan</h2>
        <p className="text-gray-600 mb-6">
          Kamu harus login dulu untuk mendaftarkan Rumah Sakit.
        </p>

        <SignInButton onLoginSuccess={onLoginSuccess} />

        <button
          onClick={onClose}
          className="mt-4 text-sm text-gray-500 hover:underline"
        >
          Tutup
        </button>
      </div>
    </div>
  )
}

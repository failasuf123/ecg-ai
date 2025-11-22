'use client'

import { useState } from 'react'
import { useHospitalInvitation } from '@/hooks/useHospitalInvitation'

interface CreateInvitationModalProps {
  isOpen: boolean
  onClose: () => void
  hospitalId: string
}

export default function CreateInvitationModal({ isOpen, onClose, hospitalId }: CreateInvitationModalProps) {
  const { createInvitation, loading } = useHospitalInvitation(hospitalId)
  const [email, setEmail] = useState('')
  const [role, setRole] = useState<'dokter' | 'perawat' | 'admin_rs'>('dokter')
  const [error, setError] = useState<string | null>(null)
  const [success, setSuccess] = useState<string | null>(null)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError(null)
    setSuccess(null)

    const result = await createInvitation({ email, role })
    
    if (result.success) {
      setSuccess('Invitation berhasil dikirim!')
      setEmail('')
      setRole('dokter')
      // Auto close setelah 2 detik
      setTimeout(() => {
        onClose()
        setSuccess(null)
      }, 2000)
    } else {
      setError(result.error || 'Terjadi kesalahan saat mengirim invitation')
    }
  }

  const handleClose = () => {
    setEmail('')
    setRole('dokter')
    setError(null)
    setSuccess(null)
    onClose()
  }

  if (!isOpen) return null

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg w-full max-w-md">
        <div className="flex justify-between items-center p-6 border-b">
          <h2 className="text-xl font-semibold">Undang Pengguna Baru</h2>
          <button
            onClick={handleClose}
            className="text-gray-500 hover:text-gray-700"
          >
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          {error && (
            <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded">
              {error}
            </div>
          )}

          {success && (
            <div className="bg-green-50 border border-green-200 text-green-700 px-4 py-3 rounded">
              {success}
            </div>
          )}

          <div>
            <label htmlFor="email" className="block text-sm font-medium text-gray-700 mb-1">
              Email Pengguna
            </label>
            <input
              type="email"
              id="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              placeholder="masukkan email pengguna"
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          <div>
            <label htmlFor="role" className="block text-sm font-medium text-gray-700 mb-1">
              Peran (Role)
            </label>
            <select
              id="role"
              value={role}
              onChange={(e) => setRole(e.target.value as 'dokter' | 'perawat' | 'admin_rs')}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="dokter">Dokter</option>
              <option value="perawat">Perawat</option>
              <option value="admin_rs">Admin Rumah Sakit</option>
            </select>
          </div>

          <div className="flex justify-end space-x-3 pt-4">
            <button
              type="button"
              onClick={handleClose}
              className="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-md hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              Batal
            </button>
            <button
              type="submit"
              disabled={loading}
              className="px-4 py-2 text-sm font-medium text-white bg-blue-600 border border-transparent rounded-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {loading ? 'Mengirim...' : 'Kirim Undangan'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
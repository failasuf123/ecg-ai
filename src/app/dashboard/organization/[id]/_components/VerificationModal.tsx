'use client'

import {  MdWarningAmber } from 'react-icons/md'

interface VerificationModalProps {
  isOpen: boolean
  onClose: () => void
}

export default function VerificationModal({ isOpen, onClose }: VerificationModalProps) {
  if (!isOpen) return null

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="bg-white w-full max-w-md rounded-xl shadow-2xl overflow-hidden scale-100 transform transition-all">
        <div className="p-6 text-center">
          <div className="w-16 h-16 bg-red-50 text-red-500 rounded-full flex items-center justify-center mx-auto mb-4">
            <MdWarningAmber size={32} />
          </div>
          
          <h3 className="text-lg font-bold text-gray-900 mb-2">
            Akses Dibatasi
          </h3>
          
          <p className="text-sm text-gray-600 mb-6">
            Mohon maaf, organisasi ini <strong>belum diverifikasi</strong>. Anda tidak dapat mengakses menu ini sampai status organisasi diaktifkan oleh Admin.
          </p>
          
          <div className="flex gap-3">
            <button
              onClick={onClose}
              className="w-full py-2.5 px-4 bg-gray-100 text-gray-700 font-medium rounded-lg hover:bg-gray-200 transition-colors"
            >
              Tutup
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
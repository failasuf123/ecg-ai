'use client'

import { useState } from 'react'
import { FaTimes, FaUser, FaUsers, FaArrowLeft, FaSearch, FaCheck, FaBuilding } from 'react-icons/fa'

interface TransactionModalProps {
  isOpen: boolean
  onClose: () => void
}

export default function TransactionModal({ isOpen, onClose }: TransactionModalProps) {
  const [step, setStep] = useState<'choose' | 'organization'>('choose')
  const [selected, setSelected] = useState<'individual' | string | null>(null)
  const [search, setSearch] = useState('')

  // Simulasi data organisasi
  const organizations = [
    { id: 'org1', name: 'RS Harapan Bunda', members: 24 },
    { id: 'org2', name: 'Klinik Sehat Selalu', members: 18 },
    { id: 'org3', name: 'Lab ECG Nusantara', members: 32 },
    { id: 'org4', name: 'Rumah Sakit Umum Daerah', members: 45 },
    { id: 'org5', name: 'Puskesmas Kota Baru', members: 12 },
  ]

  const filteredOrgs = organizations.filter(org =>
    org.name.toLowerCase().includes(search.toLowerCase())
  )

  const handleClose = () => {
    setStep('choose')
    setSelected(null)
    setSearch('')
    onClose()
  }

  const handleCreateTransaction = () => {
    console.log('Membuat transaksi untuk:', selected)
    handleClose()
  }

  if (!isOpen) return null

  return (
    <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50 p-4 backdrop-blur-sm">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md overflow-hidden animate-scaleIn">
        {/* Header */}
        <div className="flex justify-between items-center p-6 border-b border-gray-100 bg-gradient-to-r from-white to-gray-50/50">
          <div className="flex items-center gap-3">
            {step === 'organization' && (
              <button
                onClick={() => {
                  setStep('choose')
                  setSelected(null)
                }}
                className="p-2 hover:bg-gray-100 rounded-lg transition-all duration-200 group"
              >
                <FaArrowLeft className="w-4 h-4 text-gray-500 group-hover:text-gray-700" />
              </button>
            )}
            <div>
              <h2 className="text-xl font-bold text-gray-900">
                {step === 'choose' ? 'Buat Transaksi Baru' : 'Pilih Organisasi'}
              </h2>
              <p className="text-sm text-gray-500 mt-1">
                {step === 'choose' 
                  ? 'Pilih jenis transaksi yang ingin dibuat' 
                  : 'Pilih organisasi untuk transaksi ini'
                }
              </p>
            </div>
          </div>
          <button
            onClick={handleClose}
            className="p-2 hover:bg-gray-100 rounded-lg transition-all duration-200 group"
          >
            <FaTimes className="w-5 h-5 text-gray-500 group-hover:text-gray-700" />
          </button>
        </div>

        {/* Content */}
        <div className="p-6 space-y-6">
          {step === 'choose' ? (
            <div className="space-y-4">
              {/* Pilihan Individu */}
              <div
                onClick={() => setSelected('individual')}
                className={`relative p-6 border-2 rounded-xl cursor-pointer transition-all duration-300 group overflow-hidden ${
                  selected === 'individual'
                    ? 'border-blue-500 bg-blue-50/50 shadow-lg shadow-blue-100 scale-[1.02]'
                    : 'border-gray-200 hover:border-blue-300 hover:bg-gray-50/80 hover:shadow-md'
                }`}
              >
                <div className="flex items-center gap-4">
                  <div className={`p-3 rounded-lg transition-all duration-300 ${
                    selected === 'individual' 
                      ? 'bg-blue-500 text-white shadow-lg shadow-blue-200' 
                      : 'bg-gray-100 text-gray-600 group-hover:bg-blue-100 group-hover:text-blue-600'
                  }`}>
                    <FaUser className="w-6 h-6" />
                  </div>
                  <div className="flex-1">
                    <h3 className="font-semibold text-gray-900 text-lg">Transaksi Individu</h3>
                    <p className="text-gray-600 mt-1 text-xs md:text-sm leading-relaxed">
                      Buat transaksi untuk diri sendiri tanpa afiliasi organisasi.
                    </p>
                  </div>
                  {selected === 'individual' && (
                    <div className="w-6 h-6 bg-blue-500 rounded-full flex items-center justify-center">
                      <FaCheck className="w-3 h-3 text-white" />
                    </div>
                  )}
                </div>
                
                {/* Animated background effect */}
                <div className={`absolute inset-0 bg-gradient-to-r from-blue-500/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 ${
                  selected === 'individual' ? 'opacity-100' : ''
                }`} />
              </div>

              {/* Pilihan Organisasi */}
              <div
                onClick={() => {
                  setStep('organization')
                  setSelected(null)
                }}
                className="relative p-6 border-2 border-gray-200 rounded-xl cursor-pointer transition-all duration-300 group overflow-hidden hover:border-blue-300 hover:bg-gray-50/80 hover:shadow-md"
              >
                <div className="flex items-center gap-4">
                  <div className="p-3 rounded-lg bg-gray-100 text-gray-600 transition-all duration-300 group-hover:bg-blue-100 group-hover:text-blue-600">
                    <FaUsers className="w-6 h-6" />
                  </div>
                  <div className="flex-1">
                    <h3 className="font-semibold text-gray-900 text-lg">Transaksi Organisasi</h3>
                    <p className="text-gray-600 mt-1 text-xs md:text-sm leading-relaxed">
                      Buat transaksi atas nama organisasi atau instansi kesehatan.
                    </p>
                  </div>
                  <div className="w-6 h-6 border-2 border-gray-300 rounded-full group-hover:border-blue-400" />
                </div>
                
                {/* Animated background effect */}
                <div className="absolute inset-0 bg-gradient-to-r from-blue-500/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
              </div>
            </div>
          ) : (
            <div className="space-y-4">
              {/* Search Input */}
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <FaSearch className="h-4 w-4 text-gray-400" />
                </div>
                <input
                  type="text"
                  placeholder="Cari organisasi..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  className="block w-full pl-10 pr-4 py-3 border border-gray-200 rounded-xl bg-gray-50/50 focus:bg-white focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all duration-200 outline-none"
                />
              </div>

              {/* List Organisasi */}
              <div className="max-h-60 overflow-y-auto space-y-3 scrollbar-thin">
                {filteredOrgs.length > 0 ? (
                  filteredOrgs.map((org) => (
                    <div
                      key={org.id}
                      onClick={() => setSelected(org.id)}
                      className={`p-4 border-2 rounded-xl cursor-pointer transition-all duration-200 group ${
                        selected === org.id
                          ? 'border-blue-500 bg-blue-50/50 shadow-lg shadow-blue-100 scale-[1.02]'
                          : 'border-gray-100 hover:border-blue-300 hover:bg-gray-50/80'
                      }`}
                    >
                      <div className="flex items-center gap-3">
                        <div className={`p-2 rounded-lg transition-all duration-200 ${
                          selected === org.id
                            ? 'bg-blue-500 text-white'
                            : 'bg-gray-100 text-gray-600 group-hover:bg-blue-100 group-hover:text-blue-600'
                        }`}>
                          <FaBuilding className="w-4 h-4" />
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="font-medium text-gray-900 truncate">{org.name}</p>
                          <p className="text-sm text-gray-500 mt-1">{org.members} anggota</p>
                        </div>
                        {selected === org.id && (
                          <div className="w-5 h-5 bg-blue-500 rounded-full flex items-center justify-center flex-shrink-0">
                            <FaCheck className="w-3 h-3 text-white" />
                          </div>
                        )}
                      </div>
                    </div>
                  ))
                ) : (
                  <div className="text-center py-8">
                    <FaBuilding className="w-12 h-12 text-gray-300 mx-auto mb-3" />
                    <p className="text-gray-500 font-medium">
                      {organizations.length === 0
                        ? 'Kamu belum tergabung dalam organisasi manapun.'
                        : 'Organisasi tidak ditemukan.'}
                    </p>
                    <p className="text-sm text-gray-400 mt-1">
                      {organizations.length === 0
                        ? 'Bergabunglah dengan organisasi terlebih dahulu'
                        : 'Coba dengan kata kunci lain'}
                    </p>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="border-t border-gray-100 p-6 bg-gray-50/50">
          <div className="flex justify-center">
            {(selected === 'individual' || (step === 'organization' && selected)) && (
              <button
                className="px-8 py-3 bg-gradient-to-r from-blue-600 to-blue-700 text-white rounded-xl hover:from-blue-700 hover:to-blue-800 transition-all duration-200 shadow-lg shadow-blue-500/25 hover:shadow-xl hover:shadow-blue-500/30 font-semibold flex items-center gap-2 group"
                onClick={handleCreateTransaction}
              >
                <span>Buat Transaksi</span>
                <FaCheck className="w-4 h-4 group-hover:scale-110 transition-transform duration-200" />
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
'use client'

import { HospitalUser } from '@/types/OrganizationTypes'
import { useState, useEffect } from 'react'
import { MdClose, MdSearch, MdPersonOutline } from 'react-icons/md'

interface MembersModalProps {
  isOpen: boolean
  onClose: () => void
  members: HospitalUser[]
}

export default function MembersModal({ isOpen, onClose, members }: MembersModalProps) {
  const [searchTerm, setSearchTerm] = useState('')
  const [filteredMembers, setFilteredMembers] = useState(members)

  useEffect(() => {
    const lowerTerm = searchTerm.toLowerCase()
    const filtered = members.filter(
      (m) =>
        m.user_name.toLowerCase().includes(lowerTerm) ||
        m.user_email.toLowerCase().includes(lowerTerm)
    )
    setFilteredMembers(filtered)
  }, [searchTerm, members])

  if (!isOpen) return null

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm transition-opacity">
      <div className="bg-white w-full max-w-lg rounded-xl shadow-2xl overflow-hidden flex flex-col max-h-[80vh]">
        
        {/* Header */}
        <div className="px-6 py-4 border-b border-gray-100 flex justify-between items-center bg-gray-50">
          <h3 className="font-bold text-lg text-gray-900">Semua Anggota</h3>
          <button 
            onClick={onClose}
            className="p-2 hover:bg-gray-200 rounded-full transition-colors text-gray-500"
          >
            <MdClose size={20} />
          </button>
        </div>

        {/* Search Bar */}
        <div className="p-4 border-b border-gray-100">
          <div className="relative">
            <MdSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={20} />
            <input
              type="text"
              placeholder="Cari nama atau email..."
              className="w-full pl-10 pr-4 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
        </div>

        {/* List */}
        <div className="overflow-y-auto p-4 space-y-2">
          {filteredMembers.length > 0 ? (
            filteredMembers.map((user) => (
              <div
                key={user.id_hospital_user}
                className="flex items-center justify-between p-3 border border-gray-100 rounded-lg hover:bg-gray-50 transition-colors"
              >
                <div className="flex items-center gap-3 overflow-hidden">
                  <div className="w-10 h-10 rounded-full bg-blue-100 text-blue-600 flex items-center justify-center font-bold text-sm shrink-0">
                    {user.user_name.charAt(0).toUpperCase()}
                  </div>
                  <div className="min-w-0">
                    <p className="font-medium text-gray-900 text-sm truncate">{user.user_name}</p>
                    <p className="text-xs text-gray-500 truncate">{user.user_email}</p>
                  </div>
                </div>
                <span className="shrink-0 text-[10px] px-2 py-1 bg-gray-100 text-gray-600 rounded-full uppercase font-medium">
                  {user.role}
                </span>
              </div>
            ))
          ) : (
            <div className="text-center py-8 text-gray-500">
              <MdPersonOutline className="mx-auto mb-2 text-gray-300" size={48} />
              <p>Anggota tidak ditemukan</p>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="p-4 border-t border-gray-100 bg-gray-50 text-right">
          <p className="text-xs text-gray-500">
            Total {filteredMembers.length} dari {members.length} anggota
          </p>
        </div>
      </div>
    </div>
  )
}
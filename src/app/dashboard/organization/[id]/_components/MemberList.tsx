'use client'

import { useState } from 'react'
import { MdPersonOutline, MdGroups } from 'react-icons/md'
import MembersModal from './MembersModal'
import { HospitalUser } from '@/types/OrganizationTypes'

export default function MemberList({ members }: { members: HospitalUser[] }) {
  const [isModalOpen, setIsModalOpen] = useState(false)

  const totalMembers = members.length
  // Logic sisa untuk tombol
  const remainingMobile = totalMembers - 4
  const remainingDesktop = totalMembers - 8

  return (
    <>
      <div className="bg-white border border-gray-200 rounded-xl shadow-sm overflow-hidden">
        <div className="px-6 py-4 border-b border-gray-100 bg-gray-50/50 flex justify-between items-center">
          <h2 className="text-lg font-semibold text-gray-900 flex items-center">
            <MdPersonOutline className="mr-2 text-gray-400" />
            Anggota Tim
          </h2>
          <span className="px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-800">
            {totalMembers} Member
          </span>
        </div>

        <div className="divide-y divide-gray-100">
          {/* LOGIC RENDERING:
             1. Index 0-3: Selalu muncul (Mobile & Desktop)
             2. Index 4-7: Hidden di Mobile (sm), Muncul di Desktop (md)
             3. Index 8+: Tidak dirender di list utama (hanya di modal)
          */}
          {members.slice(0, 8).map((user, index) => (
            <div
              key={user.id_hospital_user}
              className={`p-4 flex items-center justify-between hover:bg-gray-50 transition-colors 
                ${index >= 4 ? 'hidden md:flex' : 'flex'} 
              `}
            >
              <div className="flex items-center min-w-0 gap-4">
                <div className="w-10 h-10 rounded-full bg-gradient-to-br from-blue-500 to-indigo-600 text-white flex items-center justify-center font-semibold text-sm shadow-sm shrink-0">
                  {user.user_name.charAt(0).toUpperCase()}
                </div>
                <div className="min-w-0">
                  <p className="text-sm font-medium text-gray-900 truncate">{user.user_name}</p>
                  <p className="text-sm text-gray-500 truncate">{user.user_email}</p>
                </div>
              </div>
              <div className="text-right pl-4 shrink-0">
                <span className="inline-flex items-center px-2.5 py-0.5 rounded text-xs font-medium bg-gray-100 text-gray-800 uppercase tracking-wide">
                  {user.role}
                </span>
              </div>
            </div>
          ))}
        </div>

        {/* BUTTONS AREA */}
        {(remainingMobile > 0 || remainingDesktop > 0) && (
          <div className="p-3 border-t border-gray-100 bg-gray-50">
            
            {/* Button Mobile: Muncul jika sisa > 4, Hidden di Desktop */}
            {remainingMobile > 0 && (
              <button
                onClick={() => setIsModalOpen(true)}
                className="w-full py-2 text-sm text-blue-600 font-medium hover:bg-blue-50 rounded-lg transition-colors flex items-center justify-center md:hidden"
              >
                <MdGroups className="mr-2" />
                Lihat {remainingMobile} anggota lainnya
              </button>
            )}

            {/* Button Desktop: Muncul jika sisa > 8, Hidden di Mobile */}
            {remainingDesktop > 0 && (
              <button
                onClick={() => setIsModalOpen(true)}
                className="w-full py-2 text-sm text-blue-600 font-medium hover:bg-blue-50 rounded-lg transition-colors hidden md:flex items-center justify-center"
              >
                <MdGroups className="mr-2" />
                Lihat {remainingDesktop} anggota lainnya
              </button>
            )}
          </div>
        )}
      </div>

      {/* Render Modal */}
      <MembersModal 
        isOpen={isModalOpen} 
        onClose={() => setIsModalOpen(false)} 
        members={members} 
      />
    </>
  )
}
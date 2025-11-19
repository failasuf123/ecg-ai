// src/app/dashboard/organization/[id]/access/manage-members/page.tsx
'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'
import { useParams, useRouter } from 'next/navigation'
import { useHospitalDetail } from '@/hooks/useOrganization' // Asumsi hook ini ada
import { 
  MdArrowBack, 
  MdSearch, 
  MdPersonAdd, 
  MdEdit, 
  MdDeleteOutline, 
  MdSave, 
  MdClose,
  MdWarningAmber,
  MdPersonOutline
} from 'react-icons/md'

// --- Tipe Data (Sesuaikan dengan schema DB) ---
type UserRole = 'admin_rs' | 'doctor' | 'nurse'

interface Member {
  id_hospital_user: string
  user_name: string
  user_email: string
  role: UserRole
  joined_at: string
}

// --- Sub-Component: Badge Role ---
const RoleBadge = ({ role }: { role: string }) => {
  const styles = {
    admin_rs: 'bg-purple-100 text-purple-700 border-purple-200',
    doctor: 'bg-blue-100 text-blue-700 border-blue-200',
    nurse: 'bg-teal-100 text-teal-700 border-teal-200',
  }
  const labels = {
    admin_rs: 'Admin RS',
    doctor: 'Dokter',
    nurse: 'Perawat',
  }
  
  const key = role as keyof typeof styles
  
  return (
    <span className={`px-2.5 py-0.5 rounded-md text-xs font-medium border ${styles[key] || 'bg-gray-100 text-gray-600'}`}>
      {labels[key] || role}
    </span>
  )
}

export default function ManageMembersPage() {
  const params = useParams()
  const hospitalId = params.id as string
  const router = useRouter()
  
  // Fetch data real (atau mock jika hook belum siap sepenuhnya)
  const { hospital, loading } = useHospitalDetail(hospitalId)

  // State Lokal untuk manipulasi UI (karena backend belum siap)
  const [members, setMembers] = useState<Member[]>([])
  const [searchTerm, setSearchTerm] = useState('')
  
  // State Modals
  const [isEditModalOpen, setIsEditModalOpen] = useState(false)
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false)
  const [selectedMember, setSelectedMember] = useState<Member | null>(null)
  const [tempRole, setTempRole] = useState<UserRole>('doctor')

  // Sync data dari hook ke state lokal saat pertama load
  useEffect(() => {
    if (hospital?.hospital_users) {
      setMembers(hospital.hospital_users as Member[])
    }
  }, [hospital])

  // --- Handlers ---

  const handleOpenEdit = (member: Member) => {
    setSelectedMember(member)
    setTempRole(member.role)
    setIsEditModalOpen(true)
  }

  const handleSaveRole = () => {
    if (!selectedMember) return
    // TODO: Panggil API Update Role disini
    console.log(`Updating user ${selectedMember.id_hospital_user} to role ${tempRole}`)
    
    // Optimistic Update
    setMembers(prev => prev.map(m => 
      m.id_hospital_user === selectedMember.id_hospital_user ? { ...m, role: tempRole } : m
    ))
    setIsEditModalOpen(false)
  }

  const handleDeleteClick = () => {
    // Tutup modal edit, buka modal konfirmasi delete
    setIsEditModalOpen(false) 
    setIsDeleteModalOpen(true)
  }

  const  handleConfirmDelete = () => {
    if (!selectedMember) return
    // TODO: Panggil API Delete Member disini
    console.log(`Deleting user ${selectedMember.id_hospital_user}`)

    // Optimistic Update
    setMembers(prev => prev.filter(m => m.id_hospital_user !== selectedMember.id_hospital_user))
    setIsDeleteModalOpen(false)
    setSelectedMember(null)
  }

  // Filter Logic
  const filteredMembers = members.filter(m => 
    m.user_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    m.user_email.toLowerCase().includes(searchTerm.toLowerCase())
  )

  if (loading) return <div className="p-8 text-center text-gray-500">Loading members...</div>

  return (
    <div className="min-h-screen bg-gray-50 p-4 md:p-8 font-sans">
      <div className="max-w-5xl mx-auto space-y-6">
        
        {/* --- Header Section --- */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <Link
              href={`/dashboard/organization/${hospitalId}`}
              className="inline-flex items-center text-sm text-gray-500 hover:text-gray-800 transition-colors mb-2"
            >
              <MdArrowBack className="mr-1" /> Kembali 
            </Link>
            <h1 className="text-2xl font-bold text-gray-900 tracking-tight">
              Atur Anggota Tim
            </h1>
            <p className="text-sm text-gray-500 mt-1">
              Kelola akses dan peran anggota organisasi Anda.
            </p>
          </div>

          {/* Tombol Undang */}
          <Link
            href={`/dashboard/organization/${hospitalId}/invitation`}
            className="inline-flex items-center justify-center px-4 py-2.5 bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium rounded-lg shadow-sm transition-all hover:shadow-md"
          >
            <MdPersonAdd className="mr-2 text-lg" />
            Undang Anggota Baru
          </Link>
        </div>

        {/* --- Search & List Card --- */}
        <div className="bg-white border border-gray-200 rounded-xl shadow-sm overflow-hidden">
          
          {/* Search Bar Area */}
          <div className="p-4 border-b border-gray-100 bg-gray-50/50">
            <div className="relative max-w-md">
              <MdSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 text-xl" />
              <input
                type="text"
                placeholder="Cari nama atau email anggota..."
                className="w-full pl-10 pr-4 py-2.5 bg-white border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm transition-all"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>
          </div>

          {/* Members List */}
          <div className="divide-y divide-gray-100">
            {filteredMembers.length > 0 ? (
              filteredMembers.map((user) => (
                <div 
                  key={user.id_hospital_user}
                  className="p-4 flex items-center justify-between hover:bg-gray-50 transition-colors group"
                >
                  {/* User Info */}
                  <div className="flex items-center gap-4 min-w-0">
                    <div className="w-10 h-10 rounded-full bg-gradient-to-br from-indigo-500 to-purple-600 text-white flex items-center justify-center font-bold text-sm shadow-sm shrink-0">
                      {user.user_name.charAt(0).toUpperCase()}
                    </div>
                    <div className="min-w-0">
                      <div className="flex items-center gap-2 mb-0.5">
                        <p className="text-sm font-semibold text-gray-900 truncate">
                          {user.user_name}
                        </p>
                        <RoleBadge role={user.role} />
                      </div>
                      <p className="text-sm text-gray-500 truncate font-mono">
                        {user.user_email}
                      </p>
                    </div>
                  </div>

                  {/* Action Button */}
                  <button
                    onClick={() => handleOpenEdit(user)}
                    className="p-2 text-gray-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                    title="Edit Role / Hapus"
                  >
                    <MdEdit size={20} />
                  </button>
                </div>
              ))
            ) : (
              <div className="py-12 text-center">
                <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-gray-100 mb-4 text-gray-400">
                  <MdPersonOutline size={32} />
                </div>
                <h3 className="text-gray-900 font-medium mb-1">Tidak ada anggota ditemukan</h3>
                <p className="text-gray-500 text-sm">Coba cari dengan kata kunci lain.</p>
              </div>
            )}
          </div>
          
          {/* Footer Stat */}
          <div className="bg-gray-50 px-4 py-3 border-t border-gray-200 text-xs text-gray-500 text-right">
            Menampilkan {filteredMembers.length} dari {members.length} anggota
          </div>
        </div>
      </div>

      {/* --- MODAL 1: Edit Role --- */}
      {isEditModalOpen && selectedMember && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="bg-white w-full max-w-md rounded-xl shadow-2xl overflow-hidden transform scale-100 transition-all">
            <div className="px-6 py-4 border-b border-gray-100 flex justify-between items-center">
              <h3 className="font-bold text-lg text-gray-900">Edit Anggota</h3>
              <button onClick={() => setIsEditModalOpen(false)} className="text-gray-400 hover:text-gray-600">
                <MdClose size={24} />
              </button>
            </div>
            
            <div className="p-6 space-y-6">
              {/* User Info Preview */}
              <div className="flex items-center gap-3 p-3 bg-gray-50 rounded-lg border border-gray-100">
                <div className="w-10 h-10 rounded-full bg-gray-200 flex items-center justify-center text-gray-600 font-bold">
                  {selectedMember.user_name.charAt(0).toUpperCase()}
                </div>
                <div>
                  <p className="font-medium text-gray-900 text-sm">{selectedMember.user_name}</p>
                  <p className="text-xs text-gray-500">{selectedMember.user_email}</p>
                </div>
              </div>

              {/* Role Selector */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Ubah Peran (Role)
                </label>
                <select
                  value={tempRole}
                  onChange={(e) => setTempRole(e.target.value as UserRole)}
                  className="w-full p-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 bg-white text-sm"
                >
                  <option value="admin_rs">Admin RS (Full Access)</option>
                  <option value="doctor">Doctor (Medical Records)</option>
                  <option value="nurse">Nurse (Basic Access)</option>
                </select>
                <p className="mt-2 text-xs text-gray-500">
                  *Peran menentukan hak akses pengguna di dalam sistem.
                </p>
              </div>

              {/* Delete Trigger */}
              <div className="pt-4 border-t border-gray-100">
                 <button
                  onClick={handleDeleteClick}
                  className="text-red-600 text-sm font-medium hover:text-red-700 flex items-center gap-2 px-2 py-1 rounded hover:bg-red-50 w-fit transition-colors"
                >
                  <MdDeleteOutline size={18} />
                  Hapus anggota ini dari organisasi
                </button>
              </div>
            </div>

            <div className="p-4 bg-gray-50 border-t border-gray-100 flex justify-end gap-3">
              <button
                onClick={() => setIsEditModalOpen(false)}
                className="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50"
              >
                Batal
              </button>
              <button
                onClick={handleSaveRole}
                className="px-4 py-2 text-sm font-medium text-white bg-blue-600 rounded-lg hover:bg-blue-700 flex items-center gap-2"
              >
                <MdSave size={16} /> Simpan Perubahan
              </button>
            </div>
          </div>
        </div>
      )}

      {/* --- MODAL 2: Delete Confirmation --- */}
      {isDeleteModalOpen && selectedMember && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="bg-white w-full max-w-sm rounded-xl shadow-2xl p-6 transform scale-100 transition-all">
            <div className="flex flex-col items-center text-center mb-6">
              <div className="w-14 h-14 bg-red-100 text-red-600 rounded-full flex items-center justify-center mb-4">
                <MdWarningAmber size={32} />
              </div>
              <h3 className="text-lg font-bold text-gray-900">Hapus Anggota?</h3>
              <p className="text-sm text-gray-500 mt-2">
                Anda akan menghapus <strong>{selectedMember.user_name}</strong>. 
                Aksi ini <span className="text-red-600 font-medium">tidak dapat dibatalkan</span> dan pengguna akan kehilangan akses sepenuhnya.
              </p>
            </div>

            <div className="flex gap-3">
              <button
                onClick={() => {
                  setIsDeleteModalOpen(false)
                  setIsEditModalOpen(true) // Kembali ke edit jika batal
                }}
                className="flex-1 px-4 py-2 text-sm font-medium text-gray-700 bg-gray-100 rounded-lg hover:bg-gray-200"
              >
                Batal
              </button>
              <button
                onClick={handleConfirmDelete}
                className="flex-1 px-4 py-2 text-sm font-medium text-white bg-red-600 rounded-lg hover:bg-red-700 shadow-sm"
              >
                Ya, Hapus
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  )
}
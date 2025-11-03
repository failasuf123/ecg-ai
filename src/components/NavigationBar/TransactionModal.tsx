// 'use client'

// import { useState, useEffect } from 'react'
// import { FaTimes, FaUser, FaUsers, FaArrowLeft, FaSearch, FaCheck, FaBuilding, FaStethoscope } from 'react-icons/fa'
// import { useTransaction } from '@/hooks/useTransaction'

// interface TransactionModalProps {
//   isOpen: boolean
//   onClose: () => void
//   userRole?: string
// }

// interface Organization {
//   id: string;
//   name: string;
//   role: string;
//   address?: string;
// }

// interface Doctor {
//   id: string;
//   name: string;
//   email: string;
//   specialization?: string;
// }

// export default function TransactionModal({ isOpen, onClose, userRole = 'nurse' }: TransactionModalProps) {
//   const [step, setStep] = useState<'choose' | 'organization' | 'form'>('choose')
//   const [selected, setSelected] = useState<'individual' | string | null>(null)
//   const [search, setSearch] = useState('')
//   const [doctorSearch, setDoctorSearch] = useState('')
//   const [selectedDoctor, setSelectedDoctor] = useState<string | null>(null)
//   const [formData, setFormData] = useState({
//     patientName: '',
//     medicalRecordNumber: ''
//   })
//   const [organizations, setOrganizations] = useState<Organization[]>([])
//   const [doctors, setDoctors] = useState<Doctor[]>([])

//   const { loading, error, createTransaction, getUserHospitals, getHospitalDoctors } = useTransaction()

//   const filteredOrgs = organizations.filter(org =>
//     org.name.toLowerCase().includes(search.toLowerCase())
//   )

//   const filteredDoctors = doctors.filter(doctor =>
//     doctor.name.toLowerCase().includes(doctorSearch.toLowerCase()) ||
//     doctor.specialization?.toLowerCase().includes(doctorSearch.toLowerCase())
//   )

//   const isFormValid = formData.patientName.trim() && formData.medicalRecordNumber.trim()

//   // Load user hospitals when modal opens
//   useEffect(() => {
//     if (isOpen && step === 'choose') {
//       loadUserHospitals()
//     }
//   }, [isOpen, step])

//   // Load doctors when organization is selected
//   useEffect(() => {
//     if (selected && selected !== 'individual' && userRole === 'nurse') {
//       loadHospitalDoctors(selected)
//     }
//   }, [selected, userRole])

//   const loadUserHospitals = async () => {
//     try {
//       const result = await getUserHospitals()
//       if (result.success && result.data) {
//         setOrganizations(result.data)
//       }
//     } catch (err) {
//       console.error('Failed to load hospitals:', err)
//       setOrganizations([])
//     }
//   }

//   const loadHospitalDoctors = async (hospitalId: string) => {
//     try {
//       const result = await getHospitalDoctors(hospitalId)
//       if (result.success && result.data) {
//         setDoctors(result.data)
//       } else {
//         setDoctors([])
//       }
//     } catch (err) {
//       console.error('Failed to load doctors:', err)
//       setDoctors([])
//     }
//   }

//   const handleClose = () => {
//     setStep('choose')
//     setSelected(null)
//     setSearch('')
//     setDoctorSearch('')
//     setSelectedDoctor(null)
//     setFormData({ patientName: '', medicalRecordNumber: '' })
//     setDoctors([])
//     onClose()
//   }

//   const handleCreateTransaction = async () => {
//     try {
//       const transactionData: any = {
//         patient_name: formData.patientName,
//         medical_record_number: formData.medicalRecordNumber,
//       }

//       // Untuk transaksi rumah sakit
//       if (selected !== 'individual') {
//         transactionData.hospital_id = selected
//         if (selectedDoctor && userRole === 'nurse') {
//           transactionData.doctor_id = selectedDoctor
//         }
//       }

//       const result = await createTransaction(transactionData)
      
//       if (result.success) {
//         console.log('Transaction created successfully:', result.data)
//         handleClose()
//       }
//     } catch (err) {
//       console.error('Failed to create transaction:', err)
//     }
//   }

//   const handleSelectIndividual = () => {
//     setSelected('individual')
//     setSelectedDoctor(null)
//     setStep('form')
//   }

//   const handleSelectOrganization = (orgId: string) => {
//     setSelected(orgId)
//     setStep('form')
//   }

//   const handleBackFromForm = () => {
//     if (selected === 'individual') {
//       setStep('choose')
//       setSelected(null)
//       setFormData({ patientName: '', medicalRecordNumber: '' })
//     } else {
//       setStep('organization')
//     }
//   }

//   if (!isOpen) return null

//   return (
//     <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50 p-4 backdrop-blur-sm">
//       <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md overflow-hidden animate-scaleIn">
//         {/* Header */}
//         <div className="flex justify-between items-center p-6 border-b border-gray-100 bg-gradient-to-r from-white to-gray-50/50">
//           <div className="flex items-center gap-3">
//             {(step === 'organization' || step === 'form') && (
//               <button
//                 onClick={
//                   step === 'form' 
//                     ? handleBackFromForm 
//                     : () => { setStep('choose'); setSelected(null); }
//                 }
//                 className="p-2 hover:bg-gray-100 rounded-lg transition-all duration-200 group"
//               >
//                 <FaArrowLeft className="w-4 h-4 text-gray-500 group-hover:text-gray-700" />
//               </button>
//             )}
//             <div>
//               <h2 className="text-xl font-bold text-gray-900">
//                 {step === 'choose' && 'Buat Transaksi Baru'}
//                 {step === 'organization' && 'Pilih Organisasi'}
//                 {step === 'form' && 'Data Pasien'}
//               </h2>
//               <p className="text-sm text-gray-500 mt-1">
//                 {step === 'choose' && 'Pilih jenis transaksi yang ingin dibuat'}
//                 {step === 'organization' && 'Pilih organisasi untuk transaksi ini'}
//                 {step === 'form' && 'Isi data pasien untuk transaksi AI ECG'}
//               </p>
//             </div>
//           </div>
//           <button
//             onClick={handleClose}
//             className="p-2 hover:bg-gray-100 rounded-lg transition-all duration-200 group"
//           >
//             <FaTimes className="w-5 h-5 text-gray-500 group-hover:text-gray-700" />
//           </button>
//         </div>

//         {/* Error Display */}
//         {error && (
//           <div className="mx-6 mt-4 p-3 bg-red-50 border border-red-200 rounded-lg">
//             <p className="text-red-700 text-sm">{error}</p>
//           </div>
//         )}

//         {/* Content */}
//         <div className="p-6 space-y-6">
//           {step === 'choose' ? (
//             <div className="space-y-4">
//               {/* Pilihan Individu */}
//               <div
//                 onClick={handleSelectIndividual}
//                 className={`relative p-6 border-2 rounded-xl cursor-pointer transition-all duration-300 group overflow-hidden ${
//                   selected === 'individual'
//                     ? 'border-blue-500 bg-blue-50/50 shadow-lg shadow-blue-100 scale-[1.02]'
//                     : 'border-gray-200 hover:border-blue-300 hover:bg-gray-50/80 hover:shadow-md'
//                 }`}
//               >
//                 <div className="flex items-center gap-4">
//                   <div className={`p-3 rounded-lg transition-all duration-300 ${
//                     selected === 'individual' 
//                       ? 'bg-blue-500 text-white shadow-lg shadow-blue-200' 
//                       : 'bg-gray-100 text-gray-600 group-hover:bg-blue-100 group-hover:text-blue-600'
//                   }`}>
//                     <FaUser className="w-6 h-6" />
//                   </div>
//                   <div className="flex-1">
//                     <h3 className="font-semibold text-gray-900 text-lg">Transaksi Individu</h3>
//                     <p className="text-gray-600 mt-1 text-xs md:text-sm leading-relaxed">
//                       Buat transaksi untuk diri sendiri tanpa afiliasi organisasi.
//                     </p>
//                   </div>
//                   {selected === 'individual' && (
//                     <div className="w-6 h-6 bg-blue-500 rounded-full flex items-center justify-center">
//                       <FaCheck className="w-3 h-3 text-white" />
//                     </div>
//                   )}
//                 </div>
//               </div>

//               {/* Pilihan Organisasi */}
//               <div
//                 onClick={() => setStep('organization')}
//                 className="relative p-6 border-2 border-gray-200 rounded-xl cursor-pointer transition-all duration-300 group overflow-hidden hover:border-blue-300 hover:bg-gray-50/80 hover:shadow-md"
//               >
//                 <div className="flex items-center gap-4">
//                   <div className="p-3 rounded-lg bg-gray-100 text-gray-600 transition-all duration-300 group-hover:bg-blue-100 group-hover:text-blue-600">
//                     <FaUsers className="w-6 h-6" />
//                   </div>
//                   <div className="flex-1">
//                     <h3 className="font-semibold text-gray-900 text-lg">Transaksi Organisasi</h3>
//                     <p className="text-gray-600 mt-1 text-xs md:text-sm leading-relaxed">
//                       Buat transaksi atas nama organisasi atau instansi kesehatan.
//                     </p>
//                   </div>
//                   <div className="w-6 h-6 border-2 border-gray-300 rounded-full group-hover:border-blue-400" />
//                 </div>
//               </div>
//             </div>
//           ) : step === 'organization' ? (
//             <div className="space-y-4">
//               {/* Search Input */}
//               <div className="relative">
//                 <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
//                   <FaSearch className="h-4 w-4 text-gray-400" />
//                 </div>
//                 <input
//                   type="text"
//                   placeholder="Cari organisasi..."
//                   value={search}
//                   onChange={(e) => setSearch(e.target.value)}
//                   className="block w-full pl-10 pr-4 py-3 border border-gray-200 rounded-xl bg-gray-50/50 focus:bg-white focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all duration-200 outline-none"
//                 />
//               </div>

//               {/* List Organisasi */}
//               <div className="max-h-60 overflow-y-auto space-y-3 scrollbar-thin">
//                 {filteredOrgs.length > 0 ? (
//                   filteredOrgs.map((org) => (
//                     <div
//                       key={org.id}
//                       onClick={() => handleSelectOrganization(org.id)}
//                       className={`p-4 border-2 rounded-xl cursor-pointer transition-all duration-200 group ${
//                         selected === org.id
//                           ? 'border-blue-500 bg-blue-50/50 shadow-lg shadow-blue-100 scale-[1.02]'
//                           : 'border-gray-100 hover:border-blue-300 hover:bg-gray-50/80'
//                       }`}
//                     >
//                       <div className="flex items-center gap-3">
//                         <div className={`p-2 rounded-lg transition-all duration-200 ${
//                           selected === org.id
//                             ? 'bg-blue-500 text-white'
//                             : 'bg-gray-100 text-gray-600 group-hover:bg-blue-100 group-hover:text-blue-600'
//                         }`}>
//                           <FaBuilding className="w-4 h-4" />
//                         </div>
//                         <div className="flex-1 min-w-0">
//                           <p className="font-medium text-gray-900 truncate">{org.name}</p>
//                           <p className="text-sm text-gray-500 mt-1">{org.role}</p>
//                         </div>
//                         {selected === org.id && (
//                           <div className="w-5 h-5 bg-blue-500 rounded-full flex items-center justify-center flex-shrink-0">
//                             <FaCheck className="w-3 h-3 text-white" />
//                           </div>
//                         )}
//                       </div>
//                     </div>
//                   ))
//                 ) : (
//                   <div className="text-center py-8">
//                     <FaBuilding className="w-12 h-12 text-gray-300 mx-auto mb-3" />
//                     <p className="text-gray-500 font-medium">
//                       {organizations.length === 0
//                         ? 'Kamu belum tergabung dalam organisasi manapun.'
//                         : 'Organisasi tidak ditemukan.'}
//                     </p>
//                   </div>
//                 )}
//               </div>
//             </div>
//           ) : (
//             /* Step Form */
//             <div className="space-y-6">
//               {/* Informasi Transaksi */}
//               <div className="bg-blue-50 border border-blue-200 rounded-xl p-4">
//                 <div className="flex items-center gap-3">
//                   <div className="p-2 bg-blue-100 rounded-lg">
//                     {selected === 'individual' ? (
//                       <FaUser className="w-4 h-4 text-blue-600" />
//                     ) : (
//                       <FaBuilding className="w-4 h-4 text-blue-600" />
//                     )}
//                   </div>
//                   <div>
//                     <p className="text-sm font-medium text-blue-900">
//                       {selected === 'individual' 
//                         ? 'Transaksi Individu' 
//                         : organizations.find(org => org.id === selected)?.name
//                       }
//                     </p>
//                     <p className="text-xs text-blue-600 mt-1">
//                       AI ECG Analysis
//                     </p>
//                   </div>
//                 </div>
//               </div>

//               {/* Form Data Pasien */}
//               <div className="space-y-4">
//                 <div>
//                   <label className="block text-sm font-medium text-gray-700 mb-2">
//                     Nama Pasien <span className="text-red-500">*</span>
//                   </label>
//                   <input
//                     type="text"
//                     placeholder="Masukkan nama lengkap pasien"
//                     value={formData.patientName}
//                     onChange={(e) => setFormData(prev => ({ ...prev, patientName: e.target.value }))}
//                     className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all duration-200 outline-none"
//                   />
//                 </div>

//                 <div>
//                   <label className="block text-sm font-medium text-gray-700 mb-2">
//                     Nomor Rekam Medis <span className="text-red-500">*</span>
//                   </label>
//                   <input
//                     type="text"
//                     placeholder="Masukkan nomor rekam medis"
//                     value={formData.medicalRecordNumber}
//                     onChange={(e) => setFormData(prev => ({ ...prev, medicalRecordNumber: e.target.value }))}
//                     className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all duration-200 outline-none"
//                   />
//                 </div>

//                 {/* Pilih Dokter (hanya untuk nurse dan transaksi organisasi) */}
//                 {userRole === 'nurse' && selected !== 'individual' && (
//                   <div className="space-y-3">
//                     <label className="block text-sm font-medium text-gray-700">
//                       Pilih Dokter (Opsional)
//                     </label>
                    
//                     {/* Search Dokter */}
//                     <div className="relative">
//                       <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
//                         <FaSearch className="h-4 w-4 text-gray-400" />
//                       </div>
//                       <input
//                         type="text"
//                         placeholder="Cari dokter..."
//                         value={doctorSearch}
//                         onChange={(e) => setDoctorSearch(e.target.value)}
//                         className="block w-full pl-10 pr-4 py-3 border border-gray-200 rounded-xl bg-gray-50/50 focus:bg-white focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all duration-200 outline-none"
//                       />
//                     </div>

//                     {/* List Dokter */}
//                     <div className="max-h-40 overflow-y-auto space-y-2 scrollbar-thin">
//                       {filteredDoctors.map((doctor) => (
//                         <div
//                           key={doctor.id}
//                           onClick={() => setSelectedDoctor(doctor.id)}
//                           className={`p-3 border rounded-lg cursor-pointer transition-all duration-200 group ${
//                             selectedDoctor === doctor.id
//                               ? 'border-blue-500 bg-blue-50/50'
//                               : 'border-gray-100 hover:border-blue-300 hover:bg-gray-50/50'
//                           }`}
//                         >
//                           <div className="flex items-center gap-3">
//                             <div className={`p-2 rounded-lg transition-all duration-200 ${
//                               selectedDoctor === doctor.id
//                                 ? 'bg-blue-500 text-white'
//                                 : 'bg-gray-100 text-gray-600 group-hover:bg-blue-100 group-hover:text-blue-600'
//                             }`}>
//                               <FaStethoscope className="w-3 h-3" />
//                             </div>
//                             <div className="flex-1 min-w-0">
//                               <p className="font-medium text-gray-900 text-sm">{doctor.name}</p>
//                               <p className="text-xs text-gray-500 mt-1">{doctor.specialization || 'Umum'}</p>
//                             </div>
//                             {selectedDoctor === doctor.id && (
//                               <div className="w-4 h-4 bg-blue-500 rounded-full flex items-center justify-center flex-shrink-0">
//                                 <FaCheck className="w-2 h-2 text-white" />
//                               </div>
//                             )}
//                           </div>
//                         </div>
//                       ))}
//                     </div>
//                   </div>
//                 )}
//               </div>
//             </div>
//           )}
//         </div>

//         {/* Footer */}
//         <div className="border-t border-gray-100 p-6 bg-gray-50/50">
//           <div className="flex justify-center">
//             {step === 'form' && (
//               <button
//                 onClick={handleCreateTransaction}
//                 disabled={!isFormValid || loading}
//                 className={`px-8 py-3 rounded-xl transition-all duration-200 shadow-lg font-semibold flex items-center gap-2 group ${
//                   isFormValid && !loading
//                     ? 'bg-gradient-to-r from-blue-600 to-blue-700 text-white hover:from-blue-700 hover:to-blue-800 shadow-blue-500/25 hover:shadow-xl hover:shadow-blue-500/30'
//                     : 'bg-gray-300 text-gray-500 cursor-not-allowed shadow-gray-300/25'
//                 }`}
//               >
//                 {loading ? (
//                   <>
//                     <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
//                     <span>Membuat Transaksi...</span>
//                   </>
//                 ) : (
//                   <>
//                     <span>Buat Transaksi</span>
//                     <FaCheck className={`w-4 h-4 transition-transform duration-200 ${
//                       isFormValid ? 'group-hover:scale-110' : ''
//                     }`} />
//                   </>
//                 )}
//               </button>
//             )}
//           </div>
//         </div>
//       </div>
//     </div>
//   )
// }


'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { FaTimes, FaUser, FaUsers, FaArrowLeft, FaSearch, FaCheck, FaBuilding, FaStethoscope, FaExclamationTriangle } from 'react-icons/fa'
import { useTransaction } from '@/hooks/useTransaction'

interface TransactionModalProps {
  isOpen: boolean
  onClose: () => void
  userRole?: string
}

interface Organization {
  id: string;
  name: string;
  role: string;
  address?: string;
}

interface Doctor {
  id: string;
  name: string;
  email: string;
  specialization?: string;
}

export default function TransactionModal({ isOpen, onClose, userRole = 'nurse' }: TransactionModalProps) {
  const router = useRouter()
  const [step, setStep] = useState<'choose' | 'organization' | 'form'>('choose')
  const [selected, setSelected] = useState<'individual' | string | null>(null)
  const [search, setSearch] = useState('')
  const [doctorSearch, setDoctorSearch] = useState('')
  const [selectedDoctor, setSelectedDoctor] = useState<string | null>(null)
  const [formData, setFormData] = useState({
    patientName: '',
    medicalRecordNumber: ''
  })
  const [organizations, setOrganizations] = useState<Organization[]>([])
  const [doctors, setDoctors] = useState<Doctor[]>([])
  const [showErrorPopup, setShowErrorPopup] = useState(false)
  const [errorMessage, setErrorMessage] = useState('')

  const { loading, error, createTransaction, getUserHospitals, getHospitalDoctors } = useTransaction()

  const filteredOrgs = organizations.filter(org =>
    org.name.toLowerCase().includes(search.toLowerCase())
  )

  const filteredDoctors = doctors.filter(doctor =>
    doctor.name.toLowerCase().includes(doctorSearch.toLowerCase()) ||
    doctor.specialization?.toLowerCase().includes(doctorSearch.toLowerCase())
  )

  const isFormValid = formData.patientName.trim() && formData.medicalRecordNumber.trim()

  // Load user hospitals when modal opens
  useEffect(() => {
    if (isOpen && step === 'choose') {
      loadUserHospitals()
    }
  }, [isOpen, step])

  // Load doctors when organization is selected
  useEffect(() => {
    if (selected && selected !== 'individual' && userRole === 'nurse') {
      loadHospitalDoctors(selected)
    }
  }, [selected, userRole])

  // Handle error state
  useEffect(() => {
    if (error) {
      setErrorMessage(error)
      setShowErrorPopup(true)
    }
  }, [error])

  const loadUserHospitals = async () => {
    try {
      const result = await getUserHospitals()
      if (result.success && result.data) {
        setOrganizations(result.data)
      }
    } catch (err) {
      console.error('Failed to load hospitals:', err)
      setOrganizations([])
    }
  }

  const loadHospitalDoctors = async (hospitalId: string) => {
    try {
      const result = await getHospitalDoctors(hospitalId)
      if (result.success && result.data) {
        setDoctors(result.data)
      } else {
        setDoctors([])
      }
    } catch (err) {
      console.error('Failed to load doctors:', err)
      setDoctors([])
    }
  }

  const handleClose = () => {
    setStep('choose')
    setSelected(null)
    setSearch('')
    setDoctorSearch('')
    setSelectedDoctor(null)
    setFormData({ patientName: '', medicalRecordNumber: '' })
    setDoctors([])
    setShowErrorPopup(false)
    setErrorMessage('')
    onClose()
  }

  const handleCreateTransaction = async () => {
    try {
      const transactionData: any = {
        patient_name: formData.patientName,
        medical_record_number: formData.medicalRecordNumber,
      }

      // Untuk transaksi rumah sakit
      if (selected !== 'individual') {
        transactionData.hospital_id = selected
        if (selectedDoctor && userRole === 'nurse') {
          transactionData.doctor_id = selectedDoctor
        }
      }

      const result = await createTransaction(transactionData)
      
      if (result.success && result.data) {
        console.log('Transaction created successfully:', result.data)
        
        // Redirect ke halaman transaction detail
        const transactionId = result.data.id_ecg_transaction
        router.push(`/dashboard/transaction/new/${transactionId}`)
        handleClose()
      }
    } catch (err: any) {
      console.error('Failed to create transaction:', err)
      setErrorMessage(err.message || 'Terjadi kesalahan saat membuat transaksi')
      setShowErrorPopup(true)
    }
  }

  const handleSelectIndividual = () => {
    setSelected('individual')
    setSelectedDoctor(null)
    setStep('form')
  }

  const handleSelectOrganization = (orgId: string) => {
    setSelected(orgId)
    setStep('form')
  }

  const handleBackFromForm = () => {
    if (selected === 'individual') {
      setStep('choose')
      setSelected(null)
      setFormData({ patientName: '', medicalRecordNumber: '' })
    } else {
      setStep('organization')
    }
  }

  const closeErrorPopup = () => {
    setShowErrorPopup(false)
    setErrorMessage('')
  }

  if (!isOpen) return null

  return (
    <>
      {/* Main Modal */}
      <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50 p-4 backdrop-blur-sm">
        <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md overflow-hidden animate-scaleIn">
          {/* Header */}
          <div className="flex justify-between items-center p-6 border-b border-gray-100 bg-gradient-to-r from-white to-gray-50/50">
            <div className="flex items-center gap-3">
              {(step === 'organization' || step === 'form') && (
                <button
                  onClick={
                    step === 'form' 
                      ? handleBackFromForm 
                      : () => { setStep('choose'); setSelected(null); }
                  }
                  className="p-2 hover:bg-gray-100 rounded-lg transition-all duration-200 group"
                >
                  <FaArrowLeft className="w-4 h-4 text-gray-500 group-hover:text-gray-700" />
                </button>
              )}
              <div>
                <h2 className="text-xl font-bold text-gray-900">
                  {step === 'choose' && 'Buat Transaksi Baru'}
                  {step === 'organization' && 'Pilih Organisasi'}
                  {step === 'form' && 'Data Pasien'}
                </h2>
                <p className="text-sm text-gray-500 mt-1">
                  {step === 'choose' && 'Pilih jenis transaksi yang ingin dibuat'}
                  {step === 'organization' && 'Pilih organisasi untuk transaksi ini'}
                  {step === 'form' && 'Isi data pasien untuk transaksi AI ECG'}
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
                  onClick={handleSelectIndividual}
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
                </div>

                {/* Pilihan Organisasi */}
                <div
                  onClick={() => setStep('organization')}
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
                </div>
              </div>
            ) : step === 'organization' ? (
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
                        onClick={() => handleSelectOrganization(org.id)}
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
                            <p className="text-sm text-gray-500 mt-1">{org.role}</p>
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
                    </div>
                  )}
                </div>
              </div>
            ) : (
              /* Step Form */
              <div className="space-y-6">
                {/* Informasi Transaksi */}
                <div className="bg-blue-50 border border-blue-200 rounded-xl p-4">
                  <div className="flex items-center gap-3">
                    <div className="p-2 bg-blue-100 rounded-lg">
                      {selected === 'individual' ? (
                        <FaUser className="w-4 h-4 text-blue-600" />
                      ) : (
                        <FaBuilding className="w-4 h-4 text-blue-600" />
                      )}
                    </div>
                    <div>
                      <p className="text-sm font-medium text-blue-900">
                        {selected === 'individual' 
                          ? 'Transaksi Individu' 
                          : organizations.find(org => org.id === selected)?.name
                        }
                      </p>
                      <p className="text-xs text-blue-600 mt-1">
                        AI ECG Analysis
                      </p>
                    </div>
                  </div>
                </div>

                {/* Form Data Pasien */}
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Nama Pasien <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="text"
                      placeholder="Masukkan nama lengkap pasien"
                      value={formData.patientName}
                      onChange={(e) => setFormData(prev => ({ ...prev, patientName: e.target.value }))}
                      className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all duration-200 outline-none"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Nomor Rekam Medis <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="text"
                      placeholder="Masukkan nomor rekam medis"
                      value={formData.medicalRecordNumber}
                      onChange={(e) => setFormData(prev => ({ ...prev, medicalRecordNumber: e.target.value }))}
                      className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all duration-200 outline-none"
                    />
                  </div>

                  {/* Pilih Dokter (hanya untuk nurse dan transaksi organisasi) */}
                  {userRole === 'nurse' && selected !== 'individual' && (
                    <div className="space-y-3">
                      <label className="block text-sm font-medium text-gray-700">
                        Pilih Dokter (Opsional)
                      </label>
                      
                      {/* Search Dokter */}
                      <div className="relative">
                        <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                          <FaSearch className="h-4 w-4 text-gray-400" />
                        </div>
                        <input
                          type="text"
                          placeholder="Cari dokter..."
                          value={doctorSearch}
                          onChange={(e) => setDoctorSearch(e.target.value)}
                          className="block w-full pl-10 pr-4 py-3 border border-gray-200 rounded-xl bg-gray-50/50 focus:bg-white focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all duration-200 outline-none"
                        />
                      </div>

                      {/* List Dokter */}
                      <div className="max-h-40 overflow-y-auto space-y-2 scrollbar-thin">
                        {filteredDoctors.map((doctor) => (
                          <div
                            key={doctor.id}
                            onClick={() => setSelectedDoctor(doctor.id)}
                            className={`p-3 border rounded-lg cursor-pointer transition-all duration-200 group ${
                              selectedDoctor === doctor.id
                                ? 'border-blue-500 bg-blue-50/50'
                                : 'border-gray-100 hover:border-blue-300 hover:bg-gray-50/50'
                            }`}
                          >
                            <div className="flex items-center gap-3">
                              <div className={`p-2 rounded-lg transition-all duration-200 ${
                                selectedDoctor === doctor.id
                                  ? 'bg-blue-500 text-white'
                                  : 'bg-gray-100 text-gray-600 group-hover:bg-blue-100 group-hover:text-blue-600'
                              }`}>
                                <FaStethoscope className="w-3 h-3" />
                              </div>
                              <div className="flex-1 min-w-0">
                                <p className="font-medium text-gray-900 text-sm">{doctor.name}</p>
                                <p className="text-xs text-gray-500 mt-1">{doctor.specialization || 'Umum'}</p>
                              </div>
                              {selectedDoctor === doctor.id && (
                                <div className="w-4 h-4 bg-blue-500 rounded-full flex items-center justify-center flex-shrink-0">
                                  <FaCheck className="w-2 h-2 text-white" />
                                </div>
                              )}
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>

          {/* Footer */}
          <div className="border-t border-gray-100 p-6 bg-gray-50/50">
            <div className="flex justify-center">
              {step === 'form' && (
                <button
                  onClick={handleCreateTransaction}
                  disabled={!isFormValid || loading}
                  className={`px-8 py-3 rounded-xl transition-all duration-200 shadow-lg font-semibold flex items-center gap-2 group ${
                    isFormValid && !loading
                      ? 'bg-gradient-to-r from-blue-600 to-blue-700 text-white hover:from-blue-700 hover:to-blue-800 shadow-blue-500/25 hover:shadow-xl hover:shadow-blue-500/30'
                      : 'bg-gray-300 text-gray-500 cursor-not-allowed shadow-gray-300/25'
                  }`}
                >
                  {loading ? (
                    <>
                      <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                      <span>Membuat Transaksi...</span>
                    </>
                  ) : (
                    <>
                      <span>Buat Transaksi</span>
                      <FaCheck className={`w-4 h-4 transition-transform duration-200 ${
                        isFormValid ? 'group-hover:scale-110' : ''
                      }`} />
                    </>
                  )}
                </button>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Error Popup */}
      {showErrorPopup && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-[60] p-4 backdrop-blur-sm">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md overflow-hidden animate-scaleIn">
            <div className="p-6">
              <div className="flex items-center gap-3 mb-4">
                <div className="p-2 bg-red-100 rounded-lg">
                  <FaExclamationTriangle className="w-6 h-6 text-red-600" />
                </div>
                <h3 className="text-lg font-semibold text-gray-900">Gagal Membuat Transaksi</h3>
              </div>
              
              <p className="text-gray-600 mb-6">
                {errorMessage}
              </p>
              
              <div className="flex justify-end gap-3">
                <button
                  onClick={closeErrorPopup}
                  className="px-4 py-2 text-gray-600 hover:text-gray-800 transition-colors duration-200 font-medium"
                >
                  Tutup
                </button>
                <button
                  onClick={() => {
                    closeErrorPopup()
                    handleCreateTransaction()
                  }}
                  className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors duration-200 font-medium"
                >
                  Coba Lagi
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  )
}
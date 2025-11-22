'use client'

import { HospitalDetail } from '@/types/OrganizationTypes'
import { useState } from 'react'
import { IconType } from 'react-icons'
import { MdBusiness, MdKeyboardArrowDown, MdKeyboardArrowUp, MdLink, MdPhone, MdLocationOn } from 'react-icons/md'

interface InfoRowProps {
  icon: IconType
  label: string
  value?: string
  isLink?: boolean
}

interface OrganizationInfoProps {
  hospital: HospitalDetail
}

// Helper component row
const InfoRow = ({ icon: Icon, label, value, isLink = false }: InfoRowProps) => (
  <div className="flex items-start p-3 hover:bg-gray-50 rounded-lg transition-colors">
    <div className="flex-shrink-0 mt-1 w-8 h-8 bg-blue-50 text-blue-600 rounded-full flex items-center justify-center mr-3">
      <Icon size={16} />
    </div>
    <div className="flex-1 min-w-0">
      <p className="text-xs font-medium text-gray-500 uppercase tracking-wider mb-0.5">
        {label}
      </p>
      {isLink && value ? (
        <a href={value} target="_blank" rel="noopener noreferrer" className="text-sm font-medium text-blue-600 hover:underline truncate block">
          {value}
        </a>
      ) : (
        <p className="text-sm font-medium text-gray-900 truncate">
          {value || '-'}
        </p>
      )}
    </div>
  </div>
)

export default function OrganizationInfo({ hospital }: OrganizationInfoProps) {
  // Default false di mobile (tertutup)
  const [isOpen, setIsOpen] = useState(false)

  return (
    <div className="bg-white border border-gray-200 rounded-xl shadow-sm overflow-hidden transition-all">
      {/* Header: Clickable only on Mobile */}
      <div 
        onClick={() => setIsOpen(!isOpen)}
        className="px-6 py-4 border-b border-gray-100 bg-gray-50/50 flex justify-between items-center cursor-pointer md:cursor-default"
      >
        <h2 className="text-lg font-semibold text-gray-900 flex items-center">
          <MdBusiness className="mr-2 text-gray-400" /> 
          Detail Organisasi
        </h2>
        
        {/* Arrow Icon: Hidden on Desktop (md:hidden) */}
        <button className="text-gray-500 md:hidden">
          {isOpen ? <MdKeyboardArrowUp size={24} /> : <MdKeyboardArrowDown size={24} />}
        </button>
      </div>

      {/* Content: Hidden on Mobile unless Open, Always Visible on Desktop */}
      <div className={`p-6 ${isOpen ? 'block' : 'hidden'} md:block`}>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <InfoRow icon={MdLink} label="System URL" value={hospital.system_url} isLink={true} />
          <InfoRow icon={MdPhone} label="Nomor Telepon" value={hospital.phone_number} />
          <InfoRow icon={MdLocationOn} label="Kecamatan" value={hospital.kecamatan} />
          <InfoRow icon={MdLocationOn} label="Alamat" value={hospital.address} />
        </div>
      </div>
    </div>
  )
}
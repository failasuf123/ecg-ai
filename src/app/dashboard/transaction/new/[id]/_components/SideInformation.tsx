'use client'

import { SideInformationProps } from '@/types/Transaction'
import {
  FaCalendarAlt,
  FaUser,
  FaStethoscope,
  FaHospital,
} from 'react-icons/fa'



export default function SideInformation({ transaction }: SideInformationProps) {
  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleString('id-ID', {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    })
  }

  return (
    <div className="lg:col-span-1 order-2 lg:order-1">
      <div className="bg-white rounded-2xl shadow-sm border p-4 sm:p-6 space-y-4 sm:space-y-6">
        {/* Transaction Info */}
        <div>
          <h3 className="text-base sm:text-lg font-semibold text-gray-900 mb-3 sm:mb-4 flex items-center gap-2">
            <FaCalendarAlt className="w-4 h-4 sm:w-5 sm:h-5 text-blue-600" />
            Informasi Transaksi
          </h3>
          <div className="space-y-2 sm:space-y-3">
            <div>
              <p className="text-xs sm:text-sm text-gray-500">
                Tanggal Dibuat
              </p>
              <p className="text-gray-900 font-medium text-sm sm:text-base">
                {formatDate(transaction.created_at)}
              </p>
            </div>
            <div>
              <p className="text-xs sm:text-sm text-gray-500">
                Jenis Transaksi
              </p>
              <p className="text-gray-900 font-medium text-sm sm:text-base">
                {transaction.is_hospital_request
                  ? 'Transaksi Rumah Sakit'
                  : 'Transaksi Individu'}
              </p>
            </div>
            {transaction.is_referred && (
              <div>
                <p className="text-xs sm:text-sm text-gray-500">
                  Rujukan
                </p>
                <p className="text-gray-900 font-medium text-sm sm:text-base">
                  Dirujuk
                </p>
              </div>
            )}
          </div>
        </div>

        {/* Patient Info */}
        <div>
          <h3 className="text-base sm:text-lg font-semibold text-gray-900 mb-3 sm:mb-4 flex items-center gap-2">
            <FaUser className="w-4 h-4 sm:w-5 sm:h-5 text-green-600" />
            Data Pasien
          </h3>
          <div className="space-y-2 sm:space-y-3">
            <div>
              <p className="text-xs sm:text-sm text-gray-500">
                Nama Pasien
              </p>
              <p className="text-gray-900 font-medium text-sm sm:text-base">
                {transaction.patient.name}
              </p>
            </div>
            <div>
              <p className="text-xs sm:text-sm text-gray-500">
                No. Rekam Medis
              </p>
              <p className="text-gray-900 font-medium text-sm sm:text-base">
                {transaction.patient.no_medical_record}
              </p>
            </div>
          </div>
        </div>

        {/* Medical Staff */}
        <div>
          <h3 className="text-base sm:text-lg font-semibold text-gray-900 mb-3 sm:mb-4 flex items-center gap-2">
            <FaStethoscope className="w-4 h-4 sm:w-5 sm:h-5 text-purple-600" />
            Tenaga Medis
          </h3>
          <div className="space-y-2 sm:space-y-3">
            {transaction.nurse_name ? (
              <div>
                <p className="text-xs sm:text-sm text-gray-500">
                  Perawat
                </p>
                <p className="text-gray-900 font-medium text-sm sm:text-base">
                  {transaction.nurse_name}
                </p>
                {transaction.nurse_email && (
                  <p className="text-xs sm:text-sm text-gray-500">
                    {transaction.nurse_email}
                  </p>
                )}
              </div>
            ) : (
              <div>
                <p className="text-xs sm:text-sm text-gray-500">
                  Perawat
                </p>
                <p className="text-gray-900 font-medium text-sm sm:text-base text-gray-400">
                  Tidak ditentukan
                </p>
              </div>
            )}
            
            {transaction.doctor_name ? (
              <div>
                <p className="text-xs sm:text-sm text-gray-500">Dokter</p>
                <p className="text-gray-900 font-medium text-sm sm:text-base">
                  {transaction.doctor_name}
                </p>
                {transaction.doctor_email && (
                  <p className="text-xs sm:text-sm text-gray-500">
                    {transaction.doctor_email}
                  </p>
                )}
              </div>
            ) : (
              <div>
                <p className="text-xs sm:text-sm text-gray-500">Dokter</p>
                <p className="text-gray-900 font-medium text-sm sm:text-base text-gray-400">
                  Tidak ditentukan
                </p>
              </div>
            )}
          </div>
        </div>

        {/* Hospital Info */}
        {transaction.hospital_name && (
          <div>
            <h3 className="text-base sm:text-lg font-semibold text-gray-900 mb-3 sm:mb-4 flex items-center gap-2">
              <FaHospital className="w-4 h-4 sm:w-5 sm:h-5 text-red-600" />
              Rumah Sakit
            </h3>
            <div className="space-y-2 sm:space-y-3">
              <div>
                <p className="text-xs sm:text-sm text-gray-500">
                  Nama Rumah Sakit
                </p>
                <p className="text-gray-900 font-medium text-sm sm:text-base">
                  {transaction.hospital_name}
                </p>
              </div>
              {transaction.hospital_address && (
                <div>
                  <p className="text-xs sm:text-sm text-gray-500">
                    Alamat
                  </p>
                  <p className="text-gray-900 font-medium text-xs sm:text-sm">
                    {transaction.hospital_address}
                  </p>
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
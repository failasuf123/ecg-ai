import { motion } from 'framer-motion'
import { JSX } from 'react'
import { FaArrowLeft, FaCheck, FaHospital, FaUser, FaCalendarDay, FaExclamationTriangle, FaKey } from 'react-icons/fa'

interface AcceptInvitationFormProps {
  invitation: any
  invitationCode: string
  setInvitationCode: (code: string) => void
  onAccept: () => void
  onBack: () => void
  daysUntilExpiry: number
  getRoleIcon: (role: string) => JSX.Element
}

export function AcceptInvitationForm({
  invitation,
  invitationCode,
  setInvitationCode,
  onAccept,
  onBack,
  daysUntilExpiry,
  getRoleIcon
}: AcceptInvitationFormProps) {
  const getExpiryWarning = (days: number) => {
    if (days === 0) {
      return {
        color: 'text-red-600 bg-red-50 border-red-200',
        text: 'Undangan kadaluarsa hari ini!',
        icon: <FaExclamationTriangle className="w-4 h-4" />
      }
    }
    if (days <= 3) {
      return {
        color: 'text-orange-600 bg-orange-50 border-orange-200',
        text: `Undangan kadaluarsa dalam ${days} hari`,
        icon: <FaExclamationTriangle className="w-4 h-4" />
      }
    }
    return null
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    onAccept()
  }

  const expiryWarning = getExpiryWarning(daysUntilExpiry)

  return (
    <motion.div
      initial={{ opacity: 0, x: 20 }}
      animate={{ opacity: 1, x: 0 }}
      className="p-6"
    >
      {/* Back Button */}
      <button
        onClick={onBack}
        className="flex items-center space-x-2 text-gray-600 hover:text-gray-800 mb-4 transition-colors"
      >
        <FaArrowLeft className="w-4 h-4" />
        <span className="text-sm">Kembali ke daftar</span>
      </button>

      {/* Invitation Details */}
      <div className="bg-blue-50 rounded-lg p-4 border border-blue-200 mb-6">
        <div className="flex items-center space-x-3 mb-3">
          <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center">
            <FaHospital className="w-6 h-6 text-blue-600" />
          </div>
          <div>
            <h3 className="font-bold text-gray-900">{invitation.hospital_name}</h3>
            <div className="flex items-center space-x-2 mt-1">
              {getRoleIcon(invitation.role)}
              <span className="text-sm text-gray-600 capitalize">{invitation.role}</span>
            </div>
          </div>
        </div>

        <div className="space-y-2 text-sm text-gray-600">
          <div className="flex items-center space-x-2">
            <FaUser className="w-4 h-4 text-gray-400" />
            <span>Diundang oleh: <strong>{invitation.invited_by_name}</strong></span>
          </div>
          <div className="flex items-center space-x-2">
            <FaCalendarDay className="w-4 h-4 text-gray-400" />
            <span>Kadaluarsa: <strong>{new Date(invitation.expires_at).toLocaleDateString('id-ID')}</strong></span>
          </div>
        </div>

        {expiryWarning && (
          <div className={`mt-3 p-3 rounded-lg border ${expiryWarning.color} flex items-center space-x-2`}>
            {expiryWarning.icon}
            <span className="text-sm font-medium">{expiryWarning.text}</span>
          </div>
        )}
      </div>

      {/* Form Input Kode */}
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label htmlFor="invitationCode" className="block text-sm font-medium text-gray-700 mb-2">
            Masukkan Kode Undangan
          </label>
          <div className="relative">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
              <FaKey className="h-5 w-5 text-gray-400" />
            </div>
            <input
              type="text"
              id="invitationCode"
              value={invitationCode}
              onChange={(e) => setInvitationCode(e.target.value.toUpperCase())}
              placeholder="Masukkan kode undangan yang Anda terima"
              className="block w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors"
              maxLength={8}
              autoFocus
            />
          </div>
          <p className="mt-2 text-sm text-gray-500">
            Masukkan kode undangan 8 karakter yang Anda terima dari rumah sakit
          </p>
        </div>

        {/* Action Buttons */}
        <div className="space-y-3">
          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            type="submit"
            disabled={!invitationCode.trim()}
            className="w-full bg-green-600 hover:bg-green-700 disabled:bg-gray-400 disabled:cursor-not-allowed text-white py-3 px-4 rounded-lg font-medium flex items-center justify-center space-x-2 transition-colors"
          >
            <FaCheck className="w-5 h-5" />
            <span>Terima Undangan</span>
          </motion.button>

          <button
            type="button"
            onClick={onBack}
            className="w-full bg-gray-200 hover:bg-gray-300 text-gray-800 py-3 px-4 rounded-lg font-medium transition-colors"
          >
            Batal
          </button>
        </div>
      </form>

      {/* Info */}
      <div className="mt-6 p-4 bg-gray-50 rounded-lg border border-gray-200">
        <h4 className="font-medium text-gray-900 text-sm mb-2">
          Cara Mendapatkan Kode Undangan
        </h4>
        <ul className="text-gray-600 text-sm space-y-1">
          <li>• Minta kode undangan ke admin rumah sakit</li>
          <li>• Periksa email Anda untuk undangan otomatis</li>
          <li>• Kode biasanya berformat "RS" diikuti 6 karakter</li>
        </ul>
      </div>
    </motion.div>
  )
}
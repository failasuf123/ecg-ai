'use client'

import Link from 'next/link'
import { useState, useRef, useEffect } from 'react'
import { FaUserCircle, FaSignOutAlt, FaSpinner } from 'react-icons/fa'
import Image from 'next/image'

interface User {
  id_user: string
  id_google?: string
  username?: string
  name: string
  picture_url?: string
  email: string
  created_at: string
  is_profile_complete: boolean
  current_role?: string
}

interface Hospital {
  id: string
  name: string
  role: string
  address?: string
}

interface UserData {
  user: User
  is_profile_complete: boolean
  hospitals: Hospital[]
}

export default function Header() {
  const [showDropdown, setShowDropdown] = useState(false)
  const [userData, setUserData] = useState<UserData | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const dropdownRef = useRef<HTMLDivElement>(null)

  // Fetch user data on component mount
  useEffect(() => {
    const fetchUserData = async () => {
      try {
        setLoading(true)
        const response = await fetch('/api/auth/me')

        if (!response.ok) {
          throw new Error('Failed to fetch user data')
        }

        const data = await response.json()
        setUserData(data)
      } catch (err) {
        console.error('Error fetching user data:', err)
        setError('Failed to load user data')
      } finally {
        setLoading(false)
      }
    }

    fetchUserData()
  }, [])

  // Close dropdown when clicking outside
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(event.target as Node)
      ) {
        setShowDropdown(false)
      }
    }

    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [])

  const handleLogout = async () => {
    // Implement logout logic here

    // Clear cookies and redirect to login
    await fetch('/api/logout', { method: 'POST' })

    // Redirect to login page
    window.location.href = '/'
    setShowDropdown(false)
  }

  const getInitials = (name: string) => {
    return name
      .split(' ')
      .map((word) => word[0])
      .join('')
      .toUpperCase()
      .slice(0, 2)
  }

  // const getRoleDisplay = (role?: string) => {
  //   if (!role) return 'User'

  //   const roleMap: { [key: string]: string } = {
  //     'dokter': 'Dokter',
  //     'perawat': 'Perawat',
  //     'admin_rs': 'Admin Rumah Sakit'
  //   }

  //   return roleMap[role] || role
  // }

  return (
    <header className="bg-white shadow-sm border-b border-blue-200">
      <div className="px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          {/* Logo */}
          <Link href="/">
            <div className="flex items-center">
              <div className="flex items-center space-x-3">
                <div className="w-8 h-8 bg-blue-800 rounded-lg flex items-center justify-center">
                  <span className="text-white font-bold text-sm">AI</span>
                </div>
                <span className="text-xl font-bold text-blue-800">AI ECG</span>
              </div>
            </div>
          </Link>

          {/* Profile Dropdown */}
          <div className="relative" ref={dropdownRef}>
            <button
              onClick={() => setShowDropdown(!showDropdown)}
              className="flex items-center space-x-3 px-3 py-2 rounded-lg hover:bg-blue-50 transition-all duration-200 border border-transparent hover:border-blue-200"
              disabled={loading}
            >
              {loading ? (
                <div className="flex items-center space-x-2">
                  <FaSpinner className="w-5 h-5 text-blue-600 animate-spin" />
                  <span className="text-gray-500">Loading...</span>
                </div>
              ) : error ? (
                <div className="flex items-center space-x-2 text-red-600">
                  <FaUserCircle className="w-6 h-6" />
                  <span className="font-medium">Error</span>
                </div>
              ) : userData ? (
                <div className="flex items-center space-x-3">
                  {/* Profile Picture or Initials */}
                  {userData.user.picture_url ? (
                    <Image
                      src={userData.user.picture_url}
                      alt={userData.user.name}
                      width={32} // 8rem = 32px
                      height={32}
                      className="w-8 h-8 rounded-full border-2 border-blue-200 object-cover"
                    />
                  ) : (
                    <div className="w-8 h-8 bg-gradient-to-br from-blue-500 to-blue-700 rounded-full flex items-center justify-center border-2 border-blue-200">
                      <span className="text-white text-sm font-bold">
                        {getInitials(userData.user.name)}
                      </span>
                    </div>
                  )}

                  {/* User Info */}
                  <div className="hidden sm:block text-left">
                    <p className="font-semibold text-gray-900 text-sm">
                      {userData.user.name}
                    </p>
                    {/* <p className="text-xs text-gray-500">
                      {userData.user.current_role ? getRoleDisplay(userData.user.current_role) : 'User'}
                    </p> */}
                  </div>
                </div>
              ) : (
                <div className="flex items-center space-x-2">
                  <FaUserCircle className="w-6 h-6 text-blue-600" />
                  <span className="font-medium text-blue-800">Profile</span>
                </div>
              )}
            </button>

            {/* Dropdown Menu */}
            {showDropdown && userData && (
              <div className="absolute right-0 mt-2 w-80 bg-white rounded-xl shadow-lg border border-blue-200 py-2 z-50">
                {/* User Info Section */}
                <div className="px-4 py-3 border-b border-gray-100">
                  <div className="flex items-center space-x-3 mb-2">
                    {userData.user.picture_url ? (
                      <Image
                        src={userData.user.picture_url}
                        alt={userData.user.name}
                        width={48} // 12rem = 48px
                        height={48}
                        className="w-12 h-12 rounded-full border-2 border-blue-200 object-cover"
                      />
                    ) : (
                      <div className="w-12 h-12 bg-gradient-to-br from-blue-500 to-blue-700 rounded-full flex items-center justify-center border-2 border-blue-200">
                        <span className="text-white font-bold">
                          {getInitials(userData.user.name)}
                        </span>
                      </div>
                    )}
                    <div className="flex-1 min-w-0">
                      <p className="font-semibold text-gray-900 truncate">
                        {userData.user.name}
                      </p>
                      <p className="text-sm text-gray-500 truncate">
                        {userData.user.email}
                      </p>
                      {/* {userData.user.current_role && (
                        <span className="inline-block mt-1 px-2 py-1 bg-blue-100 text-blue-800 text-xs rounded-full">
                          {getRoleDisplay(userData.user.current_role)}
                        </span>
                      )} */}
                    </div>
                  </div>
                </div>

                {/* Hospitals Section */}
                {/* {userData.hospitals.length > 0 && (
                  <div className="px-4 py-3 border-b border-gray-100">
                    <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2">
                      Rumah Sakit
                    </p>
                    <div className="space-y-2">
                      {userData.hospitals.slice(0, 3).map((hospital) => (
                        <div key={hospital.id} className="flex items-center space-x-2 text-sm">
                          <FaHospital className="w-3 h-3 text-gray-400 flex-shrink-0" />
                          <span className="text-gray-700 truncate">{hospital.name}</span>
                          <span className="px-1.5 py-0.5 bg-gray-100 text-gray-600 text-xs rounded-full flex-shrink-0">
                            {getRoleDisplay(hospital.role)}
                          </span>
                        </div>
                      ))}
                      {userData.hospitals.length > 3 && (
                        <p className="text-xs text-gray-500 text-center">
                          +{userData.hospitals.length - 3} rumah sakit lainnya
                        </p>
                      )}
                    </div>
                  </div>
                )} */}

                {/* Profile Completion Status */}
                {/* {!userData.is_profile_complete && (
                  <div className="px-4 py-3 bg-yellow-50 border-b border-yellow-100">
                    <p className="text-xs text-yellow-800 font-medium">
                      ⚠️ Lengkapi profil Anda untuk akses penuh
                    </p>
                  </div>
                )} */}

                {/* Logout Button */}
                <div className="pt-1">
                  <button
                    onClick={handleLogout}
                    className="w-full flex items-center space-x-3 px-4 py-3 text-left text-red-600 hover:bg-red-50 transition-colors duration-200 rounded-lg mx-2 mb-1"
                  >
                    <FaSignOutAlt className="w-4 h-4 flex-shrink-0" />
                    <span className="font-medium">Logout</span>
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </header>
  )
}

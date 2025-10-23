'use client'

import { useState, useEffect } from 'react'
import HospitalRegisterForm from '@/app/register-hospital/_components/HospitalRegisterForm'
import LoginRequiredModal from '@/components/LoginRequiredModal'

export default function RegisterHospitalPage() {
  const [isAuthenticated, setIsAuthenticated] = useState(false)
  const [showModal, setShowModal] = useState(false)

  useEffect(() => {
    const hasToken = document.cookie.includes('access_token=')
    setIsAuthenticated(hasToken)
    if (!hasToken) setShowModal(true)
  }, [])

  return (
    <>
      {isAuthenticated ? (
        <HospitalRegisterForm />
      ) : (
        <LoginRequiredModal
          open={showModal}
          onClose={() => setShowModal(false)}
          onLoginSuccess={() => {
            setShowModal(false)
            setIsAuthenticated(true)
          }}
        />
      )}
    </>
  )
}
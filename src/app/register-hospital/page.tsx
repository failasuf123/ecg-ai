'use client'

import { useState, useEffect } from 'react'
import HospitalRegisterForm from '@/app/register-hospital/_components/HospitalRegisterForm'
import LoginRequiredModal from '@/components/LoginRequiredModal'

export default function RegisterHospitalPage() {
  const [isAuthenticated, setIsAuthenticated] = useState(true)
  const [showModal, setShowModal] = useState(false)

  useEffect(() => {
    const checkAuth = async () => {
      try {
        const res = await fetch('/api/auth/me', {
          credentials: 'include', // penting agar cookie dikirim
        });
  
        if (res.ok) {
          setIsAuthenticated(true);
          setShowModal(false);
        } else {
          setIsAuthenticated(false);
          setShowModal(true);
        }
      } catch (err) {
        setIsAuthenticated(false);
        setShowModal(true);
      }
    };
  
    checkAuth();
  }, []);
  

  return (
    <div className="p-8">
      <h1 className="text-2xl font-bold mb-6">Daftarkan Rumah Sakit Anda</h1>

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
    </div>
  )
}

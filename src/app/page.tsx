// app/page.tsx
'use client'
import SignInButton from '@/components/SignInButton'
import React, { useEffect, useState } from 'react'
import Image from 'next/image'

interface User {
  name?: string
  username?: string
  email: string
  picture_url?: string
}

export default function Page() {
  const [user, setUser] = useState<User | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    console.log('USERRR UPDATE ')
    console.log('username:', user?.username)
    console.log('picture url', user?.picture_url)
  }, [user])

  const fetchUser = async () => {
    setLoading(true)
    try {
      const res = await fetch('/api/auth/me')
      if (res.ok) {
        const data = await res.json()
        setUser(data.user)
      } else {
        setUser(null)
      }
    } catch (err) {
      console.error('Failed to fetch user:', err)
      setUser(null)
    } finally {
      setLoading(false)
    }
  }

  // 🔹 Fetch di mount awal
  useEffect(() => {
    fetchUser()
  }, [])

  const handleLogout = async () => {
    await fetch('/api/logout', { method: 'POST' })
    setUser(null)
  }

  return (
    <div className="min-h-screen bg-gray-50 font-inter">
      {/* ===== Header ===== */}
      <header className="bg-white shadow-sm sticky top-0 z-50">
        <nav className="container mx-auto px-6 py-4 flex justify-between items-center">
          {/* Logo */}
          <div className="text-2xl font-bold text-blue-800">AI ECG</div>

          {/* User / Login */}
          <div>
            {loading ? (
              <span className="text-gray-500 text-sm">Loading...</span>
            ) : user ? (
              <div className="flex items-center gap-3">
                <Image
                  src={user.picture_url || '/default-avatar.png'}
                  alt="Profile"
                  width={40}
                  height={40}
                  className="rounded-full border border-gray-200"
                />

                <span className="font-medium text-gray-700">
                  {user.name || user.username || user.email}
                </span>
                <button
                  onClick={handleLogout}
                  className="text-sm text-red-600 hover:underline ml-2"
                >
                  Logout
                </button>
              </div>
            ) : (
              <>
                <SignInButton onLoginSuccess={fetchUser} />
              </>
            )}
          </div>
        </nav>
      </header>

      <main>
        {/* ===== Hero Section ===== */}
        <section className="bg-blue-800 text-white">
          <div className="container mx-auto px-6 py-24 text-center">
            <h1 className="text-4xl md:text-5xl font-extrabold mb-4">
              Deteksi Dini Gagal Jantung. Didukung AI.
            </h1>
            <p className="text-lg md:text-xl text-blue-100 max-w-3xl mx-auto mb-8">
              Transformasikan Elektrokardiogram (EKG) standar Anda menjadi alat
              skrining penurunan Fraksi Ejeksi Ventrikel Kiri (LVEF &le;40%)
              yang akurat, cepat, dan terjangkau.
            </p>
            {/* Menggunakan tag <a> standar untuk pratinjau, 
                ganti dengan <Link> Next.js jika diperlukan */}
            <a
              href="/register-hospital"
              onClick={(e) => e.preventDefault()} // Mencegah navigasi di pratinjau
              className="bg-white text-blue-800 font-bold py-3 px-8 rounded-full text-lg hover:bg-gray-100 transition duration-300 shadow-lg"
            >
              Daftar Rumah Sakit
            </a>
          </div>
        </section>

        {/* ===== Problem Section ===== */}
        <section className="py-20 bg-white">
          <div className="container mx-auto px-6">
            <div className="text-center mb-12">
              <h2 className="text-3xl font-bold text-gray-900 mb-3">
                Tantangan Deteksi Gagal Jantung Saat Ini
              </h2>
              <p className="text-lg text-gray-600 max-w-2xl mx-auto">
                Deteksi dini sangat penting, namun sering terlewat karena gejala
                awal yang ringan dan keterbatasan alat diagnostik.
              </p>
            </div>

            <div className="grid md:grid-cols-2 gap-8">
              {/* Box 1: Echocardiogram */}
              <div className="bg-gray-50 border border-gray-200 rounded-lg p-6">
                <h3 className="text-xl font-semibold text-blue-800 mb-3">
                  Baku Emas (Echocardiogram)
                </h3>
                <p className="text-gray-700">
                  Meskipun menjadi baku emas untuk deteksi gangguan fungsi pompa
                  jantung, Echocardiogram mahal, ketersediaannya terbatas, dan
                  memerlukan kompetensi spesialistik.
                </p>
              </div>

              {/* Box 2: Electrocardiogram (ECG) */}
              <div className="bg-gray-50 border border-gray-200 rounded-lg p-6">
                <h3 className="text-xl font-semibold text-blue-800 mb-3">
                  Potensi EKG
                </h3>
                <p className="text-gray-700">
                  EKG tersedia luas di fasilitas kesehatan primer dan dikuasai
                  dokter umum. Sayangnya, EKG konvensional tidak memiliki
                  kriteria spesifik untuk mendeteksi gagal jantung.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* ===== Solution Section ===== */}
        <section className="py-20 bg-blue-50">
          <div className="container mx-auto px-6 text-center">
            <h2 className="text-3xl font-bold text-blue-900 mb-4">
              Solusi Kami: EKG yang Diperkuat AI
            </h2>
            <p className="text-lg text-gray-700 max-w-3xl mx-auto mb-10">
              Kami mengembangkan aplikasi web dan smartphone yang dilengkapi
              algoritma Kecerdasan Buatan (AI) untuk menganalisis hasil EKG.
              Aplikasi ini memberdayakan dokter umum di Faskes Primer untuk
              melakukan skrining awal LVEF &le;40% dengan lebih percaya diri.
            </p>

            <div className="grid md:grid-cols-3 gap-8">
              {/* Feature 1 */}
              <div className="bg-white p-6 rounded-lg shadow-md">
                <h3 className="text-xl font-semibold text-gray-900 mb-2">
                  Akurat & Tervalidasi
                </h3>
                <p className="text-gray-600">
                  Dikembangkan melalui kolaborasi FKUI & Fasilkom UI, model kami
                  mencapai Sensitivitas 88% dan AUC 0.94.
                </p>
              </div>
              {/* Feature 2 */}
              <div className="bg-white p-6 rounded-lg shadow-md">
                <h3 className="text-xl font-semibold text-gray-900 mb-2">
                  Aksesibel & Terjangkau
                </h3>
                <p className="text-gray-600">
                  Tidak memerlukan alat EKG baru. Ideal untuk masyarakat di
                  wilayah dengan fasilitas kesehatan terbatas.
                </p>
              </div>
              {/* Feature 3 */}
              <div className="bg-white p-6 rounded-lg shadow-md">
                <h3 className="text-xl font-semibold text-gray-900 mb-2">
                  Mudah Digunakan (Usable)
                </h3>
                <p className="text-gray-600">
                  Dirancang untuk integrasi dan kemudahan penggunaan oleh
                  klinisi non-spesialis (dokter umum).
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* ===== How It Works Section ===== */}
        <section className="py-20 bg-white">
          <div className="container mx-auto px-6">
            <h2 className="text-3xl font-bold text-center text-gray-900 mb-12">
              Hanya 3 Langkah Sederhana
            </h2>
            <div className="flex flex-col md:flex-row justify-center items-center gap-8 md:gap-16">
              {/* Step 1 */}
              <div className="text-center max-w-xs">
                <div className="bg-blue-800 text-white rounded-full w-16 h-16 flex items-center justify-center text-2xl font-bold mx-auto mb-4">
                  1
                </div>
                <h3 className="text-xl font-semibold mb-2">Unggah Hasil EKG</h3>
                <p className="text-gray-600">
                  Dokter umum di Faskes Primer mengunggah file hasil EKG pasien
                  ke aplikasi.
                </p>
              </div>

              {/* Step 2 */}
              <div className="text-center max-w-xs">
                <div className="bg-blue-800 text-white rounded-full w-16 h-16 flex items-center justify-center text-2xl font-bold mx-auto mb-4">
                  2
                </div>
                <h3 className="text-xl font-semibold mb-2">Analisis AI</h3>
                <p className="text-gray-600">
                  Algoritma AI kami menganalisis data EKG dalam hitungan detik
                  untuk mencari prediktor LVEF &le;40%.
                </p>
              </div>

              {/* Step 3 */}
              <div className="text-center max-w-xs">
                <div className="bg-blue-800 text-white rounded-full w-16 h-16 flex items-center justify-center text-2xl font-bold mx-auto mb-4">
                  3
                </div>
                <h3 className="text-xl font-semibold mb-2">
                  Dapatkan Hasil Probabilitas
                </h3>
                <p className="text-gray-600">
                  Aplikasi memberikan hasil probabilitas (tinggi/rendah) untuk
                  mengarahkan manajemen klinis.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* ===== Final CTA Section ===== */}
        <section className="bg-blue-900 text-white">
          <div className="container mx-auto px-6 py-20 text-center">
            <h2 className="text-3xl font-bold mb-4">
              Siap Mentransformasi Skrining Jantung Primer Anda?
            </h2>
            <p className="text-lg text-blue-100 max-w-2xl mx-auto mb-8">
              Bergabunglah dengan jaringan puskesmas, klinik pratama, dan RS
              tipe D untuk memberikan diagnosis dini yang lebih cepat dan akurat
              bagi masyarakat.
            </p>
            <a
              href="/register-hospital"
              onClick={(e) => e.preventDefault()} // Mencegah navigasi di pratinjau
              className="bg-white text-blue-800 font-bold py-3 px-8 rounded-full text-lg hover:bg-gray-100 transition duration-300 shadow-lg"
            >
              Daftar Rumah Sakit Sekarang
            </a>
          </div>
        </section>
      </main>

      {/* ===== Footer ===== */}
      <footer className="bg-gray-800 text-gray-400 py-10">
        <div className="container mx-auto px-6 text-center">
          <p className="text-lg font-bold text-white mb-2">AI ECG</p>
          <p className="text-sm">
            Sebuah inovasi kolaboratif antara Universitas Indonesia (FKUI,
            Fasilkom UI) dan PT AIROS Solusi Cerdas.
          </p>
          <p className="text-sm mt-4">
            © {new Date().getFullYear()} AI ECG. All rights reserved.
          </p>
        </div>
      </footer>
    </div>
  )
}

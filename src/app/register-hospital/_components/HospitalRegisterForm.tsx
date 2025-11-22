'use client'

import { useState } from 'react'
import { useRouter } from "next/navigation";
// Sesuaikan import ini dengan lokasi utils uploadthing kamu
import { UploadDropzone } from "@/utils/uploadthing"; 

export default function HospitalRegisterForm() {
  const router = useRouter();
  
  const [formData, setFormData] = useState({
    name: '',
    system_url: '',
    address: '',
    kecamatan: '',
    kabupaten: '',
    province: '',
    phone_number: '',
    // Tambahan Field Baru
    type_organization: '', 
    registration_docs_url: '',
  })

  const [loading, setLoading] = useState(false)
  const [message, setMessage] = useState<string | null>(null)
  const [copied, setCopied] = useState<'whatsapp' | 'email' | null>(null)
  
  // State khusus untuk UI Upload PDF
  const [uploadStatus, setUploadStatus] = useState<'idle' | 'uploading' | 'success' | 'error'>('idle');

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value })
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setMessage(null)

    // Validasi manual untuk memastikan file sudah diupload
    if (!formData.registration_docs_url) {
      setMessage('⚠️ Mohon upload dokumen registrasi terlebih dahulu.')
      setLoading(false)
      return
    }

    if (!formData.type_organization) {
        setMessage('⚠️ Mohon pilih tipe organisasi.')
        setLoading(false)
        return
    }

    try {
      const res = await fetch('/api/hospital/hospital-register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      })

      const data = await res.json()

      if (!res.ok) throw new Error(data.detail || 'Gagal membuat rumah sakit.')

      setMessage('✅ Rumah Sakit berhasil dibuat! Menunggu verifikasi admin.')
      
      // Reset Form
      setFormData({
        name: '',
        system_url: '',
        address: '',
        kecamatan: '',
        kabupaten: '',
        province: '',
        phone_number: '',
        type_organization: '',
        registration_docs_url: '',
      })
      setUploadStatus('idle')

      setTimeout(() => {
        router.push("/dashboard/organization/unverified");
      }, 2000);
    } catch (err: unknown) { 
  
      if (err instanceof Error) {
        setMessage(err.message)
      } else {
        setMessage('Terjadi kesalahan yang tidak diketahui')
      }
    } finally {
      setLoading(false)
    }
  }

  const copyToClipboard = (text: string, type: 'whatsapp' | 'email') => {
    navigator.clipboard.writeText(text)
    setCopied(type)
    setTimeout(() => setCopied(null), 2000)
  }

  const openWhatsApp = () => {
    window.open(`https://wa.me/6282223278363`, '_blank')
  }

  const openEmail = () => {
    window.open('mailto:failasuf.indi@ui.ac.id', '_blank')
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-white py-8 px-4">
      <div className="max-w-6xl mx-auto">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          
          {/* Form Section */}
          <div className="lg:col-span-2">
            <div className="bg-white rounded-2xl shadow-lg p-6 lg:p-8 border border-blue-100">
              <h1 className="text-2xl lg:text-3xl font-bold text-blue-800 mb-2">
                Pendaftaran Rumah Sakit
              </h1>
              <p className="text-gray-600 mb-8">
                Daftarkan rumah sakit Anda untuk bergabung dengan platform AI ECG kami
              </p>

              <form onSubmit={handleSubmit} className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  
                  {/* Nama Rumah Sakit */}
                  <div className="space-y-2">
                    <label className="text-sm font-medium text-blue-800">
                      Nama Rumah Sakit *
                    </label>
                    <input
                      required
                      name="name"
                      placeholder="Masukkan nama rumah sakit"
                      onChange={handleChange}
                      value={formData.name}
                      className="w-full px-4 py-3 border border-blue-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-800 focus:border-transparent transition-all duration-200 bg-white"
                    />
                  </div>

                  {/* System URL */}
                  <div className="space-y-2">
                    <label className="text-sm font-medium text-blue-800">
                      System URL
                    </label>
                    <input
                      name="system_url"
                      placeholder="URL sistem (opsional)"
                      onChange={handleChange}
                      value={formData.system_url}
                      className="w-full px-4 py-3 border border-blue-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-800 focus:border-transparent transition-all duration-200 bg-white"
                    />
                  </div>

                  {/* Tipe Organisasi (Dropdown Baru) */}
                  <div className="space-y-2">
                    <label className="text-sm font-medium text-blue-800">
                      Tipe Organisasi *
                    </label>
                    <div className="relative">
                        <select
                        required
                        name="type_organization"
                        onChange={handleChange}
                        value={formData.type_organization}
                        className="w-full px-4 py-3 border border-blue-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-800 focus:border-transparent transition-all duration-200 bg-white appearance-none cursor-pointer"
                        >
                            <option value="" disabled>Pilih Tipe Organisasi</option>
                            <option value="hospital_A">Rumah Sakit Tipe A</option>
                            <option value="hospital_B">Rumah Sakit Tipe B</option>
                            <option value="hospital_C">Rumah Sakit Tipe C</option>
                            <option value="hospital_D">Rumah Sakit Tipe D</option>
                            <option value="clinic">Klinik</option>
                            <option value="puskesmas">Puskesmas</option>
                        </select>
                        <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-4 text-blue-800">
                            <svg className="fill-current h-4 w-4" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20"><path d="M9.293 12.95l.707.707L15.657 8l-1.414-1.414L10 10.828 5.757 6.586 4.343 8z"/></svg>
                        </div>
                    </div>
                  </div>

                  {/* Nomor Telepon */}
                  <div className="space-y-2">
                    <label className="text-sm font-medium text-blue-800">
                      Nomor Telepon *
                    </label>
                    <input
                      required
                      name="phone_number"
                      placeholder="Nomor telepon rumah sakit"
                      onChange={handleChange}
                      value={formData.phone_number}
                      className="w-full px-4 py-3 border border-blue-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-800 focus:border-transparent transition-all duration-200 bg-white"
                    />
                  </div>

                  {/* Alamat */}
                  <div className="space-y-2 md:col-span-2">
                    <label className="text-sm font-medium text-blue-800">
                      Alamat Lengkap *
                    </label>
                    <input
                      required
                      name="address"
                      placeholder="Masukkan alamat lengkap rumah sakit"
                      onChange={handleChange}
                      value={formData.address}
                      className="w-full px-4 py-3 border border-blue-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-800 focus:border-transparent transition-all duration-200 bg-white"
                    />
                  </div>

                  {/* Wilayah (Kecamatan, Kabupaten, Provinsi) */}
                  <div className="space-y-2">
                    <label className="text-sm font-medium text-blue-800">
                      Kecamatan *
                    </label>
                    <input
                      required
                      name="kecamatan"
                      placeholder="Nama kecamatan"
                      onChange={handleChange}
                      value={formData.kecamatan}
                      className="w-full px-4 py-3 border border-blue-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-800 focus:border-transparent transition-all duration-200 bg-white"
                    />
                  </div>

                  <div className="space-y-2">
                    <label className="text-sm font-medium text-blue-800">
                      Kabupaten *
                    </label>
                    <input
                      required
                      name="kabupaten"
                      placeholder="Nama kabupaten"
                      onChange={handleChange}
                      value={formData.kabupaten}
                      className="w-full px-4 py-3 border border-blue-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-800 focus:border-transparent transition-all duration-200 bg-white"
                    />
                  </div>

                  <div className="space-y-2 md:col-span-2">
                    <label className="text-sm font-medium text-blue-800">
                      Provinsi *
                    </label>
                    <input
                      required
                      name="province"
                      placeholder="Nama provinsi"
                      onChange={handleChange}
                      value={formData.province}
                      className="w-full px-4 py-3 border border-blue-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-800 focus:border-transparent transition-all duration-200 bg-white"
                    />
                  </div>

                  {/* Upload Document PDF Section */}
                  <div className="space-y-2 md:col-span-2">
                    <label className="text-sm font-medium text-blue-800 flex justify-between items-center">
                        <span>Dokumen Registrasi (PDF) *</span>
                        {uploadStatus === 'success' && (
                             <span className="text-green-600 text-xs font-bold bg-green-100 px-2 py-1 rounded-full">✓ Terupload</span>
                        )}
                    </label>
                    
                    {/* Container Upload */}
                    <div className={uploadStatus === 'success' ? 'opacity-50 pointer-events-none' : ''}>
                        <UploadDropzone
                            endpoint="pdfUploader" 
                            className="border-3 border-dashed border-blue-200 bg-blue-50/50 rounded-2xl p-6 hover:border-blue-300 hover:bg-blue-50 transition-all duration-300 ut-label:text-blue-800 ut-label:font-semibold ut-button:bg-blue-800 ut-button:ut-readying:bg-blue-600 ut-button:ut-uploading:bg-blue-600"
                            onClientUploadComplete={(res) => {
                                if (res && res.length > 0) {
                                    const uploadedFile = res[0]
                                    setFormData({
                                        ...formData,
                                        registration_docs_url: uploadedFile.url
                                    })
                                    setUploadStatus('success')
                                    // Optional: alert("Dokumen berhasil diupload!")
                                }
                            }}
                            onUploadError={(error: Error) => {
                                setUploadStatus('error')
                                alert(`Error upload: ${error.message}`)
                            }}
                            onUploadBegin={() => {
                                setUploadStatus('uploading')
                            }}
                        />
                    </div>
                    
                    {/* Menampilkan nama file atau link jika sudah upload */}
                    {formData.registration_docs_url && (
                        <div className="mt-2 p-3 bg-green-50 border border-green-200 rounded-lg flex items-center justify-between">
                             <div className="flex items-center text-sm text-green-800">
                                <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"></path></svg>
                                Dokumen PDF tersimpan.
                             </div>
                             <button 
                                type="button"
                                onClick={() => {
                                    setFormData({...formData, registration_docs_url: ''});
                                    setUploadStatus('idle');
                                }}
                                className="text-xs text-red-500 hover:underline font-semibold"
                             >
                                Ganti File
                             </button>
                        </div>
                    )}
                  </div>

                </div>

                <button
                  disabled={loading || !formData.registration_docs_url} 
                  type="submit"
                  className="w-full bg-blue-800 text-white py-4 rounded-xl hover:bg-blue-900 disabled:bg-gray-400 disabled:cursor-not-allowed transition-all duration-200 font-semibold shadow-lg shadow-blue-800/25 mt-8"
                >
                  {loading ? (
                    <span className="flex items-center justify-center">
                      <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                      </svg>
                      Memproses Pendaftaran...
                    </span>
                  ) : (
                    'Daftarkan Rumah Sakit'
                  )}
                </button>

                {message && (
                  <div className={`p-4 rounded-xl text-center text-sm font-medium ${
                    message.includes('✅') 
                      ? 'bg-green-50 text-green-800 border border-green-200' 
                      : 'bg-red-50 text-red-800 border border-red-200'
                  }`}>
                    {message}
                  </div>
                )}
              </form>
            </div>
          </div>

          {/* Contact Admin Section - Tidak Ada Perubahan */}
          <div className="lg:col-span-1">
            <div className="bg-white rounded-2xl shadow-lg p-6 lg:p-8 border border-blue-100 sticky top-8">
              <div className="text-center mb-8">
                <div className="w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-4">
                  <svg className="w-8 h-8 text-blue-800" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" />
                  </svg>
                </div>
                <h3 className="text-xl font-bold text-blue-800 mb-2">
                  Butuh Bantuan?
                </h3>
                <p className="text-gray-600 text-sm">
                  Hubungi admin AI ECG untuk proses verifikasi dan pendaftaran rumah sakit
                </p>
              </div>

              <div className="space-y-6">
                {/* WhatsApp Contact */}
                <div className="bg-blue-50 rounded-xl p-4 border border-blue-200">
                  <div className="flex items-center mb-3">
                    <div className="w-10 h-10 bg-green-500 rounded-full flex items-center justify-center mr-3">
                      <svg className="w-5 h-5 text-white" fill="currentColor" viewBox="0 0 24 24">
                        <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893c0-3.189-1.248-6.189-3.515-8.444"/>
                      </svg>
                    </div>
                    <div>
                      <h4 className="font-semibold text-blue-800">WhatsApp</h4>
                      <p className="text-sm text-gray-600">Failasuf Indi Marsendy</p>
                    </div>
                  </div>
                  <p className="text-lg font-mono text-gray-800 mb-3">082223278363</p>
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => copyToClipboard('082223278363', 'whatsapp')}
                      className="flex-1 bg-white text-blue-800 py-2 rounded-lg border border-blue-800 hover:bg-blue-50 transition-colors duration-200 font-medium text-sm"
                    >
                      {copied === 'whatsapp' ? 'Tersalin!' : 'Salin'}
                    </button>
                    <button
                      type="button"
                      onClick={openWhatsApp}
                      className="flex-1 bg-green-500 text-white py-2 rounded-lg hover:bg-green-600 transition-colors duration-200 font-medium text-sm flex items-center justify-center"
                    >
                      <svg className="w-4 h-4 mr-2" fill="currentColor" viewBox="0 0 24 24">
                        <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893c0-3.189-1.248-6.189-3.515-8.444"/>
                      </svg>
                      Chat
                    </button>
                  </div>
                </div>

                {/* Email Contact */}
                <div className="bg-blue-50 rounded-xl p-4 border border-blue-200">
                  <div className="flex items-center mb-3">
                    <div className="w-10 h-10 bg-blue-600 rounded-full flex items-center justify-center mr-3">
                      <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                      </svg>
                    </div>
                    <div>
                      <h4 className="font-semibold text-blue-800">Email</h4>
                      <p className="text-sm text-gray-600">Kontak via Email</p>
                    </div>
                  </div>
                  <p className="text-sm font-mono text-gray-800 mb-3 break-all">failasuf.indi@ui.ac.id</p>
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => copyToClipboard('failasuf.indi@ui.ac.id', 'email')}
                      className="flex-1 bg-white text-blue-800 py-2 rounded-lg border border-blue-800 hover:bg-blue-50 transition-colors duration-200 font-medium text-sm"
                    >
                      {copied === 'email' ? 'Tersalin!' : 'Salin'}
                    </button>
                    <button
                      type="button"
                      onClick={openEmail}
                      className="flex-1 bg-blue-600 text-white py-2 rounded-lg hover:bg-blue-700 transition-colors duration-200 font-medium text-sm flex items-center justify-center"
                    >
                      <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                      </svg>
                      Email
                    </button>
                  </div>
                </div>
              </div>

              <div className="mt-6 p-4 bg-yellow-50 rounded-xl border border-yellow-200">
                <p className="text-sm text-yellow-800 text-center">
                  📞 Tim admin akan membantu proses verifikasi dan pendaftaran rumah sakit Anda dengan cepat dan mudah.
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
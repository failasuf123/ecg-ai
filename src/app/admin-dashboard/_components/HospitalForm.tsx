// /admin-dashboard/_components/HospitalForm.tsx
"use client";

import { useState } from "react";
import { Plus, Building2 } from "lucide-react";

interface CreateHospitalRequest {
  name: string;
  system_url?: string;
  address: string;
  kecamatan: string;
  kabupaten: string;
  province: string;
  phone_number: string;
  registration_docs_url: string;
  type_organization: string;
}

interface HospitalFormProps {
  onCreateHospital: (data: CreateHospitalRequest) => Promise<{ success: boolean; error?: string }>;
}

export default function HospitalForm({ onCreateHospital }: HospitalFormProps) {
  const [formData, setFormData] = useState<CreateHospitalRequest>({
    name: "",
    address: "",
    kecamatan: "",
    kabupaten: "",
    province: "",
    phone_number: "",
    registration_docs_url: "",
    type_organization: "",
  });
  
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    setSuccess(false);

    try {
      const result = await onCreateHospital(formData);
      
      if (result.success) {
        setSuccess(true);
        setFormData({
          name: "",
          address: "",
          kecamatan: "",
          kabupaten: "",
          province: "",
          phone_number: "",
          registration_docs_url: "",
          type_organization: "",
        });
        
        // Reset success message after 3 seconds
        setTimeout(() => setSuccess(false), 3000);
      } else {
        setError(result.error || "Gagal membuat rumah sakit");
      }
    } catch (error) {
      setError("Terjadi kesalahan saat membuat rumah sakit");
      console.error("Error creating hospital:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (field: keyof CreateHospitalRequest, value: string) => {
    setFormData(prev => ({
      ...prev,
      [field]: value
    }));
  };

  return (
    <div className="bg-white border border-gray-100 rounded-2xl shadow-sm p-6">
      <div className="flex items-center gap-2 mb-4">
        <Building2 className="text-blue-600 w-5 h-5" />
        <h2 className="font-bold text-gray-800 text-lg">Tambah Rumah Sakit</h2>
      </div>
      
      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg mb-4">
          {error}
        </div>
      )}
      
      {success && (
        <div className="bg-green-50 border border-green-200 text-green-700 px-4 py-3 rounded-lg mb-4">
          Rumah sakit berhasil ditambahkan!
        </div>
      )}
      
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Nama Rumah Sakit *
            </label>
            <input
              type="text"
              value={formData.name}
              onChange={(e) => handleChange('name', e.target.value)}
              className="w-full px-4 py-2.5 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition-all text-gray-700 placeholder:text-gray-400 bg-gray-50 focus:bg-white"
              placeholder="Masukkan nama rumah sakit"
              required
            />
          </div>
          
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Nomor Telepon *
            </label>
            <input
              type="text"
              value={formData.phone_number}
              onChange={(e) => handleChange('phone_number', e.target.value)}
              className="w-full px-4 py-2.5 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition-all text-gray-700 placeholder:text-gray-400 bg-gray-50 focus:bg-white"
              placeholder="Masukkan nomor telepon"
              required
            />
          </div>
          
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Alamat *
            </label>
            <input
              type="text"
              value={formData.address}
              onChange={(e) => handleChange('address', e.target.value)}
              className="w-full px-4 py-2.5 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition-all text-gray-700 placeholder:text-gray-400 bg-gray-50 focus:bg-white"
              placeholder="Masukkan alamat lengkap"
              required
            />
          </div>
          
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Kecamatan *
            </label>
            <input
              type="text"
              value={formData.kecamatan}
              onChange={(e) => handleChange('kecamatan', e.target.value)}
              className="w-full px-4 py-2.5 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition-all text-gray-700 placeholder:text-gray-400 bg-gray-50 focus:bg-white"
              placeholder="Masukkan kecamatan"
              required
            />
          </div>
          
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Kabupaten *
            </label>
            <input
              type="text"
              value={formData.kabupaten}
              onChange={(e) => handleChange('kabupaten', e.target.value)}
              className="w-full px-4 py-2.5 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition-all text-gray-700 placeholder:text-gray-400 bg-gray-50 focus:bg-white"
              placeholder="Masukkan kabupaten"
              required
            />
          </div>
          
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Provinsi *
            </label>
            <input
              type="text"
              value={formData.province}
              onChange={(e) => handleChange('province', e.target.value)}
              className="w-full px-4 py-2.5 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition-all text-gray-700 placeholder:text-gray-400 bg-gray-50 focus:bg-white"
              placeholder="Masukkan provinsi"
              required
            />
          </div>
          
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              URL Dokumen Registrasi *
            </label>
            <input
              type="url"
              value={formData.registration_docs_url}
              onChange={(e) => handleChange('registration_docs_url', e.target.value)}
              className="w-full px-4 py-2.5 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition-all text-gray-700 placeholder:text-gray-400 bg-gray-50 focus:bg-white"
              placeholder="https://example.com/docs.pdf"
              required
            />
          </div>
          
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Tipe Organisasi *
            </label>
            <input
              type="text"
              value={formData.type_organization}
              onChange={(e) => handleChange('type_organization', e.target.value)}
              className="w-full px-4 py-2.5 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition-all text-gray-700 placeholder:text-gray-400 bg-gray-50 focus:bg-white"
              placeholder="Masukkan tipe organisasi"
              required
            />
          </div>
        </div>

        <div className="flex justify-end">
          <button 
            type="submit" 
            disabled={loading}
            className="flex items-center justify-center gap-2 bg-gray-900 hover:bg-gray-800 text-white px-6 py-2.5 rounded-xl font-medium transition-all shadow-lg shadow-gray-200 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <Plus size={18} />
            <span>{loading ? "Membuat..." : "Tambah Data"}</span>
          </button>
        </div>
      </form>
    </div>
  );
}
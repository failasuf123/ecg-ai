// /admin-dashboard/_components/HospitalList.tsx
"use client";

import { useState, useRef, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { 
  Check, X, Loader2, Search, Filter, MoreHorizontal, 
  AlertTriangle, Eye, FileText, MapPin, Phone, Calendar,
  Building, Globe, Users, Download, ExternalLink
} from "lucide-react";

interface Hospital {
  id_hospital: string;
  name: string;
  system_url: string;
  address: string;
  kecamatan: string;
  kabupaten: string;
  province: string;
  phone_number: string;
  created_at: string;
  is_active: boolean;
  registration_docs_url: string;
  type_organization: string;
  total_users?: number;
}

interface HospitalListProps {
  data: Hospital[];
  onToggleAccess: (hospitalId: string) => Promise<{ success: boolean; error?: string }>;
}

export default function HospitalList({ data, onToggleAccess }: HospitalListProps) {
  const [search, setSearch] = useState("");
  const [filterActive, setFilterActive] = useState<null | boolean>(null);
  const [selectedHospital, setSelectedHospital] = useState<Hospital | null>(null);
  const [selectedHospitalDetail, setSelectedHospitalDetail] = useState<Hospital | null>(null);
  const [loadingId, setLoadingId] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const [openDropdownId, setOpenDropdownId] = useState<string | null>(null);

  useEffect(() => {
    console.log(selectedHospitalDetail)
  })

  const filtered = data.filter(
    (h) =>
      h.name.toLowerCase().includes(search.toLowerCase()) &&
      (filterActive === null || h.is_active === filterActive)
  );

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setOpenDropdownId(null);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleToggleAccess = async () => {
    if (!selectedHospital) return;

    console.log('Toggling access for hospital:', selectedHospital.id_hospital);
    
    setLoadingId(selectedHospital.id_hospital);
    setActionError(null);
    
    try {
      const result = await onToggleAccess(selectedHospital.id_hospital);
      
      if (result.success) {
        setSelectedHospital(null);
        setOpenDropdownId(null);
      } else {
        setActionError(result.error || "Gagal mengubah status akses");
      }
    } catch (error) {
      setActionError("Terjadi kesalahan saat mengubah status");
      console.error("Gagal update status", error);
    } finally {
      setLoadingId(null);
    }
  };

  const handleViewDetails = (hospital: Hospital) => {
    setSelectedHospitalDetail(hospital);
    setOpenDropdownId(null);
  };

  const handleOpenDocument = () => {
    if (selectedHospitalDetail?.registration_docs_url) {
      window.open(selectedHospitalDetail.registration_docs_url, '_blank');
    }
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('id-ID', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  };

  return (
    <>
      <div className="bg-white border border-gray-100 rounded-2xl shadow-sm flex flex-col relative z-0">
        {/* Toolbar Section */}
        <div className="p-5 border-b border-gray-100 flex flex-col sm:flex-row justify-between gap-4 items-center bg-white rounded-t-2xl">
          <div className="relative w-full sm:w-1/3">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 w-4 h-4" />
            <input
              type="text"
              placeholder="Cari rumah sakit..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none transition-all text-sm"
            />
          </div>

          <div className="flex items-center gap-2 w-full sm:w-auto">
            <div className="relative w-full sm:w-auto">
              <Filter className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 w-4 h-4" />
              <select
                onChange={(e) =>
                  setFilterActive(
                    e.target.value === "all" ? null : e.target.value === "true"
                  )
                }
                className="w-full sm:w-auto pl-9 pr-8 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none text-sm text-gray-600 bg-white appearance-none cursor-pointer"
              >
                <option value="all">Semua Status</option>
                <option value="true">Aktif</option>
                <option value="false">Nonaktif</option>
              </select>
            </div>
          </div>
        </div>

        {/* Table Section */}
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-gray-50/50 text-gray-500 text-xs uppercase tracking-wider border-b border-gray-100">
                <th className="py-4 px-6 font-semibold">Nama Rumah Sakit</th>
                <th className="py-4 px-6 font-semibold">Alamat</th>
                <th className="py-4 px-6 font-semibold w-32 text-center">Status</th>
                <th className="py-4 px-6 font-semibold w-32 text-center">Aksi</th>
              </tr>
            </thead>
            <tbody className="text-sm text-gray-700 divide-y divide-gray-50">
              {filtered.map((hospital, index) => (
                <tr key={hospital.id_hospital ?? index} className="hover:bg-blue-50/30 transition-colors">
                  <td className="py-4 px-6 font-medium text-gray-900">{hospital.name}</td>
                  <td className="py-4 px-6 text-gray-600">
                    {hospital.address}, {hospital.kecamatan}, {hospital.kabupaten}
                  </td>
                  <td className="py-4 px-6 text-center">
                    <span
                      className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border ${
                        hospital.is_active
                          ? "bg-green-50 text-green-700 border-green-100"
                          : "bg-gray-100 text-gray-600 border-gray-200"
                      }`}
                    >
                      <div className={`w-1.5 h-1.5 rounded-full mr-1.5 ${hospital.is_active ? 'bg-green-500' : 'bg-gray-400'}`}></div>
                      {hospital.is_active ? "Aktif" : "Nonaktif"}
                    </span>
                  </td>
                  <td className="py-4 px-6 text-center relative">
                    <div className="flex justify-center" ref={dropdownRef}>
                      <button
                        onClick={() => setOpenDropdownId(
                          openDropdownId === hospital.id_hospital ? null : hospital.id_hospital
                        )}
                        className="p-2 rounded-lg text-gray-400 hover:bg-blue-50 hover:text-blue-600 transition-colors"
                      >
                        <MoreHorizontal size={18} />
                      </button>

                      {/* Dropdown Menu */}
                      <AnimatePresence>
                        {openDropdownId === hospital.id_hospital && (
                          <motion.div
                            initial={{ opacity: 0, scale: 0.95, y: -10 }}
                            animate={{ opacity: 1, scale: 1, y: 0 }}
                            exit={{ opacity: 0, scale: 0.95, y: -10 }}
                            className="absolute right-0 top-12 mt-1 w-48 bg-white border border-gray-200 rounded-xl shadow-lg z-50 overflow-hidden"
                          >
                            <div className="py-1">
                              <button
                                onClick={() => handleViewDetails(hospital)}
                                className="flex items-center w-full px-4 py-2 text-sm text-gray-700 hover:bg-blue-50 hover:text-blue-600 transition-colors"
                              >
                                <Eye size={16} className="mr-3" />
                                Lihat Detail
                              </button>
                              <button
                                onClick={() => {
                                  setSelectedHospital(hospital);
                                  setOpenDropdownId(null);
                                }}
                                className="flex items-center w-full px-4 py-2 text-sm text-gray-700 hover:bg-blue-50 hover:text-blue-600 transition-colors"
                              >
                                <X size={16} className="mr-3" />
                                {hospital.is_active ? "Nonaktifkan" : "Aktifkan"}
                              </button>
                            </div>
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          {filtered.length === 0 && (
            <div className="flex flex-col items-center justify-center py-12 text-center">
              <div className="bg-gray-50 p-4 rounded-full mb-3">
                <Search className="text-gray-400 w-6 h-6" />
              </div>
              <p className="text-gray-900 font-medium">Data tidak ditemukan</p>
            </div>
          )}
        </div>
      </div>

      {/* MODAL CONFIRMATION TOGGLE ACCESS */}
      <AnimatePresence>
        {selectedHospital && (
          <div className="fixed inset-0 z-[9999] flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => !loadingId && setSelectedHospital(null)}
              className="absolute inset-0 bg-black/20 backdrop-blur-sm"
            />

            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              className="bg-white rounded-2xl shadow-2xl w-full max-w-sm p-6 relative z-10 overflow-hidden"
            >
              <div className="flex flex-col items-center text-center">
                <div className={`p-3 rounded-full mb-4 ${selectedHospital.is_active ? 'bg-red-50 text-red-500' : 'bg-green-50 text-green-500'}`}>
                  <AlertTriangle size={28} />
                </div>
                
                <h3 className="text-lg font-bold text-gray-900">
                  Konfirmasi Akses
                </h3>
                
                {actionError && (
                  <div className="bg-red-50 border border-red-200 text-red-700 px-3 py-2 rounded-lg text-sm mb-4 w-full">
                    {actionError}
                  </div>
                )}
                
                <p className="text-gray-500 text-sm mt-2 mb-6 leading-relaxed">
                  Apakah Anda yakin ingin <br/>
                  <span className={`font-bold ${selectedHospital.is_active ? 'text-red-600' : 'text-green-600'}`}>
                    {selectedHospital.is_active ? "MENONAKTIFKAN" : "MENGAKTIFKAN"}
                  </span>
                  <br/> akses untuk <strong>{selectedHospital.name}</strong>?
                </p>

                <div className="flex w-full gap-3">
                  <button
                    onClick={() => {
                      setSelectedHospital(null);
                      setActionError(null);
                    }}
                    disabled={!!loadingId}
                    className="flex-1 py-2.5 rounded-xl border border-gray-200 text-gray-600 font-medium hover:bg-gray-50 transition-colors disabled:opacity-50"
                  >
                    Batal
                  </button>
                  
                  <button
                    onClick={handleToggleAccess}
                    disabled={!!loadingId}
                    className={`flex-1 py-2.5 rounded-xl text-white font-medium flex items-center justify-center gap-2 transition-all shadow-lg ${
                      selectedHospital.is_active 
                      ? 'bg-red-500 hover:bg-red-600 shadow-red-200' 
                      : 'bg-green-600 hover:bg-green-700 shadow-green-200'
                    } disabled:opacity-70`}
                  >
                    {loadingId ? (
                      <Loader2 size={18} className="animate-spin" />
                    ) : (
                      selectedHospital.is_active ? <X size={18} /> : <Check size={18} />
                    )}
                    {loadingId ? "Proses..." : (selectedHospital.is_active ? "Matikan" : "Aktifkan")}
                  </button>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* DETAIL DRAWER */}
      <AnimatePresence>
        {selectedHospitalDetail && (
          <>
            {/* Backdrop */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setSelectedHospitalDetail(null)}
              className="fixed inset-0 bg-black/20 backdrop-blur-sm z-[10000]"
            />
            
            {/* Drawer */}
            <motion.div
              initial={{ x: "100%" }}
              animate={{ x: 0 }}
              exit={{ x: "100%" }}
              transition={{ type: "spring", damping: 30, stiffness: 300 }}
              className="fixed right-0 top-0 h-full w-full max-w-md bg-white shadow-2xl z-[10001] overflow-y-auto"
            >
              <div className="p-6">
                {/* Header */}
                <div className="flex items-center justify-between mb-6">
                  <h2 className="text-xl font-bold text-gray-900">Detail Rumah Sakit</h2>
                  <button
                    onClick={() => setSelectedHospitalDetail(null)}
                    className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
                  >
                    <X size={20} />
                  </button>
                </div>

                {/* Hospital Info Card */}
                <div className="bg-blue-50 border border-blue-200 rounded-xl p-4 mb-6">
                  <div className="flex items-start gap-3">
                    <div className="p-2 bg-blue-100 rounded-lg">
                      <Building className="text-blue-600 w-5 h-5" />
                    </div>
                    <div>
                      <h3 className="font-semibold text-gray-900 text-lg">
                        {selectedHospitalDetail.name}
                      </h3>
                      <p className="text-blue-600 text-sm font-medium">
                        {selectedHospitalDetail.type_organization}
                      </p>
                    </div>
                  </div>
                </div>

                {/* Status Badge */}
                <div className="flex items-center justify-between mb-6 p-3 bg-gray-50 rounded-lg">
                  <span className="text-sm font-medium text-gray-700">Status</span>
                  <span className={`inline-flex items-center px-3 py-1 rounded-full text-sm font-medium ${
                    selectedHospitalDetail.is_active
                      ? "bg-green-100 text-green-800"
                      : "bg-gray-100 text-gray-800"
                  }`}>
                    {selectedHospitalDetail.is_active ? "Aktif" : "Nonaktif"}
                  </span>
                </div>

                {/* Information Grid */}
                <div className="space-y-4">
                  <div className="flex items-start gap-3">
                    <MapPin className="text-gray-400 w-5 h-5 mt-0.5" />
                    <div>
                      <p className="text-sm font-medium text-gray-700">Alamat Lengkap</p>
                      <p className="text-gray-600 text-sm">
                        {selectedHospitalDetail.address}<br />
                        Kec. {selectedHospitalDetail.kecamatan}<br />
                        Kab. {selectedHospitalDetail.kabupaten}<br />
                        Prov. {selectedHospitalDetail.province}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-3">
                    <Phone className="text-gray-400 w-5 h-5" />
                    <div>
                      <p className="text-sm font-medium text-gray-700">Telepon</p>
                      <p className="text-gray-600 text-sm">{selectedHospitalDetail.phone_number}</p>
                    </div>
                  </div>

                  {selectedHospitalDetail.system_url && (
                    <div className="flex items-center gap-3">
                      <Globe className="text-gray-400 w-5 h-5" />
                      <div>
                        <p className="text-sm font-medium text-gray-700">System URL</p>
                        <a 
                          href={selectedHospitalDetail.system_url} 
                          target="_blank" 
                          rel="noopener noreferrer"
                          className="text-blue-600 text-sm hover:underline flex items-center gap-1"
                        >
                          {selectedHospitalDetail.system_url}
                          <ExternalLink size={14} />
                        </a>
                      </div>
                    </div>
                  )}

                  <div className="flex items-center gap-3">
                    <Users className="text-gray-400 w-5 h-5" />
                    <div>
                      <p className="text-sm font-medium text-gray-700">Total Pengguna</p>
                      <p className="text-gray-600 text-sm">
                        {selectedHospitalDetail.total_users || 0} pengguna terdaftar
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-3">
                    <Calendar className="text-gray-400 w-5 h-5" />
                    <div>
                      <p className="text-sm font-medium text-gray-700">Bergabung Pada</p>
                      <p className="text-gray-600 text-sm">
                        {formatDate(selectedHospitalDetail.created_at)}
                      </p>
                    </div>
                  </div>
                </div>

                {/* Document Section */}
                <div className="mt-8 pt-6 border-t border-gray-200">
                  <div className="flex items-center justify-between mb-4">
                    <h3 className="font-semibold text-gray-900">Dokumen Registrasi</h3>
                    <FileText className="text-gray-400 w-5 h-5" />
                  </div>
                  
                  <div className="bg-gray-50 border border-gray-200 rounded-lg p-4">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <div className="p-2 bg-white rounded-lg border">
                          <FileText className="text-blue-600 w-4 h-4" />
                        </div>
                        <div>
                          <p className="text-sm font-medium text-gray-700">Dokumen Pendaftaran</p>
                          <p className="text-gray-500 text-xs">File registrasi rumah sakit</p>
                        </div>
                      </div>
                      
                      <button
                        onClick={handleOpenDocument}
                        className="flex items-center gap-2 px-3 py-2 bg-blue-600 text-white text-sm font-medium rounded-lg hover:bg-blue-700 transition-colors"
                      >
                        <Download size={16} />
                        Buka
                      </button>
                    </div>
                    
                    {!selectedHospitalDetail.registration_docs_url && (
                      <p className="text-orange-600 text-sm mt-2 text-center">
                        Dokumen tidak tersedia
                      </p>
                    )}
                  </div>
                </div>

                {/* Action Buttons */}
                <div className="mt-8 pt-6 border-t border-gray-200">
                  <div className="flex gap-3">
                    <button
                      onClick={() => {
                        setSelectedHospital(selectedHospitalDetail);
                        setSelectedHospitalDetail(null);
                      }}
                      className={`flex-1 py-3 px-4 rounded-xl font-medium text-center transition-all ${
                        selectedHospitalDetail.is_active
                          ? 'bg-red-500 hover:bg-red-600 text-white shadow-lg shadow-red-200'
                          : 'bg-green-600 hover:bg-green-700 text-white shadow-lg shadow-green-200'
                      }`}
                    >
                      {selectedHospitalDetail.is_active ? 'Nonaktifkan' : 'Aktifkan'}
                    </button>
                    
                    <button
                      onClick={() => setSelectedHospitalDetail(null)}
                      className="flex-1 py-3 px-4 border border-gray-300 text-gray-700 rounded-xl font-medium hover:bg-gray-50 transition-colors"
                    >
                      Tutup
                    </button>
                  </div>
                </div>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </>
  );
}
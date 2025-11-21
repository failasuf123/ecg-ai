"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Check, X, Loader2, Search, Filter, MoreHorizontal, AlertTriangle } from "lucide-react";

export default function HospitalList({ data }: { data: any[] }) {
  const [search, setSearch] = useState("");
  const [filterActive, setFilterActive] = useState<null | boolean>(null);
  
  // State sekarang menyimpan OBJECT rumah sakit yang dipilih, bukan cuma ID
  const [selectedHospital, setSelectedHospital] = useState<any | null>(null);
  const [loadingId, setLoadingId] = useState<number | null>(null);

  const filtered = data.filter(
    (h) =>
      h.name.toLowerCase().includes(search.toLowerCase()) &&
      (filterActive === null || h.is_active === filterActive)
  );

  const toggleAccess = async () => {
    if (!selectedHospital) return;

    const id = selectedHospital.id;
    setLoadingId(id);
    
    try {
      await fetch(`/api/admin_manage/hospital/${id}/access`, { method: "PATCH" });
      location.reload();
    } catch (error) {
      console.error("Gagal update status", error);
      setLoadingId(null); // Reset loading jika gagal agar tidak stuck
    }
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
                <th className="py-4 px-6 font-semibold w-32 text-center">Status</th>
                <th className="py-4 px-6 font-semibold w-32 text-center">Aksi</th>
              </tr>
            </thead>
            <tbody className="text-sm text-gray-700 divide-y divide-gray-50">
              {filtered.map((h, index) => (
                <tr key={h.id ?? index} className="hover:bg-blue-50/30 transition-colors">
                  <td className="py-4 px-6 font-medium text-gray-900">{h.name}</td>
                  <td className="py-4 px-6 text-center">
                    <span
                      className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border ${
                        h.is_active
                          ? "bg-green-50 text-green-700 border-green-100"
                          : "bg-gray-100 text-gray-600 border-gray-200"
                      }`}
                    >
                      <div className={`w-1.5 h-1.5 rounded-full mr-1.5 ${h.is_active ? 'bg-green-500' : 'bg-gray-400'}`}></div>
                      {h.is_active ? "Aktif" : "Nonaktif"}
                    </span>
                  </td>
                  <td className="py-4 px-6 text-center">
                    {/* Tombol trigger modal */}
                    <button
                      onClick={() => setSelectedHospital(h)}
                      className="p-2 rounded-lg text-gray-400 hover:bg-blue-50 hover:text-blue-600 transition-colors"
                    >
                      <MoreHorizontal size={18} />
                    </button>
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

      {/* MODAL CONFIRMATION  */}
   
      <AnimatePresence>
        {selectedHospital && (
          <div className="fixed inset-0 z-[9999] flex items-center justify-center p-4">
            {/* Backdrop Gelap */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => !loadingId && setSelectedHospital(null)}
              className="absolute inset-0 bg-black/20 backdrop-blur-sm"
            />

            {/* Content Modal */}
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
                <p className="text-gray-500 text-sm mt-2 mb-6 leading-relaxed">
                  Apakah Anda yakin ingin <br/>
                  <span className={`font-bold ${selectedHospital.is_active ? 'text-red-600' : 'text-green-600'}`}>
                    {selectedHospital.is_active ? "MENONAKTIFKAN" : "MENGAKTIFKAN"}
                  </span>
                  <br/> akses untuk <strong>{selectedHospital.name}</strong>?
                </p>

                <div className="flex w-full gap-3">
                  <button
                    onClick={() => setSelectedHospital(null)}
                    disabled={!!loadingId}
                    className="flex-1 py-2.5 rounded-xl border border-gray-200 text-gray-600 font-medium hover:bg-gray-50 transition-colors disabled:opacity-50"
                  >
                    Batal
                  </button>
                  
                  <button
                    onClick={toggleAccess}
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
    </>
  );
}
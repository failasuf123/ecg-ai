"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Check, X, Loader2 } from "lucide-react";

export default function HospitalList({ data }: { data: any[] }) {
  const [search, setSearch] = useState("");
  const [filterActive, setFilterActive] = useState<null | boolean>(null);
  const [selectedId, setSelectedId] = useState<number | null>(null);
  const [loadingId, setLoadingId] = useState<number | null>(null);

  const filtered = data.filter(
    (h) =>
      h.name.toLowerCase().includes(search.toLowerCase()) &&
      (filterActive === null || h.is_active === filterActive)
  );

  const toggleAccess = async (id: number) => {
    setLoadingId(id);
    await fetch(`/api/admin_manage/hospital/${id}/access`, { method: "PATCH" });
    setLoadingId(null);
    setSelectedId(null);
    location.reload();
  };

  return (
    <div className="border rounded-2xl p-6 bg-white shadow-md">
      <div className="flex flex-wrap gap-3 mb-5 justify-between items-center">
        <input
          type="text"
          placeholder="🔍 Cari rumah sakit..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="border px-4 py-2 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none w-full sm:w-1/3"
        />
        <select
          onChange={(e) =>
            setFilterActive(
              e.target.value === "all" ? null : e.target.value === "true"
            )
          }
          className="border px-3 py-2 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
        >
          <option value="all">Semua</option>
          <option value="true">Aktif</option>
          <option value="false">Nonaktif</option>
        </select>
      </div>

      <table className="w-full border-collapse text-sm sm:text-base">
        <thead>
          <tr className="border-b bg-gray-50 text-left text-gray-700">
            <th className="py-3 px-2">Nama</th>
            <th className="px-2">Status</th>
            <th className="px-2 text-center">Aksi</th>
          </tr>
        </thead>
        <tbody>
          {filtered.map((h, index) => (
            <tr key={h.id ?? index} className="border-b hover:bg-gray-50">
              <td className="py-2 px-2 font-medium">{h.name}</td>
              <td
                className={`px-2 ${
                  h.is_active ? "text-green-600" : "text-red-500"
                } font-semibold`}
              >
                {h.is_active ? "Aktif" : "Nonaktif"}
              </td>
              <td className="relative text-center px-2">
                <button
                  onClick={() =>
                    setSelectedId(selectedId === h.id ? null : h.id)
                  }
                  className="px-3 py-1 text-sm bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition"
                >
                  {h.is_active ? "Nonaktifkan" : "Aktifkan"}
                </button>

                {/* Tooltip Konfirmasi */}
                <AnimatePresence>
                  {selectedId === h.id && (
                    <motion.div
                      initial={{ opacity: 0, y: -8 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -8 }}
                      className="absolute z-10 right-0 mt-2 w-52 bg-white border shadow-lg rounded-xl p-4 text-left"
                    >
                      <p className="text-gray-700 text-sm mb-3">
                        Yakin ingin{" "}
                        <span className="font-semibold">
                          {h.is_active ? "menonaktifkan" : "mengaktifkan"}
                        </span>{" "}
                        rumah sakit ini?
                      </p>
                      <div className="flex justify-end gap-2">
                        <button
                          onClick={() => setSelectedId(null)}
                          className="flex items-center gap-1 px-3 py-1 rounded-lg text-gray-600 hover:bg-gray-100"
                        >
                          <X size={14} /> Batal
                        </button>
                        <button
                          onClick={() => toggleAccess(h.id)}
                          disabled={loadingId === h.id}
                          className="flex items-center gap-1 px-3 py-1 rounded-lg bg-blue-600 text-white hover:bg-blue-700 disabled:opacity-60"
                        >
                          {loadingId === h.id ? (
                            <Loader2 size={14} className="animate-spin" />
                          ) : (
                            <Check size={14} />
                          )}
                          {loadingId === h.id ? "Memproses..." : "Ya"}
                        </button>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </td>
            </tr>
          ))}
        </tbody>
      </table>

      {filtered.length === 0 && (
        <div className="text-center text-gray-500 py-6">
          Tidak ada rumah sakit yang cocok.
        </div>
      )}
    </div>
  );
}

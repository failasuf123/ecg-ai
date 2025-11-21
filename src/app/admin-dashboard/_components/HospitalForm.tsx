"use client";

import { useState } from "react";
import { Plus, Building2 } from "lucide-react"; // Icon tambahan

export default function HospitalForm() {
  const [name, setName] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    await fetch("/api/admin_manage/hospital", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name }),
    });
    setName("");
    location.reload();
  };

  return (
    <div className="bg-white border border-gray-100 rounded-2xl shadow-sm p-6">
      <div className="flex items-center gap-2 mb-4">
        <Building2 className="text-blue-600 w-5 h-5" />
        <h2 className="font-bold text-gray-800 text-lg">Tambah Rumah Sakit</h2>
      </div>
      
      <form onSubmit={handleSubmit} className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <input
            type="text"
            placeholder="Masukkan nama rumah sakit..."
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="w-full pl-4 pr-4 py-2.5 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition-all text-gray-700 placeholder:text-gray-400 bg-gray-50 focus:bg-white"
            required
          />
        </div>
        <button 
          type="submit" 
          className="flex items-center justify-center gap-2 bg-gray-900 hover:bg-gray-800 text-white px-6 py-2.5 rounded-xl font-medium transition-all shadow-lg shadow-gray-200 active:scale-95"
        >
          <Plus size={18} />
          <span>Tambah Data</span>
        </button>
      </form>
    </div>
  );
}
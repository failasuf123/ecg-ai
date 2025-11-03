"use client";

import { useState } from "react";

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
    <form onSubmit={handleSubmit} className="border p-4 rounded-xl bg-gray-50 space-y-2">
      <h2 className="font-semibold">Tambah Rumah Sakit (Dummy)</h2>
      <input
        type="text"
        placeholder="Nama Rumah Sakit"
        value={name}
        onChange={(e) => setName(e.target.value)}
        className="border px-3 py-2 rounded w-full"
        required
      />
      <button type="submit" className="bg-green-600 text-white px-4 py-2 rounded">
        Tambah
      </button>
    </form>
  );
}

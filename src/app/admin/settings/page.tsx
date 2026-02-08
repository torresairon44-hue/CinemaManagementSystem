"use client";
import { useState } from "react";
import { FiSettings, FiSave, FiImage, FiCreditCard, FiLock, FiInfo } from "react-icons/fi";
import toast from "react-hot-toast";
import React from "react";
import Image from 'next/image';

export default function AdminSettingsPage() {
  const [form, setForm] = useState({
    cinemaName: "CinemaX",
    email: "info@cinemax.com",
    phone: "(123) 456-7890",
    address: "123 Movie Street, Cinema City",
    themeColor: "#e11d48",
    logo: "" as string | File,
    defaultPrice: 350,
    newPassword: "",
    confirmPassword: ""
  });
  const [logoPreview, setLogoPreview] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSave = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setLoading(true);
    // Simulate save (replace with real API call if needed)
    setTimeout(() => {
      setLoading(false);
      toast.success("Settings saved!");
    }, 1000);
  };

  const handleLogoChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files && e.target.files[0];
    if (file) {
      setForm(f => ({ ...f, logo: file }));
      setLogoPreview(URL.createObjectURL(file));
    }
  };

  return (
    <div className="max-w-2xl mx-auto space-y-8">
      <h1 className="text-3xl font-bold text-white mb-2 flex items-center"><FiSettings className="mr-2" />Settings</h1>
      <p className="text-gray-400 mb-6">Manage advanced cinema settings</p>
      <form onSubmit={handleSave} className="space-y-6">
        {/* Cinema Info Card */}
        <div className="bg-gray-800 rounded-lg p-6 shadow space-y-4">
          <div className="flex items-center mb-4"><FiInfo className="mr-2 text-xl text-red-400" /><span className="font-semibold text-white">Cinema Info</span></div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block mb-1 text-sm">Cinema Name</label>
              <input type="text" className="w-full p-2 rounded bg-gray-900 text-white" value={form.cinemaName} onChange={e => setForm(f => ({ ...f, cinemaName: e.target.value }))} />
            </div>
            <div>
              <label className="block mb-1 text-sm">Contact Email</label>
              <input type="email" className="w-full p-2 rounded bg-gray-900 text-white" value={form.email} onChange={e => setForm(f => ({ ...f, email: e.target.value }))} />
            </div>
            <div>
              <label className="block mb-1 text-sm">Phone</label>
              <input type="text" className="w-full p-2 rounded bg-gray-900 text-white" value={form.phone} onChange={e => setForm(f => ({ ...f, phone: e.target.value }))} />
            </div>
            <div className="md:col-span-2">
              <label className="block mb-1 text-sm">Address</label>
              <input type="text" className="w-full p-2 rounded bg-gray-900 text-white" value={form.address} onChange={e => setForm(f => ({ ...f, address: e.target.value }))} />
            </div>
          </div>
        </div>
        {/* Appearance Card */}
        <div className="bg-gray-800 rounded-lg p-6 shadow space-y-4">
          <div className="flex items-center mb-4"><FiImage className="mr-2 text-xl text-red-400" /><span className="font-semibold text-white">Appearance</span></div>
          <div className="flex items-center space-x-4 mb-4">
            <div>
              <label className="block mb-1 text-sm">Theme Color</label>
              <input type="color" className="w-10 h-10 p-0 border-0 rounded-full" value={form.themeColor} onChange={e => setForm(f => ({ ...f, themeColor: e.target.value }))} />
            </div>
            <div>
              <label className="block mb-1 text-sm">Logo</label>
              <input type="file" accept="image/*" className="block w-full text-sm text-gray-400" onChange={handleLogoChange} />
              {logoPreview && <Image src={logoPreview} alt="Logo Preview" width={80} height={80} className="mt-2 w-20 h-20 object-contain bg-gray-900 rounded" />}
            </div>
          </div>
        </div>
        {/* Ticketing Card */}
        <div className="bg-gray-800 rounded-lg p-6 shadow space-y-4">
          <div className="flex items-center mb-4"><FiCreditCard className="mr-2 text-xl text-red-400" /><span className="font-semibold text-white">Ticketing</span></div>
          <div>
            <label className="block mb-1 text-sm">Default Ticket Price (₱)</label>
            <input type="number" className="w-full p-2 rounded bg-gray-900 text-white" value={form.defaultPrice} onChange={e => setForm(f => ({ ...f, defaultPrice: Number(e.target.value) }))} />
          </div>
        </div>
        {/* Security Card */}
        <div className="bg-gray-800 rounded-lg p-6 shadow space-y-4">
          <div className="flex items-center mb-4"><FiLock className="mr-2 text-xl text-red-400" /><span className="font-semibold text-white">Security</span></div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block mb-1 text-sm">New Password</label>
              <input type="password" className="w-full p-2 rounded bg-gray-900 text-white" value={form.newPassword} onChange={e => setForm(f => ({ ...f, newPassword: e.target.value }))} />
            </div>
            <div>
              <label className="block mb-1 text-sm">Confirm Password</label>
              <input type="password" className="w-full p-2 rounded bg-gray-900 text-white" value={form.confirmPassword} onChange={e => setForm(f => ({ ...f, confirmPassword: e.target.value }))} />
            </div>
          </div>
        </div>
        <button type="submit" className="flex items-center px-6 py-3 bg-red-500 text-white rounded hover:bg-red-600 mt-2 font-semibold text-lg" disabled={loading}>
          <FiSave className="mr-2" />{loading ? 'Saving...' : 'Save Settings'}
        </button>
      </form>
    </div>
  );
} 
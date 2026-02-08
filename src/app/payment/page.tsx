"use client";
import { useSearchParams, useRouter } from "next/navigation";
import { useState, useEffect } from "react";
import Image from 'next/image';
import { useSession, signIn } from 'next-auth/react';
import toast from 'react-hot-toast';

export default function PaymentPage() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const method = searchParams?.get("method") || "GCASH";
  const [paid, setPaid] = useState(false);
  const [registered, setRegistered] = useState(false);
  const { data: session, status } = useSession();
  const isLoggedIn = status === 'authenticated';
  const [form, setForm] = useState({ email: "", password: "" });

  const [bookingDetails, setBookingDetails] = useState<any>(null);
  const [loadingBooking, setLoadingBooking] = useState(false);
  const [bookingProcessStarted, setBookingProcessStarted] = useState(false);

  const isGCash = method === 'GCASH';

  useEffect(() => {
    const storedBooking = sessionStorage.getItem('newBookingDetails');
    if (storedBooking) {
      setBookingDetails(JSON.parse(storedBooking));
    } else {
      toast.error('No booking details found. Please try again.');
      router.push('/');
    }
  }, [router]);

  useEffect(() => {
    if (paid && isLoggedIn && bookingDetails && !loadingBooking && !bookingProcessStarted) {
      setBookingProcessStarted(true);
      handleCreateBooking();
    }
  }, [paid, isLoggedIn, bookingDetails, loadingBooking, bookingProcessStarted]);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    const result = await signIn('credentials', {
      redirect: false,
      email: form.email,
      password: form.password,
    });

    if (result?.error) {
      toast.error(result.error);
    } else {
      toast.success('Logged in successfully!');
    }
  };

  const handleCreateBooking = async () => {
    if (!bookingDetails || !session?.user) return;

    setLoadingBooking(true);
    try {
      const res = await fetch('/api/bookings', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${session.user.id}`
        },
        body: JSON.stringify({
          ...bookingDetails,
          userId: Number(session.user.id),
        }),
      });

      if (!res.ok) {
        const errorData = await res.json();
        throw new Error(errorData.error || 'Failed to create booking');
      }

      toast.success('Booking confirmed!');
      sessionStorage.removeItem('newBookingDetails');
      router.push('/bookings');
    } catch (error: any) {
      console.error('Error creating booking:', error);
      toast.error(error.message || 'Failed to confirm booking. Please try again.');
      setPaid(false);
      setBookingProcessStarted(false);
    } finally {
      setLoadingBooking(false);
    }
  };

  return (
    <div className="min-h-screen bg-black relative overflow-hidden flex items-center justify-center pt-24 pb-24">
      {/* Cinematic animated background overlays */}
      <div className="absolute inset-0 bg-gradient-to-br from-black via-gray-900/90 to-black/80 z-0" />
      <div className="absolute inset-0 pointer-events-none z-0">
        <div className={`absolute inset-0 ${isGCash ? 'bg-[radial-gradient(circle_at_60%_20%,rgba(0,123,255,0.08),transparent_60%)]' : 'bg-[radial-gradient(circle_at_60%_20%,rgba(110,231,183,0.10),transparent_60%)]'} animate-pulse`} />
        <div className={`absolute inset-0 ${isGCash ? 'bg-[radial-gradient(circle_at_80%_80%,rgba(255,255,255,0.04),transparent_60%)]' : 'bg-[radial-gradient(circle_at_80%_80%,rgba(110,231,183,0.08),transparent_60%)]'}`} />
      </div>
      <div className="relative z-10 w-full max-w-md mx-auto flex flex-col justify-center">
        <div className="bg-white/5 backdrop-blur-2xl rounded-3xl p-10 border border-white/10 shadow-2xl space-y-8 flex flex-col items-center"
          style={{ boxShadow: isGCash ? '0 0 40px rgba(0, 123, 255, 0.12), 0 0 80px rgba(255, 255, 255, 0.04)' : '0 0 40px rgba(110,231,183,0.18), 0 0 80px rgba(255,255,255,0.04)' }}>
          {/* Modern header with payment method logo */}
          <div className="flex flex-col items-center gap-2 mb-2">
            <h1 className="text-3xl font-extrabold text-white drop-shadow-lg tracking-wide">{method} Payment</h1>
          </div>
          {!paid ? (
            <>
              <p className="text-gray-300 text-center mb-4 text-lg">
                Please pay using <span className={`font-bold ${method === 'GCASH' ? 'text-blue-400' : 'text-green-400'}`}>{method}</span> to complete your booking.
              </p>
              <div className="mb-4 flex flex-col items-center">
                {method === "GCASH" ? (
                  <img src="/gcash-qr.png" alt="GCash QR" className="w-56 h-56 rounded-2xl shadow-xl border-4 border-white/10 bg-white/10" />
                ) : (
                  <img src="/paymaya-qr.png" alt="PayMaya QR" className="w-56 h-56 rounded-2xl shadow-xl border-4 border-white/10 bg-white/10" />
                )}
                <p className="text-gray-400 text-center mt-2">Scan this QR code with your {method} app.</p>
              </div>
              <button
                className={`w-full relative py-3 rounded-xl font-bold text-lg shadow-lg transition-all duration-200 focus-ring overflow-hidden border-2 ${method === 'GCASH' ? 'bg-gradient-to-r from-blue-700 via-blue-500 to-blue-700 text-white border-blue-400/40 hover:from-blue-800 hover:to-blue-600' : 'bg-gradient-to-r from-green-400 via-green-300 to-green-400 text-white border-green-300/40 hover:from-green-500 hover:to-green-400'} hover:scale-105 active:scale-100`}
                style={method === 'GCASH' ? { boxShadow: '0 0 16px 2px #3b82f6, 0 2px 24px 0 #1e293b' } : { boxShadow: '0 0 16px 2px #6ee7b7, 0 2px 24px 0 #1e293b' }}
                onClick={() => setPaid(true)}
                disabled={loadingBooking}
              >
                <span className="relative z-10">I have paid</span>
                <span className={`absolute inset-0 rounded-xl blur-lg opacity-60 animate-shine ${method === 'GCASH' ? 'bg-gradient-to-r from-white/10 via-blue-400/10 to-white/10' : 'bg-gradient-to-r from-white/10 via-green-300/20 to-white/10'}`} />
              </button>
            </>
          ) : !isLoggedIn ? (
            <>
              <h2 className="text-xl font-bold text-white mb-2">Log in to Complete Booking</h2>
              <form onSubmit={handleLogin} className="space-y-4 w-full">
                <input
                  type="email"
                  name="email"
                  placeholder="Email"
                  value={form.email}
                  onChange={e => setForm({ ...form, email: e.target.value })}
                  className="w-full px-4 py-3 bg-gray-700 border border-gray-600 rounded-lg text-white text-lg"
                  required
                />
                <input
                  type="password"
                  name="password"
                  placeholder="Password"
                  value={form.password}
                  onChange={e => setForm({ ...form, password: e.target.value })}
                  className="w-full px-4 py-3 bg-gray-700 border border-gray-600 rounded-lg text-white text-lg"
                  required
                />
                <button
                  type="submit"
                  className="w-full bg-blue-600 hover:bg-blue-700 text-white py-3 rounded-xl font-bold text-lg shadow-lg transition-all duration-200 focus-ring"
                  disabled={loadingBooking}
                >
                  Log In & Complete Booking
                </button>
              </form>
            </>
          ) : (
            <>
              <h2 className="text-xl font-bold text-green-400 mb-2">Booking Complete!</h2>
              <p className="text-gray-300 mb-4">Thank you for your payment. Your booking is confirmed.</p>
              <button
                className="w-full bg-gray-700 text-white py-3 rounded-xl font-bold text-lg hover:bg-gray-600 transition-all duration-200 focus-ring"
                onClick={() => router.push("/bookings")}
              >
                Go to My Bookings
              </button>
            </>
          )}
        </div>
      </div>
      <style>{`
        .focus-ring:focus {
          outline: 2px solid #3b82f6;
          outline-offset: 2px;
        }
        @keyframes shine {
          0% { opacity: 0.6; left: -100%; }
          60% { opacity: 0.8; left: 100%; }
          100% { opacity: 0.6; left: 100%; }
        }
        .animate-shine {
          animation: shine 2.5s linear infinite;
        }
      `}</style>
    </div>
  );
} 
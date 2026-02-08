"use client";

import { useState, useEffect, useRef } from 'react';
import { useSession } from 'next-auth/react';
import { motion } from 'framer-motion';
import { FiClock, FiCalendar, FiTag, FiMapPin, FiAlertCircle, FiRefreshCw, FiUsers } from 'react-icons/fi';
import toast from 'react-hot-toast';
import Image from 'next/image';
import { useRouter } from 'next/navigation';
import QRCode from 'react-qr-code';

interface Booking {
  id: number;
  screening: {
    movie: {
      title: string;
      posterUrl: string;
    };
    date: string;
    hall: string;
    price: number;
  };
  seats: string;
  totalPrice: number;
  createdAt: string;
  status: 'PENDING' | 'CONFIRMED' | 'CANCELLED';
}

export default function BookingsPage() {
  const { data: session, status: sessionStatus } = useSession();
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const router = useRouter();
  // Parallax state for background
  const [parallax, setParallax] = useState({ x: 0, y: 0 });

  useEffect(() => {
    if (sessionStatus === "loading") return;
    
    if (!session?.user) {
      router.push('/login');
      return;
    }

    fetchBookings();
  }, [session, sessionStatus, router]);

  const fetchBookings = async () => {
    if (!session?.user) return;
    
    setLoading(true);
    setError(null);
    try {
      const res = await fetch('/api/bookings', { 
        method: 'GET',
        credentials: 'include',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${session.user.id}`
        },
        cache: 'no-store',
      });
      
      if (!res.ok) {
        const errorData = await res.json();
        throw new Error(errorData.error || 'Failed to fetch bookings');
      }

      const data = await res.json();
      
      // Sort by createdAt
      const sortedBookings = data.sort((a: any, b: any) => 
        new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
      );
      setBookings(sortedBookings);
    } catch (error) {
      console.error('Error in fetchBookings:', error);
      setError(error instanceof Error ? error.message : 'Failed to load your bookings. Please try again.');
      toast.error('Failed to load bookings');
    } finally {
      setLoading(false);
    }
  };

  function handleParallax(e: React.MouseEvent<HTMLDivElement>) {
    const { innerWidth, innerHeight } = window;
    const x = ((e.clientX / innerWidth) - 0.5) * 40;
    const y = ((e.clientY / innerHeight) - 0.5) * 40;
    setParallax({ x, y });
  }

  if (sessionStatus === "loading") {
    return (
      <div className="min-h-screen bg-gray-900 text-white p-8 flex items-center justify-center">
        <div className="max-w-4xl mx-auto text-center">
          <h1 className="text-3xl font-bold mb-4">My Bookings</h1>
          <p className="text-gray-400">Loading...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gray-900 text-white p-8 flex items-center justify-center text-center">
        <div className="max-w-md mx-auto">
          <FiAlertCircle className="mx-auto mb-4 text-red-500" size={48} />
          <h1 className="text-3xl font-bold mb-4">Error</h1>
          <p className="text-gray-400 mb-6">{error}</p>
          <button
            onClick={fetchBookings}
            className="inline-flex items-center px-4 py-2 bg-red-500 text-white rounded hover:bg-red-600 transition-colors font-semibold"
          >
            <FiRefreshCw className="mr-2" /> Retry
          </button>
        </div>
      </div>
    );
  }

  if (!session?.user) {
    return null; // Redirect handled by useEffect
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-900 text-white p-8 flex items-center justify-center">
        <div className="max-w-4xl mx-auto text-center">
          <h1 className="text-3xl font-bold mb-4">My Bookings</h1>
          <p className="text-gray-400">Loading bookings...</p>
        </div>
      </div>
    );
  }

  return (
    <div
      className="min-h-screen relative flex flex-col items-center justify-center py-12 px-4 sm:px-6 lg:px-8 pt-16 overflow-hidden bg-black"
      style={{}}
      onMouseMove={handleParallax}
    >
      {/* Dark overlay for the entire page background */}
      <div className="absolute inset-0 bg-black/80"></div>
      <div className="relative z-10 max-w-4xl mx-auto w-full">
        {/* Header with neon red glow, flicker, underline, and glass panel */}
        <div className="flex flex-col items-center justify-center mb-12 mt-8 relative">
          <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-[520px] h-[120px] rounded-2xl pointer-events-none z-0 animate-shimmer-bg"
            style={{
              background: 'radial-gradient(circle at 50% 40%, #ff0000aa 0%, #fff2 40%, transparent 80%)',
              filter: 'blur(32px)',
              opacity: 0.7,
            }}
          />
          <motion.h1
            initial={{ opacity: 0, scale: 0.8, y: -40 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            transition={{ duration: 1.2, ease: "easeInOut", delay: 0.2 }}
            className="text-5xl md:text-6xl lg:text-7xl font-extrabold text-white mb-4 text-center drop-shadow-lg relative z-10"
            style={{
              textShadow: '0 0 48px #ff0000, 0 0 96px #fff, 0 0 192px #ff000088',
              letterSpacing: '0.08em',
              filter: 'drop-shadow(0 0 32px #ff0000) drop-shadow(0 0 120px #fff8)',
              animation: 'flickerWhite 2.5s infinite alternate',
            }}
          >
            My Bookings
          </motion.h1>
          {/* Animated neon underline (red) */}
          <motion.div
            initial={{ scaleX: 0 }}
            animate={{ scaleX: 1 }}
            transition={{ duration: 1.2, delay: 0.5, ease: 'easeInOut' }}
            className="relative z-10"
            style={{
              width: '320px',
              height: '7px',
              background: 'linear-gradient(90deg, #ff0000 60%, #fff 100%)',
              boxShadow: '0 0 32px #ff0000, 0 0 64px #fff8',
              borderRadius: '4px',
              margin: '0 auto',
              marginTop: '-10px',
              marginBottom: '10px',
              transformOrigin: 'center',
              animation: 'underlineGlow 2.5s infinite alternate',
              overflow: 'hidden',
            }}
          >
            {/* Shimmer bar */}
            <div className="absolute top-0 left-0 h-full w-full animate-underline-shimmer" style={{
              background: 'linear-gradient(120deg, transparent 0%, #ff0000 40%, #fff 60%, transparent 100%)',
              opacity: 0.7,
              filter: 'blur(2px)',
              zIndex: 2,
            }} />
          </motion.div>
          <style>{`
            @keyframes flickerWhite {
              0%, 100% { opacity: 1; filter: blur(0px); }
              45% { opacity: 0.85; filter: blur(0.5px); }
              48% { opacity: 0.7; filter: blur(1.2px); }
              50% { opacity: 0.95; filter: blur(0.2px); }
              53% { opacity: 0.7; filter: blur(1.2px); }
              55% { opacity: 0.85; filter: blur(0.5px); }
            }
            @keyframes underlineGlow {
              0%, 100% { box-shadow: 0 0 32px #ff0000, 0 0 64px #fff8; }
              50% { box-shadow: 0 0 64px #ff0000, 0 0 128px #fff8; }
            }
            @keyframes shimmer-bg {
              0% { opacity: 0.7; filter: blur(16px); }
              50% { opacity: 1; filter: blur(32px); }
              100% { opacity: 0.7; filter: blur(16px); }
            }
            .animate-shimmer-bg { animation: shimmer-bg 3s infinite alternate; }
            @keyframes underline-shimmer {
              0% { left: -100%; }
              100% { left: 100%; }
            }
            .animate-underline-shimmer {
              position: absolute;
              top: 0; left: 0; height: 100%; width: 100%;
              animation: underline-shimmer 2.2s infinite linear;
            }
          `}</style>
        </div>
        {/* Bookings List */}
        {bookings.length === 0 ? (
          <div className="text-center py-12">
            <FiAlertCircle className="mx-auto mb-4 text-gray-500" size={48} />
            <p className="text-gray-400 text-lg">You have no bookings yet.</p>
          </div>
        ) : (
          <div className="space-y-8">
            {bookings.map((booking, index) => (
              <motion.div
                key={booking.id}
                initial={{ opacity: 0, y: 60, scale: 0.92 }}
                whileInView={{ opacity: 1, y: 0, scale: 1 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{ duration: 1, delay: index * 0.12, ease: 'easeInOut' }}
                whileHover={booking.status === 'CONFIRMED' ? {
                  scale: 1.045,
                  rotateX: 6,
                  rotateY: -6,
                  boxShadow: '0 0 64px #ff0000, 0 0 128px #fff8',
                  z: 10,
                  transition: { duration: 0.4, ease: 'easeInOut' }
                } : {}}
                whileTap={booking.status === 'CONFIRMED' ? { scale: 0.98 } : {}}
                onClick={() => {
                  if (booking.status === 'CONFIRMED') {
                    router.push(`/receipt/${booking.id}`);
                  }
                }}
                className={`rounded-2xl overflow-hidden relative shadow-2xl card-3d group border cursor-pointer ${booking.status !== 'CONFIRMED' ? 'opacity-70 cursor-not-allowed' : ''}`}
                style={{
                  background: 'rgba(20,20,20,0.7)',
                  border: booking.status === 'CONFIRMED' ? '2px solid #ff0000' : '1.5px solid #fff8',
                  boxShadow: booking.status === 'CONFIRMED' ? '0 0 40px #ff0000cc, 0 0 80px #fff2' : '0 0 30px #fff4, 0 0 80px #fff2',
                  transformOrigin: 'center center',
                  backdropFilter: 'blur(10px)',
                  transition: 'box-shadow 0.4s, transform 0.4s, border 0.3s',
                }}
              >
                <div className="p-6 flex items-center space-x-6 w-full">
                  <div className="pr-6 flex-shrink-0 border-r-2 border-dashed border-gray-700">
                    <Image
                      src={booking.screening.movie.posterUrl.trim()}
                      alt={booking.screening.movie.title}
                      width={96}
                      height={144}
                      className="w-24 h-36 object-cover rounded-lg group-hover:grayscale-0 group-hover:scale-105 transition-all duration-700"
                      style={{ filter: booking.status === 'CONFIRMED' ? 'grayscale(0) drop-shadow(0 0 24px #ff0000cc)' : 'grayscale(1) drop-shadow(0 0 8px #fff4)' }}
                    />
                  </div>
                  <div className="flex-1">
                    <div className="flex justify-between items-start">
                      <h2 className="text-xl font-semibold mb-2 text-white hover-glow">
                        {booking.screening.movie.title}
                      </h2>
                      <span
                        className={`px-3 py-1 rounded-lg text-xs font-medium animate-pulse-light ${
                          booking.status === 'CONFIRMED'
                            ? 'bg-red-600/20 text-white border border-red-500 animate-text-glow'
                            : booking.status === 'PENDING'
                            ? 'bg-white/10 text-gray-300 border border-white/20 animate-pulse-slow-fade'
                            : 'bg-red-500/10 text-red-500 border border-red-500/30 animate-pulse-slow-fade'
                        }`}
                        style={{
                          boxShadow: booking.status === 'CONFIRMED' ? '0 0 16px #ff0000, 0 0 32px #fff8' : '',
                          letterSpacing: '0.04em',
                        }}
                      >
                        {booking.status}
                      </span>
                    </div>
                    <div className="grid grid-cols-2 gap-4 text-sm text-gray-400 mt-2">
                      <div className="flex items-center space-x-2">
                        <FiTag className="text-red-500" />
                        <span>₱{booking.totalPrice.toFixed(2)}</span>
                      </div>
                      <div className="flex items-center space-x-2">
                        <FiCalendar className="text-white" />
                        <span>{new Date(booking.screening.date).toLocaleDateString()}</span>
                      </div>
                      <div className="flex items-center space-x-2">
                        <FiMapPin className="text-white" />
                        <span>Hall: {booking.screening.hall}</span>
                      </div>
                      <div className="flex items-center space-x-2">
                        <FiClock className="text-white" />
                        <span>{new Date(booking.screening.date).toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })}</span>
                      </div>
                      <div className="flex items-center space-x-2">
                        <FiUsers className="text-white" />
                        <span>Seats: {booking.seats}</span>
                      </div>
                    </div>
                  </div>
                </div>
                {/* Animated Perforated Line Effect */}
                <div className="relative w-full h-px bg-gradient-to-r from-transparent via-red-500/40 to-transparent my-4 overflow-hidden">
                  <div className="absolute -left-2 -right-2 top-1/2 -translate-y-1/2 flex justify-between px-2">
                    <div className="w-4 h-4 bg-black rounded-full shadow-inner-glow animate-pulse-slow-fade"></div>
                    <div className="w-4 h-4 bg-black rounded-full shadow-inner-glow animate-pulse-slow-fade"></div>
                  </div>
                  {/* Animated tear effect */}
                  <div className="absolute left-1/2 top-0 -translate-x-1/2 w-2 h-4 bg-red-500/80 rounded-b-full animate-pulse-slow-fade" />
                </div>
                {/* Bottom Section (Ticket Details) */}
                <div className="p-6 pt-0 flex justify-between items-end">
                  <div className="text-xs text-gray-400">
                    <p>Booking ID: <span className="font-semibold text-white">#{booking.id}</span></p>
                    <p>Booked on: {new Date(booking.createdAt).toLocaleString()}</p>
                  </div>
                  {/* QR Code with red glow */}
                  <div className="bg-black p-1 rounded-sm shadow-inner-glow animate-pulse-slow-fade" style={{boxShadow:'0 0 16px #ff0000cc'}}>
                    <QRCode
                      value={String(booking.id)}
                      size={64}
                      level="H"
                      viewBox={`0 0 64 64`}
                    />
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        )}
      </div>
      {/* Minimal glassy footer */}
      <footer className="w-full py-6 flex justify-center items-center bg-black/60 backdrop-blur-md border-t border-white/10 mt-16">
        <span className="text-white/80 text-sm" style={{textShadow:'0 0 8px #ff0000'}}>© {new Date().getFullYear()} CinemaX. All rights reserved.</span>
      </footer>
    </div>
  );
} 
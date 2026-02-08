'use client';

import { useState, useEffect } from 'react';
import { useSession } from 'next-auth/react';
import { motion } from 'framer-motion';
import { FiClock, FiCalendar, FiDollarSign, FiMapPin, FiUser } from 'react-icons/fi';
import toast from 'react-hot-toast';
import Image from 'next/image';
import { useRouter } from 'next/navigation';

interface Booking {
  id: number;
  movie: {
    title: string;
    posterUrl: string;
  };
  user: {
    name: string;
    email: string;
  };
  totalAmount: number;
  showtime: string;
  status: 'PENDING' | 'CONFIRMED' | 'CANCELLED';
  seats: {
    seatNumber: string;
  }[];
}

export default function AdminBookingsPage() {
  const { data: session, status } = useSession();
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [loading, setLoading] = useState(true);
  const router = useRouter();

  useEffect(() => {
    if (status === 'loading') return;
    
    if (!session?.user) {
      router.push('/login');
      return;
    }
    
    if (session.user.role !== 'ADMIN') {
      router.push('/');
      return;
    }

    fetchBookings();
  }, [session, status, router]);

  const fetchBookings = async () => {
    if (!session?.user || session.user.role !== 'ADMIN') return;
    
    setLoading(true);
    try {
      const res = await fetch('/api/admin/bookings', {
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
      setBookings(data);
    } catch (error) {
      console.error('Error fetching bookings:', error);
      toast.error('Failed to load bookings');
    } finally {
      setLoading(false);
    }
  };

  const handleUpdateBookingStatus = async (bookingId: number, newStatus: 'PENDING' | 'CONFIRMED' | 'CANCELLED') => {
    if (!session?.user || session.user.role !== 'ADMIN') return;

    toast.promise(
      fetch('/api/admin/bookings', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${session.user.id}`
        },
        body: JSON.stringify({ id: bookingId, status: newStatus }),
      }).then(async (res) => {
        if (!res.ok) {
          const errorData = await res.json();
          throw new Error(errorData.error || 'Failed to update booking status');
        }
        return res.json();
      }).then(() => {
        fetchBookings(); // Re-fetch bookings to update the list
        return `Booking status updated to ${newStatus.toLowerCase()} successfully!`;
      }),
      {
        loading: 'Updating status...',
        success: (message) => message,
        error: (err) => err.message || 'Failed to update status',
      }
    );
  };

  if (status === 'loading') {
    return (
      <div className="min-h-screen bg-gray-900 text-white p-8">
        <div className="max-w-6xl mx-auto">
          <h1 className="text-3xl font-bold mb-4">Bookings Management</h1>
          <p className="text-gray-400">Loading...</p>
        </div>
      </div>
    );
  }

  if (!session?.user || session.user.role !== 'ADMIN') {
    return null; // Will redirect in useEffect
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-900 text-white p-8">
        <div className="max-w-6xl mx-auto">
          <h1 className="text-3xl font-bold mb-4">Bookings Management</h1>
          <p className="text-gray-400">Loading bookings...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-900 text-white p-8">
      <div className="max-w-6xl mx-auto">
        <h1 className="text-3xl font-bold mb-8">Bookings Management</h1>
        
        {bookings.length === 0 ? (
          <div className="text-center py-12">
            <p className="text-gray-400 text-lg">No bookings found.</p>
          </div>
        ) : (
          <div className="space-y-6">
            {bookings.map((booking: Booking) => (
              <motion.div
                key={booking.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="bg-gray-800 rounded-lg overflow-hidden"
              >
                <div className="p-6">
                  <div className="flex items-start space-x-4">
                    <Image
                      src={booking.movie.posterUrl.trim()}
                      alt={booking.movie.title}
                      width={96}
                      height={144}
                      className="w-24 h-36 object-cover rounded-lg"
                    />
                    <div className="flex-1">
                      <div className="flex justify-between items-start">
                        <div>
                          <h2 className="text-xl font-semibold mb-2">
                            {booking.movie.title}
                          </h2>
                          <div className="flex items-center space-x-2 text-sm text-gray-400 mb-4">
                            <FiUser className="text-red-500" />
                            <span>{booking.user.name} ({booking.user.email})</span>
                          </div>
                        </div>
                        <span
                          className={`px-3 py-1 rounded-lg text-xs font-medium ${
                            booking.status === 'CONFIRMED'
                              ? 'bg-green-500/10 text-green-500'
                              : booking.status === 'PENDING'
                              ? 'bg-blue-300/20 text-blue-300'
                              : 'bg-red-500/10 text-red-500'
                          }`}
                        >
                          {booking.status}
                        </span>
                      </div>
                      <div className="grid grid-cols-2 gap-4 text-sm text-gray-400">
                        <div className="flex items-center space-x-2">
                          <FiCalendar className="text-blue-300" />
                          <span>
                            {new Date(booking.showtime).toLocaleDateString()}
                          </span>
                        </div>
                        <div className="flex items-center space-x-2">
                          <FiClock className="text-blue-300" />
                          <span>
                            {new Date(booking.showtime).toLocaleTimeString()}
                          </span>
                        </div>
                        <div className="flex items-center space-x-2">
                          <FiDollarSign className="text-blue-300" />
                          <span>₱{booking.totalAmount.toFixed(2)}</span>
                        </div>
                        <div className="flex items-center space-x-2">
                          <FiMapPin className="text-blue-300" />
                          <span>
                            Seats: {booking.seats.map((s: { seatNumber: string }) => s.seatNumber).join(', ')}
                          </span>
                        </div>
                      </div>
                      <div className="mt-4 flex space-x-2">
                        <select
                          value={booking.status}
                          onChange={(e) => handleUpdateBookingStatus(booking.id, e.target.value as 'PENDING' | 'CONFIRMED' | 'CANCELLED')}
                          className={`px-4 py-2 rounded-lg transition ${
                            booking.status === 'CONFIRMED'
                              ? 'bg-green-600/20 text-green-500'
                              : booking.status === 'PENDING'
                              ? 'bg-blue-600/20 text-blue-300'
                              : 'bg-red-600/20 text-red-500'
                          }`}
                        >
                          <option value="PENDING">Pending</option>
                          <option value="CONFIRMED">Confirmed</option>
                          <option value="CANCELLED">Cancelled</option>
                        </select>
                      </div>
                    </div>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
} 
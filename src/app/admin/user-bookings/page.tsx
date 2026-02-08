'use client';

import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  FiEdit2,
  FiTrash2,
  FiPlus,
  FiSearch,
  FiAlertCircle,
  FiX,
  FiCalendar,
  FiFilm,
  FiUser,
  FiTag,
  FiDollarSign,
  FiGrid,
} from "react-icons/fi";
import toast from "react-hot-toast";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import Image from "next/image";

interface User {
  id: number;
  name: string;
  email: string;
  role: string;
}

interface Screening {
  id: number;
  movie: { title: string };
  date: string;
}

interface Booking {
  id: number;
  userId: number;
  screeningId: number;
  seats: string;
  totalPrice: number;
  createdAt: string;
  status: 'PENDING' | 'CONFIRMED' | 'CANCELLED';
  screening: {
    movie: {
      title: string;
      posterUrl: string;
    };
    date: string;
  };
  user: {
    name: string;
    email: string;
  };
}

function BookingModal({
  isOpen,
  onClose,
  onSave,
  booking,
  users,
  screenings,
}: {
  isOpen: boolean;
  onClose: () => void;
  onSave: (data: Omit<Booking, 'createdAt' | 'screening' | 'user'>) => void;
  booking: Booking | null;
  users: User[];
  screenings: Screening[];
}) {
  const [form, setForm] = useState({
    userId: "",
    screeningId: "",
    seats: "",
    totalPrice: "",
    status: "PENDING" as 'PENDING' | 'CONFIRMED' | 'CANCELLED',
  });
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (isOpen && booking) {
      setForm({
        userId: booking.userId.toString(),
        screeningId: booking.screeningId.toString(),
        seats: booking.seats,
        totalPrice: booking.totalPrice.toString(),
        status: booking.status,
      });
    } else if (isOpen) {
      setForm({ userId: "", screeningId: "", seats: "", totalPrice: "", status: "PENDING" });
    }
  }, [booking, isOpen]);

  if (!isOpen) return null;

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 bg-black/70 backdrop-blur-md flex items-center justify-center z-50 p-4"
    >
      <motion.form
        initial={{ scale: 0.8, opacity: 0, y: -50 }}
        animate={{ scale: 1, opacity: 1, y: 0 }}
        exit={{ scale: 0.8, opacity: 0, y: -50 }}
        transition={{ type: "spring", stiffness: 100, damping: 20 }}
        onSubmit={(e) => {
          e.preventDefault();
          onSave({
            id: booking ? booking.id : 0,
            userId: Number(form.userId),
            screeningId: Number(form.screeningId),
            totalPrice: Number(form.totalPrice),
            seats: form.seats,
            status: form.status,
          });
        }}
        className="bg-[#121218] border border-gray-800/50 rounded-xl p-8 shadow-2xl w-full max-w-2xl space-y-6 relative"
      >
        <motion.button
          type="button"
          onClick={onClose}
          className="absolute top-4 right-4 text-gray-500 hover:text-red-400 p-2 rounded-full transition-colors duration-200"
          whileHover={{ rotate: 90, scale: 1.1 }}
          whileTap={{ scale: 0.9 }}
        >
          <FiX size={24} />
        </motion.button>

        <h2 className="text-3xl font-extrabold text-white mb-6 text-center">
          {booking ? "Edit Booking" : "Add New Booking"}
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <motion.div
            initial={{ opacity: 0, x: -50 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.1 }}
          >
            <label htmlFor="user" className="block text-sm font-medium text-gray-400 mb-2">User</label>
            <select
              id="user"
              name="userId"
              value={form.userId}
              onChange={(e) => setForm((f) => ({ ...f, userId: e.target.value }))}
              className="w-full p-3 rounded-lg bg-gray-900/50 border border-gray-700/50 text-white focus:ring-2 focus:ring-red-500/50 focus:outline-none transition-all duration-200 appearance-none"
              required
            >
              <option value="">Select user</option>
              {users.map((u: User) => (
                <option key={u.id} value={u.id}>
                  {u.name} ({u.email})
                </option>
              ))}
            </select>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, x: 50 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.2 }}
          >
            <label htmlFor="screening" className="block text-sm font-medium text-gray-400 mb-2">Screening</label>
            <select
              id="screening"
              name="screeningId"
              value={form.screeningId}
              onChange={(e) => setForm((f) => ({ ...f, screeningId: e.target.value }))}
              className="w-full p-3 rounded-lg bg-gray-900/50 border border-gray-700/50 text-white focus:ring-2 focus:ring-red-500/50 focus:outline-none transition-all duration-200 appearance-none"
              required
            >
              <option value="">Select screening</option>
              {screenings.map((s: Screening) => (
                <option key={s.id} value={s.id}>
                  {s.movie.title} - {new Date(s.date).toLocaleString()}
                </option>
              ))}
            </select>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, x: -50 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.3 }}
          >
            <label htmlFor="seats" className="block text-sm font-medium text-gray-400 mb-2">Seats (e.g., A1,A2)</label>
            <input
              type="text"
              id="seats"
              name="seats"
              value={form.seats}
              onChange={(e) => setForm((f) => ({ ...f, seats: e.target.value }))}
              className="w-full p-3 rounded-lg bg-gray-900/50 border border-gray-700/50 text-white focus:ring-2 focus:ring-red-500/50 focus:outline-none transition-all duration-200"
              placeholder="A1,B2,C3"
              required
            />
          </motion.div>

          <motion.div
            initial={{ opacity: 0, x: 50 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.4 }}
          >
            <label htmlFor="totalPrice" className="block text-sm font-medium text-gray-400 mb-2">Total Price (₱)</label>
            <input
              type="number"
              id="totalPrice"
              name="totalPrice"
              value={form.totalPrice}
              onChange={(e) => setForm((f) => ({ ...f, totalPrice: e.target.value }))}
              className="w-full p-3 rounded-lg bg-gray-900/50 border border-gray-700/50 text-white focus:ring-2 focus:ring-red-500/50 focus:outline-none transition-all duration-200"
              step="0.01"
              required
            />
          </motion.div>

          <motion.div
            initial={{ opacity: 0, x: -50 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.5 }}
          >
            <label htmlFor="status" className="block text-sm font-medium text-gray-400 mb-2">Status</label>
            <select
              id="status"
              name="status"
              value={form.status}
              onChange={(e) => setForm((f) => ({ ...f, status: e.target.value as 'PENDING' | 'CONFIRMED' | 'CANCELLED' }))}
              className="w-full p-3 rounded-lg bg-gray-900/50 border border-gray-700/50 text-white focus:ring-2 focus:ring-red-500/50 focus:outline-none transition-all duration-200 appearance-none"
              required
            >
              <option value="PENDING">Pending</option>
              <option value="CONFIRMED">Confirmed</option>
              <option value="CANCELLED">Cancelled</option>
            </select>
          </motion.div>
        </div>

        <motion.div
          initial={{ opacity: 0, y: 50 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.6 }}
          className="flex justify-end space-x-4 pt-4"
        >
          <motion.button
            type="button"
            onClick={onClose}
            className="px-6 py-3 bg-gray-700/60 hover:bg-gray-700 text-white rounded-xl transition-all duration-200 border border-gray-600/50 shadow-md"
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
          >
            Cancel
          </motion.button>
          <motion.button
            type="submit"
            disabled={submitting}
            className={`px-6 py-3 rounded-xl flex items-center gap-2 shadow-lg transition-all duration-300 transform-gpu
              ${submitting
                ? "bg-gray-600 cursor-not-allowed"
                : "bg-gradient-to-r from-red-600 to-red-800 text-white hover:shadow-red-500/20"}
            `}
            whileHover={{ scale: submitting ? 1 : 1.05 }}
            whileTap={{ scale: submitting ? 1 : 0.95 }}
          >
            {submitting ? (
              <div className="flex items-center gap-2">
                <motion.div
                  animate={{ rotate: 360 }}
                  transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
                  className="w-5 h-5 border-2 border-white border-t-transparent rounded-full"
                />
                <span>{booking ? "Updating..." : "Adding..."}</span>
              </div>
            ) : (
              <span>{booking ? "Save Changes" : "Add Booking"}</span>
            )}
          </motion.button>
        </motion.div>
      </motion.form>
    </motion.div>
  );
}

export default function UserBookingsPage() {
  const { data: session, status } = useSession();
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [users, setUsers] = useState<User[]>([]);
  const [screenings, setScreenings] = useState<Screening[]>([]);
  const [loading, setLoading] = useState(true);
  const [modal, setModal] = useState<{ open: boolean; booking: Booking | null }>({ open: false, booking: null });
  const router = useRouter();
  const [searchQuery, setSearchQuery] = useState('');

  async function fetchAll() {
    if (status === "loading") return;

    if (!session?.user || session.user.role !== 'ADMIN') {
      router.push('/unauthorized');
      return;
    }
    try {
      const [bookingsRes, usersRes, screeningsRes] = await Promise.all([
        fetch('/api/bookings'),
        fetch('/api/users'),
        fetch('/api/screenings'),
      ]);

      const bookingsData = await bookingsRes.json();
      const usersData = await usersRes.json();
      const screeningsData = await screeningsRes.json();

      setBookings(bookingsData);
      setUsers(usersData);
      setScreenings(screeningsData);
    } catch (error) {
      console.error("Failed to fetch data:", error);
      toast.error("Failed to load data.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    fetchAll();
  }, [session, status]);

  async function handleAddEditBooking(data: Omit<Booking, 'createdAt' | 'screening' | 'user'>) {
    const isEditing = !!modal.booking;
    const method = isEditing ? 'PUT' : 'POST';
    const url = isEditing ? `/api/bookings/${data.id}` : '/api/bookings';

    try {
      const res = await fetch(url, {
        method,
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(data),
      });

      if (res.ok) {
        toast.success(`Booking ${isEditing ? 'updated' : 'added'} successfully!`);
        fetchAll();
        setModal({ open: false, booking: null });
      } else {
        const errorData = await res.json();
        toast.error(errorData.message || `Failed to ${isEditing ? 'update' : 'add'} booking.`);
      }
    } catch (error) {
      console.error(`Error ${isEditing ? 'updating' : 'adding'} booking:`, error);
      toast.error(`An unexpected error occurred while ${isEditing ? 'updating' : 'adding'} booking.`);
    }
  }

  async function handleDeleteBooking(id: string) {
    if (window.confirm("Are you sure you want to delete this booking?")) {
      try {
        const res = await fetch(`/api/bookings/${id}`, {
          method: 'DELETE',
        });

        if (res.ok) {
          toast.success("Booking deleted successfully!");
          fetchAll();
        } else {
          const errorData = await res.json();
          toast.error(errorData.message || "Failed to delete booking.");
        }
      } catch (error) {
        console.error("Error deleting booking:", error);
        toast.error("An unexpected error occurred while deleting booking.");
      }
    }
  }

  const filteredBookings = bookings.filter(booking =>
    booking.user.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    booking.user.email.toLowerCase().includes(searchQuery.toLowerCase()) ||
    booking.screening.movie.title.toLowerCase().includes(searchQuery.toLowerCase())
  );

  if (loading) {
    return (
      <div className="min-h-[500px] flex items-center justify-center">
        <motion.div
          animate={{ rotate: 360 }}
          transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
          className="w-10 h-10 border-4 border-red-500 border-t-transparent rounded-full"
        />
      </div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6 }}
      className="space-y-8"
    >
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="flex justify-between items-center"
      >
        <div>
          <motion.h1
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.5, delay: 0.1 }}
            className="text-4xl font-extrabold text-white mb-2 tracking-tight"
          >
            User Bookings
          </motion.h1>
          <motion.p
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.5, delay: 0.2 }}
            className="text-gray-400 text-lg"
          >
            Manage all user bookings and reservations
          </motion.p>
        </div>
        <motion.button
          whileHover={{ scale: 1.05, boxShadow: "0 0 20px rgba(239, 68, 68, 0.4)" }}
          whileTap={{ scale: 0.95 }}
          onClick={() => setModal({ open: true, booking: null })}
          className="bg-gradient-to-r from-red-600 to-red-800 text-white px-6 py-3 rounded-xl flex items-center gap-2 shadow-lg transition-all duration-300 transform-gpu"
        >
          <motion.div
            whileHover={{ rotate: 90 }}
            transition={{ duration: 0.3 }}
          >
            <FiPlus className="text-xl" />
          </motion.div>
          <span>Add Booking</span>
        </motion.button>
      </motion.div>

      {/* Filters and Search */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.3 }}
        className="flex flex-col md:flex-row gap-4 items-center justify-between bg-[#121218] backdrop-blur-sm rounded-xl border border-gray-800/50 p-4 shadow-lg"
      >
        <div className="relative flex-1 w-full md:max-w-md">
          <input
            type="text"
            placeholder="Search bookings..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full bg-gray-900/40 text-white px-4 py-2 rounded-lg pl-10 focus:outline-none focus:ring-2 focus:ring-red-500/50 border border-transparent hover:border-gray-700 transition-all duration-200"
          />
          <FiSearch className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
        </div>
      </motion.div>

      {/* Bookings Table */}
      {loading ? (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="flex items-center justify-center py-12"
        >
          <motion.div
            animate={{ rotate: 360 }}
            transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
            className="w-10 h-10 border-4 border-red-500 border-t-transparent rounded-full"
          />
        </motion.div>
      ) : filteredBookings.length === 0 ? (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-[#121218] border border-gray-800/50 rounded-xl p-8 text-center text-gray-400 shadow-lg"
        >
          <FiAlertCircle size={40} className="mx-auto mb-4 text-red-500" />
          <p>No bookings found.</p>
        </motion.div>
      ) : (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.4 }}
          className="bg-[#121218] border border-gray-800/50 rounded-xl overflow-hidden shadow-lg"
        >
          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead className="bg-gray-800/50 border-b border-gray-700/50">
                <tr>
                  <th className="px-6 py-3 text-sm font-medium text-gray-300 uppercase tracking-wider">ID</th>
                  <th className="px-6 py-3 text-sm font-medium text-gray-300 uppercase tracking-wider">Movie</th>
                  <th className="px-6 py-3 text-sm font-medium text-gray-300 uppercase tracking-wider">User</th>
                  <th className="px-6 py-3 text-sm font-medium text-gray-300 uppercase tracking-wider">Date</th>
                  <th className="px-6 py-3 text-sm font-medium text-gray-300 uppercase tracking-wider">Seats</th>
                  <th className="px-6 py-3 text-sm font-medium text-gray-300 uppercase tracking-wider">Price</th>
                  <th className="px-6 py-3 text-sm font-medium text-gray-300 uppercase tracking-wider">Status</th>
                  <th className="px-6 py-3 text-sm font-medium text-gray-300 uppercase tracking-wider text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-800/50">
                <AnimatePresence>
                  {filteredBookings.map((booking, index) => (
                    <motion.tr
                      key={booking.id}
                      initial={{ opacity: 0, y: 30 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.4, delay: 0.05 * index + 0.5, type: "spring", stiffness: 100 }}
                      whileHover={{ backgroundColor: "rgba(239, 68, 68, 0.05)", x: 5 }}
                      className="text-gray-200"
                    >
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-300">#{booking.id}</td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="flex items-center space-x-3">
                          <Image
                            src={booking.screening.movie.posterUrl?.trim() || '/placeholder.jpg'}
                            alt={booking.screening.movie.title}
                            width={40}
                            height={60}
                            className="rounded-md object-cover border border-gray-700/50"
                          />
                          <span className="font-medium text-white">{booking.screening.movie.title}</span>
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm">
                        <div className="flex items-center space-x-2">
                          <FiUser className="text-gray-400" />
                          <span>{booking.user.name}</span>
                        </div>
                        <span className="text-xs text-gray-500 block truncate">{booking.user.email}</span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm">
                        <div className="flex items-center space-x-2">
                          <FiCalendar className="text-gray-400" />
                          <span>{new Date(booking.screening.date).toLocaleDateString()}</span>
                        </div>
                        <span className="text-xs text-gray-500 block truncate">{new Date(booking.screening.date).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-300">
                        <div className="flex items-center space-x-1">
                          <FiGrid className="text-gray-400" />
                          <span>{booking.seats}</span>
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-green-400 font-bold">
                        <div className="flex items-center space-x-1">
                          <span className="text-green-500">₱</span>
                          <span>{booking.totalPrice.toFixed(2)}</span>
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm">
                        <span
                          className={`px-3 py-1 rounded-full text-xs font-medium border
                            ${booking.status === 'CONFIRMED'
                              ? 'bg-green-500/20 text-green-400 border-green-500/30'
                              : booking.status === 'PENDING'
                                ? 'bg-yellow-500/20 text-yellow-400 border-yellow-500/30'
                                : 'bg-red-500/20 text-red-400 border-red-500/30'
                            }`}
                        >
                          {booking.status}
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                        <div className="flex items-center justify-end space-x-3">
                          <motion.button
                            whileHover={{ scale: 1.1, rotate: 5 }}
                            whileTap={{ scale: 0.9 }}
                            onClick={() => setModal({ open: true, booking: booking })}
                            className="text-blue-400 hover:text-blue-300 p-2 rounded-full transition-all duration-200 hover:bg-blue-900/20"
                          >
                            <FiEdit2 size={18} />
                          </motion.button>
                          <motion.button
                            whileHover={{ scale: 1.1, rotate: -5 }}
                            whileTap={{ scale: 0.9 }}
                            onClick={() => handleDeleteBooking(booking.id.toString())}
                            className="text-red-400 hover:text-red-300 p-2 rounded-full transition-all duration-200 hover:bg-red-900/20"
                          >
                            <FiTrash2 size={18} />
                          </motion.button>
                        </div>
                      </td>
                    </motion.tr>
                  ))}
                </AnimatePresence>
              </tbody>
            </table>
          </div>
        </motion.div>
      )}

      {/* Booking Modal */}
      <AnimatePresence>
        {modal.open && (
          <BookingModal
            isOpen={modal.open}
            onClose={() => setModal({ open: false, booking: null })}
            onSave={handleAddEditBooking}
            booking={modal.booking}
            users={users}
            screenings={screenings}
          />
        )}
      </AnimatePresence>
    </motion.div>
  );
}
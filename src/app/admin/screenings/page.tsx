"use client";
import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { FiFilm, FiCalendar, FiClock, FiPlus, FiX, FiEdit, FiTrash2, FiSearch, FiFilter } from "react-icons/fi";
import Image from 'next/image';
import toast from 'react-hot-toast';

interface Screening {
  id: number;
  movie: Movie;
  date: string;
  hall: string;
  price: number;
}

interface Movie {
  id: number;
  title: string;
  posterUrl: string;
}

export default function AdminScreeningsPage() {
  const [screenings, setScreenings] = useState<Screening[]>([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [movies, setMovies] = useState<Movie[]>([]);
  const [form, setForm] = useState<{ id: number | null; movieId: string; date: string; time: string; hall: string; price: string }>({ id: null, movieId: '', date: '', time: '', hall: 'Main Hall', price: '' });
  const [submitting, setSubmitting] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [filterHall, setFilterHall] = useState<string>('all');

  useEffect(() => {
    const fetchScreenings = async () => {
      const res = await fetch("/api/screenings");
      const data = await res.json();
      setScreenings(data);
      setLoading(false);
    };
    fetchScreenings();
  }, []);

  useEffect(() => {
    if (isModalOpen && movies.length === 0) {
      fetch('/api/movies').then(r => r.json()).then(setMovies);
    }
  }, [isModalOpen, movies.length]);

  const handleOpenModal = (screening?: Screening) => {
    if (screening) {
      setIsEditing(true);
      const date = new Date(screening.date);
      const formattedDate = date.toISOString().split('T')[0];
      const formattedTime = date.toTimeString().slice(0, 5);
      setForm({
        id: screening.id,
        movieId: String(screening.movie.id),
        date: formattedDate,
        time: formattedTime,
        hall: screening.hall,
        price: String(screening.price),
      });
    } else {
      setIsEditing(false);
      setForm({ id: null, movieId: '', date: '', time: '', hall: 'Main Hall', price: '' });
    }
    setIsModalOpen(true);
  };

  const handleCloseModal = () => {
    setIsModalOpen(false);
    setIsEditing(false);
  };

  const handleFormChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    setForm(f => ({ ...f, [e.target.name]: e.target.value }));
  };

  const handleAddScreening = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    const isoDate = form.date && form.time ? new Date(`${form.date}T${form.time}`) : null;
    if (!form.movieId || !isoDate || !form.hall || !form.price) {
      toast.error('Please fill in all fields');
      setSubmitting(false);
      return;
    }
    const res = await fetch('/api/screenings', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ movieId: form.movieId, date: isoDate, hall: form.hall, price: parseFloat(form.price) }),
    });
    if (res.ok) {
      toast.success('Screening added!');
      setIsModalOpen(false);
      setForm({ id: null, movieId: '', date: '', time: '', hall: 'Main Hall', price: '' });
      // Refresh screenings
      const data = await fetch('/api/screenings').then(r => r.json());
      setScreenings(data);
    } else {
      toast.error('Failed to add screening');
    }
    setSubmitting(false);
  };

  const handleUpdateScreening = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    const isoDate = form.date && form.time ? new Date(`${form.date}T${form.time}`) : null;
    if (!form.id || !form.movieId || !isoDate || !form.hall || !form.price) {
      toast.error('Please fill in all fields');
      setSubmitting(false);
      return;
    }
    const res = await fetch(`/api/screenings/${form.id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ movieId: form.movieId, date: isoDate, hall: form.hall, price: parseFloat(form.price) }),
    });
    if (res.ok) {
      toast.success('Screening updated!');
      setIsModalOpen(false);
      setForm({ id: null, movieId: '', date: '', time: '', hall: 'Main Hall', price: '' });
      // Refresh screenings
      const data = await fetch('/api/screenings').then(r => r.json());
      setScreenings(data);
    } else {
      toast.error('Failed to update screening');
    }
    setSubmitting(false);
  };

  const handleDeleteScreening = async (screeningId: number) => {
    if (window.confirm('Are you sure you want to delete this screening?')) {
      const res = await fetch(`/api/screenings/${screeningId}`, {
        method: 'DELETE',
      });
      if (res.ok) {
        toast.success('Screening deleted!');
        setScreenings(prev => prev.filter(s => s.id !== screeningId));
      } else {
        toast.error('Failed to delete screening');
      }
    }
  };

  const filteredScreenings = screenings.filter(screening => {
    const matchesSearch = screening.movie.title.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesHall = filterHall === 'all' || screening.hall === filterHall;
    return matchesSearch && matchesHall;
  });

  return (
    <div className="space-y-8">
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
              Screenings
          </motion.h1>
          <motion.p
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.5, delay: 0.2 }}
            className="text-gray-400 text-lg"
          >
            Manage all movie screenings
          </motion.p>
        </div>
        <motion.button
          whileHover={{ scale: 1.05, boxShadow: "0 0 20px rgba(239, 68, 68, 0.4)" }}
          whileTap={{ scale: 0.95 }}
        onClick={() => handleOpenModal()}
          className="bg-gradient-to-r from-red-600 to-red-800 text-white px-6 py-3 rounded-xl flex items-center gap-2 shadow-lg transition-all duration-300 transform-gpu"
        >
          <motion.div
            whileHover={{ rotate: 90 }}
            transition={{ duration: 0.3 }}
        >
          <FiPlus className="text-xl" />
          </motion.div>
          <span>Add Screening</span>
        </motion.button>
      </motion.div>

      {/* Filters */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.3 }}
        className="flex flex-col md:flex-row gap-4 items-center justify-between bg-[#121218] backdrop-blur-sm rounded-xl border border-gray-800/50 p-4 shadow-lg"
      >
        <div className="relative flex-1 w-full md:max-w-md">
          <input
            type="text"
            placeholder="Search screenings..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full bg-gray-900/40 text-white px-4 py-2 rounded-lg pl-10 focus:outline-none focus:ring-2 focus:ring-red-500/50 border border-transparent hover:border-gray-700 transition-all duration-200"
          />
          <FiSearch className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
        </div>
        <div className="flex items-center gap-2">
          <FiFilter className="text-gray-400" />
          <select
            value={filterHall}
            onChange={(e) => setFilterHall(e.target.value)}
            className="bg-gray-900/40 text-white px-4 py-2 rounded-lg focus:outline-none focus:ring-2 focus:ring-red-500/50 border border-transparent hover:border-gray-700 transition-all duration-200"
          >
            <option value="all">All Halls</option>
            <option value="Main Hall">Main Hall</option>
            <option value="VIP Hall">VIP Hall</option>
            <option value="IMAX Hall">IMAX Hall</option>
          </select>
        </div>
      </motion.div>

      {/* Screenings Table */}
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
      ) : filteredScreenings.length === 0 ? (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-[#121218] border border-gray-800/50 rounded-xl p-8 text-center text-gray-400 shadow-lg"
        >
          No screenings found.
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
                  <th className="px-6 py-3 text-sm font-medium text-gray-300 uppercase tracking-wider">Movie</th>
                  <th className="px-6 py-3 text-sm font-medium text-gray-300 uppercase tracking-wider">Date</th>
                  <th className="px-6 py-3 text-sm font-medium text-gray-300 uppercase tracking-wider">Time</th>
                  <th className="px-6 py-3 text-sm font-medium text-gray-300 uppercase tracking-wider">Hall</th>
                  <th className="px-6 py-3 text-sm font-medium text-gray-300 uppercase tracking-wider">Price</th>
                  <th className="px-6 py-3 text-sm font-medium text-gray-300 uppercase tracking-wider">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-800/50">
                {filteredScreenings.map((screening) => (
                  <tr
                    key={screening.id}
                    className="bg-[#121218] border border-gray-800/50 hover:border-red-500/50 transition-all duration-300"
                  >
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex items-center space-x-3">
                        <div>
                          <Image
                            src={screening.movie.posterUrl.trim()}
                            alt={screening.movie.title}
                            width={40}
                            height={60}
                            className="rounded-md object-cover border border-gray-700/50 group-hover:border-red-500/50 transition-colors duration-200"
                          />
                        </div>
                        <span className="font-medium text-white">{screening.movie.title}</span>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex items-center space-x-2">
                        <div>
                          <FiCalendar className="text-gray-400" />
                        </div>
                        <span>{new Date(screening.date).toLocaleDateString()}</span>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex items-center space-x-2">
                        <div>
                          <FiClock className="text-gray-400" />
                        </div>
                        <span>{new Date(screening.date).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-medium bg-blue-500/20 text-blue-300 border border-blue-500/30">
                        {screening.hall}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-green-400 font-bold">
                      ₱{screening.price.toFixed(2)}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                      <div className="flex items-center space-x-3">
                        <button
                          onClick={() => handleOpenModal(screening)}
                          className="text-blue-400 hover:text-blue-300 p-2 rounded-full transition-all duration-200"
                        >
                          <FiEdit size={18} />
                        </button>
                        <button
                          onClick={() => handleDeleteScreening(screening.id)}
                          className="text-red-400 hover:text-red-300 p-2 rounded-full transition-all duration-200"
                        >
                          <FiTrash2 size={18} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </motion.div>
      )}

      {/* Add/Edit Screening Modal */}
      <AnimatePresence>
      {isModalOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/70 backdrop-blur-md flex items-center justify-center z-50 p-4"
          >
            <motion.div className="bg-[#121218] rounded-xl p-6 max-w-2xl w-full mx-auto">
              <form onSubmit={isEditing ? handleUpdateScreening : handleAddScreening} className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <label htmlFor="movie" className="block text-sm font-medium text-gray-400 mb-2">Movie</label>
                    <select
                      id="movie"
                      name="movieId"
                      value={form.movieId}
                      onChange={handleFormChange}
                      className="w-full p-3 rounded-lg bg-gray-900/50 border border-gray-700/50 text-white focus:ring-2 focus:ring-red-500/50 focus:outline-none transition-all duration-200 appearance-none"
                      required
                    >
                      <option value="">Select a movie</option>
                      {movies.map(movie => (
                        <option key={movie.id} value={movie.id}>{movie.title}</option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label htmlFor="date" className="block text-sm font-medium text-gray-400 mb-2">Date</label>
                    <input
                      type="date"
                      id="date"
                      name="date"
                      value={form.date}
                      onChange={handleFormChange}
                      className="w-full p-3 rounded-lg bg-gray-900/50 border border-gray-700/50 text-white focus:ring-2 focus:ring-red-500/50 focus:outline-none transition-all duration-200"
                      required
                    />
                  </div>

                  <div>
                    <label htmlFor="time" className="block text-sm font-medium text-gray-400 mb-2">Time</label>
                    <input
                      type="time"
                      id="time"
                      name="time"
                      value={form.time}
                      onChange={handleFormChange}
                      className="w-full p-3 rounded-lg bg-gray-900/50 border border-gray-700/50 text-white focus:ring-2 focus:ring-red-500/50 focus:outline-none transition-all duration-200"
                      required
                    />
                  </div>

                  <div>
                    <label htmlFor="hall" className="block text-sm font-medium text-gray-400 mb-2">Hall</label>
                    <select
                      id="hall"
                      name="hall"
                      value={form.hall}
                      onChange={handleFormChange}
                      className="w-full p-3 rounded-lg bg-gray-900/50 border border-gray-700/50 text-white focus:ring-2 focus:ring-red-500/50 focus:outline-none transition-all duration-200 appearance-none"
                      required
                    >
                      <option value="">Select a hall</option>
                      <option value="Hall 1">Hall 1</option>
                      <option value="Hall 2">Hall 2</option>
                      <option value="Hall 3">Hall 3</option>
                      <option value="IMAX Hall">IMAX Hall</option>
                    </select>
                  </div>

                  <div>
                    <label htmlFor="price" className="block text-sm font-medium text-gray-400 mb-2">Price (₱)</label>
                    <input
                      type="number"
                      id="price"
                      name="price"
                      value={form.price}
                      onChange={handleFormChange}
                      className="w-full p-3 rounded-lg bg-gray-900/50 border border-gray-700/50 text-white focus:ring-2 focus:ring-red-500/50 focus:outline-none transition-all duration-200"
                      required
                    />
                  </div>
                </div>

                <div className="flex justify-end space-x-4 pt-4">
                  <button
                    type="button"
                    onClick={handleCloseModal}
                    className="px-4 py-2 text-sm font-medium text-gray-400 hover:text-white transition-colors duration-200"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={submitting}
                    className="px-4 py-2 text-sm font-medium text-white bg-red-500 rounded-lg hover:bg-red-600 focus:outline-none focus:ring-2 focus:ring-red-500/50 transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    {submitting ? (
                      <div className="flex items-center space-x-2">
                        <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                        <span>Saving...</span>
                      </div>
                    ) : (
                      <span>{isEditing ? "Save Changes" : "Add Screening"}</span>
                    )}
                  </button>
                </div>
              </form>
            </motion.div>
          </motion.div>
      )}
      </AnimatePresence>
    </div>
  );
} 
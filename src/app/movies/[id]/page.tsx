'use client';

import { useState, useEffect, useMemo, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useRouter, useParams } from 'next/navigation';
import { FiClock, FiCalendar, FiAlertCircle, FiArrowRight, FiUser, FiUsers, FiMessageSquare, FiFeather, FiLogOut, FiStar, FiInfo, FiTag, FiCheck, FiPlay } from 'react-icons/fi';
import toast from 'react-hot-toast';
import Image from 'next/image';
import Link from 'next/link';
import { Movie, Screening } from '@/types';
import { useSession } from 'next-auth/react';

type PaymentMethod = 'GCASH' | 'PAYMAYA';

export default function MovieDetails() {
  const router = useRouter();
  const params = useParams();
  const { data: session } = useSession();
  const id = params?.id as string;
  const [movie, setMovie] = useState<Movie | null>(null);
  const [screenings, setScreenings] = useState<Screening[]>([]);
  const [selectedScreening, setSelectedScreening] = useState<Screening | null>(null);
  const [selectedSeats, setSelectedSeats] = useState<string[]>([]);
  const [occupiedSeats, setOccupiedSeats] = useState<{ [screeningId: number]: string[] }>({});
  const [loading, setLoading] = useState(true);
  const [loadingScreenings, setLoadingScreenings] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('GCASH');
  const [showTrailer, setShowTrailer] = useState(false);
  const [selectedDate, setSelectedDate] = useState<string>('');
  const posterRef = useRef<HTMLDivElement>(null);
  const [bookingLoading, setBookingLoading] = useState(false);

  // Fetch movie and screenings data only once when component mounts
  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
      setLoadingScreenings(true);
        setError(null);

        // Fetch movie data
        const movieRes = await fetch(`/api/movies/${id}`);
        if (!movieRes.ok) throw new Error('Failed to fetch movie');
        const movieData = await movieRes.json();
        setMovie(movieData);

        // Fetch screenings data
        const screeningsRes = await fetch('/api/screenings');
        if (!screeningsRes.ok) throw new Error('Failed to fetch screenings');
        const screeningsData = await screeningsRes.json();
        const movieScreenings = screeningsData.filter(
          (s: Screening) => s.movieId === movieData.id
        );
        setScreenings(movieScreenings);
        
        if (movieScreenings.length > 0) {
          setSelectedScreening(movieScreenings[0]);
          setSelectedDate(new Date(movieScreenings[0].date).toISOString().split('T')[0]);
        }
      } catch (err) {
        console.error('Error fetching data:', err);
        setError(err instanceof Error ? err.message : 'Failed to load data');
      } finally {
        setLoading(false);
        setLoadingScreenings(false);
      }
    };

    if (id) {
      fetchData();
    }
  }, [id]);

  // Fetch occupied seats only when selected screening changes
  useEffect(() => {
    const fetchOccupiedSeats = async () => {
      if (!selectedScreening) return;

      try {
        const res = await fetch(`/api/screenings/${selectedScreening.id}/occupied-seats`);
        if (!res.ok) {
          throw new Error('Failed to fetch occupied seats');
        }
        const data: string[] = await res.json();
        setOccupiedSeats(prev => ({
          ...prev,
          [selectedScreening.id]: data,
        }));
      } catch (err) {
        console.error('Error fetching occupied seats:', err);
        toast.error('Failed to load occupied seats');
      }
    };

    fetchOccupiedSeats();
  }, [selectedScreening?.id]);

  // Calculate occupied seats for the selected screening
  const actualOccupiedSeats = useMemo(() => {
    if (occupiedSeats && selectedScreening) {
      return occupiedSeats[selectedScreening.id] || [];
    }
    return [];
  }, [occupiedSeats, selectedScreening]);

  // Handler for seat selection
  const toggleSeat = (seatId: string) => {
    if (actualOccupiedSeats.includes(seatId)) {
      toast.error('This seat is already occupied');
      return;
    }
    setSelectedSeats(prev => {
      if (prev.includes(seatId)) {
        return prev.filter(id => id !== seatId);
      } else {
        if (prev.length >= 6) {
          toast.error('You can only select up to 6 seats at a time');
          return prev;
        }
        return [...prev, seatId];
      }
    });
  };

  const handleBooking = async () => {
    if (bookingLoading) return;
    setBookingLoading(true);
    if (!movie || !selectedScreening || selectedSeats.length === 0) {
      toast.error('Please select a screening and at least one seat');
      return;
    }

    if (!session?.user?.id) {
      toast.error('You must be logged in to book seats.');
      router.push('/login');
      return;
    }

    try {
    const bookingData = {
        userId: Number(session.user.id),
      screeningId: selectedScreening.id,
      seats: selectedSeats.join(','),
      totalPrice: selectedSeats.length * selectedScreening.price,
    };

      const response = await fetch('/api/bookings', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(bookingData),
      });

      if (!response.ok) {
        throw new Error('Failed to create booking');
      }

      const booking = await response.json();
      sessionStorage.setItem('newBookingDetails', JSON.stringify(booking));
      toast.success('Booking created! Proceeding to payment...');
    router.push(`/payment?method=${paymentMethod}`);
    } catch (error) {
      console.error('Error creating booking:', error);
      toast.error('Failed to create booking. Please try again.');
    } finally {
      setBookingLoading(false);
    }
  };

  const movieGenre = movie?.genre.split(',').map(g => g.trim()) || [];
  const movieCast = movie?.cast.split(',').map(c => c.trim()) || [];

  // Define seat layout
  const seatLayout = {
    A: { count: 9 },
    B: { count: 9 },
    C: { count: 8 },
    D: { count: 8 },
    E: { count: 8 },
    F: { count: 8 },
    G: { count: 9 },
    H: { count: 9 },
    I: { count: 9 },
    J: { count: 9 },
  };

  const topRows = ['A', 'B'];
  const leftRows = ['C', 'D'];
  const rightRows = ['E', 'F'];
  const bottomRows = ['G', 'H', 'I', 'J'];

  const seatPrice = selectedScreening?.price || 0;

  if (loading || loadingScreenings) {
    return (
      <div className="min-h-screen relative bg-gradient-to-br from-gray-900 to-black">
        <div className="absolute inset-0 bg-black/70"></div>
        <div className="relative z-10 flex items-center justify-center h-screen">
          <div className="animate-pulse flex flex-col items-center">
            <div className="h-32 w-32 bg-red-600 rounded-full mb-4"></div>
            <div className="h-4 w-48 bg-gray-700 rounded mb-2"></div>
            <div className="h-4 w-32 bg-gray-700 rounded"></div>
          </div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen relative bg-gradient-to-br from-gray-900 to-black">
        <div className="absolute inset-0 bg-black/70"></div>
        <div className="relative z-10 flex items-center justify-center h-screen">
          <div className="text-center">
            <FiAlertCircle className="h-16 w-16 text-red-500 mx-auto mb-4" />
            <h2 className="text-2xl font-bold text-white mb-2">Error Loading Movie</h2>
            <p className="text-gray-400">{error}</p>
          <button
              onClick={() => router.push('/movies')}
              className="mt-4 px-6 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors"
          >
              Return to Movies
          </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-black relative overflow-hidden">
      {/* Cinematic animated background overlays */}
      <div className="absolute inset-0 bg-gradient-to-br from-black via-gray-900/90 to-black/80 z-0" />
      <div className="absolute inset-0 pointer-events-none z-0">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_60%_20%,rgba(255,0,0,0.08),transparent_60%)] animate-pulse" />
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_80%_80%,rgba(255,255,255,0.04),transparent_60%)]" />
      </div>

      {/* Header with glassmorphism and animated shine */}
      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-24 pb-8 flex flex-col md:flex-row gap-12 items-center">
        {/* Movie Poster with 3D tilt and glass effect */}
        <motion.div
          ref={posterRef}
          initial={{ opacity: 0, scale: 0.9, rotateY: -10 }}
          animate={{ opacity: 1, scale: 1, rotateY: 0 }}
          transition={{ duration: 1, ease: 'easeOut' }}
          whileHover={{ scale: 1.04, rotateY: 6, boxShadow: '0 0 60px #ff000088' }}
          className="relative w-64 h-96 rounded-3xl overflow-hidden shadow-2xl border-2 border-white/10 bg-white/5 backdrop-blur-xl group"
        >
          {movie?.posterUrl && (
            <img
              src={movie.posterUrl}
              alt={movie.title}
              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
              style={{ filter: 'brightness(0.95) drop-shadow(0 0 32px #ff000044)' }}
            />
          )}
          <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent z-10" />
        </motion.div>

        {/* Movie Details Glass Panel */}
        <motion.div
          initial={{ opacity: 0, y: 40 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 1, delay: 0.2, ease: 'easeOut' }}
          className="flex-1 w-full max-w-2xl bg-white/5 backdrop-blur-2xl rounded-3xl p-8 border border-white/10 shadow-2xl relative"
          style={{ boxShadow: '0 0 40px rgba(255, 0, 0, 0.08), 0 0 80px rgba(255, 255, 255, 0.04)' }}
        >
          {/* Animated glassy movie title with gradient shine */}
          <div className="mb-4 relative flex items-center gap-4">
            <h1 className="text-5xl md:text-6xl font-extrabold text-white drop-shadow-lg relative z-10 overflow-hidden" style={{ letterSpacing: '0.08em', position: 'relative' }}>
              {movie?.title || 'Movie Title'}
            </h1>
          </div>
          {/* Movie meta info with animated icons */}
          <div className="flex flex-wrap gap-6 mb-6 items-center">
            <div className="flex items-center gap-2 text-white/90 text-lg">
              <FiClock className="text-red-500 animate-pulse" />
              {movie?.duration || 'N/A'}
            </div>
            <div className="flex items-center gap-2 text-white/90 text-lg">
              <FiCalendar className="text-red-500 animate-pulse" />
              {movie?.releaseDate ? new Date(movie.releaseDate).toLocaleDateString('en-PH', { year: 'numeric', month: 'numeric', day: 'numeric' }) : 'N/A'}
            </div>
            <div className="flex items-center gap-2 text-white/90 text-lg">
              <FiTag className="text-red-500 animate-pulse" />
              {movie?.price ? `₱${Number(movie.price).toLocaleString('en-PH', { minimumFractionDigits: 2 })}` : 'N/A'}
            </div>
            <div className="flex items-center gap-2 text-white/90 text-lg">
              <FiStar className="text-yellow-400 animate-pulse" />
              {movie?.rating || 'N/A'}
                </div>
              </div>
          {/* Genre tags */}
          <div className="flex flex-wrap gap-2 mb-6">
            {movieGenre.length > 0 ? movieGenre.map((g, i) => (
              <span key={i} className="px-3 py-1 rounded-full bg-gradient-to-r from-red-500/30 to-white/10 text-white text-sm font-semibold shadow-md animate-pulse-slow-fade">
                {g}
                    </span>
            )) : <span className="text-gray-400">No genres</span>}
          </div>
          {/* Description */}
          <p className="text-gray-200 text-lg mb-6" style={{ textShadow: '0 0 10px #000' }}>{movie?.description || 'No description available.'}</p>
          {/* Cast */}
          <div className="mb-6">
            <h3 className="text-xl font-bold text-white mb-2">Cast</h3>
            <div className="flex flex-wrap gap-2">
              {movieCast.length > 0 ? movieCast.map((c, i) => (
                <span key={i} className="px-3 py-1 rounded-full bg-white/10 text-white text-sm font-semibold shadow-md hover:bg-red-500/30 transition-colors duration-200">
                  {c}
                </span>
              )) : <span className="text-gray-400">No cast listed</span>}
            </div>
          </div>
          {/* Watch Trailer Button */}
          {movie?.trailerUrl && (
            <a href={movie.trailerUrl} target="_blank" rel="noopener noreferrer" className="inline-block mt-4">
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                className="px-8 py-3 bg-red-600 hover:bg-red-700 text-white rounded-xl font-bold text-lg shadow-lg transition-colors duration-200 flex items-center gap-2 focus-ring"
              >
                <FiPlay className="text-xl" />
                Watch Trailer
              </motion.button>
            </a>
          )}
        </motion.div>
      </div>

      {/* Booking/Seat Selection Section - advanced glassy, interactive */}
      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-24">
        <motion.div
          initial={{ opacity: 0, y: 40 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 1, delay: 0.3, ease: 'easeOut' }}
          className="bg-white/5 backdrop-blur-2xl rounded-3xl p-10 border border-white/10 shadow-2xl max-w-4xl mx-auto mt-12"
          style={{ boxShadow: '0 0 40px rgba(255, 0, 0, 0.08), 0 0 80px rgba(255, 255, 255, 0.04)' }}
        >
          <h2 className="text-3xl font-bold text-white mb-8 neon-text-advanced">Book Your Tickets</h2>

          {/* Date Selection */}
          <div className="mb-8">
            <h3 className="text-lg font-semibold text-white mb-4">Select Your Preferred Date</h3>
            <div className="flex gap-4 overflow-x-auto pb-4 scrollbar-hide">
              {Array.from({ length: 14 }, (_, i) => {
                const date = new Date();
                date.setDate(date.getDate() + i);
                const dateStr = date.toISOString().split('T')[0];
                const isSelected = selectedDate === dateStr;
                const hasScreenings = screenings.some(
                  s => new Date(s.date).toISOString().split('T')[0] === dateStr
                );
                const isToday = i === 0;
                const isTomorrow = i === 1;
                return (
                  <motion.button
                    key={dateStr}
                    onClick={() => {
                      if (hasScreenings) {
                        setSelectedDate(dateStr);
                        // Reset selected screening when date changes
                        const screeningsForDate = screenings.filter(
                          s => new Date(s.date).toISOString().split('T')[0] === dateStr
                        );
                        if (screeningsForDate.length > 0) {
                          setSelectedScreening(screeningsForDate[0]);
                        }
                      }
                    }}
                    disabled={!hasScreenings}
                    whileHover={{ scale: hasScreenings ? 1.08 : 1 }}
                    className={`flex flex-col items-center p-4 rounded-xl min-w-[100px] transition-all duration-300 border-2
                      ${isSelected
                        ? 'bg-red-600/80 text-white border-red-500 shadow-lg scale-105'
                        : hasScreenings
                        ? 'bg-gray-800/80 text-white border-white/10 hover:bg-gray-700 hover:scale-105'
                        : 'bg-gray-800/50 text-gray-500 border-white/5 cursor-not-allowed'}
                    `}
                  >
                    <span className="text-sm font-medium">
                      {isToday ? 'Today' : isTomorrow ? 'Tomorrow' : date.toLocaleDateString('en-US', { weekday: 'short' })}
                    </span>
                    <span className="text-2xl font-bold my-1">
                      {date.getDate()}
                    </span>
                    <span className="text-sm">
                      {date.toLocaleDateString('en-US', { month: 'short' })}
                    </span>
                    {hasScreenings && (
                      <span className="text-xs mt-1 text-green-400 animate-pulse">Available</span>
                    )}
                  </motion.button>
                );
              })}
            </div>
          </div>

          {/* Showtime Selection */}
          <div className="mb-8">
            <h3 className="text-lg font-semibold text-white mb-4">Choose Your Showtime</h3>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              {screenings
                .filter(s => new Date(s.date).toISOString().split('T')[0] === selectedDate)
                .map((screening) => (
                  <motion.button
                    key={screening.id}
                    onClick={() => setSelectedScreening(screening)}
                    whileHover={{ scale: 1.08 }}
                    className={`p-4 rounded-xl text-center transition-all duration-300 border-2
                      ${selectedScreening?.id === screening.id
                        ? 'bg-red-600/80 text-white border-red-500 shadow-lg scale-105'
                        : 'bg-gray-800/80 text-white border-white/10 hover:bg-gray-700 hover:scale-105'}
                    `}
                  >
                    <div className="text-xl font-semibold">
                      {new Date(screening.date).toLocaleTimeString('en-US', {
                        hour: '2-digit',
                        minute: '2-digit',
                      })}
                    </div>
                    <div className="text-sm text-gray-400 mt-1">
                      {screening.hall}
                    </div>
                    <div className="text-xs text-gray-500 mt-2">
                      {screening.availableSeats} seats left
                    </div>
                  </motion.button>
                ))}
            </div>
          </div>

          {/* Seat Selection */}
          <div className="mb-8">
            <h3 className="text-lg font-semibold text-white mb-4">Select Your Premium Seats</h3>
            <div className="bg-gray-800/60 rounded-2xl p-4 md:p-6 backdrop-blur-xl border border-white/10 shadow-lg">
              {/* Screen */}
              <div className="w-full h-12 md:h-16 bg-gradient-to-b from-gray-700 to-gray-900 rounded-t-2xl mb-6 flex items-center justify-center relative overflow-hidden">
                <div className="absolute inset-0 bg-gradient-to-r from-transparent via-gray-600/30 to-transparent animate-pulse"></div>
                <span className="text-gray-400 font-medium text-base md:text-lg">SCREEN</span>
              </div>
              {/* Seats */}
              <div className="relative max-w-2xl mx-auto flex flex-col gap-3 items-center">
                {/* Top Section (A, B) */}
                <div className="space-y-2">
                  {topRows.map((row) => (
                    <div key={row} className="flex justify-center items-center gap-1 md:gap-2">
                      <span className="text-gray-400 w-5 md:w-6 text-center font-medium">{row}</span>
                      <div className="flex gap-1 md:gap-2">
                        {Array.from({ length: seatLayout[row as keyof typeof seatLayout].count }, (_, i) => {
                          const seatId = `${row}${i + 1}`;
                          const isOccupied = actualOccupiedSeats.includes(seatId);
                          const isSelected = selectedSeats.includes(seatId);
                          return (
                            <motion.button
                              key={seatId}
                              onClick={() => toggleSeat(seatId)}
                              whileHover={{ scale: isOccupied ? 1 : 1.08 }}
                              whileTap={{ scale: isOccupied ? 1 : 0.95 }}
                              className={`w-7 h-7 md:w-9 md:h-9 rounded-md border-2 transition-all duration-300
                                ${isOccupied
                                  ? 'bg-gray-800 text-gray-400 border-gray-700 cursor-not-allowed opacity-70'
                                  : isSelected
                                  ? 'bg-red-600 text-white border-red-600 shadow-lg'
                                  : 'bg-gray-900 text-white border-red-800 hover:bg-gray-700'}
                                flex items-center justify-center font-medium text-xs md:text-base`}
                              disabled={isOccupied}
                              title={isOccupied ? 'Seat Occupied' : `Seat ${seatId}`}
                            >
                              {i + 1}
                            </motion.button>
                          );
                        })}
                      </div>
                    </div>
                  ))}
                </div>
                {/* Middle Section (C, D on left; E, F on right) */}
                <div className="flex justify-center gap-6 md:gap-12 w-full">
                  {/* Left Block */}
                  <div className="space-y-2">
                    {leftRows.map((row) => (
                      <div key={row} className="flex justify-center items-center gap-1 md:gap-2">
                        <span className="text-gray-400 w-5 md:w-6 text-center font-medium">{row}</span>
                        <div className="flex gap-1 md:gap-2">
                          {Array.from({ length: seatLayout[row as keyof typeof seatLayout].count }, (_, i) => {
                            const seatId = `${row}${i + 1}`;
                            const isOccupied = actualOccupiedSeats.includes(seatId);
                            const isSelected = selectedSeats.includes(seatId);
                            return (
                              <motion.button
                                key={seatId}
                                onClick={() => toggleSeat(seatId)}
                                whileHover={{ scale: isOccupied ? 1 : 1.08 }}
                                whileTap={{ scale: isOccupied ? 1 : 0.95 }}
                                className={`w-7 h-7 md:w-9 md:h-9 rounded-md border-2 transition-all duration-300
                                  ${isOccupied
                                    ? 'bg-gray-800 text-gray-400 border-gray-700 cursor-not-allowed opacity-70'
                                    : isSelected
                                    ? 'bg-red-600 text-white border-red-600 shadow-lg'
                                    : 'bg-gray-900 text-white border-red-800 hover:bg-gray-700'}
                                  flex items-center justify-center font-medium text-xs md:text-base`}
                                disabled={isOccupied}
                                title={isOccupied ? 'Seat Occupied' : `Seat ${seatId}`}
                              >
                                {i + 1}
                              </motion.button>
                            );
                          })}
                        </div>
                      </div>
                    ))}
                  </div>
                  {/* Right Block */}
                  <div className="space-y-2">
                    {rightRows.map((row) => (
                      <div key={row} className="flex justify-center items-center gap-1 md:gap-2">
                        <span className="text-gray-400 w-5 md:w-6 text-center font-medium">{row}</span>
                        <div className="flex gap-1 md:gap-2">
                          {Array.from({ length: seatLayout[row as keyof typeof seatLayout].count }, (_, i) => {
                            const seatId = `${row}${i + 1}`;
                            const isOccupied = actualOccupiedSeats.includes(seatId);
                            const isSelected = selectedSeats.includes(seatId);
                            return (
                              <motion.button
                                key={seatId}
                                onClick={() => toggleSeat(seatId)}
                                whileHover={{ scale: isOccupied ? 1 : 1.08 }}
                                whileTap={{ scale: isOccupied ? 1 : 0.95 }}
                                className={`w-7 h-7 md:w-9 md:h-9 rounded-md border-2 transition-all duration-300
                                  ${isOccupied
                                    ? 'bg-gray-800 text-gray-400 border-gray-700 cursor-not-allowed opacity-70'
                                    : isSelected
                                    ? 'bg-red-600 text-white border-red-600 shadow-lg'
                                    : 'bg-gray-900 text-white border-red-800 hover:bg-gray-700'}
                                  flex items-center justify-center font-medium text-xs md:text-base`}
                                disabled={isOccupied}
                                title={isOccupied ? 'Seat Occupied' : `Seat ${seatId}`}
                              >
                                {i + 1}
                              </motion.button>
                            );
                          })}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
                {/* Bottom Section (G, H, I, J) */}
                <div className="space-y-2">
                  {bottomRows.map((row) => (
                    <div key={row} className="flex justify-center items-center gap-1 md:gap-2">
                      <span className="text-gray-400 w-5 md:w-6 text-center font-medium">{row}</span>
                      <div className="flex gap-1 md:gap-2">
                        {Array.from({ length: seatLayout[row as keyof typeof seatLayout].count }, (_, i) => {
                          const seatId = `${row}${i + 1}`;
                          const isOccupied = actualOccupiedSeats.includes(seatId);
                          const isSelected = selectedSeats.includes(seatId);
                          return (
                            <motion.button
                              key={seatId}
                              onClick={() => toggleSeat(seatId)}
                              whileHover={{ scale: isOccupied ? 1 : 1.08 }}
                              whileTap={{ scale: isOccupied ? 1 : 0.95 }}
                              className={`w-7 h-7 md:w-9 md:h-9 rounded-md border-2 transition-all duration-300
                                ${isOccupied
                                  ? 'bg-gray-800 text-gray-400 border-gray-700 cursor-not-allowed opacity-70'
                                  : isSelected
                                  ? 'bg-red-600 text-white border-red-600 shadow-lg'
                                  : 'bg-gray-900 text-white border-red-800 hover:bg-gray-700'}
                                flex items-center justify-center font-medium text-xs md:text-base`}
                              disabled={isOccupied}
                              title={isOccupied ? 'Seat Occupied' : `Seat ${seatId}`}
                            >
                              {i + 1}
                            </motion.button>
                          );
                        })}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
              {/* Legend */}
              <div className="mt-6 flex justify-center gap-6 md:gap-8">
                <div className="flex items-center gap-2">
                  <div className="w-3 h-3 md:w-4 md:h-4 bg-gray-900 border-2 border-red-800 rounded-md"></div>
                  <span className="text-gray-400 text-xs md:text-sm">Available</span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-3 h-3 md:w-4 md:h-4 bg-red-600 border-2 border-red-600 rounded-md"></div>
                  <span className="text-gray-400 text-xs md:text-sm">Selected</span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-3 h-3 md:w-4 md:h-4 bg-gray-800 border-2 border-gray-700 rounded-md opacity-70"></div>
                  <span className="text-gray-400 text-xs md:text-sm">Occupied</span>
                </div>
              </div>
              {/* Seat Selection Info */}
              <div className="mt-4 p-3 md:p-4 bg-gray-900/60 rounded-lg border border-white/10">
                <div className="flex items-start gap-3">
                  <FiInfo className="text-blue-400 mt-1" />
                  <div className="text-gray-400 text-xs md:text-sm">
                    <p className="font-medium text-white mb-1">Premium Seating Information</p>
                    <ul className="list-disc list-inside space-y-1">
                      <li>Maximum 6 seats per booking</li>
                      <li>Premium leather reclining seats</li>
                      <li>Extra legroom in all rows</li>
                      <li>Best viewing angles from rows D-G</li>
                    </ul>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Payment Method Selection */}
          <div className="mb-8">
            <h3 className="text-lg font-semibold text-white mb-4">Select Payment Method</h3>
            <div className="flex gap-6">
              {(['GCASH', 'PAYMAYA'] as PaymentMethod[]).map((method) => (
                <motion.button
                  key={method}
                  onClick={() => setPaymentMethod(method)}
                  whileHover={{ scale: 1.08 }}
                  className={`px-8 py-4 rounded-xl font-bold text-lg border-2 transition-all duration-300 focus-ring
                    ${paymentMethod === method
                      ? 'bg-red-600/80 text-white border-red-500 shadow-lg scale-105'
                      : 'bg-gray-800/80 text-white border-white/10 hover:bg-gray-700 hover:scale-105'}
                  `}
                >
                  {method}
                </motion.button>
              ))}
            </div>
          </div>

          {/* Booking Summary */}
          <div className="bg-gray-800/60 rounded-2xl p-8 backdrop-blur-xl border border-white/10 shadow-lg">
            <h3 className="text-xl font-semibold text-white mb-6">Booking Summary</h3>
            <div className="space-y-4">
              <div className="flex justify-between items-center">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-16 relative rounded-lg overflow-hidden">
                    {movie?.posterUrl && (
                      <img
                        src={movie.posterUrl}
                        alt={movie.title}
                        className="w-full h-full object-cover"
                    />
                    )}
                  </div>
                  <div>
                    <h4 className="text-white font-medium">{movie?.title}</h4>
                    <p className="text-gray-400 text-sm">
                      {selectedScreening?.hall} • {selectedScreening ? new Date(selectedScreening.date).toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' }) : ''}
                    </p>
                  </div>
                </div>
                <div className="text-right">
                  <p className="text-gray-400 text-sm">Selected Seats</p>
                  <p className="text-white font-medium">{selectedSeats.length}</p>
                </div>
              </div>
              <div className="border-t border-white/10 pt-4 space-y-3">
                <div className="flex justify-between text-gray-300">
                  <span className="flex items-center gap-2">
                    <FiUsers className="text-gray-400" />
                    Tickets ({selectedSeats.length})
                  </span>
                  <span className="font-medium">
                    ₱{(selectedSeats.length * (selectedScreening?.price || 0)).toLocaleString('en-PH', { minimumFractionDigits: 2 })}
                  </span>
                </div>
                <div className="flex justify-between text-gray-300">
                  <span className="flex items-center gap-2">
                    <FiTag className="text-gray-400" />
                    Payment Method
                  </span>
                  <span className="font-medium">
                    {paymentMethod}
                  </span>
                </div>
              </div>
              <div className="border-t border-white/10 pt-4">
                <div className="flex justify-between text-white text-lg font-semibold">
                  <span>Total Amount</span>
                  <span>
                    ₱{(selectedSeats.length * (selectedScreening?.price || 0)).toLocaleString('en-PH', { minimumFractionDigits: 2 })}
                  </span>
                </div>
                <p className="text-gray-400 text-sm mt-1">
                  * Includes all applicable taxes and fees
                </p>
              </div>
            </div>
            <motion.button
              onClick={handleBooking}
              disabled={selectedSeats.length === 0 || bookingLoading}
              whileHover={selectedSeats.length > 0 && !bookingLoading ? { scale: 1.05 } : {}}
              whileTap={selectedSeats.length > 0 && !bookingLoading ? { scale: 0.97 } : {}}
              className={`w-full mt-6 py-4 rounded-xl text-white font-semibold transition-all duration-300 text-lg focus-ring
                ${selectedSeats.length > 0 && !bookingLoading
                  ? 'bg-red-600 hover:bg-red-700 transform hover:scale-105 shadow-lg'
                  : 'bg-gray-700 cursor-not-allowed'}
                flex items-center justify-center gap-2`}
            >
              {bookingLoading ? (
                <span>Processing...</span>
              ) : selectedSeats.length > 0 ? (
                <>
                  <span>Proceed to Payment</span>
                  <FiArrowRight className="text-lg" />
                </>
              ) : (
                'Select Seats to Continue'
              )}
            </motion.button>
            <div className="mt-4 text-center">
              <p className="text-gray-400 text-sm">
                By proceeding, you agree to our{' '}
                <Link href="/terms" className="text-red-400 hover:text-red-300">
                  Terms & Conditions
                </Link>
              </p>
            </div>
          </div>
        </motion.div>
      </div>

      <style>{`
        @keyframes shine-text-mask {
          0% { left: -60%; width: 30%; opacity: 0.2; }
          20% { left: 0%; width: 30%; opacity: 0.7; }
          50% { left: 60%; width: 30%; opacity: 0.2; }
          100% { left: 120%; width: 30%; opacity: 0; }
        }
        .shine-gradient {
          position: absolute;
          top: 0; left: 0; width: 100%; height: 100%;
          animation: shine-text-mask 2.5s infinite linear;
        }
        .animate-pulse-slow-fade {
          animation: pulse-slow-fade 3s infinite ease-in-out alternate;
        }
      `}</style>
    </div>
  );
} 
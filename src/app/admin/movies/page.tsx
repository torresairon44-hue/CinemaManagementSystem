'use client';

import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { FiPlus, FiEdit2, FiTrash2, FiSearch, FiFilter, FiX, FiFilm } from 'react-icons/fi';
import toast from 'react-hot-toast';
import Image from 'next/image';
import MovieModal from '@/components/admin/MovieModal';

interface Movie {
  id?: number;
  title: string;
  rating: string;
  genre: string | string[];
  duration: string;
  releaseDate: string;
  status: string;
  description: string;
  posterUrl?: string;
  trailerUrl?: string;
  posterFile?: File | string;
  trailerFile?: File | string;
  director: string;
  cast: string;
  language: string;
  subtitles: string;
  price: string;
  showtimes: string;
}

export default function AdminMoviesPage() {
  const [movies, setMovies] = useState<Movie[]>([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedMovie, setSelectedMovie] = useState<Movie | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [filterGenre, setFilterGenre] = useState<string>('all');
  const [showAddModal, setShowAddModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);

  useEffect(() => {
    fetchMovies();
  }, []);

  const fetchMovies = async () => {
    try {
      const res = await fetch('/api/movies');
      const data = await res.json();
      setMovies(data);
      setLoading(false);
    } catch (error) {
      console.error('Error fetching movies:', error);
      toast.error('Failed to load movies');
      setLoading(false);
    }
  };

  const handleOpenModal = (movie?: Movie) => {
    if (movie) {
      setSelectedMovie(movie);
      setShowEditModal(true);
    } else {
      setSelectedMovie(null);
      setShowAddModal(true);
    }
  };

  const handleCloseModal = () => {
    setShowAddModal(false);
    setShowEditModal(false);
    setSelectedMovie(null);
  };

  const handleDeleteMovie = async (id: string) => {
    if (window.confirm('Are you sure you want to delete this movie?')) {
      try {
        const res = await fetch(`/api/movies/${id}`, {
          method: 'DELETE',
        });
        if (res.ok) {
          toast.success('Movie deleted successfully');
          fetchMovies();
        } else {
          toast.error('Failed to delete movie');
        }
      } catch (error) {
        console.error('Error deleting movie:', error);
        toast.error('Failed to delete movie');
      }
    }
  };

  const filteredMovies = movies.filter(movie => {
    const matchesSearch = movie.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         movie.genre.toString().toLowerCase().includes(searchQuery.toLowerCase());
    const movieGenres = Array.isArray(movie.genre) ? movie.genre.map(g => g.toLowerCase()) : [movie.genre.toLowerCase()];
    const matchesGenre = filterGenre === 'all' || movieGenres.includes(filterGenre.toLowerCase());
    return matchesSearch && matchesGenre;
  });

  const handleSave = async (movieData: Movie) => {
    setLoading(true);
    let finalMovieData = { ...movieData };

    try {
      // Handle poster file upload if it's a new File object
      if (finalMovieData.posterFile && typeof finalMovieData.posterFile !== 'string') {
        const posterFormData = new FormData();
        posterFormData.append('file', finalMovieData.posterFile);
        const uploadRes = await fetch('/api/upload', {
          method: 'POST',
          body: posterFormData,
        });

        if (!uploadRes.ok) {
          const errorData = await uploadRes.json();
          throw new Error(errorData.message || 'Failed to upload poster image.');
        }
        const uploadResult = await uploadRes.json();
        finalMovieData.posterUrl = uploadResult.url; // Assuming the upload API returns { url: '...' }
      }
      // Ensure posterFile is not sent with the movie data to the database
      delete finalMovieData.posterFile;

      // Handle trailer file upload similarly if needed
      if (finalMovieData.trailerFile && typeof finalMovieData.trailerFile !== 'string') {
        const trailerFormData = new FormData();
        trailerFormData.append('file', finalMovieData.trailerFile);
        const uploadRes = await fetch('/api/upload', {
          method: 'POST',
          body: trailerFormData,
        });

        if (!uploadRes.ok) {
          const errorData = await uploadRes.json();
          throw new Error(errorData.message || 'Failed to upload trailer file.');
        }
        const uploadResult = await uploadRes.json();
        finalMovieData.trailerUrl = uploadResult.url; // Assuming the upload API returns { url: '...' }
      }
      // Ensure trailerFile is not sent with the movie data to the database
      delete finalMovieData.trailerFile;

      const isEditing = !!movieData.id;
      const method = isEditing ? 'PUT' : 'POST';
      const url = isEditing ? `/api/movies/${movieData.id}` : '/api/movies';

      const res = await fetch(url, {
        method,
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(finalMovieData),
      });

      if (res.ok) {
        toast.success(`Movie ${isEditing ? 'updated' : 'added'} successfully!`);
        fetchMovies(); // Re-fetch all movies to update the list
        handleCloseModal();
      } else {
        const errorData = await res.json();
        throw new Error(errorData.message || `Failed to ${isEditing ? 'update' : 'add'} movie.`);
      }
    } catch (error: any) {
      console.error('Error saving movie:', error);
      toast.error(error.message || 'An unexpected error occurred.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-8">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-white mb-2">Movies</h1>
          <p className="text-gray-400">Manage all movies in the system</p>
        </div>
        <button
          className="bg-red-500 hover:bg-red-600 text-white px-4 py-2 rounded-lg flex items-center space-x-2 transition-colors duration-200"
          onClick={() => setShowAddModal(true)}
        >
          <FiPlus /> <span>Add Movie</span>
        </button>
      </div>

      {/* Search and Filter */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
        className="flex flex-col md:flex-row gap-4 items-center justify-between bg-[#121218] border border-gray-800/50 rounded-xl p-4"
      >
        <div className="relative flex-1 max-w-md">
          <input
            type="text"
            placeholder="Search movies..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full bg-[#0A0A0F] border border-gray-800/50 text-white px-4 py-2 rounded-lg pl-10 focus:outline-none focus:border-red-500/50 focus:ring-1 focus:ring-red-500/50 transition-colors duration-200"
          />
          <FiSearch className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
        </div>
        <div className="flex items-center gap-2">
          <FiFilter className="text-gray-400" />
          <select
            value={filterGenre}
            onChange={(e) => setFilterGenre(e.target.value)}
            className="bg-[#0A0A0F] border border-gray-800/50 text-white px-4 py-2 rounded-lg focus:outline-none focus:border-red-500/50 focus:ring-1 focus:ring-red-500/50 transition-colors duration-200"
          >
            <option value="all">All Genres</option>
            <option value="Action">Action</option>
            <option value="Comedy">Comedy</option>
            <option value="Drama">Drama</option>
            <option value="Sci-Fi">Sci-Fi</option>
            <option value="Horror">Horror</option>
            <option value="Animation">Animation</option>
            <option value="Thriller">Thriller</option>
            <option value="Romance">Romance</option>
            <option value="Fantasy">Fantasy</option>
            <option value="Mystery">Mystery</option>
            <option value="Crime">Crime</option>
            <option value="Adventure">Adventure</option>
            <option value="Family">Family</option>
            <option value="Documentary">Documentary</option>
          </select>
        </div>
      </motion.div>

      {/* Movies Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredMovies.map((movie) => (
          <div
            key={movie.id}
            className="bg-[#121218] border border-gray-800/50 rounded-xl overflow-hidden hover:border-red-500/50 transition-all duration-300"
          >
            <div className="relative aspect-[2/3]">
              {movie.posterUrl ? (
                <Image
                  src={movie.posterUrl}
                  alt={movie.title}
                  fill
                  className="object-cover"
                />
              ) : (
                <div className="w-full h-full bg-gray-800 flex items-center justify-center">
                  <FiFilm className="text-4xl text-gray-600" />
                </div>
              )}
              <div className="absolute top-2 right-2">
                <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                  movie.status === 'NOW_SHOWING' 
                    ? 'bg-green-500/20 text-green-400' 
                    : movie.status === 'COMING_SOON'
                    ? 'bg-blue-500/20 text-blue-400'
                    : 'bg-gray-500/20 text-gray-400'
                }`}>
                  {movie.status.replace('_', ' ')}
                </span>
              </div>
            </div>
            <div className="p-4">
              <h3 className="text-lg font-semibold text-white mb-1">{movie.title}</h3>
              <div className="flex items-center gap-2 text-sm text-gray-400 mb-3">
                <span>{movie.rating}</span>
                <span>•</span>
                <span>{movie.duration}</span>
                <span>•</span>
                <span>{movie.genre}</span>
              </div>
              <p className="text-gray-400 text-sm line-clamp-2 mb-4">{movie.description}</p>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => handleOpenModal(movie)}
                    className="p-2 text-blue-400 hover:bg-blue-500/10 rounded-lg transition-colors duration-200"
                  >
                    <FiEdit2 />
                  </button>
                  <button
                    onClick={() => handleDeleteMovie(movie.id?.toString() || '')}
                    className="p-2 text-red-400 hover:bg-red-500/10 rounded-lg transition-colors duration-200"
                  >
                    <FiTrash2 />
                  </button>
                </div>
                <span className="text-lg font-semibold text-red-400">₱{movie.price}</span>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Add/Edit Movie Modal */}
      <MovieModal
        isOpen={showAddModal || showEditModal}
        onClose={handleCloseModal}
        movie={selectedMovie || undefined}
        onSave={handleSave}
      />
    </div>
  );
} 
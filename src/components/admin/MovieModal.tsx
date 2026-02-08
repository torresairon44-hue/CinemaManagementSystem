import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { FiX } from 'react-icons/fi';

interface Movie {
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

interface MovieModalProps {
  isOpen: boolean;
  onClose: () => void;
  movie?: Movie;
  onSave: (movieData: Movie) => void;
}

export default function MovieModal({
  isOpen,
  onClose,
  movie,
  onSave,
}: MovieModalProps) {
  const [formData, setFormData] = useState<Movie>({
    title: '',
    rating: 'PG',
    genre: [] as string[],
    duration: '',
    releaseDate: '',
    status: 'Active',
    description: '',
    posterUrl: undefined,
    trailerUrl: undefined,
    posterFile: undefined,
    trailerFile: undefined,
    director: '',
    cast: '' as string,
    language: '',
    subtitles: '' as string,
    price: '',
    showtimes: '' as string,
  });

  const [posterPreview, setPosterPreview] = useState<string | undefined>(undefined);
  const [trailerPreview, setTrailerPreview] = useState<string | undefined>(undefined);

  useEffect(() => {
    if (movie) {
      setFormData({
        ...movie,
        genre: typeof movie.genre === 'string' ? movie.genre.split(',').map(g => g.trim()) : movie.genre,
        posterFile: movie.posterUrl,
        trailerFile: movie.trailerUrl,
      });
      setPosterPreview(movie.posterUrl);
      setTrailerPreview(movie.trailerUrl);
    } else {
      setFormData({
        title: '',
        rating: 'PG',
        genre: [] as string[],
        duration: '',
        releaseDate: '',
        status: 'Active',
        description: '',
        posterUrl: undefined,
        trailerUrl: undefined,
        posterFile: undefined,
        trailerFile: undefined,
        director: '',
        cast: '' as string,
        language: '',
        subtitles: '' as string,
        price: '',
        showtimes: '' as string,
      });
      setPosterPreview(undefined);
      setTrailerPreview(undefined);
    }
  }, [movie]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSave({
      ...formData,
      genre: Array.isArray(formData.genre) ? formData.genre.join(',') : formData.genre as string,
      price: formData.price,
      releaseDate: new Date(formData.releaseDate).toISOString(),
    });
    onClose();
  };

  const handleGenreChange = (genre: string) => {
    setFormData((prev) => {
      const currentGenres = Array.isArray(prev.genre) ? prev.genre : [];
      return {
        ...prev,
        genre: currentGenres.includes(genre)
          ? currentGenres.filter((g) => g !== genre)
          : [...currentGenres, genre],
      };
    });
  };

  const handlePosterChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setFormData({ ...formData, posterFile: file });
      setPosterPreview(URL.createObjectURL(file));
    } else {
      setFormData({ ...formData, posterFile: undefined });
      setPosterPreview(undefined);
    }
  };

  const handleTrailerChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setFormData({ ...formData, trailerFile: file });
      setTrailerPreview(URL.createObjectURL(file));
    } else {
      setFormData({ ...formData, trailerFile: undefined });
      setTrailerPreview(undefined);
    }
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4"
        >
          <motion.div
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0.9, opacity: 0 }}
            className="bg-gray-800 rounded-lg w-full max-w-2xl max-h-[90vh] overflow-y-auto"
          >
            <div className="p-6">
              <div className="flex justify-between items-center mb-6">
                <h2 className="text-2xl font-bold text-white">
                  {movie ? 'Edit Movie' : 'Add New Movie'}
                </h2>
                <button
                  onClick={onClose}
                  className="text-gray-400 hover:text-white"
                >
                  <FiX size={24} />
                </button>
              </div>

              <form onSubmit={handleSubmit} className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <label className="block text-sm font-medium text-gray-400 mb-2">
                      Title
                    </label>
                    <input
                      type="text"
                      value={formData.title}
                      onChange={(e) =>
                        setFormData({ ...formData, title: e.target.value })
                      }
                      className="w-full px-4 py-2 bg-gray-700 border border-gray-600 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-red-500"
                      required
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-400 mb-2">
                      Rating
                    </label>
                    <select
                      value={formData.rating}
                      onChange={(e) =>
                        setFormData({ ...formData, rating: e.target.value })
                      }
                      className="w-full px-4 py-2 bg-gray-700 border border-gray-600 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-red-500"
                    >
                      <option value="G">G</option>
                      <option value="PG">PG</option>
                      <option value="PG-13">PG-13</option>
                      <option value="R">R</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-400 mb-2">
                      Duration
                    </label>
                    <input
                      type="text"
                      value={formData.duration}
                      onChange={(e) =>
                        setFormData({ ...formData, duration: e.target.value })
                      }
                      placeholder="e.g., 2h 15m"
                      className="w-full px-4 py-2 bg-gray-700 border border-gray-600 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-red-500"
                      required
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-400 mb-2">
                      Release Date
                    </label>
                    <input
                      type="date"
                      value={formData.releaseDate}
                      onChange={(e) =>
                        setFormData({ ...formData, releaseDate: e.target.value })
                      }
                      className="w-full px-4 py-2 bg-gray-700 border border-gray-600 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-red-500"
                      required
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-400 mb-2">
                      Status
                    </label>
                    <select
                      value={formData.status}
                      onChange={(e) =>
                        setFormData({ ...formData, status: e.target.value })
                      }
                      className="w-full px-4 py-2 bg-gray-700 border border-gray-600 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-red-500"
                    >
                      <option value="Active">Active</option>
                      <option value="Upcoming">Upcoming</option>
                      <option value="Ended">Ended</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-400 mb-2">
                      Poster Image
                    </label>
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handlePosterChange}
                      className="w-full px-4 py-2 bg-gray-700 border border-gray-600 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-red-500"
                    />
                    {posterPreview && (
                      <div className="mt-2">
                        <img src={posterPreview} alt="Poster Preview" className="max-w-full h-32 object-contain rounded-lg" />
                      </div>
                    )}
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-400 mb-2">
                      Trailer Video
                    </label>
                    <input
                      type="file"
                      accept="video/*"
                      onChange={handleTrailerChange}
                      className="w-full px-4 py-2 bg-gray-700 border border-gray-600 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-red-500"
                    />
                    {trailerPreview && (
                      <div className="mt-2">
                        <video src={trailerPreview} controls className="max-w-full h-32 object-contain rounded-lg" />
                      </div>
                    )}
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-400 mb-2">
                      Director
                    </label>
                    <input
                      type="text"
                      value={formData.director}
                      onChange={(e) =>
                        setFormData({ ...formData, director: e.target.value })
                      }
                      className="w-full px-4 py-2 bg-gray-700 border border-gray-600 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-red-500"
                      required
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-400 mb-2">
                      Cast (comma-separated)
                    </label>
                    <input
                      type="text"
                      value={formData.cast}
                      onChange={(e) =>
                        setFormData({ ...formData, cast: e.target.value })
                      }
                      className="w-full px-4 py-2 bg-gray-700 border border-gray-600 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-red-500"
                      required
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-400 mb-2">
                      Language
                    </label>
                    <input
                      type="text"
                      value={formData.language}
                      onChange={(e) =>
                        setFormData({ ...formData, language: e.target.value })
                      }
                      className="w-full px-4 py-2 bg-gray-700 border border-gray-600 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-red-500"
                      required
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-400 mb-2">
                      Subtitles (comma-separated)
                    </label>
                    <input
                      type="text"
                      value={formData.subtitles}
                      onChange={(e) =>
                        setFormData({ ...formData, subtitles: e.target.value })
                      }
                      className="w-full px-4 py-2 bg-gray-700 border border-gray-600 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-red-500"
                      required
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-400 mb-2">
                      Price (₱)
                    </label>
                    <input
                      type="number"
                      value={formData.price}
                      onChange={(e) =>
                        setFormData({ ...formData, price: e.target.value })
                      }
                      placeholder="e.g., 250.00"
                      className="w-full px-4 py-2 bg-gray-700 border border-gray-600 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-red-500"
                      required
                      step="0.01"
                      min="0"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-400 mb-2">
                      Showtimes (comma-separated)
                    </label>
                    <input
                      type="text"
                      value={formData.showtimes}
                      onChange={(e) =>
                        setFormData({ ...formData, showtimes: e.target.value })
                      }
                      placeholder="e.g., 10:00 AM, 1:30 PM"
                      className="w-full px-4 py-2 bg-gray-700 border border-gray-600 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-red-500"
                      required
                    />
                  </div>

                  <div className="md:col-span-2">
                    <label className="block text-sm font-medium text-gray-400 mb-2">
                      Description
                    </label>
                    <textarea
                      value={formData.description}
                      onChange={(e) =>
                        setFormData({ ...formData, description: e.target.value })
                      }
                      rows={4}
                      className="w-full px-4 py-2 bg-gray-700 border border-gray-600 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-red-500"
                      required
                    ></textarea>
                  </div>
                </div>

                <div className="space-y-4">
                  <h3 className="text-lg font-medium text-white">Genres</h3>
                  <div className="flex flex-wrap gap-2">
                    {[ // Available genres, replace with your actual list
                      'Action',
                      'Adventure',
                      'Animation',
                      'Comedy',
                      'Crime',
                      'Documentary',
                      'Drama',
                      'Family',
                      'Fantasy',
                      'History',
                      'Horror',
                      'Music',
                      'Mystery',
                      'Romance',
                      'Science Fiction',
                      'Thriller',
                      'War',
                      'Western',
                    ].map((genreOption) => (
                      <button
                        key={genreOption}
                        type="button"
                        onClick={() => handleGenreChange(genreOption)}
                        className={`px-4 py-2 rounded-full text-sm font-medium ${Array.isArray(formData.genre) && formData.genre.includes(genreOption)
                            ? 'bg-red-600 text-white'
                            : 'bg-gray-700 text-gray-300 hover:bg-gray-600'
                          }`}
                      >
                        {genreOption}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="flex justify-end space-x-4 mt-6">
                  <button
                    type="button"
                    onClick={onClose}
                    className="px-6 py-2 border border-gray-600 text-gray-300 rounded-lg hover:bg-gray-700"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-6 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700"
                  >
                    {movie ? 'Save Changes' : 'Add Movie'}
                  </button>
                </div>
              </form>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
} 
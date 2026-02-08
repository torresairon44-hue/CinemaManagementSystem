"use client";
import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import Link from "next/link";
import Image from "next/image";
import { FiSearch, FiFilter } from 'react-icons/fi';

interface Movie {
  id: number;
  title: string;
  rating: string;
  genre: string;
  duration: string;
  releaseDate: string;
  status: string;
  price: number;
  posterUrl: string;
  trailerUrl: string;
}

const genres = ['all', 'action', 'adventure', 'comedy', 'drama', 'horror', 'romance', 'thriller', 'sci-fi', 'fantasy', 'animation', 'documentary', 'musical', 'mystery', 'western'];

export default function Movies() {
  const [movies, setMovies] = useState<Movie[]>([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedGenre, setSelectedGenre] = useState('all');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/movies")
      .then((res) => res.json())
      .then((data) => {
        setMovies(data);
        setLoading(false);
      });
  }, []);

  const filteredMovies = movies.filter((movie) => {
    const matchesSearch = movie.title.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesGenre =
      selectedGenre === 'all' ||
      movie.genre.split(',').some((g: string) => g.toLowerCase().includes(selectedGenre));
    return matchesSearch && matchesGenre;
  });

  return (
    <div className="min-h-screen relative overflow-hidden bg-gradient-to-br from-gray-950 to-black"
      style={{ backgroundImage: `url('/nav-bg.jpg')`, backgroundSize: 'cover', backgroundPosition: 'center', backgroundAttachment: 'fixed' }}
    >
      {/* Dark overlay for the entire page background */}
      <div className="absolute inset-0 bg-black/70"></div>

      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        {/* Header */}
        <div className="text-center mb-16 flex flex-col items-center justify-center relative mt-24" style={{zIndex:2}}>
          {/* Animated shimmer/particle effect behind header */}
          <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-[320px] h-[120px] pointer-events-none z-0">
            <div className="w-full h-full animate-shimmer-bg" style={{
              background: 'radial-gradient(circle at 50% 40%, #fff8 0%, #fff2 40%, transparent 80%)',
              filter: 'blur(16px)',
              opacity: 0.7,
            }} />
          </div>
          <motion.h1
            initial={{ opacity: 0, scale: 0.9, y: -50 }}
            animate={{ opacity: 1, scale: 1, y: 0, transition: { duration: 0.8, ease: "easeOut" } }}
            className="text-6xl md:text-7xl font-extrabold text-white mb-4 drop-shadow-2xl relative z-10"
            style={{
              textShadow: '0 0 32px #fff, 0 0 64px #fff, 0 0 128px #fff',
              letterSpacing: '0.08em',
              filter: 'drop-shadow(0 0 24px #fff) drop-shadow(0 0 80px #fff8)',
              animation: 'flickerWhite 2.5s infinite alternate',
              position: 'relative',
              zIndex: 2,
            }}
          >
            NOW SHOWING
          </motion.h1>
          {/* Animated neon underline with shimmer */}
          <motion.div
            initial={{ scaleX: 0 }}
            animate={{ scaleX: 1 }}
            transition={{ duration: 1, delay: 0.5, ease: 'easeOut' }}
            className="relative z-10"
            style={{
              width: '180px',
              height: '7px',
              background: 'linear-gradient(90deg, #fff 60%, #bbb 100%)',
              boxShadow: '0 0 32px #fff, 0 0 64px #fff8',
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
              background: 'linear-gradient(120deg, transparent 0%, #fff 40%, #fff 60%, transparent 100%)',
              opacity: 0.7,
              filter: 'blur(2px)',
              zIndex: 2,
            }} />
          </motion.div>
          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.3, ease: "easeOut" }}
            className="text-gray-300 text-lg md:text-xl relative z-10"
            style={{ textShadow: '0 0 10px #fff, 0 0 30px #fff8', color: '#fff' }}
          >
            Discover and book tickets for the latest cinematic releases.
          </motion.p>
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
              0%, 100% { box-shadow: 0 0 32px #fff, 0 0 64px #fff8; }
              50% { box-shadow: 0 0 64px #fff, 0 0 128px #fff8; }
            }
            @keyframes shimmer-bg {
              0% { opacity: 0.7; filter: blur(16px); }
              50% { opacity: 1; filter: blur(24px); }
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

        {/* Search and Filter */}
        <div className="mb-12 flex flex-col md:flex-row gap-6 justify-center">
          <div className="relative flex-1 max-w-md">
            <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
              <FiSearch className="h-5 w-5 text-gray-400" />
            </div>
            <input
              type="text"
              placeholder="Search movies by title..."
              className="w-full pl-12 pr-4 py-3 bg-gray-800 border border-gray-700 rounded-full text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-red-500 focus:border-transparent transition-all duration-300 shadow-lg"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>
          <div className="relative max-w-xs">
            <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
              <FiFilter className="h-5 w-5 text-gray-400" />
            </div>
            <select
              className="pl-12 pr-6 py-3 bg-gray-800 border border-gray-700 rounded-full text-white focus:outline-none focus:ring-2 focus:ring-red-500 appearance-none transition-all duration-300 shadow-lg"
              value={selectedGenre}
              onChange={(e) => setSelectedGenre(e.target.value)}
            >
              {genres.map((genre) => (
                <option key={genre} value={genre} className="bg-gray-800 text-white">
                  {genre.charAt(0).toUpperCase() + genre.slice(1)}
                </option>
              ))}
            </select>
            <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-3 text-gray-400">
              <svg className="fill-current h-4 w-4" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20"><path d="M9.293 12.95l.707.707L15.657 8l-1.414-1.414L10 10.828 5.757 6.586 4.343 8z"/></svg>
            </div>
          </div>
        </div>

        {/* Movies Grid */}
        {loading ? (
          <div className="text-white text-center py-12 text-lg">Loading movies...</div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8">
            {filteredMovies.map((movie, index) => (
              <motion.div
                key={movie.id}
                initial={{ opacity: 0, y: 50, rotateX: -20 }}
                whileInView={{ opacity: 1, y: 0, rotateX: 0 }}
                transition={{ duration: 0.6, delay: index * 0.1, ease: "easeOut" }}
                whileHover={{
                  scale: 1.07,
                  boxShadow: "0px 0px 60px rgba(255, 68, 68, 0.7)",
                  z: 10,
                  transition: { duration: 0.3, ease: "easeOut" }
                }}
                className="bg-gray-900 rounded-xl overflow-hidden relative shadow-lg cursor-pointer transform-gpu group"
                style={{ transformOrigin: 'center center' }}
              >
                <div className="relative h-72 w-full">
                  <Image
                    src={movie.posterUrl || '/movie-placeholder.jpg'}
                    alt={movie.title}
                    fill
                    sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                    className="object-cover transition-transform duration-500 group-hover:scale-110"
                    priority={index < 4}
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent flex items-end p-4">
                    <h3 className="text-2xl font-bold text-white leading-tight mb-1 opacity-0 group-hover:opacity-100 transition-opacity duration-300">{movie.title}</h3>
                  </div>
                  <div className="absolute top-4 right-4 bg-red-600 text-white text-xs font-bold px-2.5 py-1 rounded-full shadow-md">
                    {movie.rating}
                  </div>
                </div>
                
                <div className="p-5 pt-3">
                  <p className="text-gray-300 text-sm mb-3">{movie.duration} | {new Date(movie.releaseDate).getFullYear()}</p>
                  <div className="flex flex-wrap gap-2 mb-4">
                    {movie.genre.split(',').map((g: string, i: number) => (
                      <span
                        key={i}
                        className="px-3 py-1 bg-gray-700 text-gray-400 text-xs rounded-full font-medium"
                      >
                        {g.trim()}
                      </span>
                    ))}
                  </div>
                  <Link
                    href={`/movies/${movie.id}`}
                    className="block w-full text-center py-3 bg-red-600 text-white font-bold rounded-lg shadow-xl hover:bg-red-700 transition-all duration-300 transform hover:-translate-y-1 hover:scale-105"
                  >
                    View Details & Book
                  </Link>
                </div>
              </motion.div>
            ))}
          </div>
        )}

        {/* No Results */}
        {filteredMovies.length === 0 && !loading && (
          <div className="text-center py-12">
            <p className="text-gray-400 text-xl">No movies found matching your criteria.</p>
          </div>
        )}
      </div>
    </div>
  );
} 
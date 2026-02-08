'use client';

import { motion, useScroll, useTransform } from 'framer-motion';
import Link from 'next/link';
import { FiPlay, FiCalendar, FiStar, FiClock, FiMapPin } from 'react-icons/fi';
import { useState, useEffect, useCallback } from 'react';
import { Canvas } from '@react-three/fiber';
import { Stars, Float } from '@react-three/drei';
// import Particles from '@tsparticles/react';
// import { loadSlim } from '@tsparticles/slim'; // loads tsparticles-slim
// import type { Engine } from "@tsparticles/engine";

interface Movie {
  id: number;
  title: string;
  rating: string;
  genre: string | string[];
  duration: string;
  releaseDate: string;
  status: string;
  description: string;
  posterUrl?: string;
  trailerUrl?: string;
  director: string;
  cast: string;
  language: string;
  subtitles: string;
  price: string;
  showtimes: string;
}

export default function Home() {
  const [movies, setMovies] = useState<Movie[]>([]);
  const [loading, setLoading] = useState(true);
  const { scrollYProgress } = useScroll();
  const opacity = useTransform(scrollYProgress, [0, 0.5], [1, 0]);
  const scale = useTransform(scrollYProgress, [0, 0.5], [1, 0.8]);

  useEffect(() => {
    const fetchMovies = async () => {
      try {
        const res = await fetch('/api/movies');
        if (!res.ok) {
          throw new Error(`HTTP error! status: ${res.status}`);
        }
        const data = await res.json();
        const processedMovies = data.map((movie: Movie) => ({
          ...movie,
          genre: typeof movie.genre === 'string' ? movie.genre.split(',').map(g => g.trim()) : [],
        }));

        // Shuffle the processed movies and take the first 4
        const shuffledMovies = processedMovies.sort(() => 0.5 - Math.random());
        const selectedMovies = shuffledMovies.slice(0, 4);

        setMovies(selectedMovies);
      } catch (error) {
        console.error("Failed to fetch movies:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchMovies();
  }, []);

  // const particlesInit = useCallback(async (engine: Engine) => {
  //   await loadSlim(engine);
  // }, []);

  return (
    <div className="min-h-screen relative overflow-hidden bg-black">
      {/* Stars Background */}
      <div className="fixed inset-0 z-0">
        <Canvas>
          <Stars radius={100} depth={50} count={5000} factor={4} saturation={0} fade speed={1} />
          <ambientLight intensity={0.5} />
          <pointLight position={[10, 10, 10]} />
        </Canvas>
      </div>

      {/* Subtle Gradient Overlay */}
      <div className="absolute inset-0 bg-gradient-to-b from-black/30 via-transparent to-black/30 z-10" />

      {/* Main Content */}
      <main className="relative z-20">
        {/* Hero Section */}
        <section className="min-h-screen flex items-center justify-center relative perspective-3d">
          <motion.div 
            style={{ opacity, scale }}
            className="text-center px-4 rotate-3d"
          >
            <motion.h1 
              initial={{ opacity: 0, y: 50 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 1, ease: "easeOut" }}
              className="text-6xl md:text-8xl font-bold mb-6 neon-text-advanced"
            >
              <span className="text-white">Cinema</span>
              <span className="text-red-500" style={{ textShadow: '0 0 10px rgba(255,255,255,0.8), 0 0 20px rgba(255,255,255,0.6), 0 0 30px rgba(255,255,255,0.4)' }}>X</span>
            </motion.h1>
            <motion.p
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 1, delay: 0.2 }}
              className="text-xl md:text-2xl text-white mb-12 loading-shimmer"
            >
              Experience the future of cinema
            </motion.p>
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 1, delay: 0.4 }}
              className="flex flex-col md:flex-row gap-4 justify-center"
            >
              <Link href="/movies" className="group">
                <motion.button
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  className="px-8 py-4 button-neon rounded-full text-white font-bold text-lg flex items-center gap-2 focus-ring"
                >
                  <FiPlay className="text-xl" />
                  Book Now
                </motion.button>
              </Link>
              <Link href="/schedule" className="group">
                <motion.button
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  className="px-8 py-4 glass-morphism rounded-full text-white font-bold text-lg flex items-center gap-2 focus-ring"
                >
                  <FiCalendar className="text-xl" />
                  View Schedule
                </motion.button>
              </Link>
            </motion.div>
          </motion.div>
        </section>

        {/* Featured Movies Section */}
        <section className="py-20 px-4">
          <motion.h2
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
            className="text-4xl font-bold text-center mb-16 neon-text-advanced"
          >
            Featured Movies
          </motion.h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 max-w-7xl mx-auto">
            {movies.map((movie, index) => (
              <motion.div
                key={movie.id}
                initial={{ opacity: 0, y: 50 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: index * 0.1 }}
                className="group card-3d glass-morphism rounded-2xl overflow-hidden"
              >
                <div className="aspect-[2/3] relative">
                  <div className="absolute inset-0 bg-gradient-to-t from-black/80 to-transparent z-10" />
                  {movie.posterUrl ? (
                    <img
                      src={movie.posterUrl}
                      alt={movie.title}
                      className="w-full h-full object-cover hover-glow"
                    />
                  ) : (
                    <div className="w-full h-full bg-gradient-to-br from-red-500/20 to-black/20" />
                  )}
                </div>
                <div className="p-6">
                  <h3 className="text-xl font-bold text-white mb-2 hover-glow">{movie.title}</h3>
                  <div className="flex items-center gap-4 text-gray-300 mb-4">
                    <span className="flex items-center gap-1">
                      <FiStar className="text-red-500" />
                      {movie.rating}
                    </span>
                    <span className="flex items-center gap-1">
                      <FiClock />
                      {movie.duration}
                    </span>
                  </div>
                  <div className="flex flex-wrap gap-2 mb-4">
                    {Array.isArray(movie.genre) ? movie.genre.map((g, i) => (
                      <span key={i} className="px-3 py-1 glass-morphism rounded-full text-sm text-white">
                        {g}
                      </span>
                    )) : null}
                  </div>
                  <Link
                    href={`/movies/${movie.id}`}
                    className="block w-full py-3 text-center button-neon rounded-lg text-white font-semibold focus-ring"
                  >
                    Book Tickets
                  </Link>
                </div>
              </motion.div>
            ))}
          </div>
        </section>

        {/* Features Section */}
        <section className="py-20 px-4 bg-gradient-to-b from-black to-gray-900">
          <div className="max-w-7xl mx-auto">
            <motion.h2
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8 }}
              className="text-4xl font-bold text-center mb-16 neon-text-advanced"
            >
              Why Choose Us
            </motion.h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              {[
                {
                  icon: <FiStar className="text-4xl" />,
                  title: "Premium Experience",
                  description: "State-of-the-art theaters with the latest technology"
                },
                {
                  icon: <FiClock className="text-4xl" />,
                  title: "Flexible Scheduling",
                  description: "Multiple showtimes to fit your schedule"
                },
                {
                  icon: <FiMapPin className="text-4xl" />,
                  title: "Prime Locations",
                  description: "Conveniently located theaters across the city"
                }
              ].map((feature, index) => (
                <motion.div
                  key={index}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.5, delay: index * 0.1 }}
                  className="card-3d glass-morphism p-8 rounded-2xl text-center"
                >
                  <div className="w-16 h-16 mx-auto mb-6 rounded-full gradient-border flex items-center justify-center text-white">
                    {feature.icon}
                  </div>
                  <h3 className="text-xl font-bold text-white mb-4 hover-glow">{feature.title}</h3>
                  <p className="text-gray-300">{feature.description}</p>
                </motion.div>
              ))}
            </div>
          </div>
        </section>
      </main>
    </div>
  );
}

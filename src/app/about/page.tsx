'use client';

import { motion, useScroll, useTransform, useSpring, useMotionValue, useVelocity, useAnimationFrame } from 'framer-motion';
import Image from 'next/image';
import { Canvas } from '@react-three/fiber';
import { Stars, Float, Text3D, Center, useMatcapTexture } from '@react-three/drei';
import { FiAward, FiUsers, FiFilm, FiGlobe } from 'react-icons/fi';
import { useRef, useState, useEffect, ReactNode, Suspense } from 'react';
import { FontLoader } from 'three/examples/jsm/loaders/FontLoader';

// Custom cursor component
const CustomCursor = () => {
  const cursorX = useMotionValue(-100);
  const cursorY = useMotionValue(-100);
  const cursorVelocityX = useVelocity(cursorX);
  const cursorVelocityY = useVelocity(cursorY);

  useEffect(() => {
    const moveCursor = (e: MouseEvent) => {
      cursorX.set(e.clientX - 16);
      cursorY.set(e.clientY - 16);
    };
    window.addEventListener('mousemove', moveCursor);
    return () => window.removeEventListener('mousemove', moveCursor);
  }, []);

  return (
    <motion.div
      className="fixed top-0 left-0 w-8 h-8 rounded-full bg-red-500/30 backdrop-blur-sm pointer-events-none z-50"
      style={{
        x: cursorX,
        y: cursorY,
        scale: useSpring(1 + Math.abs(cursorVelocityX.get()) * 0.001 + Math.abs(cursorVelocityY.get()) * 0.001),
      }}
    />
  );
};

// 3D Text component
interface FloatingTextProps {
  text: string;
  position?: [number, number, number];
}

const FloatingText = ({ text, position = [0, 0, 0] }: FloatingTextProps) => {
  const [matcapTexture] = useMatcapTexture('7B5254_E9DCC7_B19986_C8AC91', 256);
  const [font, setFont] = useState<any>(null);
  
  useEffect(() => {
    const loader = new FontLoader();
    loader.load('/fonts/helvetiker_regular.typeface.json', (loadedFont) => {
      setFont(loadedFont.data);
    });
  }, []);

  if (!font) {
    return null;
  }   
  
  return (
    <Float speed={1.5} rotationIntensity={0.5} floatIntensity={0.5}>
      <Center position={position}>
        <Text3D
          font={font}
          size={0.5}
          height={0.2}
          curveSegments={12}
        >
          {text}
          <meshMatcapMaterial matcap={matcapTexture} />
        </Text3D>
      </Center>
    </Float>
  );
};

// Animated card component
interface AnimatedCardProps {
  children: ReactNode;
  index: number;
}

const AnimatedCard = ({ children, index }: AnimatedCardProps) => {
  return (
    <motion.div
      initial={{ opacity: 0, y: 50, rotateX: -10 }}
      whileInView={{ opacity: 1, y: 0, rotateX: 0 }}
      viewport={{ once: true, margin: "-100px" }}
      transition={{ duration: 0.5, delay: index * 0.1 }}
      whileHover={{ 
        scale: 1.05,
        rotateY: 5,
        boxShadow: "0 0 30px rgba(239, 68, 68, 0.3)",
      }}
      className="group bg-black/50 backdrop-blur-lg rounded-2xl p-8 text-center hover:bg-black/70 transition-all duration-300 border border-red-700/30 hover:border-red-500/50 perspective-1000"
    >
      {children}
    </motion.div>
  );
};

export default function AboutUs() {
  const { scrollYProgress } = useScroll();
  const opacity = useTransform(scrollYProgress, [0, 0.5], [1, 0]);
  const scale = useTransform(scrollYProgress, [0, 0.5], [1, 0.8]);
  const [mousePosition, setMousePosition] = useState({ x: 0, y: 0 });

  // Parallax effect for background
  const handleMouseMove = (e: React.MouseEvent) => {
    const { clientX, clientY } = e;
    const x = (clientX / window.innerWidth - 0.5) * 20;
    const y = (clientY / window.innerHeight - 0.5) * 20;
    setMousePosition({ x, y });
  };

  return (
    <div className="relative min-h-screen bg-black" onMouseMove={handleMouseMove}>
      <CustomCursor />
      
      {/* 3D Background */}
      <div className="fixed inset-0 z-0">
        <Canvas>
          <Suspense fallback={null}>
            <Stars radius={100} depth={50} count={5000} factor={4} saturation={0} fade speed={1} />
            <ambientLight intensity={0.5} />
            <pointLight position={[10, 10, 10]} />
            <FloatingText text="CINEMAX" position={[0, 2, 0]} />
          </Suspense>
        </Canvas>
      </div>

      {/* Gradient Overlay with Parallax */}
      <motion.div 
        className="absolute inset-0 bg-gradient-to-b from-black/50 via-black/30 to-black/80 z-10"
        style={{
          x: mousePosition.x,
          y: mousePosition.y,
        }}
      />

      {/* Main Content */}
      <main className="relative z-20">
        {/* Hero Section */}
        <section className="min-h-screen flex items-center justify-center relative">
          <motion.div 
            style={{ opacity, scale }}
            className="text-center px-4"
          >
            <motion.h1 
              initial={{ opacity: 0, y: 50 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 1, ease: "easeOut" }}
              className="text-6xl md:text-8xl font-bold mb-6 bg-clip-text text-transparent bg-gradient-to-r from-red-300 via-red-500 to-red-700 animate-pulse"
            >
              Our Story
            </motion.h1>
            <motion.p
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 1, delay: 0.2 }}
              className="text-xl md:text-2xl text-red-100 mb-12 max-w-3xl mx-auto"
            >
              Pioneering the future of cinema with cutting-edge technology and unforgettable experiences
            </motion.p>
          </motion.div>
        </section>

        {/* Stats Section */}
        <section className="py-20 px-4">
          <div className="max-w-7xl mx-auto">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
              {[
                { icon: <FiAward />, number: "15+", label: "Years of Excellence" },
                { icon: <FiUsers />, number: "1M+", label: "Happy Customers" },
                { icon: <FiFilm />, number: "500+", label: "Movies Screened" },
                { icon: <FiGlobe />, number: "10+", label: "Locations" }
              ].map((stat, index) => (
                <AnimatedCard key={index} index={index}>
                  <div className="w-16 h-16 mx-auto mb-6 rounded-full bg-gradient-to-r from-red-500 to-red-600 flex items-center justify-center text-white text-2xl group-hover:scale-110 transition-transform duration-300">
                    {stat.icon}
                  </div>
                  <motion.h3 
                    className="text-4xl font-bold mb-2 bg-clip-text text-transparent bg-gradient-to-r from-red-400 to-red-600"
                    initial={{ scale: 0.5 }}
                    whileInView={{ scale: 1 }}
                    viewport={{ once: true }}
                    transition={{ duration: 0.5, delay: 0.2 }}
                  >
                    {stat.number}
                  </motion.h3>
                  <p className="text-red-100">{stat.label}</p>
                </AnimatedCard>
              ))}
            </div>
          </div>
        </section>

        {/* Mission & Vision Section */}
        <section className="py-20 px-4">
          <div className="max-w-7xl mx-auto">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-12">
              <motion.div
                initial={{ opacity: 0, x: -50 }}
                whileInView={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.8 }}
                className="card-3d glass-morphism p-8 rounded-2xl"
              >
                <h2 className="text-3xl font-bold mb-6 neon-text-advanced">
                  Our Mission
                </h2>
                <p className="text-white leading-relaxed">
                  To revolutionize the cinematic experience by combining cutting-edge technology with unparalleled comfort, creating immersive moments that transcend the ordinary and transport audiences into extraordinary worlds.
                </p>
              </motion.div>
              <motion.div
                initial={{ opacity: 0, x: 50 }}
                whileInView={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.8 }}
                className="card-3d glass-morphism p-8 rounded-2xl"
              >
                <h2 className="text-3xl font-bold mb-6 neon-text-advanced">
                  Our Vision
                </h2>
                <p className="text-white leading-relaxed">
                  To be the global leader in cinematic innovation, setting new standards for entertainment while fostering a community that celebrates the art of storytelling through immersive experiences.
                </p>
              </motion.div>
            </div>
          </div>
        </section>

        {/* Team Section */}
        <section className="py-20 px-4">
          <div className="max-w-7xl mx-auto">
            <motion.h2
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8 }}
              className="text-4xl font-bold text-center mb-16 neon-text-advanced"
            >
              Meet Our Team
            </motion.h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
              {[
                { name: 'John Steven Caspe', role: 'Creative Director', description: 'We put the \'pro\' in procrastination.' },
                { name: 'Ronald Airon Torres', role: 'Tech Lead', description: 'We came, we saw, we made it awkward.' },
                { name: 'Brix Aljon Lecaros', role: 'Design Lead', description: 'Proof that multi-tasking leads to multiple mistakes.' },
                { name: 'Lord Justin Bernal', role: 'Project Manager', description: 'Powered by caffeine and bad decisions.' },
                { name: 'Alen James Mamansag', role: 'Developer', description: 'Our brain cells are currently on vacation.' },
                { name: 'Rafale Saluba', role: 'UX Designer', description: 'Just here for the snacks.' },
                { name: 'John Christian Mangulab', role: 'Content Strategist', description: 'If you can\'t laugh at yourself, I\'ll do it for you.' }
              ].map((member, index) => (
                <motion.div
                  key={index}
                  initial={{ opacity: 0, y: 50 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.5, delay: index * 0.1 }}
                  className="card-3d glass-morphism rounded-2xl overflow-hidden"
                >
                  <div className="p-6 text-center">
                    <div className="relative w-24 h-24 mx-auto mb-4">
                      <div className="absolute inset-0 bg-gradient-to-r from-red-500 to-red-600 rounded-full opacity-20 group-hover:opacity-40 transition-opacity duration-300" />
                      <Image
                        src={`/team-member-${index + 1}.jpg`}
                        alt={member.name}
                        fill
                        className="rounded-full object-cover group-hover:scale-105 transition-transform duration-300"
                      />
                    </div>
                    <h3 className="text-xl font-bold mb-2 text-white group-hover:text-transparent group-hover:bg-clip-text group-hover:bg-gradient-to-r group-hover:from-red-400 group-hover:to-red-600 transition-all duration-300">
                      {member.name}
                    </h3>
                    <p className="text-red-300 mb-3">{member.role}</p>
                    <p className="text-red-100 text-sm">
                      {member.description}
                    </p>
                  </div>
                </motion.div>
              ))}
            </div>
          </div>
        </section>
      </main>
    </div>
  );
} 
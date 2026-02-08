'use client';

import { motion } from 'framer-motion';
import { useState } from 'react';
import { FaEnvelope, FaPhoneAlt, FaMapMarkerAlt } from 'react-icons/fa';
import { Canvas } from '@react-three/fiber';
import { Stars } from '@react-three/drei';

export default function ContactUs() {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    subject: '',
    message: '',
  });
  const [status, setStatus] = useState<'idle' | 'loading' | 'success' | 'error'>('idle');
  const [responseMessage, setResponseMessage] = useState('');

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData((prevData) => ({
      ...prevData,
      [name]: value,
    }));
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setStatus('loading');
    setResponseMessage('');

    try {
      const response = await fetch('/api/contact', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(formData),
      });

      const data = await response.json();

      if (response.ok) {
        setStatus('success');
        setResponseMessage(data.message);
        setFormData({
          name: '',
          email: '',
          subject: '',
          message: '',
        });
      } else {
        setStatus('error');
        setResponseMessage(data.message || 'An unknown error occurred.');
      }
    } catch (error) {
      console.error('Error sending form:', error);
      setStatus('error');
      setResponseMessage('Failed to connect to the server. Please try again later.');
    }
  };

  return (
    <div className="relative min-h-screen text-white pt-20">
      {/* Stars Background */}
      <div className="fixed inset-0 z-0">
        <Canvas>
          <Stars radius={100} depth={50} count={3000} factor={2} saturation={0} fade speed={1} />
          <ambientLight intensity={0.3} />
          <pointLight position={[10, 10, 10]} intensity={0.5} />
        </Canvas>
        <div className="absolute inset-0 bg-gradient-to-b from-black/70 via-black/50 to-black/70" />
      </div>

      {/* Content */}
      <div className="relative z-10 min-h-screen flex items-center justify-center py-12">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.2 }}
            className="text-center mb-12"
          >
            <h1 className="text-5xl md:text-6xl font-bold mb-4 text-white">
              Contact <span className="text-red-500">Us</span>
            </h1>
            <p className="text-lg text-gray-300 max-w-2xl mx-auto leading-relaxed">
              We'd love to hear from you! Reach out to us for any inquiries, feedback, or support.
            </p>
          </motion.div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
            {/* Contact Information */}
            <motion.div
              initial={{ opacity: 0, x: -50 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.8, delay: 0.4 }}
              className="space-y-6"
            >
              <div className="bg-black/40 backdrop-blur-sm p-6 rounded-lg border border-gray-800 hover:border-gray-700 transition-all duration-300">
                <div className="flex items-start">
                  <div className="w-12 h-12 rounded-full bg-red-500/10 flex items-center justify-center mr-4">
                    <FaEnvelope className="text-red-500/80 text-2xl" />
                  </div>
                  <div>
                    <h3 className="text-2xl font-semibold mb-2 text-gray-100">Email Us</h3>
                    <p className="text-gray-400 mb-2">
                      For general inquiries and support, send us an email.
                    </p>
                    <a
                      href="mailto:torres.r.bsinfotech@gmail.com"
                      className="text-red-400/80 hover:text-red-300 transition-colors duration-300 font-medium"
                    >
                      torres.r.bsinfotech@gmail.com
                    </a>
                  </div>
                </div>
              </div>

              <div className="bg-black/40 backdrop-blur-sm p-6 rounded-lg border border-gray-800 hover:border-gray-700 transition-all duration-300">
                <div className="flex items-start">
                  <div className="w-12 h-12 rounded-full bg-red-500/10 flex items-center justify-center mr-4">
                    <FaPhoneAlt className="text-red-500/80 text-2xl" />
                  </div>
                  <div>
                    <h3 className="text-2xl font-semibold mb-2 text-gray-100">Call Us</h3>
                    <p className="text-gray-400 mb-2">
                      Speak directly with our support team.
                    </p>
                    <a
                      href="tel:+639300092838"
                      className="text-red-400/80 hover:text-red-300 transition-colors duration-300 font-medium"
                    >
                      09300092838
                    </a>
                  </div>
                </div>
              </div>

              <div className="bg-black/40 backdrop-blur-sm p-6 rounded-lg border border-gray-800 hover:border-gray-700 transition-all duration-300">
                <div className="flex items-start">
                  <div className="w-12 h-12 rounded-full bg-red-500/10 flex items-center justify-center mr-4">
                    <FaMapMarkerAlt className="text-red-500/80 text-2xl" />
                  </div>
                  <div>
                    <h3 className="text-2xl font-semibold mb-2 text-gray-100">Visit Us</h3>
                    <p className="text-gray-400 mb-2">
                      Our main office is located at:
                    </p>
                    <p className="text-gray-400 font-medium">
                      123 Cinema Lane, Movie City, Film-land 12345
                    </p>
                  </div>
                </div>
              </div>
            </motion.div>

            {/* Contact Form */}
            <motion.div
              initial={{ opacity: 0, x: 50 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.8, delay: 0.6 }}
            >
              <form onSubmit={handleSubmit} className="bg-black/40 backdrop-blur-sm p-8 rounded-lg border border-gray-800 space-y-6">
                <div>
                  <label htmlFor="name" className="block text-gray-300 text-sm font-bold mb-2">
                    Your Name
                  </label>
                  <input
                    type="text"
                    id="name"
                    name="name"
                    value={formData.name}
                    onChange={handleChange}
                    className="w-full px-4 py-3 rounded-lg bg-black/30 border border-gray-800 text-gray-100 focus:outline-none focus:ring-1 focus:ring-red-500/50 focus:border-red-500/50 transition-all duration-300"
                    required
                  />
                </div>
                <div>
                  <label htmlFor="email" className="block text-gray-300 text-sm font-bold mb-2">
                    Your Email
                  </label>
                  <input
                    type="email"
                    id="email"
                    name="email"
                    value={formData.email}
                    onChange={handleChange}
                    className="w-full px-4 py-3 rounded-lg bg-black/30 border border-gray-800 text-gray-100 focus:outline-none focus:ring-1 focus:ring-red-500/50 focus:border-red-500/50 transition-all duration-300"
                    required
                  />
                </div>
                <div>
                  <label htmlFor="subject" className="block text-gray-300 text-sm font-bold mb-2">
                    Subject
                  </label>
                  <input
                    type="text"
                    id="subject"
                    name="subject"
                    value={formData.subject}
                    onChange={handleChange}
                    className="w-full px-4 py-3 rounded-lg bg-black/30 border border-gray-800 text-gray-100 focus:outline-none focus:ring-1 focus:ring-red-500/50 focus:border-red-500/50 transition-all duration-300"
                    required
                  />
                </div>
                <div>
                  <label htmlFor="message" className="block text-gray-300 text-sm font-bold mb-2">
                    Message
                  </label>
                  <textarea
                    id="message"
                    name="message"
                    rows={5}
                    value={formData.message}
                    onChange={handleChange}
                    className="w-full px-4 py-3 rounded-lg bg-black/30 border border-gray-800 text-gray-100 focus:outline-none focus:ring-1 focus:ring-red-500/50 focus:border-red-500/50 transition-all duration-300"
                    required
                  ></textarea>
                </div>
                <button
                  type="submit"
                  className="w-full py-3 px-6 rounded-lg bg-red-500/20 hover:bg-red-500/30 text-white font-bold border border-red-500/30 hover:border-red-500/50 focus:outline-none focus:ring-1 focus:ring-red-500/50 transition-all duration-300"
                  disabled={status === 'loading'}
                >
                  {status === 'loading' ? 'Sending...' : 'Send Message'}
                </button>
                {responseMessage && (
                  <motion.p
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.5 }}
                    className={`mt-4 text-center font-semibold ${
                      status === 'success' ? 'text-green-400' : 'text-red-400'
                    }`}
                  >
                    {responseMessage}
                  </motion.p>
                )}
              </form>
            </motion.div>
          </div>
        </div>
      </div>
    </div>
  );
} 
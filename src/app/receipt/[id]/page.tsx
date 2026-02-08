'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import { Download, Share2, ArrowLeft } from 'lucide-react';
import { format } from 'date-fns';
import { QRCodeCanvas } from 'qrcode.react';
import { use } from 'react';

interface Receipt {
  id: string;
  bookingId: string;
  userId: string;
  movieId: string;
  movieTitle: string;
  showtime: string;
  seats: string[];
  totalAmount: number;
  status: string;
  createdAt: string;
  qrCode: string;
  screening?: {
    showtime: string;
    movie?: {
      title: string;
    };
  };
  moviePoster?: string;
  paymentMethod?: string;
}

export default function ReceiptPage({ params }: { params: Promise<{ id: string }> }) {
  const router = useRouter();
  const { id } = use(params);
  const [receipt, setReceipt] = useState<Receipt | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isDownloading, setIsDownloading] = useState(false);
  const [isSharing, setIsSharing] = useState(false);
  const [showCopied, setShowCopied] = useState(false);

  useEffect(() => {
    const fetchReceipt = async () => {
      try {
        const response = await fetch(`/api/receipts/${id}`);
        if (!response.ok) {
          throw new Error('Failed to fetch receipt');
        }
        const data = await response.json();
        setReceipt(data);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'An error occurred');
      } finally {
        setLoading(false);
      }
    };

    fetchReceipt();
  }, [id]);

  const handleDownload = async () => {
    if (!receipt) return;
    setIsDownloading(true);
    try {
      const response = await fetch(`/api/receipts/${receipt.id}/download`);
      if (!response.ok) throw new Error('Failed to download receipt');
      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `receipt-${receipt.id}.pdf`;
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to download receipt');
    } finally {
      setIsDownloading(false);
      }
  };

  const handleShare = async () => {
    if (!receipt) return;
    setIsSharing(true);
    try {
      if (navigator.share) {
        await navigator.share({
          title: 'My CinemaX Receipt',
          text: `Check out my receipt for ${receipt.movieTitle}`,
          url: window.location.href,
        });
      } else {
        await navigator.clipboard.writeText(window.location.href);
        setShowCopied(true);
        setTimeout(() => setShowCopied(false), 2000);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to share receipt');
    } finally {
      setIsSharing(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-black flex items-center justify-center">
        <div className="animate-pulse text-white text-2xl">Loading...</div>
      </div>
    );
  }

  if (error || !receipt) {
    return (
      <div className="min-h-screen bg-black flex items-center justify-center">
        <div className="text-red-500 text-2xl">{error || 'Receipt not found'}</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-black relative overflow-hidden">
      {/* Background with subtle gradient overlay */}
      <div className="absolute inset-0 bg-gradient-to-b from-black via-black/95 to-black/90"></div>
      
      {/* Animated background elements */}
      <div className="absolute inset-0 overflow-hidden">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_50%,rgba(255,0,0,0.1),transparent_50%)] animate-pulse"></div>
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_80%_20%,rgba(255,255,255,0.05),transparent_50%)]"></div>
      </div>

      <div className="relative z-10 container mx-auto px-4 py-8">
        {/* Back button with hover effect */}
        <motion.button
          onClick={() => router.back()}
          className="mb-8 flex items-center text-white/80 hover:text-white transition-colors group"
          whileHover={{ x: -5 }}
        >
          <ArrowLeft className="w-5 h-5 mr-2 group-hover:text-red-500 transition-colors" />
          Back
        </motion.button>

        {/* Glassmorphism highlight and animated gradient shine for Receipt header */}
        <div className="flex flex-col items-center justify-center mb-12 mt-8 relative">
          {/* Glass panel behind header */}
          <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-[420px] h-[100px] rounded-2xl pointer-events-none z-0"
            style={{
              background: 'rgba(30,30,30,0.55)',
              border: '2px solid #fff4',
              boxShadow: '0 0 32px #ff000044, 0 0 64px #fff2',
              backdropFilter: 'blur(18px)',
              WebkitBackdropFilter: 'blur(18px)',
              opacity: 0.95,
            }}
          />
          <motion.h1
            initial={{ opacity: 0, scale: 0.8, y: -40 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            transition={{ duration: 1.2, ease: "easeInOut", delay: 0.2 }}
            className="text-5xl md:text-6xl font-extrabold text-white mb-4 text-center drop-shadow-lg relative z-10 overflow-hidden"
            style={{
              letterSpacing: '0.08em',
              position: 'relative',
            }}
          >
            <span className="relative z-10">Receipt</span>
            {/* Animated gradient shine */}
            <span className="shine-gradient" style={{
              position: 'absolute',
              top: 0,
              left: 0,
              width: '100%',
              height: '100%',
              zIndex: 20,
              pointerEvents: 'none',
              background: 'linear-gradient(120deg, transparent 0%, #fff 40%, #ff0000 60%, transparent 100%)',
              mixBlendMode: 'lighten',
              animation: 'shine-text-mask 2.5s infinite linear',
            }} />
          </motion.h1>
          {/* Animated underline (red/white, no glow) */}
          <motion.div
            initial={{ scaleX: 0 }}
            animate={{ scaleX: 1 }}
            transition={{ duration: 1.2, delay: 0.5, ease: 'easeInOut' }}
            className="relative z-10"
            style={{
              width: '260px',
              height: '7px',
              background: 'linear-gradient(90deg, #ff0000 60%, #fff 100%)',
              borderRadius: '4px',
              margin: '0 auto',
              marginTop: '-10px',
              marginBottom: '10px',
              transformOrigin: 'center',
              overflow: 'hidden',
            }}
    >
            {/* Shimmer bar */}
            <div className="absolute top-0 left-0 h-full w-full animate-underline-shimmer" style={{
              background: 'linear-gradient(120deg, transparent 0%, #ff0000 40%, #fff 60%, transparent 100%)',
              opacity: 0.7,
              filter: 'blur(2px)',
              zIndex: 2,
            }} />
          </motion.div>
        </div>

        {/* Main content with glassmorphism effect */}
        <div className="max-w-4xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.3 }}
            className="bg-white/5 backdrop-blur-xl rounded-3xl p-8 border border-white/10 shadow-2xl"
            style={{
              boxShadow: '0 0 40px rgba(255, 0, 0, 0.1), 0 0 80px rgba(255, 255, 255, 0.05)',
            }}
          >
            {/* Movie details section */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-8">
              <div className="space-y-6">
                <div className="flex items-center gap-4">
                  {receipt.moviePoster && (
                    <img
                      src={receipt.moviePoster}
                      alt={receipt.movieTitle}
                      className="w-24 h-36 object-cover rounded-xl border border-white/20 shadow-lg"
                    />
                  )}
                  <div>
                    <h2 className="text-2xl font-bold text-white mb-2">{receipt.movieTitle || 'Movie'}</h2>
                    <p className="text-gray-400">Showtime: {receipt.showtime ? format(new Date(receipt.showtime), 'PPP p') : 'N/A'}</p>
                  </div>
                </div>
                <div>
                  <h3 className="text-lg font-semibold text-white mb-2">Seats</h3>
                  <div className="flex flex-wrap gap-2">
                    {Array.isArray(receipt.seats) && receipt.seats.length > 0 ? (
                      receipt.seats.map((seat) => (
                        <span
                          key={seat}
                          className="px-3 py-1 bg-white/10 rounded-full text-white text-sm"
                        >
                          {seat}
                        </span>
                      ))
                    ) : (
                      <span className="text-gray-400">No seats</span>
                    )}
                  </div>
                </div>
              </div>

              {/* QR Code with glassmorphism effect */}
              <div className="flex justify-center items-center">
                <div className="relative">
                  <div className="absolute inset-0 bg-gradient-to-br from-red-500/20 to-white/20 rounded-2xl blur-xl"></div>
                  <div className="relative bg-white/10 backdrop-blur-sm p-4 rounded-2xl border border-white/20">
                    <QRCodeCanvas
                      value={receipt.qrCode}
                      size={200}
                      level="H"
                      className="rounded-xl"
                      bgColor="transparent"
                      fgColor="#ffffff"
                    />
                  </div>
                </div>
              </div>
            </div>

            {/* Receipt details with glassmorphism cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
              <motion.div
                whileHover={{ scale: 1.02 }}
                className="bg-white/5 backdrop-blur-sm rounded-xl p-6 border border-white/10"
              >
                <h3 className="text-lg font-semibold text-white mb-4">Booking Details</h3>
                <div className="space-y-3">
                  <div className="flex justify-between">
                    <span className="text-gray-400">Booking ID</span>
                    <span className="text-white font-mono">{receipt.bookingId}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-400">Status</span>
                    <span className="text-green-400">{receipt.status}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-400">Date</span>
                    <span className="text-white">{receipt.createdAt ? format(new Date(receipt.createdAt), 'PPP') : 'N/A'}</span>
                  </div>
                </div>
              </motion.div>

              <motion.div
                whileHover={{ scale: 1.02 }}
                className="bg-white/5 backdrop-blur-sm rounded-xl p-6 border border-white/10"
              >
                <h3 className="text-lg font-semibold text-white mb-4">Payment Details</h3>
                <div className="space-y-3">
                  <div className="flex justify-between">
                    <span className="text-gray-400">Total Amount</span>
                    <span className="text-white font-mono">
                      {typeof receipt.totalAmount === 'number' && !isNaN(receipt.totalAmount)
                        ? `₱${receipt.totalAmount.toLocaleString('en-PH', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`
                        : 'N/A'}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-400">Payment Method</span>
                    <span className="text-white">{receipt.paymentMethod || 'N/A'}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-400">Transaction ID</span>
                    <span className="text-white font-mono">{receipt.id}</span>
                  </div>
                </div>
              </motion.div>
            </div>

            {/* Action buttons with hover effects */}
            <div className="flex flex-wrap gap-4 justify-center">
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={handleDownload}
                disabled={isDownloading}
                className="flex items-center px-6 py-3 bg-white/10 hover:bg-white/20 text-white rounded-xl transition-colors group"
              >
                <Download className="w-5 h-5 mr-2 group-hover:text-red-500 transition-colors" />
                {isDownloading ? 'Downloading...' : 'Download PDF'}
              </motion.button>

              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={handleShare}
                disabled={isSharing}
                className="flex items-center px-6 py-3 bg-red-500/20 hover:bg-red-500/30 text-white rounded-xl transition-colors group"
              >
                <Share2 className="w-5 h-5 mr-2 group-hover:text-red-500 transition-colors" />
                {isSharing ? 'Sharing...' : showCopied ? 'Copied!' : 'Share Receipt'}
              </motion.button>
            </div>
          </motion.div>
        </div>
      </div>

      <style jsx>{`
        @keyframes shine-text-mask {
          0% { left: -60%; width: 30%; opacity: 0.2; }
          20% { left: 0%; width: 30%; opacity: 0.7; }
          50% { left: 60%; width: 30%; opacity: 0.2; }
          100% { left: 120%; width: 30%; opacity: 0; }
        }
        @keyframes shimmer-bg {
          0% { opacity: 0.7; filter: blur(16px); }
          50% { opacity: 1; filter: blur(28px); }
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
  );
} 
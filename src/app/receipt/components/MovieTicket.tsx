import React from 'react';
import Image from 'next/image';
import { FiTag, FiMapPin, FiCalendar, FiClock, FiCheckCircle } from 'react-icons/fi';
import { QRCodeCanvas } from 'qrcode.react';

interface MovieTicketProps {
  booking: {
    id: number;
    screening: {
      movie: {
        title: string;
        posterUrl: string;
        genre: string;
        duration: string;
        releaseDate: string;
        director: string;
        cast: string;
        language: string;
        subtitles: string;
        price: number;
        showtimes: string;
      };
      date: string;
      hall: string;
    };
    seats: string;
    totalPrice: number;
    createdAt: string;
    status: 'PENDING' | 'CONFIRMED' | 'CANCELLED';
  };
}

const MovieTicket: React.FC<MovieTicketProps> = ({ booking }) => {
  const screeningDate = new Date(booking.screening.date);
  const bookingTime = new Date(booking.createdAt);

  return (
      <div className="relative w-full max-w-screen-md md:max-w-2xl bg-gray-950 rounded-lg shadow-xl overflow-hidden mx-auto border border-gray-700"
      style={{ background: 'linear-gradient(180deg, #1c1c2e 0%, #1a1a2e 100%)' }}
    >
      {/* Top perforated border */}
      <div className="absolute top-1/2 left-0 right-0 h-0.5 bg-gray-700 border-t border-b border-dashed border-gray-800 transform -translate-y-1/2"></div>

      <div className="flex items-center justify-center p-6 bg-gradient-to-r from-blue-900 to-purple-900">
        <h2 className="text-4xl font-extrabold uppercase tracking-widest font-mono text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-purple-600 drop-shadow-lg">CinemaX</h2>
      </div>

      <div className="p-8">
        <div className="flex items-center space-x-6 mb-6">
          <Image
            src={booking.screening.movie.posterUrl.trimStart()}
            alt={booking.screening.movie.title}
            width={120}
            height={180}
            className="rounded-lg shadow-lg border border-gray-700"
          />
          <div>
            <h3 className="text-2xl font-bold text-blue-400 mb-1">{booking.screening.movie.title}</h3>
            <p className="text-gray-300 text-sm">{booking.screening.movie.genre.split(',').map(g => g.trim()).join(', ')}</p>
            <p className="text-gray-400 text-xs mt-1">Dir: {booking.screening.movie.director}</p>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-y-4 text-gray-300 text-sm mb-6">
          <div className="flex items-center space-x-2">
            <FiCalendar className="text-blue-300" />
            <span>{screeningDate.toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })}</span>
          </div>
          <div className="flex items-center space-x-2">
            <FiClock className="text-blue-300" />
            <span>{screeningDate.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', hour12: true })}</span>
          </div>
          <div className="flex items-center space-x-2">
            <FiMapPin className="text-blue-300" />
            <span>Hall: {booking.screening.hall}</span>
          </div>
          <div className="flex items-center space-x-2">
            <FiMapPin className="text-blue-300" />
            <span>Seats: {booking.seats}</span>
          </div>
        </div>

        <div className="flex items-center justify-between bg-gray-800 p-4 rounded-lg shadow-inner">
          <div className="flex items-center space-x-2">
            <FiTag className="text-blue-300 text-2xl" />
            <span className="text-blue-300 text-xl font-bold">Total: ₱{booking.totalPrice.toFixed(2)}</span>
          </div>
          {booking.status === 'CONFIRMED' && (
            <div className="flex items-center space-x-2 text-green-400">
              <FiCheckCircle className="text-2xl" />
              <span className="font-semibold">Confirmed</span>
            </div>
          )}
        </div>
      </div>

      {/* Bottom section (often for QR code or extra info) */}
      <div className="p-6 text-center bg-blue-900 bg-opacity-30">
        <div className="flex justify-between items-end w-full">
          <div className="text-left">
            <p className="text-gray-200 text-sm">Booking ID: <span className="font-semibold text-white">#{booking.id}</span></p>
            <p className="text-gray-200 text-sm mt-1">Booked On: {bookingTime.toLocaleString()}</p>
          </div>
          {/* QR Code */}
          <div className="bg-transparent p-0 rounded">
            <QRCodeCanvas
              value={String(booking.id)} // Use booking ID as QR code data
              size={64}
              level="H"
              bgColor="transparent"
              fgColor="#ffffff"
            />
          </div>
        </div>
      </div>
    </div>
  );
};

export default MovieTicket; 
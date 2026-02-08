import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/app/api/auth/authOptions';
import prisma from '@/lib/prisma';

export async function GET(request: NextRequest, { params }: { params: { id: string } }) {
  const session = await getServerSession(authOptions);

  if (!session) {
    return NextResponse.json({ message: 'Unauthorized' }, { status: 401 });
  }

  const { id } = params;

  try {
    const booking = await prisma.booking.findUnique({
      where: {
        id: parseInt(id),
      },
      include: {
        screening: {
          include: {
            movie: true,
            adminApprovedBy: {
              select: { name: true }
            }
          }
        },
        user: true,
      },
    });

    if (!booking) {
      return NextResponse.json({ message: 'Receipt not found' }, { status: 404 });
    }

    if (booking.status !== 'CONFIRMED') {
      return NextResponse.json({ message: 'Booking is not confirmed and cannot be viewed as a receipt.' }, { status: 403 });
    }

    // Transform the booking object for the receipt
    const receipt = {
      id: booking.id,
      bookingId: booking.id,
      userId: booking.userId,
      movieId: booking.screening.movie.id,
      movieTitle: booking.screening.movie.title,
      moviePoster: booking.screening.movie.posterUrl,
      showtime: booking.screening.date,
      seats: booking.seats ? booking.seats.split(',').map(s => s.trim()) : [],
      totalAmount: booking.totalPrice,
      status: booking.status,
      createdAt: booking.createdAt,
      paymentMethod: (booking as any).paymentMethod || 'GCASH',
      qrCode: booking.id.toString(), // Placeholder, update if you have real QR logic
      screening: {
        showtime: booking.screening.date,
        movie: {
          title: booking.screening.movie.title,
          posterUrl: booking.screening.movie.posterUrl,
        }
      }
    };

    return NextResponse.json(receipt, { status: 200 });
  } catch (error) {
    console.error('Error fetching receipt:', error);
    return NextResponse.json({ message: 'Internal server error' }, { status: 500 });
  }
} 
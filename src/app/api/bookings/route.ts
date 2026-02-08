import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/app/api/auth/authOptions';
import prisma from '@/lib/prisma';

// GET /api/bookings - Get bookings for the current user or all bookings if admin
export async function GET(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }
    
    let bookings;
    if (session.user.role === 'ADMIN') {
      // Admins can see all bookings
      bookings = await prisma.booking.findMany({
        include: {
          screening: {
            include: { 
              movie: true 
            } 
          },
          user: {
            select: {
              id: true,
              name: true,
              email: true
            }
          }
        },
        orderBy: { createdAt: 'desc' }
      });
    } else {
      // Regular users only see their own bookings
      const userId = Number(session.user.id);
      bookings = await prisma.booking.findMany({
        where: { userId },
        include: {
          screening: {
            include: { 
              movie: true 
            } 
          },
          user: {
            select: {
              id: true,
              name: true,
              email: true
            }
          }
        },
        orderBy: { createdAt: 'desc' }
      });
    }

    return NextResponse.json(bookings);
  } catch (err: any) {
    console.error('Error in GET /api/bookings:', err);
    return NextResponse.json(
      { error: err.message || 'Failed to fetch bookings' }, 
      { status: 500 }
    );
  }
}

// POST /api/bookings - Create a new booking
export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { userId, screeningId, seats, totalPrice } = body;

    // Validate required fields
    if (!userId || !screeningId || !seats || !totalPrice) {
      return NextResponse.json(
        { error: 'Missing required fields' },
        { status: 400 }
      );
    }

    // Check for any seat overlap for this screening
    const existingBookings = await prisma.booking.findMany({
      where: { screeningId, status: 'CONFIRMED' },
      select: { seats: true }
    });
    const requestedSeats = seats.split(',').map((s: string) => s.trim());
    const alreadyBooked = existingBookings
      .flatMap(b => b.seats.split(',').map((s: string) => s.trim()))
      .filter(seat => requestedSeats.includes(seat));
    if (alreadyBooked.length > 0) {
      return NextResponse.json({ error: `Seat(s) already booked: ${alreadyBooked.join(', ')}` }, { status: 409 });
    }

    // Create a new booking with PENDING status
    const booking = await prisma.booking.create({
      data: {
        userId,
        screeningId,
        seats,
        totalPrice,
        status: 'PENDING'
      }
    });

    return NextResponse.json(booking);
  } catch (error: any) {
    console.error('Error creating booking:', error);
    return NextResponse.json(
      { error: error.message || 'Failed to create booking' },
      { status: 500 }
    );
  }
} 
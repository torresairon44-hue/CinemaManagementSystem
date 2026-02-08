import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';

export async function GET(
  request: Request,
  context: { params: { id: string } }
) {
  try {
    const { id } = context.params;
    const screeningId = Number(id);

    if (isNaN(screeningId)) {
      return NextResponse.json({ error: 'Invalid screening ID' }, { status: 400 });
    }

    // Fetch all CONFIRMED bookings for this screening
    const bookings = await prisma.booking.findMany({
      where: {
        screeningId: screeningId,
        status: 'CONFIRMED'
      },
      select: {
        seats: true,
      },
    });

    // Flatten the seats from all confirmed bookings into a single array
    const occupiedSeats = bookings.flatMap(booking => 
      booking.seats.split(',').map(seat => seat.trim()).filter(Boolean)
    );

    return NextResponse.json(occupiedSeats);
  } catch (error) {
    console.error('Error fetching occupied seats:', error);
    return NextResponse.json({ error: 'Failed to fetch occupied seats' }, { status: 500 });
  }
} 
import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/app/api/auth/authOptions';
import prisma from '@/lib/prisma';

export async function GET(req: Request) {
  try {
    // Removed authentication and authorization checks for development purposes
    // const session = await getServerSession(authOptions);
    // 
    // if (!session?.user) {
    //   return NextResponse.json({ error: 'Not authenticated' }, { status: 401 });
    // }
    // 
    // if (session.user.role !== 'ADMIN') {
    //   return NextResponse.json({ error: 'Not authorized' }, { status: 403 });
    // }

    const screenings = await prisma.screening.findMany({
      include: {
        movie: {
          select: {
            id: true,
            title: true,
            posterUrl: true,
            price: true
          }
        }
      },
      orderBy: { date: 'asc' }
    });

    return NextResponse.json(screenings);
  } catch (error) {
    console.error('Error fetching screenings:', error);
    return NextResponse.json({ error: 'Failed to fetch screenings' }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    // Removed authentication and authorization checks for development purposes
    // const session = await getServerSession(authOptions);
    
    // if (!session?.user) {
    //   return NextResponse.json({ error: 'Not authenticated' }, { status: 401 });
    // }
    
    // if (session.user.role !== 'ADMIN') {
    //   return NextResponse.json({ error: 'Not authorized' }, { status: 403 });
    // }

    const body = await req.json();
    const { movieId, date, hall, price } = body;

    if (!movieId || !date) {
      return NextResponse.json({ error: 'Missing required fields' }, { status: 400 });
    }

    let finalPrice = price;
    if (finalPrice === undefined || finalPrice === null) {
      // Fetch movie to get its default price
      const movie = await prisma.movie.findUnique({
        where: { id: Number(movieId) },
        select: { price: true },
      });
      if (movie) {
        finalPrice = movie.price;
      }
    }

    const screening = await prisma.screening.create({
      data: {
        movieId: Number(movieId),
        date: new Date(date),
        hall: hall || "Main Hall", // Use provided hall or default
        price: finalPrice ? parseFloat(finalPrice) : 0.0, // Use provided price or default
      },
      include: {
        movie: {
          select: {
            id: true,
            title: true,
            posterUrl: true,
          },
        },
      },
    });
    return NextResponse.json(screening, { status: 201 });
  } catch (error) {
    console.error('Error creating screening:', error);
    return NextResponse.json({ error: 'Failed to create screening' }, { status: 500 });
  }
}

// Removed PUT and DELETE methods from this file. They will be moved to [id]/route.ts 
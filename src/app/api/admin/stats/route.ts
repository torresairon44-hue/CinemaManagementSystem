import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/app/api/auth/authOptions';
import prisma from '@/lib/prisma';

export async function GET(req: Request) {
  try {
    const session = await getServerSession(authOptions);
    
    if (!session?.user) {
      return NextResponse.json({ error: 'Not authenticated' }, { status: 401 });
    }
    
    if (session.user.role !== 'ADMIN') {
      return NextResponse.json({ error: 'Not authorized' }, { status: 403 });
    }

    const totalUsers = await prisma.user.count();
    const activeMovies = await prisma.movie.count(); // Assuming all movies are active for simplicity
    const totalRevenue = await prisma.booking.aggregate({ _sum: { totalPrice: true } });
    const totalBookings = await prisma.booking.count();

    // Calculate active users by counting all registered users
    const activeUsers = await prisma.user.count();

    return NextResponse.json({
      totalUsers,
      activeMovies,
      totalRevenue: totalRevenue._sum.totalPrice || 0,
      bookingsToday: 0, // This would require more complex date filtering, setting to 0 for now.
      totalBookings,
      activeUsers,
      totalMovies: activeMovies, // Same as activeMovies for now
    });
  } catch (error) {
    console.error('Error fetching dashboard stats:', error);
    return NextResponse.json({ error: 'Failed to fetch dashboard stats' }, { status: 500 });
  }
} 
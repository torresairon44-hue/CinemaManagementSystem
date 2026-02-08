import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/app/api/auth/authOptions';

export async function GET(req: Request) {
  try {
    const session = await getServerSession(authOptions);

    if (!session?.user || session.user.role !== 'ADMIN') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    // Fetch all bookings to calculate revenue and booking trends
    const bookings = await prisma.booking.findMany({
      select: {
        totalPrice: true,
        createdAt: true,
      },
      orderBy: {
        createdAt: 'asc',
      },
    });

    // Calculate revenue data (e.g., monthly)
    const monthlyRevenue: { [key: string]: number } = {};
    bookings.forEach(booking => {
      const monthYear = new Date(booking.createdAt).toLocaleString('en-US', { month: 'short', year: 'numeric' });
      monthlyRevenue[monthYear] = (monthlyRevenue[monthYear] || 0) + booking.totalPrice;
    });

    const revenueLabels = Object.keys(monthlyRevenue);
    const revenueData = Object.values(monthlyRevenue);

    // Calculate bookings data (e.g., weekly or daily, depending on data density)
    const dailyBookings: { [key: string]: number } = {};
    bookings.forEach(booking => {
      const date = new Date(booking.createdAt).toISOString().split('T')[0]; // YYYY-MM-DD
      dailyBookings[date] = (dailyBookings[date] || 0) + 1;
    });

    const bookingLabels = Object.keys(dailyBookings).sort();
    const bookingData = bookingLabels.map(label => dailyBookings[label]);

    // Fetch movie distribution data
    const movieGenres = await prisma.movie.groupBy({
      by: ['genre'],
      _count: {
        id: true,
      },
    });

    const movieDistributionLabels = movieGenres.map(mg => mg.genre || 'Unknown');
    const movieDistributionData = movieGenres.map(mg => mg._count.id);

    return NextResponse.json({
      revenue: {
        labels: revenueLabels,
        data: revenueData,
      },
      bookings: {
        labels: bookingLabels,
        data: bookingData,
      },
      movieDistribution: {
        labels: movieDistributionLabels,
        data: movieDistributionData,
      },
    });
  } catch (error) {
    console.error('Error fetching chart data:', error);
    return NextResponse.json({ error: 'Failed to fetch chart data' }, { status: 500 });
  }
} 
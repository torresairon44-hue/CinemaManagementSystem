import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/app/api/auth/authOptions';
import prisma from '@/lib/prisma';

export async function GET(req: Request) {
  try {
    // Removed authentication and authorization checks for development purposes
    // const session = await getServerSession(authOptions);
    // console.log('Dashboard stats API - Session:', session);
    
    // if (!session?.user) {
    //   console.log('Dashboard stats API - No session found');
    //   return NextResponse.json({ error: 'Not authenticated' }, { status: 401 });
    // }
    
    // if (session.user.role !== 'ADMIN') {
    //   console.log('Dashboard stats API - User is not admin:', session.user);
    //   return NextResponse.json({ error: 'Not authorized' }, { status: 403 });
    // }

    const totalUsers = await prisma.user.count();
    const activeMovies = await prisma.movie.count({ where: { status: 'Active' } });
    const totalRevenue = await prisma.booking.aggregate({ _sum: { totalPrice: true } });
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const bookingsToday = await prisma.booking.count({ where: { createdAt: { gte: today } } });

    return NextResponse.json({
      totalUsers,
      activeMovies,
      totalRevenue: totalRevenue._sum.totalPrice || 0,
      bookingsToday,
    });
  } catch (error) {
    console.error('Error fetching dashboard stats:', error);
    return NextResponse.json({ error: 'Failed to fetch dashboard stats' }, { status: 500 });
  }
} 
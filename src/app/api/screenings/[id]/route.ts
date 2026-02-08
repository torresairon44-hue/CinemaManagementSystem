import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/app/api/auth/authOptions';
import prisma from '@/lib/prisma';

export async function PUT(req: Request, context: { params: { id: string } }) {
  try {
    // Removed authentication and authorization checks for development purposes
    // const session = await getServerSession(authOptions);
    
    // if (!session?.user) {
    //   return NextResponse.json({ error: 'Not authenticated' }, { status: 401 });
    // }
    
    // if (session.user.role !== 'ADMIN') {
    //   return NextResponse.json({ error: 'Not authorized' }, { status: 403 });
    // }

    const id = Number(context.params.id);
    const body = await req.json();
    const { movieId, date, hall, price } = body;

    if (!movieId || !date) {
      return NextResponse.json({ error: 'Missing required fields' }, { status: 400 });
    }

    const screening = await prisma.screening.update({
      where: { id: id },
      data: {
        movieId: Number(movieId),
        date: new Date(date),
        hall: hall,
        price: parseFloat(price),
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
    return NextResponse.json(screening);
  } catch (error) {
    console.error('Error updating screening:', error);
    return NextResponse.json({ error: 'Failed to update screening' }, { status: 500 });
  }
}

export async function DELETE(req: Request, context: { params: { id: string } }) {
  try {
    // Removed authentication and authorization checks for development purposes
    // const session = await getServerSession(authOptions);
    
    // if (!session?.user) {
    //   return NextResponse.json({ error: 'Not authenticated' }, { status: 401 });
    // }
    
    // if (session.user.role !== 'ADMIN') {
    //   return NextResponse.json({ error: 'Not authorized' }, { status: 403 });
    // }

    const id = Number(context.params.id);

    await prisma.screening.delete({
      where: { id: id }
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Error deleting screening:', error);
    return NextResponse.json({ error: 'Failed to delete screening' }, { status: 500 });
  }
} 
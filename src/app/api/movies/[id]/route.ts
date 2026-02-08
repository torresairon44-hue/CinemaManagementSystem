import { NextResponse } from 'next/server';
import { PrismaClient, Prisma } from '@prisma/client';
import fs from 'fs';
import path from 'path';

const prisma = new PrismaClient();

export async function GET(
  request: Request,
  context: { params: { id: string } }
) {
  try {
    const { id } = context.params;
    const movieId = Number(id);
    
    const movie = await prisma.movie.findUnique({
      where: { id: movieId },
      include: {
        screenings: true
      }
    });

    if (!movie) {
      return NextResponse.json({ error: 'Movie not found' }, { status: 404 });
    }

    return NextResponse.json(movie);
  } catch (error) {
    console.error('Error fetching movie:', error);
    return NextResponse.json({ error: 'Failed to fetch movie' }, { status: 500 });
  }
}

export async function PUT(
  request: Request,
  context: { params: { id: string } }
) {
  try {
    const { id } = context.params;
    const movieId = Number(id);
    const body = await request.json();

    const movieData: Prisma.MovieUpdateInput = {
      title: body.title,
      rating: body.rating,
      genre: body.genre,
      duration: body.duration,
      releaseDate: body.releaseDate,
      status: body.status,
      description: body.description,
      director: body.director,
      cast: body.cast,
      language: body.language,
      subtitles: body.subtitles,
      price: parseFloat(body.price),
      showtimes: body.showtimes,
      posterUrl: body.posterUrl,
      trailerUrl: body.trailerUrl,
    };

    const movie = await prisma.movie.update({
      where: { id: movieId },
      data: movieData,
    });
    return NextResponse.json(movie);
  } catch (error) {
    console.error('Failed to update movie:', error);
    return NextResponse.json({ error: 'Failed to update movie.' }, { status: 500 });
  }
}

export async function DELETE(
  request: Request,
  context: { params: { id: string } }
) {
  try {
    const { id } = context.params;
    const movieId = Number(id);
    await prisma.movie.delete({ where: { id: movieId } });
    return NextResponse.json({ message: 'Movie deleted' });
  } catch {
    return NextResponse.json({ error: 'Failed to delete movie.' }, { status: 500 });
  }
} 
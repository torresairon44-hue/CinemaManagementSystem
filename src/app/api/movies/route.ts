import { NextResponse } from 'next/server';
import { PrismaClient } from '@prisma/client';
import fs from 'fs';
import path from 'path';

const prisma = new PrismaClient();

export async function GET() {
  try {
    const movies = await prisma.movie.findMany({
      orderBy: { releaseDate: 'asc' },
    });
    return NextResponse.json(movies);
  } catch (error) {
    console.error('Error fetching movies:', error);
    return NextResponse.json({ error: 'Failed to fetch movies.' }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const body = await req.json();

    const movieData = {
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

    const movie = await prisma.movie.create({ data: movieData });
    return NextResponse.json(movie, { status: 201 });
  } catch (error) {
    console.error('Failed to create movie:', error);
    return NextResponse.json({ error: 'Failed to create movie.' }, { status: 500 });
  }
} 
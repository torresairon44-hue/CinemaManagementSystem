export interface Movie {
  id: number;
  title: string;
  description: string;
  posterUrl?: string;
  trailerUrl?: string;
  rating: string;
  genre: string;
  duration: string;
  releaseDate: string;
  director: string;
  cast: string;
  language: string;
  subtitles: string;
  price: number;
  showtimes: string;
}

export interface Screening {
  id: number;
  movieId: number;
  date: string;
  hall: string;
  price: number;
  availableSeats: number;
  movie: {
    title: string;
    posterUrl: string;
  };
} 
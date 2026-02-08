/** @type {import('next').NextConfig} */
const nextConfig = {
  images: {
    domains: [
      'placehold.co',
      'www.google.com',
      'localhost',
      'images.unsplash.com'
    ],
  },
  transpilePackages: ['react-qr-code'],
}

module.exports = nextConfig 
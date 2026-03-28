/** @type {import('next').NextConfig} */
const nextConfig = {
  // Removed output: 'export' to fix API build errors.
  // We will use Capacitor's server.url to connect to the live app.
  images: {
    unoptimized: true,
  },
  experimental: {
    typedRoutes: true
  }
};

export default nextConfig;

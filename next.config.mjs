/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  // Dev-only image serving is gated in the route handler (see app/api/dev-image/),
  // but we also make sure that in production the env var is unavailable.
  env: {
    DEV_IMAGES_ENABLED: process.env.NODE_ENV === "development" ? process.env.DEV_IMAGES_ENABLED : "false",
  },
};

export default nextConfig;

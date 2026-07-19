/** @type {import('next').NextConfig} */
const nextConfig = {
  images: {
    remotePatterns: [
      { protocol: "https", hostname: "img.kwcdn.com" },
      { protocol: "https", hostname: "img.temu.com" },
      { protocol: "https", hostname: "**.kwcdn.com" },
    ],
  },
};

export default nextConfig;

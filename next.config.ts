import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  reactStrictMode: true,
  images: {
    domains: ['shivakailash-exclusive-videos-thumbnails.s3.amazonaws.com', 'shivakailash-coaching-images.s3.amazonaws.com'], // Add your S3 domain here
  },
};

export default nextConfig;

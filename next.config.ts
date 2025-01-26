import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  //https://conermurphy.com/blog/presigned-urls-nextjs-s3-upload/
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "**.amazonaws.com",
      },
    ],
  },
};

export default nextConfig;

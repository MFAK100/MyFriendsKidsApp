/** @type {import('next').NextConfig} */
const nextConfig = {
  transpilePackages: ["@myfriendskids/api", "@myfriendskids/types", "@myfriendskids/ui", "@myfriendskids/validation"],
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "images.unsplash.com"
      }
    ]
  }
};

export default nextConfig;

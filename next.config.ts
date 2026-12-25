import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  async redirects() {
    // Pages that were only placeholders. Temporary, so an address can be used
    // again if the feature is built.
    return ["/mentorship", "/resources"].map((source) => ({
      source,
      destination: "/",
      permanent: false,
    }));
  },
  images: {
    dangerouslyAllowSVG: true,
    remotePatterns: [
      {
        protocol: "https",
        hostname: "res.cloudinary.com",
      },
      {
        protocol: "https",
        hostname: "api.dicebear.com",
      },
    ],
  },
};

export default nextConfig;

import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  async redirects() {
    return [
      // Pages that were only placeholders. Temporary, so an address can be used
      // again if the feature is built.
      { source: "/mentorship", destination: "/", permanent: false },
      { source: "/resources", destination: "/", permanent: false },
      // Badges and certificates now share one page.
      { source: "/badges", destination: "/achievements", permanent: false },
      { source: "/certificates", destination: "/achievements", permanent: false },
      // The old admin overview, which each app's own overview replaced.
      { source: "/admin", destination: "/apps", permanent: false },
    ];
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

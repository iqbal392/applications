const nextConfig = {
  images: {
    remotePatterns: [
      {
        hostname: "flagcdn.com",
        pathname: "/w40/**",
        protocol: "https",
      },
    ],
  },
};

export default nextConfig;

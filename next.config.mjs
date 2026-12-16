/** @type {import('next').NextConfig} */
const nextConfig = {
  reactCompiler: true,
  // The badge would cover the small town at the bottom of the menu.
  devIndicators: false,
  compiler: {
    removeConsole: process.env.NODE_ENV === "production",
  },
};

export default nextConfig;

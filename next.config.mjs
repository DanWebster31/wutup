/** @type {import('next').NextConfig} */
const nextConfig = {
  experimental: {
    // Lookbook uploads: several photos per save, each resized on the device first.
    serverActions: { bodySizeLimit: "25mb" },
  },
  images: {
    // Fourthwall product photos and our Vercel Blob uploads.
    remotePatterns: [
      { protocol: "https", hostname: "**.fourthwall.com" },
      { protocol: "https", hostname: "**.public.blob.vercel-storage.com" },
    ],
  },
};

export default nextConfig;

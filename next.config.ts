import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    // Autorizamos explícitamente el dominio de imágenes de TMDB.
    // next/image bloquea por defecto cualquier host no listado acá,
    // como medida de seguridad para no optimizar imágenes de orígenes desconocidos.
    remotePatterns: [
      {
        protocol: "https",
        hostname: "image.tmdb.org",
        port: "",
        pathname: "/t/p/**",
      },
    ],
  },
};

export default nextConfig;

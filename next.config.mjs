import path from 'node:path';
import { fileURLToPath } from 'node:url';

const corsAllowedOrigin = process.env.CORS_ALLOWED_ORIGIN;
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

/** @type {import('next').NextConfig} */
const nextConfig = {
  // 仅用作 API 服务，禁用不必要的功能
  output: 'standalone',
  
  // 启用 instrumentation（用于初始化管理员账户）
  experimental: {
    instrumentationHook: true,
  },
  
  // API CORS（仅在显式配置 CORS_ALLOWED_ORIGIN 时启用）
  async headers() {
    if (!corsAllowedOrigin) {
      return [];
    }

    return [
      {
        source: '/api/:path*',
        headers: [
          { key: 'Access-Control-Allow-Origin', value: corsAllowedOrigin },
          { key: 'Access-Control-Allow-Methods', value: 'GET,DELETE,PATCH,POST,PUT,OPTIONS' },
          { key: 'Access-Control-Allow-Headers', value: 'Content-Type, Authorization' },
          { key: 'Vary', value: 'Origin' },
        ],
      },
    ];
  },

  webpack: (config) => {
    config.resolve.alias = {
      ...config.resolve.alias,
      '@': __dirname,
    };

    return config;
  },
};

export default nextConfig;

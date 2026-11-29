import type { NextConfig } from 'next';

const gatewayOrigin = (
  process.env.AUTH_GATEWAY_URL ??
  process.env.NEXT_PUBLIC_GATEWAY_URL ??
  'http://localhost:4000'
).replace(/\/+$/, '');

const nextConfig: NextConfig = {
  reactStrictMode: true,
  transpilePackages: ['@genx/ui-kit', '@genx/i18n'],
  async rewrites() {
    return [
      { source: '/auth/:path*', destination: `${gatewayOrigin}/auth/:path*` },
      { source: '/v1/:path*', destination: `${gatewayOrigin}/v1/:path*` },
      { source: '/users/:path*', destination: `${gatewayOrigin}/users/:path*` },
      { source: '/follow-requests', destination: `${gatewayOrigin}/follow-requests` },
      { source: '/follow-requests/:path*', destination: `${gatewayOrigin}/follow-requests/:path*` },
      { source: '/me/:path*', destination: `${gatewayOrigin}/me/:path*` },
      { source: '/usernames/:path*', destination: `${gatewayOrigin}/usernames/:path*` },
      { source: '/posts/:path*', destination: `${gatewayOrigin}/posts/:path*` },
      { source: '/comments/:path*', destination: `${gatewayOrigin}/comments/:path*` },
      { source: '/share/:path*', destination: `${gatewayOrigin}/share/:path*` },
    ];
  },
  webpack: (config) => {
    config.resolve = config.resolve ?? {};
    config.resolve.extensionAlias = {
      ...(config.resolve.extensionAlias ?? {}),
      '.js': ['.ts', '.tsx', '.js'],
      '.jsx': ['.tsx', '.jsx'],
    };
    return config;
  },
};

export default nextConfig;

/** @type {import('next').NextConfig} */
const nextConfig = {
  output: 'standalone',
  poweredByHeader: false,
  async rewrites() {
    // Preserve event links already distributed to participants.
    return [
      'SIH%202026%20Guidelines.pdf',
      'SIH2026_Internal_Hackathon_Instructions.pdf',
      'SIH2026-IDEA-Presentation-Format.pptx',
    ].map(file => ({ source: '/' + file, destination: '/events/sih-2026/' + file }));
  },
  async headers() {
    return [{
      source: '/:path*',
      headers: [
        { key: 'Content-Security-Policy', value: "base-uri 'self'; object-src 'none'; frame-ancestors 'none'" },
        { key: 'X-Content-Type-Options', value: 'nosniff' },
        { key: 'X-Frame-Options', value: 'DENY' },
        { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
        { key: 'Permissions-Policy', value: 'camera=(self), microphone=()' },
      ],
    }];
  },
};

export default nextConfig;

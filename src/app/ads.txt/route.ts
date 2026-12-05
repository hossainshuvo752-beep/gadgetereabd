import { NextResponse } from 'next/server';

/**
 * /ads.txt — the Authorized Digital Sellers file AdSense requires.
 *
 * Exactly ONE line, and exactly the line AdSense published for this site:
 *   google.com, pub-8171069652108687, DIRECT, f08c47fec0942fa0
 *
 * The trailing newline ends that single record (ads.txt is line-based); no
 * other line, comment or variable is present. Served as text/plain so
 * crawlers read it, and it lives OUTSIDE /api, so the robots.txt disallow
 * rules never block it.
 */
export const dynamic = 'force-static';

const ADS_TXT = 'google.com, pub-8171069652108687, DIRECT, f08c47fec0942fa0\n';

export function GET() {
  return new NextResponse(ADS_TXT, {
    headers: {
      'Content-Type': 'text/plain; charset=utf-8',
      'Cache-Control': 'public, max-age=86400',
    },
  });
}

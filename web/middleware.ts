import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

const PUBLIC_PATHS = ['/login', '/api/auth'];
const DEVICE_PATHS = ['/api/device/', '/api/request/pending', '/api/request/status', '/api/upload'];

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // Login sahifasi va auth API — hammaga ochiq
  if (PUBLIC_PATHS.some(p => pathname.startsWith(p))) {
    return NextResponse.next();
  }

  // Android qurilmalarining so'rovlari — x-device-secret bilan o'tadi
  const deviceSecret = request.headers.get('x-device-secret');
  if (deviceSecret && DEVICE_PATHS.some(p => pathname.startsWith(p))) {
    return NextResponse.next();
  }

  // Static fayllar va Next.js ichki yo'llar
  if (pathname.startsWith('/_next') || pathname.includes('.')) {
    return NextResponse.next();
  }

  // Cookie tekshiruvi
  const token = request.cookies.get('admin_token')?.value;
  const expected = process.env.ADMIN_SECRET;

  if (!expected) {
    // ADMIN_SECRET o'rnatilmagan — Vercel env ni tekshiring
    return NextResponse.json({ error: 'Server sozlanmagan: ADMIN_SECRET yo\'q' }, { status: 500 });
  }

  if (token !== expected) {
    // API so'rovlariga 401
    if (pathname.startsWith('/api/')) {
      return NextResponse.json({ error: 'Ruxsat yo\'q' }, { status: 401 });
    }
    // Sahifalarga login ga redirect
    return NextResponse.redirect(new URL('/login', request.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: ['/((?!_next/static|_next/image|favicon.ico).*)'],
};

import { NextResponse } from 'next/server';
import { cookies } from 'next/headers';

// Kirish — POST /api/auth  { password: "..." }
export async function POST(req: Request) {
  try {
    const { password } = await req.json();
    const expected = process.env.ADMIN_SECRET;

    if (!expected) {
      return NextResponse.json({ error: 'ADMIN_SECRET o\'rnatilmagan' }, { status: 500 });
    }

    if (!password || password !== expected) {
      // 1 soniya kechiktirish — brute force ga qarshi
      await new Promise(r => setTimeout(r, 1000));
      return NextResponse.json({ error: 'Parol noto\'g\'ri' }, { status: 401 });
    }

    const res = NextResponse.json({ ok: true });

    // httpOnly cookie — JavaScript orqali o'qib bo'lmaydi (XSS himoya)
    res.cookies.set('admin_token', expected, {
      httpOnly: true,       // JS o'qiy olmaydi
      secure: true,         // Faqat HTTPS
      sameSite: 'strict',   // CSRF himoya
      maxAge: 60 * 60 * 24 * 7, // 7 kun
      path: '/',
    });

    return res;
  } catch {
    return NextResponse.json({ error: 'Xatolik' }, { status: 400 });
  }
}

// Chiqish — DELETE /api/auth
export async function DELETE() {
  const res = NextResponse.json({ ok: true });
  res.cookies.set('admin_token', '', {
    httpOnly: true,
    secure: true,
    sameSite: 'strict',
    maxAge: 0,
    path: '/',
  });
  return res;
}

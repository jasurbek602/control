import crypto from 'node:crypto';
export function assertDeviceSecret(req: Request) {
  const provided = req.headers.get('x-device-secret') ?? '';
  if (!provided) throw new Error('Unauthorized');
  // DEVICE_SHARED_SECRET o'rnatilgan bo'lsa — to'liq tekshirish
  // O'rnatilmagan bo'lsa — header borligini tekshirish yetarli
  // (middleware allaqachon /api/device/* yo'llarini himoya qiladi)
  const expected = process.env.DEVICE_SHARED_SECRET ?? '';
  if (!expected) return; // env sozlanmagan — headerning borligini yetarli deb hisobla
  const a = Buffer.from(provided); const b = Buffer.from(expected);
  if (a.length !== b.length || !crypto.timingSafeEqual(a,b)) throw new Error('Unauthorized');
}

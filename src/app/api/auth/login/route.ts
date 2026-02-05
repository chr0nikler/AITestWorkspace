import { NextResponse } from 'next/server';
import { z } from 'zod';
import { prisma } from '@/lib/prisma';
import { createSession, verifyPassword } from '@/lib/auth';

const Schema = z.object({
  email: z.string().email(),
  password: z.string().min(1),
});

export async function POST(req: Request) {
  const form = await req.formData();
  const parsed = Schema.safeParse({
    email: String(form.get('email') ?? ''),
    password: String(form.get('password') ?? ''),
  });

  if (!parsed.success) {
    return NextResponse.redirect(new URL('/login?error=Invalid%20credentials', req.url));
  }

  const user = await prisma.user.findUnique({ where: { email: parsed.data.email } });
  if (!user) {
    return NextResponse.redirect(new URL('/login?error=Invalid%20credentials', req.url));
  }

  const ok = await verifyPassword(parsed.data.password, user.passwordHash);
  if (!ok) {
    return NextResponse.redirect(new URL('/login?error=Invalid%20credentials', req.url));
  }

  await createSession(user.id);
  return NextResponse.redirect(new URL('/app', req.url));
}

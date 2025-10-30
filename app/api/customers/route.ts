import { prisma } from '@/lib/prisma';

export async function GET() {
  const customers = await prisma.customer.findMany({
    orderBy: { createdAt: 'desc' },
    select: { id: true, name: true, slug: true, createdAt: true },
  });
  return Response.json({ customers });
}

export async function POST(req: Request) {
  const body = await req.json().catch(() => ({}));
  const name = String(body?.name || '').trim();
  const slug = String(body?.slug || '').trim().toLowerCase();

  if (!name || !slug) {
    return Response.json({ error: 'name and slug are required' }, { status: 400 });
  }

  try {
    const created = await prisma.customer.create({
      data: { name, slug },
      select: { id: true, name: true, slug: true, createdAt: true },
    });
    return Response.json({ customer: created }, { status: 201 });
  } catch (e: any) {
    return Response.json({ error: 'slug must be unique' }, { status: 400 });
  }
}

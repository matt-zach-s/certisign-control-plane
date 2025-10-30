// src/app/api/templates/route.ts
import { prisma } from '@/lib/prisma';

export async function GET() {
  // get all templates from the DB, newest first
  const templates = await prisma.template.findMany({
    orderBy: { createdAt: 'desc' },
  });

  return new Response(JSON.stringify({ templates }), {
    headers: { 'Content-Type': 'application/json' },
  });
}

export async function POST(req: Request) {
  // read JSON body the user sent
  const body = await req.json().catch(() => ({}));
  const name = (body?.name || '').toString().trim();

  if (!name) {
    return new Response(JSON.stringify({ error: 'name is required' }), {
      status: 400,
      headers: { 'Content-Type': 'application/json' },
    });
  }

  // create a new row in the Template table
  const created = await prisma.template.create({
    data: { name },
    select: { id: true, name: true, createdAt: true },
  });

  return new Response(JSON.stringify({ template: created }), {
    status: 201,
    headers: { 'Content-Type': 'application/json' },
  });
}

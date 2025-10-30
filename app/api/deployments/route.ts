import { prisma } from '@/lib/prisma';

export async function GET() {
  const deployments = await prisma.deployment.findMany({
    orderBy: { createdAt: 'desc' },
    select: {
      id: true, name: true, region: true, agentVersion: true, status: true, createdAt: true,
      customer: { select: { id: true, name: true, slug: true } },
    },
  });
  return Response.json({ deployments });
}

export async function POST(req: Request) {
  const body = await req.json().catch(() => ({}));
  const customerId   = String(body?.customerId || '');
  const name         = String(body?.name || '').trim();
  const region       = body?.region ? String(body.region) : null;
  const agentVersion = body?.agentVersion ? String(body.agentVersion) : null;

  if (!customerId || !name) {
    return Response.json({ error: 'customerId and name are required' }, { status: 400 });
  }

  const exists = await prisma.customer.findUnique({ where: { id: customerId } });
  if (!exists) return Response.json({ error: 'customer not found' }, { status: 404 });

  const created = await prisma.deployment.create({
    data: { customerId, name, region, agentVersion },
    select: {
      id: true, name: true, region: true, agentVersion: true, status: true, createdAt: true,
      customer: { select: { id: true, name: true, slug: true } },
    },
  });

  return Response.json({ deployment: created }, { status: 201 });
}

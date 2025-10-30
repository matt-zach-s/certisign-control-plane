// src/lib/prisma.ts
import { PrismaClient } from '@prisma/client';

// This ensures we reuse the same client during hot reloads in dev mode
const globalForPrisma = global as unknown as { prisma: PrismaClient };

export const prisma =
  globalForPrisma.prisma ||
  new PrismaClient({
    log: ['error', 'warn'],
  });

if (process.env.NODE_ENV !== 'production') globalForPrisma.prisma = prisma;

import { PrismaClient } from '@prisma/client';

let dbUrl = process.env.DATABASE_URL || '';

// If using the transaction pooler (port 6543), append pgbouncer=true to prevent prepared statement errors
if (dbUrl && dbUrl.includes(':6543') && !dbUrl.includes('pgbouncer=true')) {
  const separator = dbUrl.includes('?') ? '&' : '?';
  dbUrl = `${dbUrl}${separator}pgbouncer=true`;
}

export const prisma = new PrismaClient({
  datasources: {
    db: {
      url: dbUrl || undefined,
    },
  },
});

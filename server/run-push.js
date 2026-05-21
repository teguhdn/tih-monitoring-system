import { execSync } from 'child_process';

const dbUrl = process.env.DATABASE_URL || '';
if (!dbUrl) {
  console.error('Error: DATABASE_URL environment variable is not defined!');
  process.exit(1);
}

// Convert port 6543 to 5432 for direct connection during migration/push
const directDbUrl = dbUrl.replace(':6543', ':5432');

console.log('Using direct connection on port 5432 for prisma db push...');

try {
  execSync('npx prisma db push --schema=server/prisma/schema.prisma --accept-data-loss', {
    env: {
      ...process.env,
      DATABASE_URL: directDbUrl
    },
    stdio: 'inherit'
  });
  console.log('Prisma db push succeeded!');
} catch (error) {
  console.error('Error executing prisma db push:', error);
  process.exit(1);
}

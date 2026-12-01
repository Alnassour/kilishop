import { PrismaClient as PostgresPrismaClient } from '../../generated/postgres-client';
import { PrismaClient as SqlitePrismaClient } from '../../generated/sqlite-client';

const useLocalSqlite = process.env.DATABASE_URL?.startsWith('file:') ?? false;
const PrismaClient = (useLocalSqlite ? SqlitePrismaClient : PostgresPrismaClient) as typeof PostgresPrismaClient;
const globalForPrisma = globalThis as unknown as { prisma?: InstanceType<typeof PrismaClient> };
export const prisma = globalForPrisma.prisma ?? new PrismaClient();
if (process.env.NODE_ENV !== 'production') globalForPrisma.prisma = prisma;

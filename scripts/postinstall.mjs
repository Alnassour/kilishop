import { execFileSync } from 'node:child_process';

const prismaCli = 'node_modules/prisma/build/index.js';
const env = { ...process.env, LOCAL_DATABASE_URL: process.env.LOCAL_DATABASE_URL || 'file:./dev.db' };

execFileSync(process.execPath, [prismaCli, 'generate'], { stdio: 'inherit', env });
execFileSync(process.execPath, [prismaCli, 'generate', '--schema=prisma/schema.sqlite.prisma'], { stdio: 'inherit', env });

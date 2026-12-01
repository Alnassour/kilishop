import { execFileSync } from 'node:child_process';

const prismaCli = 'node_modules/prisma/build/index.js';
const nextCli = 'node_modules/next/dist/bin/next';
const env = { ...process.env, LOCAL_DATABASE_URL: process.env.LOCAL_DATABASE_URL || 'file:./dev.db' };

function run(script, args, commandEnv = env) {
  execFileSync(process.execPath, [script, ...args], { stdio: 'inherit', env: commandEnv });
}

run(prismaCli, ['generate']);
run(prismaCli, ['generate', '--schema=prisma/schema.sqlite.prisma']);
run(nextCli, ['build']);

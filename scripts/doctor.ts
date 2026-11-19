import { execSync } from 'node:child_process';

for (const command of ['node --version', 'pnpm --version', 'docker --version', 'git --version']) {
  try { console.log(`${command}: ${execSync(command, { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }).trim()}`); }
  catch { console.log(`${command}: unavailable`); }
}

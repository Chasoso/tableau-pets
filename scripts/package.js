import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const script = fileURLToPath(new URL('./package.py', import.meta.url));
const commands = process.platform === 'win32'
  ? [['py', '-3'], ['python']]
  : [['python3'], ['python']];

for (const [command, ...args] of commands) {
  const result = spawnSync(command, [...args, script], { stdio: 'inherit' });
  if (result.error?.code === 'ENOENT') continue;
  if (result.error) console.error(result.error.message);
  process.exit(result.status ?? 1);
}

console.error('Python 3 is required to build the Tableau package.');
process.exitCode = 1;

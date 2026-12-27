import { readdir, readFile, writeFile } from 'node:fs/promises';
import { join } from 'node:path';

const check = process.argv.includes('--check');
const excluded = new Set([
  '.git',
  '.astro',
  'node_modules',
  'dist',
  'coverage',
  '.linkedin-build',
  '.insights-preview',
]);
let failed = false;

async function visit(directory) {
  for (const entry of await readdir(directory, { withFileTypes: true })) {
    if (excluded.has(entry.name)) continue;
    const path = join(directory, entry.name);
    if (entry.isDirectory()) {
      await visit(path);
    } else if (entry.isFile() && entry.name.endsWith('.json')) {
      const original = await readFile(path, 'utf8');
      let formatted;
      try {
        formatted = JSON.stringify(JSON.parse(original), null, 2) + '\n';
      } catch {
        console.error(`Invalid JSON: ${path}`);
        failed = true;
        continue;
      }
      if (original !== formatted) {
        if (check) {
          console.error(`Needs formatting: ${path}`);
          failed = true;
        } else {
          await writeFile(path, formatted);
          console.log(`Formatted ${path}`);
        }
      }
    }
  }
}

await visit('.');
if (failed) {
  console.error('Run npm run format:json to fix formatting.');
  process.exitCode = 1;
} else if (check) {
  console.log('All JSON files are properly formatted.');
}

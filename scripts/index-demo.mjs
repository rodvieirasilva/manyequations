#!/usr/bin/env node
import fs from 'node:fs';
import path from 'node:path';

const DEMO_DIR = path.resolve('src/data/demo-equations');
const OUT_FILE = path.resolve('src/data/demo-equations.json');

const files = fs
  .readdirSync(DEMO_DIR)
  .filter((f) => f.endsWith('.json'))
  .sort((a, b) => a.localeCompare(b));

const equations = files.map((file) => {
  const fullPath = path.join(DEMO_DIR, file);
  const eq = JSON.parse(fs.readFileSync(fullPath, 'utf8'));
  if (!eq.id || !eq.name || !eq.mathValue || !Array.isArray(eq.variables)) {
    throw new Error(`Invalid equation JSON in ${file}: missing id, name, mathValue, or variables`);
  }
  return eq;
});

fs.writeFileSync(OUT_FILE, `${JSON.stringify(equations, null, 2)}\n`);
console.log(`Indexed ${equations.length} equations -> ${path.relative(process.cwd(), OUT_FILE)}`);

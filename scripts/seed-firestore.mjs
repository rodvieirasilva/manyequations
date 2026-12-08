#!/usr/bin/env node
import fs from 'node:fs';
import path from 'node:path';
import { initializeApp } from 'firebase/app';
import { doc, getDoc, getFirestore, serverTimestamp, setDoc } from 'firebase/firestore';

function loadEnv() {
  if (!fs.existsSync('.env')) {
    console.error('ERROR: .env not found. Copy .env.example to .env and fill Firebase config.');
    process.exit(1);
  }
  const raw = fs.readFileSync('.env', 'utf8');
  return Object.fromEntries(
    raw
      .split('\n')
      .filter((line) => line && !line.startsWith('#') && line.includes('='))
      .map((line) => {
        const idx = line.indexOf('=');
        return [line.slice(0, idx).trim(), line.slice(idx + 1).trim()];
      }),
  );
}

const env = loadEnv();
const app = initializeApp({
  apiKey: env.VITE_FIREBASE_API_KEY,
  authDomain: env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: env.VITE_FIREBASE_PROJECT_ID,
  storageBucket: env.VITE_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: env.VITE_FIREBASE_MESSAGING_SENDER_ID,
  appId: env.VITE_FIREBASE_APP_ID,
});

const db = getFirestore(app);
const demoDir = path.resolve('src/data/demo-equations');
const seedData = fs
  .readdirSync(demoDir)
  .filter((f) => f.endsWith('.json'))
  .sort()
  .map((f) => JSON.parse(fs.readFileSync(path.join(demoDir, f), 'utf8')));

for (const eq of seedData) {
  const ref = doc(db, 'equations', eq.id);
  const existing = await getDoc(ref);
  if (existing.exists()) {
    console.log(`Skipping existing equation: ${eq.id}`);
    continue;
  }
  const { id: _id, ...body } = eq;
  await setDoc(ref, {
    ...body,
    createAt: serverTimestamp(),
    updateAt: serverTimestamp(),
  });
  console.log(`Seeded equation: ${eq.id}`);
}
process.exit(0);

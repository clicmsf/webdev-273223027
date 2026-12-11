import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';

const loginScript = readFileSync(new URL('../public/app.js', import.meta.url), 'utf8');
const loginPage = readFileSync(new URL('../public/login.html', import.meta.url), 'utf8');

test('R1: password sign-in uses the shared request helper', () => {
  assert.match(loginPage, /<script\s+type="module"\s+src="\/app\.js"\s+defer><\/script>/);
  assert.match(loginScript, /import\s+\{\s*request\s*\}\s+from\s+['"]\.\/session-client\.mjs['"]/);
  assert.doesNotMatch(loginScript, /\bfetch\s*\(/);
  assert.match(loginScript, /request\(['"]\/api\/login['"],\s*\{\s*redirectOnUnauthorized:\s*false/);
});

import fs from 'node:fs';
import assert from 'node:assert/strict';
import test from 'node:test';

const rules = fs.readFileSync('firestore.rules', 'utf8');
const blueprint = JSON.parse(fs.readFileSync('firebase-blueprint.json', 'utf8'));

test('firestore.rules enforces global deny-all and covers every blueprint collection', () => {
  assert.match(rules, /rules_version\s*=\s*'2'/);
  assert.match(rules, /match \/\{document=\*\*\} \{\s*allow read, write: if false;/);
  assert.doesNotMatch(rules, /allow\s+(read|write|get|list|create|update|delete)\s*:\s*if\s+true\b/);

  for (const pathKey of Object.keys(blueprint.firestore)) {
    const collectionName = pathKey.split('/')[1];
    assert.ok(
      rules.includes(`match /${collectionName}/`),
      `Missing match block for collection: ${collectionName}`
    );
  }
});

test('firestore.rules enforces Dirty Dozen anti-escalation and payment immutability guards', () => {
  assert.match(rules, /incoming\(\)\.role == 'customer'/);
  assert.match(rules, /request\.auth\.token\.email_verified == true/);
  assert.match(rules, /incoming\(\)\.paymentStatus == 'pending'/);
  assert.match(rules, /!?\(existing\(\)\.paymentStatus in \['paid', 'refunded'\]\)/);
  assert.match(rules, /isValidId\(/);
  assert.match(rules, /request\.time/);
});

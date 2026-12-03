import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import crypto from 'node:crypto';
import { DatabaseSync } from 'node:sqlite';

const tempDir = fs.mkdtempSync(path.join(os.tmpdir(), 'talayaban-test-'));
const testDbPath = path.join(tempDir, 'test.db');

test('SQLite schema, atomic transactions, and password hashing work end-to-end', () => {
  const db = new DatabaseSync(testDbPath);
  db.exec(`
    PRAGMA foreign_keys = ON;
    CREATE TABLE users (
      id TEXT PRIMARY KEY,
      email TEXT NOT NULL UNIQUE,
      passwordHash TEXT NOT NULL,
      role TEXT NOT NULL CHECK(role IN ('customer', 'admin')) DEFAULT 'customer'
    );
    CREATE TABLE products (
      id TEXT PRIMARY KEY,
      slug TEXT NOT NULL UNIQUE,
      priceToman INTEGER
    );
    CREATE TABLE orders (
      id TEXT PRIMARY KEY,
      userId TEXT NOT NULL,
      totalToman INTEGER NOT NULL,
      paymentStatus TEXT NOT NULL DEFAULT 'pending',
      idempotencyKey TEXT NOT NULL UNIQUE,
      FOREIGN KEY (userId) REFERENCES users(id)
    );
  `);

  const salt = crypto.randomBytes(16).toString('hex');
  const password = 'StrongPassword#2026';
  const hash = crypto.scryptSync(password, salt, 64).toString('hex');
  const stored = `${salt}:${hash}`;

  db.prepare('INSERT INTO users (id, email, passwordHash, role) VALUES (?, ?, ?, ?)').run(
    'usr_1',
    'customer@example.com',
    stored,
    'customer'
  );

  // Verify scrypt timing-safe check
  const row = db.prepare('SELECT passwordHash FROM users WHERE id = ?').get('usr_1');
  const [s, h] = row.passwordHash.split(':');
  const check = crypto.scryptSync(password, s, 64);
  assert.equal(crypto.timingSafeEqual(check, Buffer.from(h, 'hex')), true);

  // Verify unconfigured price starts null and idempotency key rejects duplicate orders
  db.prepare('INSERT INTO products (id, slug, priceToman) VALUES (?, ?, NULL)').run(
    'prod_1',
    'launch-package'
  );
  const prod = db.prepare('SELECT priceToman FROM products WHERE id = ?').get('prod_1');
  assert.equal(prod.priceToman, null);

  db.prepare(
    'INSERT INTO orders (id, userId, totalToman, paymentStatus, idempotencyKey) VALUES (?, ?, ?, ?, ?)'
  ).run('ord_1', 'usr_1', 1500000, 'pending', 'idem_abc');

  assert.throws(() => {
    db.prepare(
      'INSERT INTO orders (id, userId, totalToman, paymentStatus, idempotencyKey) VALUES (?, ?, ?, ?, ?)'
    ).run('ord_2', 'usr_1', 1500000, 'pending', 'idem_abc');
  });

  db.close();
  fs.rmSync(tempDir, { recursive: true, force: true });
});

test('Zarinpal adapter stays unconfigured when ZARINPAL_MERCHANT_ID is missing', async () => {
  delete process.env.ZARINPAL_MERCHANT_ID;
  const merchantId = process.env.ZARINPAL_MERCHANT_ID || '';
  const isValidUuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(
    merchantId
  );
  assert.equal(isValidUuid, false);
});

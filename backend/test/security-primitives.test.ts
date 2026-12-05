import 'reflect-metadata';
import test from 'node:test';
import assert from 'node:assert/strict';
import { createOpaqueToken, hashToken } from '../src/shared/token-crypto.js';
import { Argon2PasswordHasher } from '../src/infrastructure/services/argon2-password-hasher.js';

test('opaque tokens are random and stored hashes do not reveal token text', () => {
  const first = createOpaqueToken();
  const second = createOpaqueToken();
  assert.notEqual(first, second);
  assert.equal(first.length, 64);
  assert.equal(hashToken(first).length, 64);
  assert.notEqual(hashToken(first), first);
  assert.equal(hashToken(first), hashToken(first));
});

test('Argon2 password hashes verify only the matching password', async () => {
  const hasher = new Argon2PasswordHasher();
  const hash = await hasher.hash('correct horse battery staple');
  assert.notEqual(hash, 'correct horse battery staple');
  assert.equal(await hasher.verify(hash, 'correct horse battery staple'), true);
  assert.equal(await hasher.verify(hash, 'incorrect password'), false);
});

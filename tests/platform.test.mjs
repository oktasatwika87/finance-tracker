import { test } from 'node:test';
import assert from 'node:assert/strict';
import { bacaPlatform } from '../lib/platform.ts';

const MAC =
  'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.0 Safari/605.1.15';

test('iPhone dibaca ios', () => {
  const ua =
    'Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.0 Mobile/15E148 Safari/604.1';
  assert.equal(bacaPlatform(ua, 5), 'ios');
});

test('iPad yang ngaku Mac tetap dibaca ios', () => {
  assert.equal(bacaPlatform(MAC, 5), 'ios');
});

test('Mac beneran dibaca komputer', () => {
  assert.equal(bacaPlatform(MAC, 0), 'komputer');
});

test('HP Android dibaca android', () => {
  const ua =
    'Mozilla/5.0 (Linux; Android 10; K) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0.0.0 Mobile Safari/537.36';
  assert.equal(bacaPlatform(ua, 5), 'android');
});

test('laptop Windows layar sentuh tetap komputer', () => {
  const ua =
    'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0.0.0 Safari/537.36';
  assert.equal(bacaPlatform(ua, 10), 'komputer');
});

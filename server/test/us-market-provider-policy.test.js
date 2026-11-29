'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const provider = require('../lib/us-market');

test('US quote path fails closed without an authorized provider', async () => {
  await assert.rejects(provider.getChart('AAPL'), /DATA_UNAVAILABLE/);
  await assert.rejects(provider.loadMarket(), /DATA_UNAVAILABLE/);
});

test('US quote module contains no unofficial Yahoo Finance endpoint', () => {
  const source = fs.readFileSync(path.join(__dirname, '..', 'lib', 'us-market.js'), 'utf8');
  assert.doesNotMatch(source, /query1\.finance\.yahoo\.com/i);
  assert.doesNotMatch(source, /finance\.yahoo\.com/i);
});

test('US issuer search is sourced from SEC reference data, not a quote feed', async () => {
  const source = fs.readFileSync(path.join(__dirname, '..', 'lib', 'us-market.js'), 'utf8');
  assert.match(source, /SEC EDGAR company_tickers_exchange\.json/);
  assert.match(source, /async function searchSymbols/);
});

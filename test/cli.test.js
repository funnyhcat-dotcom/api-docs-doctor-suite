import test from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
const cli=new URL('../bin/api-docs-doctor-suite.js',import.meta.url).pathname;
test('cli passes launch docs',()=>{const r=spawnSync(process.execPath,[cli,'examples/api-launch.md','--min-score','85'],{encoding:'utf8'});assert.equal(r.status,0);assert.match(r.stdout,/api-docs-doctor-suite average score/)});
test('cli supports forced type and markdown',()=>{const r=spawnSync(process.execPath,[cli,'examples/billing-refund.md','--type','refund','--markdown'],{encoding:'utf8'});assert.equal(r.status,0);assert.match(r.stdout,/### examples\/billing-refund.md/)});
test('cli supports json',()=>{const r=spawnSync(process.execPath,[cli,'examples/api-launch.md','--json'],{encoding:'utf8'});assert.equal(r.status,0);assert.ok(JSON.parse(r.stdout).results[0].score>=85)});
test('cli expect-fail inverts failure',()=>{const r=spawnSync(process.execPath,[cli,'examples/bad.md','--min-score','85','--expect-fail'],{encoding:'utf8'});assert.equal(r.status,0)});
test('cli rejects missing file',()=>{const r=spawnSync(process.execPath,[cli],{encoding:'utf8'});assert.equal(r.status,2);assert.match(r.stderr,/Missing file/)});

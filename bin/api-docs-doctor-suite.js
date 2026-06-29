#!/usr/bin/env node
import { readFileSync } from 'node:fs';
import { auditFiles, availableTypes, formatMarkdownReport, formatTextReport, parseArgs } from '../src/index.js';
const help=`api-docs-doctor-suite

Unified zero-dependency API/SaaS documentation quality suite.
Auto-detects doc type or uses --type and scores docs for launch, migration, webhook, billing, refund, privacy, and operations readiness.

Usage:
  api-docs-doctor-suite <file.md...> [--type auto|launch|migration|webhook|billing|refund|privacy|ops] [--min-score 80] [--json] [--markdown] [--expect-fail]
  docs-doctor docs/api.md docs/webhooks.md --min-score 85 --markdown

Types: ${availableTypes.join(', ')}
`;
try{const args=parseArgs(process.argv.slice(2));if(args.help){console.log(help);process.exit(0)}const suite=auditFiles(args.files,f=>readFileSync(f,'utf8'),args);if(args.json)console.log(JSON.stringify(suite,null,2));else if(args.markdown)console.log(formatMarkdownReport(suite));else console.log(formatTextReport(suite));process.exit((args.expectFail?!suite.passed:suite.passed)?0:1)}catch(e){console.error(`api-docs-doctor-suite: ${e.message}`);process.exit(2)}

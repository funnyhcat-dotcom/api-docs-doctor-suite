const CODE_RE=/```(?:json|yaml|yml|http|bash|js|ts|text|md)?[\s\S]*?```/i;
const TYPE_HINTS={
  launch:/(quick start|authentication|endpoint|request|response|error|rate limit|pagination|webhook|SDK|curl|OpenAPI)/i,
  migration:/(migration|migrate|deprecation|deprecated|sunset|breaking change|before|after|replacement|upgrade)/i,
  webhook:/(webhook|signature|retry|delivery|event|idempotency|replay|DLQ|endpoint)/i,
  billing:/(billing|invoice|subscription|plan|usage|metering|quota|payment|refund|credit|tax)/i,
  refund:/(refund|credit note|credit memo|chargeback|non-refundable|prorat|eligibility)/i,
  privacy:/(privacy|retention|deletion|subprocessor|DPA|GDPR|personal data|export|erasure)/i,
  ops:/(incident|status page|postmortem|backup|restore|secret rotation|runbook|SLO|maintenance)/i
};
const RULESETS={
  launch:{label:'API launch docs',checks:[
    rule('quickstart',8,'Has a quick start path.',/(quick start|get started|hello world|first request|5 minutes|curl)/i),
    rule('auth',8,'Explains authentication.',/(auth|API key|bearer|OAuth|token|Authorization)/i),
    rule('endpoints',8,'Documents endpoints and methods.',/(GET|POST|PUT|PATCH|DELETE|endpoint|base URL|path|method)/i),
    rule('examples',8,'Includes request/response examples.',t=>CODE_RE.test(t)&&/(request|response|curl|json|http)/i.test(t)),
    rule('errors',7,'Documents errors.',/(error|HTTP status|4\d\d|5\d\d|code|message|validation)/i),
    rule('pagination-limits',6,'Covers pagination or limits.',/(pagination|cursor|limit|page size|rate limit|quota|429)/i),
    rule('webhooks-events',5,'Mentions webhooks/events when relevant.',/(webhook|event|callback|notification)/i),
    rule('sdk-ci',5,'Covers SDKs, OpenAPI, or testing.',/(SDK|OpenAPI|Postman|test|sandbox|CI|mock)/i),
    rule('ownership',4,'Names owner/support.',/(owner|support|contact|maintainer|team)/i)
  ]},
  migration:{label:'Migration/deprecation docs',checks:[
    rule('scope',8,'Defines affected scope.',/(affected|impacted|endpoint|SDK|field|version|API|product)/i),
    rule('timeline',9,'Has dates and timeline.',/(\d{4}-\d{2}-\d{2}|deadline|sunset|removal|effective|\d+ days|\d+ months)/i),
    rule('before-after',8,'Includes before/after examples.',t=>CODE_RE.test(t)&&/(before|after|deprecated|replacement|new endpoint|old)/i.test(t)),
    rule('steps',8,'Provides migration steps.',/(step|checklist|migrate|upgrade|replace|rollout|validate)/i),
    rule('impact',7,'Explains impact/risk.',/(impact|will fail|breaking|behavior|risk|compatibility|downtime)/i),
    rule('support',5,'Provides support path.',/(support|ticket|contact|CSM|account manager|help)/i),
    rule('tracking',5,'Defines completion/tracking.',/(metric|dashboard|completion|remaining|tracking|migration rate)/i)
  ]},
  webhook:{label:'Webhook docs',checks:[
    rule('events',8,'Lists event types.',/(event type|event catalog|invoice\.paid|user\.created|subscription|events)/i),
    rule('signatures',9,'Explains signatures.',/(signature|HMAC|signing secret|timestamp|raw body|verification)/i),
    rule('retry',8,'Documents retry behavior.',/(retry|backoff|max attempts|delivery attempt|timeout|redelivery)/i),
    rule('idempotency',8,'Covers idempotency/deduplication.',/(idempotent|idempotency|dedupe|duplicate|event id|delivery id)/i),
    rule('ordering-replay',7,'Covers ordering/replay/DLQ.',/(ordering|out of order|replay|dead letter|DLQ|sequence)/i),
    rule('examples',7,'Includes payload examples.',t=>CODE_RE.test(t)&&/(webhook|event|payload|signature|delivery)/i.test(t)),
    rule('observability',5,'Mentions logs/monitoring.',/(log|dashboard|status|monitor|alert|delivery log)/i)
  ]},
  billing:{label:'Billing/subscription docs',checks:[
    rule('scope',7,'Defines billing scope.',/(billing|invoice|subscription|payment|plan|customer|usage)/i),
    rule('plans',7,'Documents plans/entitlements.',/(plan|tier|entitlement|feature|seat|quota|limit|usage)/i),
    rule('proration',8,'Explains proration/credits.',/(prorat|credit|unused|remaining|partial|adjustment)/i),
    rule('invoice-tax',8,'Covers invoice/tax/currency.',/(invoice|tax|VAT|GST|currency|billing date|receipt|payment method)/i),
    rule('refunds-disputes',7,'Covers refunds/disputes.',/(refund|dispute|chargeback|credit note|credit memo|evidence)/i),
    rule('api-example',6,'Includes API examples.',t=>CODE_RE.test(t)&&/(subscription|invoice|payment|plan|usage|refund)/i.test(t)),
    rule('support-audit',5,'Covers support/audit.',/(support|audit|actor|timestamp|history|contact)/i)
  ]},
  refund:{label:'Refund policy docs',checks:[
    rule('eligibility',9,'Defines refund eligibility/window.',/(eligible|eligibility|within \d+|\d+ days|refund window|not eligible|cooling-off)/i),
    rule('non-refundable',8,'Lists non-refundable cases.',/(non-refundable|not refundable|ineligible|excluded|setup fee|custom work|overage)/i),
    rule('method-timing',7,'Explains refund method/timing.',/(original payment method|card|bank|processing time|business days|refund method)/i),
    rule('credits-tax',7,'Covers credits/tax/currency.',/(account credit|credit note|credit memo|tax|VAT|GST|currency|exchange rate)/i),
    rule('approvals-sla',7,'Defines approvals and SLA.',/(approval|finance|threshold|SLA|first response|resolution|status)/i),
    rule('api-audit',6,'Includes API/audit evidence.',t=>CODE_RE.test(t)&&/(refund|payment|invoice|amount|reason)/i.test(t)&&/(audit|actor|timestamp|log|metric)/i.test(t))
  ]},
  privacy:{label:'Privacy/data docs',checks:[
    rule('data-categories',8,'Defines data categories.',/(personal data|customer data|PII|metadata|logs|usage|account data|support data)/i),
    rule('retention-deletion',8,'Covers retention/deletion.',/(retention|delete|deletion|erasure|purge|backup|legal hold)/i),
    rule('subprocessors',7,'Covers subprocessors/vendors.',/(subprocessor|vendor|DPA|processor|third party|supplier)/i),
    rule('region-transfer',7,'Covers regions/transfers.',/(region|country|EU|US|EEA|SCC|transfer|GDPR|DPA)/i),
    rule('security',7,'Covers security controls.',/(encryption|access control|SOC 2|ISO|audit|MFA|least privilege)/i),
    rule('requests',6,'Covers user/customer requests.',/(export|access request|deletion request|DSAR|privacy request|verification)/i)
  ]},
  ops:{label:'Operations/runbook docs',checks:[
    rule('scope-severity',7,'Defines scope/severity.',/(scope|severity|component|service|region|impact)/i),
    rule('timeline-sla',8,'Defines timeline/RTO/RPO/SLA.',/(timeline|SLA|SLO|RTO|RPO|update cadence|business hours|target)/i),
    rule('steps-rollback',8,'Has steps and rollback.',/(step|procedure|runbook|rollback|restore|mitigation|verification)/i),
    rule('communication',7,'Covers communication.',/(status page|customer update|notification|internal update|incident commander|postmortem)/i),
    rule('monitoring',6,'Covers monitoring/alerts.',/(monitor|alert|dashboard|metric|log|probe|health check)/i),
    rule('owners',5,'Names owners.',/(owner|on-call|SRE|support|engineering|review)/i)
  ]}
};
function rule(id,points,message,test){return {id,points,message,test:typeof test==='function'?test:(t=>test.test(t))}}
export function parseArgs(argv){const o={files:[],type:'auto',minScore:80,json:false,markdown:false,help:false,expectFail:false};for(let i=0;i<argv.length;i++){const a=argv[i];if(a==='--help'||a==='-h')o.help=true;else if(a==='--json')o.json=true;else if(a==='--markdown')o.markdown=true;else if(a==='--expect-fail')o.expectFail=true;else if(a==='--type')o.type=String(argv[++i]||'auto');else if(a==='--min-score'){const n=Number(argv[++i]);if(!Number.isFinite(n)||n<0||n>100)throw new Error('--min-score must be 0-100');o.minScore=n}else if(a.startsWith('--'))throw new Error(`Unknown option: ${a}`);else o.files.push(a)}if(o.type!=='auto'&&!RULESETS[o.type])throw new Error(`Unknown --type: ${o.type}`);return o}
export function detectType(text){const scores=Object.entries(TYPE_HINTS).map(([type,re])=>({type,hits:(String(text).match(new RegExp(re.source,'gi'))||[]).length})).sort((a,b)=>b.hits-a.hits);return scores[0]?.hits? scores[0].type:'launch'}
export function auditText(text,options={}){const type=options.type&&options.type!=='auto'?options.type:detectType(text);const ruleset=RULESETS[type];const checks=ruleset.checks.map(c=>({id:c.id,points:c.points,passed:c.test(String(text||'')),message:c.message}));const earned=checks.filter(c=>c.passed).reduce((s,c)=>s+c.points,0);const possible=checks.reduce((s,c)=>s+c.points,0);const score=Math.round(earned/possible*100);const minScore=options.minScore??80;return{type,label:ruleset.label,score,minScore,passed:score>=minScore,earned,possible,checks,recommendations:checks.filter(c=>!c.passed).map(c=>recommendation(type,c.id)),warnings:buildWarnings(type,text,checks)}}
export function auditFiles(files,readFile,options={}){if(!files?.length)throw new Error('Missing file. Run with --help for usage.');const results=files.map(file=>({file,...auditText(readFile(file),options)}));const passed=results.every(r=>r.passed);const averageScore=Math.round(results.reduce((s,r)=>s+r.score,0)/results.length);return{passed,averageScore,minScore:options.minScore??80,results}}
function buildWarnings(type,text,checks){const w=[];const t=String(text||'');if(!CODE_RE.test(t))w.push('No fenced code example found; practical docs usually need examples.');if(checks.filter(c=>!c.passed).length>=3)w.push(`${type} docs are missing several launch/readiness basics.`);if(/TODO|TBD|coming soon|later/i.test(t))w.push('Document contains TODO/TBD/coming soon language.');return w}
function recommendation(type,id){const map={
 launch:{quickstart:'Add a quick start with the first successful request.',auth:'Explain API keys/OAuth/Bearer tokens and auth headers.',endpoints:'List base URL, paths, methods, and required parameters.',examples:'Add realistic request and response examples.',errors:'Document HTTP statuses, machine-readable codes, and validation errors.', 'pagination-limits':'Document pagination, quotas, rate limits, and 429 handling.', 'webhooks-events':'Mention relevant events/webhooks or explicitly say none.', 'sdk-ci':'Link SDKs, OpenAPI/Postman, sandbox, mocks, or CI usage.', ownership:'Add support/owner/contact information.'},
 migration:{scope:'List affected endpoints, SDKs, fields, products, and versions.',timeline:'Add concrete dates, deadline, sunset, and removal timeline.','before-after':'Add before/after snippets showing old and new behavior.',steps:'Provide migration checklist and validation steps.',impact:'Explain what breaks and customer risk if they do nothing.',support:'Add support/contact/escalation path.',tracking:'Track migration completion, remaining customers, and dashboard metrics.'},
 webhook:{events:'Add event catalog and event type examples.',signatures:'Document HMAC/signature timestamp/raw body verification.',retry:'Explain retry schedule, max attempts, timeout, and redelivery.',idempotency:'Explain duplicate delivery risk and dedupe by event/delivery ID.','ordering-replay':'Document ordering, replay, DLQ, and out-of-order behavior.',examples:'Add webhook payload examples.',observability:'Add delivery logs, status dashboard, alerts, and monitoring.'},
 billing:{scope:'Define billing, invoice, subscription, payment, plan, and usage scope.',plans:'Describe plan tiers, entitlements, seats, quotas, and feature limits.',proration:'Explain proration, credits, unused time, and adjustments.','invoice-tax':'Document invoices, billing date, tax/VAT/GST, currency, and payment method.','refunds-disputes':'Cover refunds, disputes, chargebacks, evidence, and credit notes.','api-example':'Add API examples for subscriptions, invoices, usage, payments, or refunds.','support-audit':'Add support contact and audit trail.'},
 refund:{eligibility:'State refund eligibility and window.', 'non-refundable':'List non-refundable/ineligible cases.','method-timing':'Explain refund method and processing time.','credits-tax':'Explain account credits, credit notes, tax, currency, and exchange rates.','approvals-sla':'Define approval thresholds, SLA, and statuses.','api-audit':'Add refund API examples plus audit logs/metrics.'},
 privacy:{'data-categories':'List personal/customer/log/usage/support data categories.','retention-deletion':'Define retention, deletion, erasure, backups, and legal holds.',subprocessors:'List subprocessors/vendors and DPA terms.','region-transfer':'Document regions, countries, SCCs, transfers, and GDPR/DPA terms.',security:'Summarize encryption, access control, SOC2/ISO, MFA, and audits.',requests:'Document export/deletion/access request process.'},
 ops:{'scope-severity':'Define scope, components, regions, severity, and impact.','timeline-sla':'Add SLA/SLO/RTO/RPO and update cadence.','steps-rollback':'Add step-by-step procedure, mitigation, verification, and rollback.',communication:'Define customer/internal communication and postmortems.',monitoring:'Add monitoring, alerts, dashboards, metrics, logs, and health checks.',owners:'Name owner/on-call/SRE/support and review cadence.'}
};return map[type]?.[id]||`Improve ${id}.`}
export function formatTextReport(suite){const lines=[`${suite.passed?'✅':'❌'} api-docs-doctor-suite average score: ${suite.averageScore}/100 (minimum ${suite.minScore})`,''];for(const r of suite.results){lines.push(`## ${r.file} — ${r.label} (${r.type}) — ${r.score}/100 ${r.passed?'✅':'❌'}`);for(const c of r.checks)lines.push(`- ${c.passed?'✅':'❌'} ${c.id} (+${c.points}) — ${c.message}`);if(r.warnings.length)lines.push('  Warnings:',...r.warnings.map(w=>`  - ${w}`));if(r.recommendations.length)lines.push('  Recommendations:',...r.recommendations.map(x=>`  - ${x}`));lines.push('')}return lines.join('\n')}
export function formatMarkdownReport(suite){return formatTextReport(suite).replace(/^## /gm,'### ')}
export const availableTypes=Object.keys(RULESETS);

import { appendFileSync } from 'node:fs';

const payloadRaw = process.env.INPUT_PAYLOAD;
const outputPath = process.env.GITHUB_OUTPUT;

if (typeof payloadRaw !== 'string' || payloadRaw.length === 0) {
  throw new Error('Invalid input: INPUT_PAYLOAD must be a non-empty JSON string');
}
if (typeof outputPath !== 'string' || outputPath.length === 0) {
  throw new Error('Invalid output: GITHUB_OUTPUT is required');
}

let payload;
try {
  payload = JSON.parse(payloadRaw);
} catch {
  throw new Error('Invalid input: INPUT_PAYLOAD must be valid JSON');
}

if (payload === null || typeof payload !== 'object' || Array.isArray(payload)) {
  throw new Error('Invalid input: payload must be an object');
}

const own = Object.prototype.hasOwnProperty;
if (!own.call(payload, 'text') || !own.call(payload, 'version')) {
  throw new Error('Invalid input: payload must contain text and version');
}

const { text, version } = payload;

if (typeof text !== 'string') {
  throw new Error('Invalid input: text must be a string');
}
if (typeof version !== 'string' || !/^\d+\.\d+\.\d+$/.test(version)) {
  throw new Error('Invalid input: version must match digits.digits.digits');
}

const heading = `## ${version}`;
const lines = text.split(/\r?\n/);
let found = false;
for (let i = 0; i < lines.length; i += 1) {
  if (lines[i].trim() === heading) {
    found = true;
    break;
  }
}

const result = { found, heading };
appendFileSync(outputPath, `result=${JSON.stringify(result)}\n`);
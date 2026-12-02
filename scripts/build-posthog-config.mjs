import { writeFile } from 'node:fs/promises';
import { posthogConfigScript } from '../src/posthog-config.mjs';

const destination = process.argv[2] ?? 'posthog-config.js';
await writeFile(destination, posthogConfigScript(process.env));

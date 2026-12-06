import { z } from 'zod';

// Zod probes for eval support with Function(''), which the Content-Security-Policy blocks
// and reports. Parsing works without it, so skip the probe.
// Import zod from this module, not 'zod', so the config is set before any schema is used while
// zod stays out of the entry chunk. A lint rule enforces this.
z.config({ jitless: true });

export { z, ZodError } from 'zod';

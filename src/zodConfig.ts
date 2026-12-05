import { z } from 'zod';

// Zod probes for eval support with Function(''), which the Content-Security-Policy blocks
// and reports. Parsing works without it, so skip the probe.
z.config({ jitless: true });

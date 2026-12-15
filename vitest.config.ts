/// <reference types="vitest/config" />
import { getViteConfig } from 'astro/config';

// Uses Astro's Vite setup, so tests can import content helpers the same way pages do.
export default getViteConfig({
  test: {
    include: ['tests/unit/**/*.test.ts'],
  },
});


// tests/setupTests.ts
import '@testing-library/jest-dom/vitest';
// Unit tests must not load a real third-party CAPTCHA from developer env files.
import { vi } from 'vitest';
vi.stubEnv('VITE_TURNSTILE_SITE_KEY', '');

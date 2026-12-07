import {afterEach, expect, it, vi} from 'vitest';
afterEach(()=>{vi.unstubAllEnvs();vi.resetModules();});
it('requires a solved token when the site key is configured',async()=>{vi.stubEnv('VITE_TURNSTILE_SITE_KEY','public-test-key');vi.resetModules();const {captchaOptions}=await import('../lib/captcha');expect(()=>captchaOptions()).toThrow('کپچا');expect(captchaOptions('verified-token')).toEqual({captchaToken:'verified-token'});});
it('does not invent verification when the key is missing',async()=>{vi.stubEnv('VITE_TURNSTILE_SITE_KEY','');vi.resetModules();const {captchaOptions}=await import('../lib/captcha');expect(captchaOptions()).toEqual({});});

import {expect,it} from 'vitest';
import {passportToday} from '../utils/passportToday';
it('uses the selected timezone when choosing the daily ruler',()=>{const now=new Date('2026-11-25T22:00:00Z');expect(passportToday(now,'UTC').ruler).toBe('عطارد');expect(passportToday(now,'Asia/Tehran').ruler).toBe('مشتری');});
it('returns deterministic reflection and both distinct lunar methods',()=>{const now=new Date('2026-11-25T12:00:00Z');const a=passportToday(now,'Asia/Tehran');expect(a.reflection).toBe(passportToday(now,'Asia/Tehran').reflection);expect(typeof a.sign).toBe('boolean');expect(typeof a.constellation).toBe('boolean');expect(a.key).toBe('2026-11-25');});

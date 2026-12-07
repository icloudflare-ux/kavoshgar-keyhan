import { describe, expect, it } from 'vitest';
import { moonInScorpio, scorpioWindows } from '../utils/scorpioWindows';
import { calculateAbjad, calculateAbjadSaghir } from '../utils/abjad';
describe('dynamic Scorpio intervals',()=>{
 for(const method of ['sign','constellation'] as const){it(`finds real transitions beyond old calendar coverage (${method})`,()=>{
 const start=new Date('2027-06-01T00:00:00Z'),windows=scorpioWindows(start,method);
 expect(windows.length).toBeGreaterThan(0);
 for(const w of windows){expect(w.end.getTime()).toBeGreaterThan(w.start.getTime());expect(moonInScorpio(new Date((w.start.getTime()+w.end.getTime())/2),method)).toBe(true);
 if(!w.clippedStart)expect(moonInScorpio(new Date(w.start.getTime()-1000),method)).toBe(false);
 if(!w.clippedEnd)expect(moonInScorpio(new Date(w.end.getTime()+1000),method)).toBe(false);}
 });}
 it('normalizes Arabic kaf and ignores diacritics without losing values',()=>{expect(calculateAbjad('كی')).toBe(calculateAbjad('کی'));expect(calculateAbjad('إب')).toBe(3);expect(calculateAbjad('عَلِی')).toBe(110);expect(calculateAbjadSaghir('علی')).toBe(11);});
});

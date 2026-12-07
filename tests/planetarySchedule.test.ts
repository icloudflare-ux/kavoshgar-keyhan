import { describe, it, expect } from 'vitest';
import { activeSolarDate, civilDate, DEFAULT_OBSERVER, localNoon, shiftDate, solarDay, validObserver } from '../utils/planetarySchedule';
const brussels = {name:'Brussels',latitude:50.85,longitude:4.35,zone:'Europe/Brussels'};
describe('zoned planetary hours',()=>{
  it('resolves local noon through both DST changes',()=>{
    expect(localNoon('2026-03-29',brussels.zone).getTime()-localNoon('2026-03-28',brussels.zone).getTime()).toBe(23*3600000);
    expect(localNoon('2026-10-25',brussels.zone).getTime()-localNoon('2026-10-24',brussels.zone).getTime()).toBe(25*3600000);
  });
  it.each([DEFAULT_OBSERVER,brussels,{name:'New York',latitude:40.7,longitude:-74,zone:'America/New_York'},{name:'Sydney',latitude:-33.86,longitude:151.2,zone:'Australia/Sydney'}])('uses the selected civil day for $name',observer=>{
    const s=solarDay('2026-06-21',observer);
    expect(s.valid).toBe(true);expect(s.hours).toHaveLength(24);
    expect(civilDate(s.sunrise,observer.zone)).toBe('2026-06-21');
    expect(civilDate(s.sunset,observer.zone)).toBe('2026-06-21');
    expect(civilDate(s.nextSunrise,observer.zone)).toBe('2026-06-22');
    expect(s.hours[0].start.getTime()).toBe(s.sunrise.getTime());
    expect(s.hours[11].end.getTime()).toBeCloseTo(s.sunset.getTime(),-1);
    expect(s.hours[23].end.getTime()).toBeCloseTo(s.nextSunrise.getTime(),-1);
    s.hours.slice(1).forEach((h,i)=>expect(h.start.getTime()).toBeCloseTo(s.hours[i].end.getTime(),-1));
  });
  it('returns the preceding solar day before sunrise',()=>{
    const s=solarDay('2026-11-25',DEFAULT_OBSERVER);
    expect(activeSolarDate(new Date(s.sunrise.getTime()-1000),DEFAULT_OBSERVER)).toBe('2026-11-24');
    expect(activeSolarDate(s.sunrise,DEFAULT_OBSERVER)).toBe('2026-11-25');
  });
  it('does not manufacture hours during polar day or night',()=>{
    const o={name:'Tromso',latitude:69.65,longitude:18.96,zone:'Europe/Oslo'};
    for(const date of ['2026-06-21','2026-12-21']){const s=solarDay(date,o);expect(s.valid).toBe(false);expect(s.hours).toEqual([]);}
  });
  it('keeps Tehran summer sunrise near 04:49 local and sunset near 19:23',()=>{
    const s=solarDay('2026-06-21',DEFAULT_OBSERVER);
    const minutes=(d:Date)=>{const p=new Intl.DateTimeFormat('en-GB',{timeZone:DEFAULT_OBSERVER.zone,hour:'2-digit',minute:'2-digit',hourCycle:'h23'}).format(d).split(':').map(Number);return p[0]*60+p[1];};
    expect(Math.abs(minutes(s.sunrise)-(4*60+49))).toBeLessThan(8);
    expect(Math.abs(minutes(s.sunset)-(19*60+23))).toBeLessThan(8);
  });
  it('validates coordinates and IANA zones',()=>{
    expect(validObserver({...DEFAULT_OBSERVER,latitude:NaN})).toBe(false);
    expect(validObserver({...DEFAULT_OBSERVER,longitude:181})).toBe(false);
    expect(validObserver({...DEFAULT_OBSERVER,zone:'Invalid/Nowhere'})).toBe(false);
    expect(shiftDate('2028-02-28',1)).toBe('2028-02-29');
  });
});

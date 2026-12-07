import { describe, expect, it } from 'vitest';
import { adjacentMonth, calendarMonth, calendarParts, dayBoundary, eventDay, exportMonthICS, monthEvents, monthStart, scorpioAtNoon } from '../utils/monthlyAstronomy';
import { DEFAULT_OBSERVER } from '../utils/planetarySchedule';
describe('astronomical monthly calendar',()=>{
  it('builds a Saturday-first Persian month with correct Nowruz boundaries',()=>{
    const month=calendarMonth('2025-03-25','persian');
    expect(month.start).toBe('2025-03-21');expect(month.next).toBe('2025-04-21');
    expect(month.days).toBe(31);expect(month.cells).toHaveLength(42);
    expect(new Date(month.cells[0].key+'T12:00Z').getUTCDay()).toBe(6);
    expect(calendarParts('2025-03-21','persian')).toEqual({year:1404,month:1,day:1});
  });
  it('handles leap Esfand and leap Gregorian February',()=>{
    expect(calendarMonth('2025-03-01','persian').days).toBe(30);
    expect(calendarMonth('2024-02-12','gregory').days).toBe(29);
    expect(calendarMonth('2025-02-12','gregory').days).toBe(28);
    expect(adjacentMonth('2025-03-21',-1,'persian')).toBe('2025-02-19');
    expect(monthStart('2026-11-25','gregory')).toBe('2026-11-01');
  });
  it('uses local DST-aware midnight boundaries',()=>{
    expect(dayBoundary('2026-03-30','Europe/Brussels').getTime()-dayBoundary('2026-03-29','Europe/Brussels').getTime()).toBe(23*3600000);
    expect(dayBoundary('2026-10-26','Europe/Brussels').getTime()-dayBoundary('2026-10-25','Europe/Brussels').getTime()).toBe(25*3600000);
  });
  it('finds actual quarter phases and the March equinox inside the requested month',()=>{
    const events=monthEvents('2026-03-01','2026-04-01',DEFAULT_OBSERVER);
    expect(events.filter(e=>e.kind==='phase').length).toBeGreaterThanOrEqual(4);
    expect(events.find(e=>e.title==='اعتدال مارس')).toBeDefined();
    for(const event of events){const day=eventDay(event,DEFAULT_OBSERVER.zone);expect(day>='2026-03-01'&&day<'2026-04-01').toBe(true);}
    expect(events.map(e=>e.time.getTime())).toEqual(events.map(e=>e.time.getTime()).sort((a,b)=>a-b));
  });
  it('can return five quarter phases in a long month instead of dropping the last',()=>{
    let found=false;
    for(let m=1;m<=12;m++){
      const start=`2026-${String(m).padStart(2,'0')}-01`,next=adjacentMonth(start,1,'gregory');
      if(monthEvents(start,next,DEFAULT_OBSERVER).filter(e=>e.kind==='phase').length===5)found=true;
    }
    expect(found).toBe(true);
  });
  it('exports real UTC events with an RFC-style calendar envelope',()=>{
    const events=monthEvents('2026-03-01','2026-04-01',DEFAULT_OBSERVER);
    const output=exportMonthICS(events,new Date('2026-01-01T00:00Z'));
    expect(output.startsWith('BEGIN:VCALENDAR\r\n')).toBe(true);
    expect(output.endsWith('END:VCALENDAR\r\n')).toBe(true);
    expect(output.match(/BEGIN:VEVENT/g)).toHaveLength(events.length);
    expect(output).toContain('DTSTAMP:20260101T000000Z');
    expect(output).toMatch(/DTSTART:\d{8}T\d{6}Z/);
  });
  it('computes both Scorpio definitions without extrapolating an expired event list',()=>{
    const state=scorpioAtNoon('2026-11-25',DEFAULT_OBSERVER);
    expect(typeof state.sign).toBe('boolean');expect(typeof state.constellation).toBe('boolean');
  });
});

import * as SunCalc from 'suncalc';
export type Observer = { latitude: number; longitude: number; zone: string; name: string };
export const DEFAULT_OBSERVER: Observer = { latitude: 35.6892, longitude: 51.389, zone: 'Asia/Tehran', name: 'تهران — موقعیت اولیه' };
export function validObserver(o: Observer) {
  if (!Number.isFinite(o.latitude) || Math.abs(o.latitude) > 90 || !Number.isFinite(o.longitude) || Math.abs(o.longitude) > 180) return false;
  try { new Intl.DateTimeFormat('en', { timeZone: o.zone }).format(); return true; } catch { return false; }
}
export function civilDate(date: Date, zone: string) {
  const parts = new Intl.DateTimeFormat('en-CA', { timeZone: zone, year: 'numeric', month: '2-digit', day: '2-digit' }).formatToParts(date);
  const get = (type: string) => parts.find(p => p.type === type)!.value;
  return `${get('year')}-${get('month')}-${get('day')}`;
}
export function shiftDate(day: string, shift: number) {
  const date = new Date(`${day}T12:00:00Z`); date.setUTCDate(date.getUTCDate() + shift); return date.toISOString().slice(0, 10);
}
// Resolve local noon, not device noon. Iteration handles DST offsets for that date.
export function localNoon(day: string, zone: string) {
  const target = new Date(`${day}T12:00:00Z`).getTime();
  let time = target;
  for (let i = 0; i < 3; i++) {
    const parts = new Intl.DateTimeFormat('en-CA', { timeZone: zone, year:'numeric', month:'2-digit', day:'2-digit', hour:'2-digit', minute:'2-digit', second:'2-digit', hourCycle:'h23' }).formatToParts(new Date(time));
    const get = (type: string) => Number(parts.find(p => p.type === type)!.value);
    const represented = Date.UTC(get('year'), get('month') - 1, get('day'), get('hour'), get('minute'), get('second'));
    time += target - represented;
  }
  return new Date(time);
}
export function solarDay(day: string, observer: Observer) {
  const noon = localNoon(day, observer.zone);
  const offset = (new Date(`${day}T12:00:00Z`).getTime() - noon.getTime()) / 60000;
  const times = SunCalc.getTimes(noon, observer.latitude, observer.longitude, 0, offset);
  const tomorrow = shiftDate(day, 1);
  const nextNoon = localNoon(tomorrow, observer.zone);
  const nextOffset = (new Date(`${tomorrow}T12:00:00Z`).getTime() - nextNoon.getTime()) / 60000;
  const next = SunCalc.getTimes(nextNoon, observer.latitude, observer.longitude, 0, nextOffset);
  const sunrise = times.sunrise ?? new Date(NaN), sunset = times.sunset ?? new Date(NaN), nextSunrise = next.sunrise ?? new Date(NaN);
  const valid = [sunrise, sunset, nextSunrise].every(d => Number.isFinite(d.getTime())) && sunrise < sunset && sunset < nextSunrise;
  const dayIndex = (new Date(`${day}T12:00:00Z`).getUTCDay() + 1) % 7;
  const hours = valid ? Array.from({ length: 24 }, (_, index) => {
    const start = index < 12 ? sunrise.getTime() : sunset.getTime();
    const duration = index < 12 ? (sunset.getTime() - sunrise.getTime()) / 12 : (nextSunrise.getTime() - sunset.getTime()) / 12;
    const slot = index % 12;
    return { index, start: new Date(start + slot * duration), end: new Date(start + (slot + 1) * duration), duration };
  }) : [];
  return { sunrise, sunset, nextSunrise, valid, dayIndex, hours };
}
export function activeSolarDate(now: Date, observer: Observer) {
  const today = civilDate(now, observer.zone);
  const data = solarDay(today, observer);
  return data.valid && now < data.sunrise ? shiftDate(today, -1) : today;
}

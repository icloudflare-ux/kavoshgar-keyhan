import * as SunCalc from 'suncalc';
import { localNoon, type Observer } from './planetarySchedule';
export const LUNAR_MONTH = 29.53059;
export const phaseNames = ['ماه نو','هلال افزاینده','تربیع اول','کوژ افزاینده','ماه کامل','کوژ کاهنده','تربیع آخر','هلال کاهنده'];
export const phaseKeys = ['new_moon','waxing_crescent','first_quarter','waxing_gibbous','full_moon','waning_gibbous','last_quarter','waning_crescent'];
export function phaseIndex(phase: number) { return Math.floor(((phase % 1 + 1) % 1) * 8 + .5) % 8; }
export function lunarSnapshot(date: Date, observer: Observer) {
  const light=SunCalc.getMoonIllumination(date),position=SunCalc.getMoonPosition(date,observer.latitude,observer.longitude);
  const sun=SunCalc.getPosition(date,observer.latitude,observer.longitude);
  return { ...light, distance:position.distance, altitude:position.altitude, azimuth:(position.azimuth+360)%360, sunAltitude:sun.altitude,
    index:phaseIndex(light.phase), ageApprox:light.phase*LUNAR_MONTH };
}
export function lunarTimes(day: string, observer: Observer) {
  const noon=localNoon(day,observer.zone);
  const offset=(new Date(`${day}T12:00:00Z`).getTime()-noon.getTime())/60000;
  return SunCalc.getMoonTimes(noon,observer.latitude,observer.longitude,offset);
}
// Find each next quarter phase by bracketing, then bisecting the actual phase
// function. Dates are approximate, not a fixed mean-month extrapolation.
export function nextLunarPhases(from: Date) {
  return [0,.25,.5,.75].map(target=>{
    let left=from.getTime(),right=left;
    let prior=SunCalc.getMoonIllumination(new Date(left)).phase;
    let found=false;
    for(let i=1;i<=144;i++){
      right=from.getTime()+i*6*3600000;
      const phase=SunCalc.getMoonIllumination(new Date(right)).phase;
      const crossed=target===0?phase<prior:prior<target&&phase>=target;
      if(crossed){found=true;break;}left=right;prior=phase;
    }
    if(!found)return null;
    for(let i=0;i<24;i++){
      const mid=(left+right)/2,phase=SunCalc.getMoonIllumination(new Date(mid)).phase;
      const after=target===0?phase<.5:phase>=target;
      if(after)right=mid;else left=mid;
    }
    return {target,date:new Date(right),name:phaseNames[Math.round(target*8)]};
  }).filter((event):event is NonNullable<typeof event>=>event!==null).sort((a,b)=>a.date.getTime()-b.date.getTime());
}
export function directionName(azimuth: number) {
  return ['شمال','شمال‌شرق','شرق','جنوب‌شرق','جنوب','جنوب‌غرب','غرب','شمال‌غرب'][Math.round(azimuth/45)%8];
}

import { Body, Observer as AstroObserver, GeoVector, Equator, Horizon, Ecliptic, SearchRiseSet, KM_PER_AU } from 'astronomy-engine';
import type { Observer } from './planetarySchedule';
export const skyBodies = [
  {body:Body.Sun,name:'خورشید',symbol:'☉',color:'#e8c57d'},
  {body:Body.Moon,name:'ماه',symbol:'☽',color:'#d5e0e7'},
  {body:Body.Mercury,name:'عطارد',symbol:'☿',color:'#b1a99b'},
  {body:Body.Venus,name:'زهره',symbol:'♀',color:'#d9bca6'},
  {body:Body.Mars,name:'مریخ',symbol:'♂',color:'#d5957d'},
  {body:Body.Jupiter,name:'مشتری',symbol:'♃',color:'#cabd9d'},
  {body:Body.Saturn,name:'زحل',symbol:'♄',color:'#c5b785'},
  {body:Body.Uranus,name:'اورانوس',symbol:'♅',color:'#8bbec5'},
  {body:Body.Neptune,name:'نپتون',symbol:'♆',color:'#839fc9'},
];
export const zodiacNames=['حمل','ثور','جوزا','سرطان','اسد','سنبله','میزان','عقرب','قوس','جدی','دلو','حوت'];
export function angleDelta(after:number,before:number){return ((after-before+540)%360)-180;}
export function planetEphemeris(date:Date,location:Observer){
  const observer=new AstroObserver(location.latitude,location.longitude,0);
  return skyBodies.map(info=>{
    const vector=GeoVector(info.body,date,true),ecliptic=Ecliptic(vector);
    const equator=Equator(info.body,date,observer,true,true);
    const horizontal=Horizon(date,observer,equator.ra,equator.dec,'normal');
    const before=Ecliptic(GeoVector(info.body,new Date(date.getTime()-43200000),true)).elon;
    const after=Ecliptic(GeoVector(info.body,new Date(date.getTime()+43200000),true)).elon;
    const speed=angleDelta(after,before);
    return {...info,longitude:ecliptic.elon,latitude:ecliptic.elat,ra:equator.ra,dec:equator.dec,
      altitude:horizontal.altitude,azimuth:horizontal.azimuth,distanceAU:vector.Length(),distanceKm:vector.Length()*KM_PER_AU,
      speed,motion:Math.abs(speed)<.005?'stationary':speed<0?'retrograde':'direct',sign:Math.floor(ecliptic.elon/30)};
  });
}
export function nextRiseSet(body:Body,date:Date,location:Observer){
  const observer=new AstroObserver(location.latitude,location.longitude,0);
  return {rise:SearchRiseSet(body,observer,1,date,2)?.date,set:SearchRiseSet(body,observer,-1,date,2)?.date};
}
// Interpret a wall-clock input in its selected IANA zone, not the device zone.
// Reject DST gaps instead of silently normalizing a nonexistent local time.
export function zonedInput(value:string,zone:string){
  if(!/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/.test(value))throw new Error('invalid time');
  const target=Date.parse(value+':00Z');let time=target;
  for(let i=0;i<4;i++){
    const local=wallClock(new Date(time),zone);const represented=Date.parse(local+':00Z');
    if(represented===target)return new Date(time);time+=target-represented;
  }
  throw new Error('nonexistent local time');
}
export function wallClock(date:Date,zone:string){
  const parts=new Intl.DateTimeFormat('en-CA',{timeZone:zone,year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit',hourCycle:'h23'}).formatToParts(date);
  const get=(type:string)=>parts.find(p=>p.type===type)!.value;
  return `${get('year')}-${get('month')}-${get('day')}T${get('hour')}:${get('minute')}`;
}

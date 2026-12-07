import { Body, Constellation, EclipticGeoMoon, EquatorFromVector, GeoVector, NextMoonQuarter, SearchMoonQuarter, Seasons } from 'astronomy-engine';
import { civilDate, localNoon, shiftDate, type Observer } from './planetarySchedule';
export type CalendarSystem='persian'|'gregory';
export function calendarParts(day:string,calendar:CalendarSystem){
  const parts=new Intl.DateTimeFormat(`en-US-u-ca-${calendar}`,{timeZone:'UTC',year:'numeric',month:'numeric',day:'numeric'}).formatToParts(new Date(`${day}T12:00:00Z`));
  const get=(type:string)=>Number(parts.find(p=>p.type===type)!.value);
  return {year:get('year'),month:get('month'),day:get('day')};
}
export function monthStart(day:string,calendar:CalendarSystem){return shiftDate(day,1-calendarParts(day,calendar).day);}
export function adjacentMonth(start:string,offset:number,calendar:CalendarSystem){
  let day=monthStart(start,calendar);
  for(let i=0;i<Math.abs(offset);i++)day=monthStart(shiftDate(day,offset>0?32:-1),calendar);
  return day;
}
export function calendarMonth(day:string,calendar:CalendarSystem){
  const start=monthStart(day,calendar),next=adjacentMonth(start,1,calendar);
  const weekday=(new Date(`${start}T12:00:00Z`).getUTCDay()+1)%7;
  const gridStart=shiftDate(start,-weekday);
  return {start,next,days:Math.round((Date.parse(next)-Date.parse(start))/86400000),cells:Array.from({length:42},(_,i)=>{const key=shiftDate(gridStart,i);return {key,inMonth:key>=start&&key<next,...calendarParts(key,calendar)};})};
}
export type MonthEvent={id:string;kind:'phase'|'season';title:string;time:Date;quarter?:number};
// Calendar boundaries can be DST transitions: resolve each midnight independently.
export function dayBoundary(day:string,zone:string){
  const target=Date.parse(day+'T00:00:00Z');let t=target;
  for(let i=0;i<5;i++){
    const parts=new Intl.DateTimeFormat('en-CA',{timeZone:zone,year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit',second:'2-digit',hourCycle:'h23'}).formatToParts(new Date(t));
    const get=(type:string)=>Number(parts.find(p=>p.type===type)!.value);
    const wall=Date.UTC(get('year'),get('month')-1,get('day'),get('hour'),get('minute'),get('second'));
    if(wall===target)return new Date(t);t+=target-wall;
  }
  // A few IANA zones skip midnight; local noon is a safe boundary anchor there.
  return new Date(localNoon(day,zone).getTime()-12*3600000);
}
export function monthEvents(start:string,next:string,observer:Observer):MonthEvent[]{
  const begin=dayBoundary(start,observer.zone),end=dayBoundary(next,observer.zone);
  const events:MonthEvent[]=[];let quarter=SearchMoonQuarter(begin);
  for(let i=0;i<7&&quarter.time.date<end;i++){
    events.push({id:`phase-${quarter.time.date.toISOString()}`,kind:'phase',title:['ماه نو','تربیع اول','ماه کامل','تربیع آخر'][quarter.quarter],time:quarter.time.date,quarter:quarter.quarter});
    quarter=NextMoonQuarter(quarter);
  }
  const startYear=begin.getUTCFullYear(),endYear=end.getUTCFullYear();
  for(let year=startYear;year<=endYear;year++){
    const s=Seasons(year);
    for(const [title,time] of [['اعتدال مارس',s.mar_equinox],['انقلاب ژوئن',s.jun_solstice],['اعتدال سپتامبر',s.sep_equinox],['انقلاب دسامبر',s.dec_solstice]] as const){
      if(time.date>=begin&&time.date<end)events.push({id:`season-${time.date.toISOString()}`,kind:'season',title,time:time.date});
    }
  }
  return events.sort((a,b)=>a.time.getTime()-b.time.getTime());
}
export function scorpioAtNoon(day:string,observer:Observer){
  const date=localNoon(day,observer.zone),longitude=EclipticGeoMoon(date).lon;
  const equator=EquatorFromVector(GeoVector(Body.Moon,date,true));
  const constellation=Constellation(equator.ra,equator.dec);
  return {sign:longitude>=210&&longitude<240,constellation:constellation.symbol==='Sco'};
}
export function eventDay(event:MonthEvent,zone:string){return civilDate(event.time,zone);}
const icsTime=(date:Date)=>date.toISOString().replace(/[-:]/g,'').replace(/\.\d{3}Z$/,'Z');
const escapeICS=(value:string)=>value.replace(/\\/g,'\\\\').replace(/\n/g,'\\n').replace(/,/g,'\\,').replace(/;/g,'\\;');
export function exportMonthICS(events:MonthEvent[],created=new Date()){
  const lines=['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//Keyhan//Astronomy Calendar//FA','CALSCALE:GREGORIAN'];
  for(const e of events)lines.push('BEGIN:VEVENT',`UID:${e.id}@keyhan.local`,`DTSTAMP:${icsTime(created)}`,`DTSTART:${icsTime(e.time)}`,`SUMMARY:${escapeICS(e.title)}`,'DESCRIPTION:Approximate astronomical event. Not an observing guarantee.','END:VEVENT');
  lines.push('END:VCALENDAR');return lines.join('\r\n')+'\r\n';
}

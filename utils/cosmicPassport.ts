import {Body,GeoVector,Ecliptic} from 'astronomy-engine';
import {getMoonIllumination} from 'suncalc';
import {calculateAbjad} from './abjad';
import {phaseIndex,phaseNames} from './lunarEphemeris';
import {zodiacNames} from './planetEphemeris';
export interface BirthIdentity {name:string;mother:string;date:string;time:string;city:string;latitude:string;longitude:string;zone:string}
// Resolve the entered local wall time against IANA rules, rejecting gaps/ambiguities.
export function birthInstant(date:string,time:string,zone:string){
 if(!/^\d{4}-\d{2}-\d{2}$/.test(date)||!/^\d{2}:\d{2}$/.test(time))throw Error('تاریخ میلادی و ساعت را کامل وارد کنید.');
 const wall=Date.parse(`${date}T${time}:00Z`);
 if(!Number.isFinite(wall)||new Date(wall).toISOString().slice(0,16)!==`${date}T${time}`)throw Error('تاریخ یا ساعت معتبر نیست.');
 const fmt=new Intl.DateTimeFormat('en-CA',{timeZone:zone,year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit',hourCycle:'h23'});
 const stamp=(d:Date)=>{const p=Object.fromEntries(fmt.formatToParts(d).map(p=>[p.type,p.value]));return `${p.year}-${p.month}-${p.day}T${p.hour}:${p.minute}`;};
 const offsets=new Set<number>();
 for(const shift of [-36,0,36]){const t=wall+shift*3600000;offsets.add(Date.parse(stamp(new Date(t))+':00Z')-t);}
 const matches=[...offsets].map(o=>new Date(wall-o)).filter(d=>stamp(d)===`${date}T${time}`);
 if(matches.length!==1)throw Error('این ساعت در تغییر ساعت تابستانی ناموجود یا مبهم است؛ ساعت تولد را بررسی کنید.');
 return matches[0];
}
export function makePassport(input:BirthIdentity,now=new Date()){
 if(!input.name.trim()||!input.mother.trim()||!input.city.trim())throw Error('نام، نام مادر و شهر تولد لازم است.');
 if(!input.latitude.trim()||!input.longitude.trim())throw Error('مختصات محل تولد را وارد کنید.');
 const latitude=Number(input.latitude),longitude=Number(input.longitude);
 if(!Number.isFinite(latitude)||!Number.isFinite(longitude)||Math.abs(latitude)>90||Math.abs(longitude)>180)throw Error('عرض باید بین ۹۰− و ۹۰ و طول بین ۱۸۰− و ۱۸۰ باشد.');
 let instant:Date;try{instant=birthInstant(input.date,input.time,input.zone);}catch(e){if(e instanceof RangeError)throw Error('منطقهٔ زمانی معتبر نیست؛ نمونه: Asia/Tehran');throw e;}
 if(instant>now||instant.getUTCFullYear()<1900)throw Error('تاریخ تولد باید از سال ۱۹۰۰ تا امروز باشد.');
 const sun=Ecliptic(GeoVector(Body.Sun,instant,true)).elon,moon=Ecliptic(GeoVector(Body.Moon,instant,true)).elon;
 const light=getMoonIllumination(instant),nameNumber=calculateAbjad(input.name),motherNumber=calculateAbjad(input.mother);
 return {instant,latitude,longitude,sun,moon,sunSign:zodiacNames[Math.floor(sun/30)%12],moonSign:zodiacNames[Math.floor(moon/30)%12],light:Math.round(light.fraction*100),phase:phaseNames[phaseIndex(light.phase)],days:Math.floor((now.getTime()-instant.getTime())/86400000),nameNumber,motherNumber,traditional:zodiacNames[(nameNumber+motherNumber+11)%12]};
}

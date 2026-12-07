import { Body, Constellation, EclipticGeoMoon, EquatorFromVector, GeoVector } from 'astronomy-engine';
export type ScorpioMethod='sign'|'constellation';
export function moonInScorpio(date:Date,method:ScorpioMethod){
  if(method==='sign'){const lon=EclipticGeoMoon(date).lon;return lon>=210&&lon<240;}
  const eq=EquatorFromVector(GeoVector(Body.Moon,date,true));return Constellation(eq.ra,eq.dec).symbol==='Sco';
}
export function scorpioWindows(start:Date,method:ScorpioMethod,days=40){
  const step=2*3600000,end=start.getTime()+days*86400000;
  let previous=start.getTime(),inside=moonInScorpio(start,method),entry:Date|null=inside?new Date(start):null;
  const windows:{start:Date;end:Date;clippedStart:boolean;clippedEnd:boolean}[]=[];
  for(let stamp=previous+step;stamp<=end+step;stamp+=step){
    const current=Math.min(stamp,end),state=moonInScorpio(new Date(current),method);
    if(state!==inside){let left=previous,right=current;for(let i=0;i<18;i++){const mid=(left+right)/2;if(moonInScorpio(new Date(mid),method)===inside)left=mid;else right=mid;}const boundary=new Date(right);
      if(state)entry=boundary;else if(entry){windows.push({start:entry,end:boundary,clippedStart:entry.getTime()===start.getTime(),clippedEnd:false});entry=null;}
      inside=state;
    }
    previous=current;if(current===end)break;
  }
  if(inside&&entry)windows.push({start:entry,end:new Date(end),clippedStart:entry.getTime()===start.getTime(),clippedEnd:true});
  return windows;
}

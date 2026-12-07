export default function MoonGlyph({phase,size=24}:{phase:number;size?:number}){
  const waxing=phase<.5,c=Math.cos(phase*Math.PI*2);
  const left:string[]=[],right:string[]=[];
  for(let i=0;i<=24;i++){
    const y=-1+i/12,r=Math.sqrt(Math.max(0,1-y*y));
    const l=waxing?c*r:-r,rr=waxing?r:-c*r;
    left.push(`${12+l*10},${12+y*10}`);right.push(`${12+rr*10},${12+y*10}`);
  }
  return <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="10" fill="#283d4b" stroke="#9ebed24d" strokeWidth=".5"/><path d={`M${left.join(' L')} L${right.reverse().join(' L')} Z`} fill="#d7e1e5"/></svg>;
}

import { useEffect, useRef } from 'react';
// Illuminated sphere projection, north up; orientation is illustrative, not a
// prediction of the Moon's visual tilt at a particular observing site.
export default function LunarDisc({phase,label}:{phase:number;label:string}) {
  const ref=useRef<HTMLCanvasElement>(null);
  const image=useRef<HTMLImageElement|null>(null);
  useEffect(()=>{
    const canvas=ref.current;if(!canvas)return;
    let cancelled=false;
    const paint=()=>{
      if(cancelled)return;
      const ctx=canvas.getContext('2d');if(!ctx)return;
      const size=360,output=ctx.createImageData(size,size);
      let source:ImageData|undefined;
      if(image.current?.complete&&image.current.naturalWidth){
        const off=document.createElement('canvas');off.width=1024;off.height=512;
        const c=off.getContext('2d');if(c){c.drawImage(image.current,0,0,1024,512);source=c.getImageData(0,0,1024,512);}
      }
      const lx=Math.sin(phase*Math.PI*2),lz=-Math.cos(phase*Math.PI*2);
      for(let y=0;y<size;y++)for(let x=0;x<size;x++){
        const nx=(x+.5-size/2)/(size/2-3),ny=-(y+.5-size/2)/(size/2-3),r=nx*nx+ny*ny;if(r>1)continue;
        const nz=Math.sqrt(1-r),dot=nx*lx+nz*lz;
        const light=.025+.975*Math.pow(Math.max(0,dot),.48);
        const u=Math.min(1023,Math.floor((.5+Math.atan2(nx,nz)/(Math.PI*2))*1024));
        const v=Math.min(511,Math.floor(Math.acos(ny)/Math.PI*512));
        const sample=(v*1024+u)*4,index=(y*size+x)*4;
        for(let channel=0;channel<3;channel++)output.data[index+channel]=(source?source.data[sample+channel]:175)*light;
        output.data[index+3]=Math.min(255,(1-r)*12000);
      }
      ctx.putImageData(output,0,0);
    };
    paint();
    if(!image.current){const texture=new Image();image.current=texture;texture.onload=paint;texture.onerror=paint;texture.src=`${import.meta.env.BASE_URL}textures/planets/moon_1024.jpg`;}
    else if(!image.current.complete){image.current.onload=paint;image.current.onerror=paint;}
    return()=>{cancelled=true;};
  },[phase]);
  return <canvas ref={ref} width="360" height="360" role="img" aria-label={label}/>;
}

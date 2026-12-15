// One scroll coordinate drives both the projected sleeve and the whole can.
// All dimensions are CSS pixels in the hero (never the moving can's bounds).
(function (root) {
  'use strict';
  const clamp=(v,lo=0,hi=1)=>Math.min(hi,Math.max(lo,v));
  const lerp=(x,y,t)=>x+(y-x)*t;
  function smooth(a,b,t) {
    const q=clamp((t-a)/(b-a));
    return q*q*(3-2*q);
  }
  function progress(travel,range) {
    if (range<=0) return 0;
    // The browser may round a request to the nearest CSS pixel.
    const nearest=Math.round(travel*4/range)/4;
    return clamp(Math.abs(travel-nearest*range)<=.55 ? nearest : travel/range);
  }
  function angleAt(time) {
    const t=clamp(time);
    if(Number.isInteger(4*t)) return 360*t;
    // Slow through the faces. The derivative stays positive throughout.
    return 360*(t-.68*Math.sin(4*Math.PI*t)/(4*Math.PI));
  }
  function timeAt(angle) {
    if (angle%90===0) return clamp(angle/360);
    let lo=0, hi=1;
    for(let i=0;i<26;i++) {
      const mid=(lo+hi)/2;
      if(angleAt(mid)<angle)lo=mid;else hi=mid;
    }
    return (lo+hi)/2;
  }
  function pose(time,g) {
    const p=clamp(time), q=Math.min(p,1-p), {w,h,bar,seat,portrait}=g;
    const intro=1-smooth(.042,.143,q);
    const rise=smooth(.146,.32,q), passage=smooth(.153,.433,q);
    const branch=(p<.5?-1:1);
    const arc=Math.sin(2*Math.PI*q)*smooth(.146,.242,q)*(1-smooth(.348,.46,q));
    const tilt=branch*(portrait?7.8:12.8)*arc;
    const rad=tilt*Math.PI/180, sn=Math.abs(Math.sin(rad)),cs=Math.cos(rad);
    const bw=seat.w*cs+seat.h*sn, bh=seat.h*cs+seat.w*sn;
    const padding=clamp(h*.018,6,25);
    const top=bar+padding, floor=seat.cy+seat.h/2;
    const bottom=floor-padding*rise;
    const left=portrait?Math.min(.149*w,Math.max(.05*w+25,39)):w*.04;
    const right=w-(portrait?left:w*.04);
    const fullHeight=Math.min((floor-bar-padding*2)*.992,1120);
    const desiredHeight=lerp(seat.h,fullHeight,rise);
    const sway=portrait?branch*.021*w*arc:0;
    const scale=Math.min(desiredHeight/seat.h,(right-left-2*Math.abs(sway))/bw,(bottom-top)/bh);
    const rx=bw*scale/2,ry=bh*scale/2;
    const targetX=portrait?w*.5+sway:lerp(seat.cx,w*.292,passage);
    const targetY=lerp(seat.cy,(top+bottom)/2,rise);
    const x=clamp(targetX,left+rx,right-rx);
    const y=clamp(targetY,top+ry,bottom-ry);
    // Do not place editorial copy in the can's path in narrow embedded views.
    const mission=portrait || w<720 || x+rx>w*.527 ? 0 : smooth(.406,.471,q);
    return {angle:angleAt(p),x,y,dx:x-seat.cx,dy:y-seat.cy,tilt,scale,
      bounds:{left:x-rx,right:x+rx,top:y-ry,bottom:y+ry},
      intro,mission,zoom:1+.058*rise,shadow:1-.85*rise,
      wash:portrait?.22*rise:.93*passage};
  }
  const api={progress,angleAt,timeAt,pose};
  if(typeof module!=='undefined'&&module.exports)module.exports=api;
  else root.BuckshotMotion=api;
})(typeof window==='undefined'?{}:window);

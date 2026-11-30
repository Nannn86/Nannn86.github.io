// Cache the detailed sky once per viewport; animate only its drift and nearby stars.
function createGalaxy() {
  const texture = document.createElement('canvas');
  const stars = Array.from({length:160}, (_,i) => ({z:(i*.6180339)%1,b:Math.sin(i*71.3),phase:i*2.39}));
  let width=0, height=0, px=0, py=0;
  const hash=(x,y)=>{const v=Math.sin(x*127.1+y*311.7)*43758.5453;return v-Math.floor(v)};
  function noise(x,y) {
    const ix=Math.floor(x), iy=Math.floor(y), fx=x-ix, fy=y-iy;
    const u=fx*fx*(3-2*fx), v=fy*fy*(3-2*fy);
    return (hash(ix,iy)*(1-u)+hash(ix+1,iy)*u)*(1-v)+(hash(ix,iy+1)*(1-u)+hash(ix+1,iy+1)*u)*v;
  }
  function fbm(x,y) {
    let sum=0, amp=.53;
    for(let i=0;i<5;i++){sum+=noise(x,y)*amp;x=x*2.07+13;y=y*2.07+7;amp*=.48}
    return sum;
  }
  const center=y=>.91-.68*y+.037*Math.sin(y*8);
  function resize(w,h) {
    if(w===width&&h===height)return;
    width=w;height=h;
    const tw=Math.min(1100,Math.round(w)), th=Math.round(tw*h/w);
    texture.width=tw;texture.height=th;
    const g=texture.getContext('2d'), frame=g.createImageData(tw,th);
    for(let y=0;y<th;y++)for(let x=0;x<tw;x++) {
      const u=x/tw,v=y/th,nx=u*7,ny=v*8;
      const warp=noise(nx*1.8,ny*1.8)-.5;
      const d=(u-center(v)+warp*.08)/(.045+v*.039);
      const envelope=Math.exp(-d*d*.65), halo=Math.exp(-d*d*.09);
      const n=fbm(nx*2.4+warp*2,ny*2.4), fine=noise(u*330,v*350);
      const ridges=Math.pow(Math.max(0,1-Math.abs(n-.48)*6),4);
      const dust=Math.pow(Math.max(0,n-.27),2)*envelope;
      const light=halo*5+envelope*ridges*(15+fine*19)+dust*(140+fine*75);
      const i=(y*tw+x)*4;
      frame.data[i]=3+light*.66;
      frame.data[i+1]=8+light*.86;
      frame.data[i+2]=12+light;
      frame.data[i+3]=255;
    }
    g.putImageData(frame,0,0);
    let seed=913;
    const random=()=>{seed=(seed*1664525+1013904223)>>>0;return seed/4294967296};
    for(let i=0;i<8200;i++) {
      const v=random(), gaussian=(random()+random()+random()-1.5);
      const u=i<900?random():center(v)+gaussian*(.05+v*.105);
      const r=i%29===0?1.1:.18+random()*.55;
      const a=(i<900?.12:.13)+Math.pow(random(),3)*.64;
      g.fillStyle=`rgba(209,230,242,${a})`;
      g.beginPath();g.arc(u*tw,v*th,r,0,Math.PI*2);g.fill();
    }
    // Long orbital curves give the small constellations a shared spatial scale.
    g.strokeStyle='rgba(158,187,204,.19)';g.lineWidth=.5;g.setLineDash([1,4]);
    [[.65,.35,.3,.17,-.63],[.45,.76,.36,.19,-.4]].forEach(([x,y,rx,ry,r])=>{
      g.beginPath();g.ellipse(x*tw,y*th,rx*tw,ry*th,r,0,Math.PI*2);g.stroke();
    });
    g.setLineDash([]);
    // Two quiet crescent forms, painted into the cached sky.
    [[.85,.4,.018],[.19,.82,.024]].forEach(([x,y,r])=>{
      const cx=x*tw,cy=y*th,radius=r*tw;
      const light=g.createRadialGradient(cx-radius*.48,cy-radius*.4,0,cx,cy,radius);
      light.addColorStop(0,'#7994a6');light.addColorStop(.48,'#304653');light.addColorStop(1,'#07111a');
      g.fillStyle=light;g.beginPath();g.arc(cx,cy,radius,0,Math.PI*2);g.fill();
      const shade=g.createRadialGradient(cx+radius*.48,cy+radius*.12,radius*.3,cx+radius*.48,cy+radius*.12,radius*1.38);
      shade.addColorStop(0,'rgba(2,7,11,1)');shade.addColorStop(.67,'rgba(2,7,11,.98)');shade.addColorStop(1,'rgba(2,7,11,0)');
      g.fillStyle=shade;g.beginPath();g.arc(cx,cy,radius,0,Math.PI*2);g.fill();
    });
  }
  function draw(ctx,time,w,h,pointer,still) {
    px+=((pointer.active?(pointer.x-.5)*10:0)-px)*.045;
    py+=((pointer.active?(pointer.y-.5)*7:0)-py)*.045;
    if(still){px=0;py=0;time=0}
    ctx.save();ctx.globalAlpha=1;ctx.globalCompositeOperation='source-over';
    const drift=still?0:Math.sin(time*.00006)*3;
    ctx.drawImage(texture,-12+px+drift,-12+py,w+24,h+24);
    ctx.globalCompositeOperation='screen';
    stars.forEach((s,i)=>{
      const z=(s.z+time*.000002)%1,x=(center(z)+s.b*(.014+z*.058))*w,y=z*h;
      const dx=x-pointer.x*w,dy=y-pointer.y*h,d=Math.hypot(dx,dy);
      const f=pointer.active&&!still?Math.max(0,1-d/145):0;
      const r=(i%11===0?1.2:.5)+f*.8;
      ctx.globalAlpha=.2+.35*(.5+.5*Math.sin(time*.001+s.phase))+f*.35;
      ctx.fillStyle='#deeff8';ctx.beginPath();ctx.arc(x+px+f*dx*.045,y+py+f*dy*.045,r,0,7);ctx.fill();
    });
    if(pointer.active&&!still){
      const x=pointer.x*w,y=pointer.y*h,light=ctx.createRadialGradient(x,y,0,x,y,160);
      light.addColorStop(0,'rgba(104,167,207,.1)');light.addColorStop(1,'rgba(104,167,207,0)');
      ctx.globalAlpha=1;ctx.fillStyle=light;ctx.fillRect(x-160,y-160,320,320);
    }
    ctx.restore();
  }
  return {resize,draw};
}

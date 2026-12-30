// Offline artwork generator. Run in a browser on a blank canvas, never on a visitor's device.
export function paint(canvas) {
  const size=1600;
  canvas.width=canvas.height=size;
  const c=canvas.getContext("2d");
  let seed=9017;
  const random=()=> (seed=seed*16807%2147483647)/2147483647;
  const normal=()=>random()+random()+random()+random()-2;
  c.fillStyle="#050916";
  c.fillRect(0,0,size,size);
  c.translate(800,800);
  c.globalCompositeOperation="lighter";
  function haze(x,y,r,color,alpha) {
    const g=c.createRadialGradient(x,y,0,x,y,r);
    g.addColorStop(0,color);g.addColorStop(1,"transparent");
    c.globalAlpha=alpha;c.fillStyle=g;c.fillRect(x-r,y-r,2*r,2*r);
  }
  for(let i=0;i<2900;i++){
    c.globalAlpha=random()**4*.7;c.fillStyle="#bfdcff";
    c.fillRect(random()*1600-800,random()*1600-800,1.7,1.7);
  }
  c.rotate(-.57);
  c.scale(1,.66);
  haze(0,0,790,"#314d9a",.35);
  for(let i=0;i<4200;i++){
    const r=random()**.84*720;
    const a=5.3*Math.log(1+r/200)+Math.PI*(i%2)+normal()*.31;
    const x=r*Math.cos(a),y=r*Math.sin(a);
    const hue=r<210?"#ffb16e":random()<.45?"#9863c6":"#427dca";
    haze(x,y,30+random()*110,hue,.012*(1-r/770));
    c.fillStyle=random()<.24?"#ffd498":"#9ecbff";
    for(let k=0;k<66;k++){
      const d=2+random()*55,s=.5+random()*2;
      c.globalAlpha=random()**3*(1-r/745)*.85;
      c.fillRect(x+normal()*d,y+normal()*d,s,s);
    }
  }
  for(let i=0;i<34000;i++){
    const r=random()**1.5*620,a=random()*6.283;
    c.globalAlpha=random()**3*.62*(1-r/620);c.fillStyle="#ffe0a8";
    c.fillRect(r*Math.cos(a),r*Math.sin(a),2,2);
  }
  haze(0,0,290,"#ff9951",.55);haze(0,0,118,"#ffd186",.96);
  haze(0,0,42,"#fff2dd",1);
  return canvas;
}

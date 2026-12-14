// Miami at dusk. The 840 x 220 drawing scales to Menyoo's 420 x 110 header.
const { Path2D } = require('@napi-rs/canvas');

module.exports = function sunset(c) {
  let seed = 1985;
  function random() {
    seed = (Math.imul(1664525, seed) + 1013904223) >>> 0;
    return seed / 4294967296;
  }
  const gradient = (y1, y2, stops) => {
    const g = c.createLinearGradient(0,y1,0,y2);
    for (const [at,col] of stops) g.addColorStop(at,col);
    return g;
  };
  function rect(x,y,w,h,col) {
    c.fillStyle = col;
    c.fillRect(x,y,w,h);
  }
  function shape(d,col) {
    c.fillStyle = col;
    c.fill(new Path2D(d));
  }
  function light(x,y,r,col) {
    const g = c.createRadialGradient(x,y,0,x,y,r);
    g.addColorStop(0,col);
    g.addColorStop(1,col.slice(0,7)+'00');
    rect(x-r,y-r,2*r,2*r,g);
  }
  function star(x,y,r,angle=0) {
    c.save();
    c.translate(x,y);
    c.rotate(angle);
    c.scale(r,r);
    shape('M0 -1.24 Q.08 -.1 .86 0 Q.08 .08 0 1.24 Q-.08 .08 -.86 0 Q-.08 -.1 0 -1.24','#fff4df');
    c.restore();
  }

  rect(0,0,840,220,gradient(0,170,[
    [0,'#21184d'],[0.23,'#63306e'],[0.54,'#d53e88'],[0.76,'#ff6979'],[1,'#ffb47c']
  ]));
  light(570,125,360,'#ff4f75bd');
  light(603,119,164,'#ffae65bf');
  light(226,68,260,'#4812599e');
  for (let i=0;i<90;i++) {
    const x=random()*840,y=random()*random()*98,r=.25+random()*.65;
    rect(x,y,r,r,'#fff4df98');
  }
  // Long, fine streaks of cirrus crossing the gradient.
  for(let i=0;i<48;i++){
    const y=39+random()*110,x=random()*980-120,h=random()*3+0.4,w=25+random()*180;
    shape('M'+x+' '+y+'q'+w*.55+' '+(-h*1.6)+' '+w+' '+(-h)+'q'+(-w*.5)+' '+(h*.2)+' '+(-w*.82)+' '+(h*1.3)+'Z',i%4?'#ffe5a11a':'#75175e22');
  }
  const sx=587,sy=118,sr=87;
  c.save();
  c.beginPath(); c.arc(sx,sy,sr,0,Math.PI*2); c.clip();
  const sun=gradient(32,165,[[0,'#fff6b6'],[.46,'#ffcc78'],[.84,'#ff8466'],[1,'#ff5377']]);
  let y=30;
  for(const height of [60,14,11,9,8,6,5,4,3]){
    rect(488,y,200,height,sun);
    y+=height+1+(y-30)/30;
  }
  c.restore();

  // Two layers of waterfront hotels, with staggered spires and lit balconies.
  function skyline(x0,x1,horizon,ink,scale,windows) {
    let x=x0;
    while(x<x1) {
      const w=(7+random()*21)*scale;
      const roof=horizon-(8+Math.pow(random(),2)*51)*scale;
      rect(x,roof,w,horizon-roof+1,ink);
      if(random()<.72) rect(x+w*.18,roof-4*scale,w*.66,5*scale,ink);
      if(random()<.34) rect(x+w*.4,roof-13*scale,1*scale,14*scale,ink);
      if(windows) {
        rect(x,roof,w*.12,horizon-roof,'#af437144');
        for(let j=roof+4;j<horizon-2;j+=4) {
          for(let k=x+2;k<x+w-1.9;k+=3.4) if(random()<.34)
            rect(k,j,1.5,1.1,random()<.72?'#ff8e92ac':'#ffd491cb');
        }
      }
      x+=w+random()*2*scale;
    }
  }
  skyline(-5,849,167,'#81306788',.7,false);
  skyline(-4,498,166,'#481e58',.92,true);
  skyline(620,846,166,'#481e58',1.1,true);
  skyline(481,629,167,'#602759',.48,true);
  shape('M635 167 V106 H640 V101 H644 V87 H646 V101 H653 V106 H658 V167 M661 167 V122 L683 114 V167 M699 167 V88 H704 V82 H718 V88 H723 V167 Z','#261942');
  for(let j=111;j<165;j+=4.1) {
    rect(637,j,18,1.15,j%3>1?'#ff898cb0':'#b65587a6');
    rect(663,j+13,17,1.1,'#f4788077');
    rect(700,j-18,20,1.2,'#ffa48a98');
  }
  skyline(-4,486,168,'#1c163d',.53,true);
  skyline(665,841,168,'#1c163d',.54,true);
  rect(0,166,840,54,gradient(166,220,[[0,'#fc6886'],[.24,'#b73573'],[.66,'#52215e'],[1,'#1d1643']]));
  rect(0,166,840,1.6,'#45173c');
  for(let i=0;i<500;i++){
    const x=random()*840,y=169+random()*52;
    rect(x,y,2+random()*48,.3+random()*1.2,random()<.6?'#200e4144':'#ff89982e');
  }
  for(let i=0;i<126;i++) {
    const y=168+random()*47,w=1+random()*29;
    const x=581+(random()-.5)*(28+(y-168)*2.1)-w*.5;
    rect(x,y,w,.45+random()*1.15,y<182?'#ffeb98bd':'#ffa29693');
  }
  // Curve a spine and paired, tapering leaflets for each palm frond.
  function palm(x,y,size,lean,ink) {
    c.save(); c.translate(x,y); c.scale(size,size);
    shape('M-3 0 Q'+(lean*.24)+' 90 '+(lean-9)+' 235 h20 Q'+(lean*.24+6)+' 90 3 0Z',ink);
    for(let i=0;i<14;i++){
      const side=i%2?1:-1, tilt=-1.05+Math.floor(i/2)*.34+random()*.21;
      const length=(i<4?66:92)*(random()*.4+.73);
      const fall=(i<4?.52:.39)+random()*.19;
      c.save(); c.scale(side,1); c.rotate(tilt); c.scale(length,length);
      shape('M0 0 Q.56 -.3 1 '+fall+' Q.54 -.25 0 .039Z',ink);
      for(let j=0;j<26;j++){
        const t=.025+j*.0365;
        if(random()<.08) continue;
        const u=1.12*t*(1-t)+t*t, v=-.56*t*(1-t)+fall*t*t;
        const h=(.10+.18*Math.sin(t*Math.PI))*(1.24-t*.69)*(.58+random()*.64);
        const dx=.04+t*.11+random()*.035;
        const tip=v+h;
        shape('M'+u+' '+v+' q'+dx*.54+' .01 '+dx+' '+h+' Q'+(u+.04)+' '+(tip-.12*h)+' '+(u-.014)+' '+(v+.005)+'Z',ink);
        shape('M'+u+' '+v+' q.06 -.05 '+(dx*1.3)+' '+(h*.24-.055)+' q-.06 -.035 '+(-dx*1.31)+' .034Z',ink);
      }
      c.restore();
    }
    c.restore();
  }
  palm(159,143,.41,-42,'#30163f');
  palm(741,123,.54,55,'#2b163d');
  palm(89,91,.82,-65,'#14132e');
  palm(15,15,1.29,-91,'#0e1128');
  palm(784,16,1.34,83,'#10102b');
  palm(832,99,.95,-42,'#10102b');
  shape('M0 175 Q69 169 146 202 T367 221 H0 Z M840 143 Q814 158 801 171 Q772 190 736 191 L628 220 H840Z','#0d1028');
  for(let i=0;i<106;i++){
    const left=i%2,x=left?random()*136:748+random()*92, y=left?181+x*.21:206-(x-748)*.37;
    const w=random()*23-11,h=4+random()*22;
    shape('M'+x+' '+y+' q-2 -9 '+w+' '+(-h)+' l'+(4-w)+' '+(h+8)+'Z','#0d1028');
  }

  // A single brushed title, leaving the right edge clear for the search control.
  c.save();
  c.translate(188,146); c.rotate(-.105);
  c.font='148px "Sunset Ink"';
  c.lineJoin='round';
  const word='Menyoo';
  c.strokeStyle='#271333'; c.lineWidth=7; c.strokeText(word,1,5);
  c.strokeStyle='#ff237a'; c.lineWidth=3; c.strokeText(word,0,3);
  c.fillStyle=gradient(-92,20,[[0,'#fffbe4'],[.61,'#fff5da'],[1,'#ffac8e']]);
  c.fillText(word,0,0);
  shape('M-18 23 Q70 3 170 14 L159 21 Q93 15 -18 23 M228 18 Q343 3 427 21 Q359 14 229 25Z','#ff427c');
  shape('M-20 20 Q79 4 171 11 L163 16 Q83 10 -20 20 M233 15 Q340 1 429 19 Q338 9 230 19Z','#ffddaa');
  c.restore();
  star(167,51,6,-.1);star(468,39,6,.2);star(479,27,2.5,.2);star(579,87,4,.1);
  star(345,24,2.6,.15);star(277,185,3.7,-.2);star(565,181,3.5);
};

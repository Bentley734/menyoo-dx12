// Rebuild just the theme. No interaction with the game or any installed files.
const { createCanvas, GlobalFonts } = require('@napi-rs/canvas');
const fs = require('node:fs');
const path = require('node:path');
const sunset = require('./sunset.cjs');
const { slots, drawIcon } = require('./icons.cjs');
const theme = require('../theme.json');

const file = p => path.join(__dirname,'..',p);
const write = (name, canvas) => {
  fs.mkdirSync(path.dirname(file(name)), { recursive: true });
  fs.writeFileSync(file(name),canvas.toBuffer('image/png'));
};
if (!GlobalFonts.registerFromPath(file('art/MrDafoe-Regular.ttf'),'Sunset Ink') ||
    !GlobalFonts.registerFromPath(file('assets/Fonts/Outfit-Medium.ttf'),'Sunset UI')) {
  throw new Error('Both fonts from the theme folder are required.');
}

function art(w,h,scale,render) {
  const canvas = createCanvas(w*scale,h*scale);
  const ctx = canvas.getContext('2d');
  ctx.scale(scale,scale);
  render(ctx);
  return canvas;
}

const banner = art(840,220,2,sunset);
write('assets/Headers/MiamiSunset.png',banner);
const icons = {};
for(const name of Object.keys(slots)) {
  icons[name]=art(24,24,4,c=>drawIcon(c,name));
  write('assets/icons/'+name+'.png',icons[name]);
}

const channel = (id,k) => Number(theme.colours[id+'_'+k] ?? 255);
const color = id => '#'+Array.from('RGBA', k => channel(id,k).toString(16).padStart(2,'0')).join('');
function luminance(id) {
  const values = [...'RGB'].map(k=>channel(id,k)/255)
    .map(v=>v<=0.04045 ? v/12.92 : Math.pow((v+.055)/1.055,2.4));
  return values[0]*.2126 + values[1]*.7152 + values[2]*.0722;
}
for(const [light,dark] of [['optiontext','BG'],['selectionhi','selectedtext'],['titlebox','optioncount']]){
  const ratio=(luminance(light)+.05)/(luminance(dark)+.05);
  if (ratio<4.5) throw Error('Insufficient text contrast for '+light);
  console.log(light+' / '+dark+' (opaque RGB): '+ratio.toFixed(1)+':1');
}

// Illustration of the in-game theme, with sample rows rather than a game capture.
function preview(c) {
  const w=560,h=696;
  const backdrop=c.createLinearGradient(80,0,w,h);
  backdrop.addColorStop(0,'#311b50');
  backdrop.addColorStop(.45,'#140f30');
  backdrop.addColorStop(1,'#10132b');
  c.fillStyle=backdrop;
  c.fillRect(0,0,w,h);
  function glow(x,y,r,hue) {
    const g=c.createRadialGradient(x,y,0,x,y,r);
    g.addColorStop(0,hue+'8c'); g.addColorStop(1,hue+'00');
    c.fillStyle=g;
    c.fillRect(0,0,w,h);
  }
  glow(490,117,315,'#f45a78');
  glow(-9,498,290,'#ac257a');
  glow(530,665,315,'#443588');
  c.translate(70,43);
  const panel = (x,y,width,height,radius) => {
    c.beginPath(); c.roundRect(x,y,width,height,radius);
  };
  const label = (t,x,y,size,ink,align='left') => {
    c.fillStyle=color(ink); c.font=size+'px "Sunset UI"';
    c.textAlign=align; c.textBaseline='middle'; c.fillText(t,x,y);
  };
  const icon=(name,x,y,size=23)=> c.drawImage(icons[name],x-size/2,y-size/2,size,size);
  panel(0,0,420,610,15);
  c.shadowBlur=78;c.shadowOffsetY=24;c.shadowColor='#00001eaa';
  c.fillStyle=color('BG'); c.fill();
  c.shadowColor='transparent';
  c.strokeStyle='#ff86b786';c.lineWidth=1.5;c.stroke();
  c.clip();
  c.drawImage(banner,0,0,420,110);
  panel(373,12,34,34,10);c.fillStyle='#111029cf';c.fill();
  icon('search',390,29,21);
  const rows=[
    ['player','Player Options'], ['vehicle','Vehicle Options'],
    ['teleport','Teleport Options'], ['wardrobe','Wardrobe'],
    ['world','World Options'], ['time','Time Options'],
    ['spooner','Object Spooner'], ['plugins','Plugins'],
    ['misc','Misc Options'], ['settings','Settings']
  ];
  const highlight=1;
  for(const [i,[slot,title]] of rows.entries()){
    const cy=138+i*45;
    const selected=i===highlight;
    if(selected){
      panel(9,cy-20,402,40,8); c.fillStyle=color('selectionhi'); c.fill();
    }
    icon(slot,34,cy);
    label(title,58,cy+.2,19,selected?'selectedtext':'optiontext');
    c.lineWidth=2.1; c.lineCap='round'; c.lineJoin='round';
    c.strokeStyle=color(selected?'selectedtext':'accent');
    c.beginPath();c.moveTo(385,cy-4.6);c.lineTo(390,cy);c.lineTo(385,cy+4.6);c.stroke();
  }
  const bar=c.createLinearGradient(0,565,420,605);
  bar.addColorStop(0,color('titlebox'));bar.addColorStop(1,color('selectionhi'));
  c.fillStyle=bar;c.fillRect(0,570,420,40);
  label('MENYOO DX12',20,590,14,'optioncount');
  label((highlight+1)+' / '+rows.length,400,590,15,'optioncount','right');
}
write('Preview.png',art(560,696,2,preview));
console.log('Built the 1680 x 440 header, '+Object.keys(icons).length+' icons and the preview.');

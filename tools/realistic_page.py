"""Builds public/realistic/index.html: the realistic tour in the website's own look (same frame, fonts and colors as the CAD view).

Inputs kept beside this script's output: the 23 view records (name, start direction, thumbnail) in tools/realistic_views.json,
the room pictures in public/realistic/pano and /sheets, and public/realistic/electronics.json (see electronics_build.py).
Run:  python3 tools/realistic_page.py
"""
import json
import os

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
VIEWS = json.load(open(os.path.join(ROOT, "tools", "realistic_views.json"), encoding="utf-8"))

TEMPLATE = r"""<!DOCTYPE html>
<html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover"><title>Aether · realistic view</title>
<style>
@font-face{font-family:"Space Grotesk";font-weight:500;font-display:swap;src:url(fonts/space-grotesk-latin-500-normal.woff2) format("woff2")}
@font-face{font-family:"Space Grotesk";font-weight:700;font-display:swap;src:url(fonts/space-grotesk-latin-700-normal.woff2) format("woff2")}
@font-face{font-family:"Inter Tight";font-weight:500;font-display:swap;src:url(fonts/inter-tight-latin-500-normal.woff2) format("woff2")}
@font-face{font-family:"Inter Tight";font-weight:600;font-display:swap;src:url(fonts/inter-tight-latin-600-normal.woff2) format("woff2")}
@font-face{font-family:"IBM Plex Mono";font-weight:400;font-display:swap;src:url(fonts/ibm-plex-mono-latin-400-normal.woff2) format("woff2")}
/* the site's tokens (app/globals.css) */
:root{--bg:#07040f;--panel:#110a20;--panel-2:#1a102e;--line:rgba(214,190,255,.13);--line-strong:rgba(214,190,255,.3);--text:#f1f4f8;--muted:#a59bbd;--accent:#d9a6ff;--aurora:#62e3b3;
--galaxy:linear-gradient(92deg,#ff8fe0 0%,#c79bff 55%,#8fb6ff 100%);--radius:20px;--head:"Space Grotesk","Inter Tight",Helvetica,Arial,sans-serif;--body:"Inter Tight",system-ui,-apple-system,"Segoe UI",Roboto,Helvetica,Arial,sans-serif;--mono:"IBM Plex Mono",ui-monospace,Menlo,Consolas,monospace;color-scheme:dark}
*{box-sizing:border-box}html,body{height:100%}
body{margin:0;background:transparent;color:var(--text);font:500 16px/1.55 var(--body);-webkit-font-smoothing:antialiased;overflow:hidden}
button{font:inherit;color:inherit;cursor:pointer}button:focus-visible{outline:2px solid var(--accent);outline-offset:2px}
.x{height:100%;display:grid;grid-template-columns:minmax(0,1.55fr) minmax(0,1fr);border:1px solid var(--line);border-radius:var(--radius);overflow:hidden;background:#0c0718}
.x.live{grid-template-columns:1fr}.x.live .panel{display:none}
.stage{position:relative;min-height:0;overflow:hidden;background:radial-gradient(90% 80% at 50% 40%,#22143c 0%,#0c0718 70%)}
canvas{position:absolute;inset:0;width:100%;height:100%;display:block;touch-action:none;cursor:grab}canvas:active{cursor:grabbing}
#photoFrame,#model{position:absolute;inset:0}#photoFrame{display:flex;align-items:center;justify-content:center;padding:48px 14px 64px;background:radial-gradient(90% 80% at 50% 40%,#22143c 0%,#0c0718 70%)}
#photoFrame[hidden],#model[hidden],[hidden]{display:none!important}
#photoPanel{width:min(100%,calc((100vh - 126px)*1.7778));aspect-ratio:16/9;flex:none;border-radius:14px;overflow:hidden;background-repeat:no-repeat;background-size:202% 202%;border:1px solid var(--line)}
#model iframe{border:0;width:100%;height:100%;display:block}
.tag{position:absolute;top:14px;left:14px;font:400 .66rem var(--mono);letter-spacing:.08em;text-transform:uppercase;color:#fff;background:rgba(9,5,20,.82);border:1px solid var(--line-strong);border-radius:999px;padding:4px 10px;pointer-events:none}
.msg{position:absolute;inset:0;display:grid;place-items:center;margin:0;color:var(--muted);pointer-events:none}
.bar{position:absolute;z-index:3;left:14px;right:14px;bottom:14px;display:flex;flex-wrap:wrap;gap:8px;justify-content:space-between;pointer-events:none}
.seg{display:flex;pointer-events:auto;padding:3px;border:1px solid var(--line-strong);border-radius:999px;background:rgba(9,5,20,.8);backdrop-filter:blur(10px);-webkit-backdrop-filter:blur(10px)}
.seg button{font:600 .8rem var(--head);color:var(--muted);background:none;border:0;border-radius:999px;padding:7px 13px;min-width:34px;transition:color .2s,background-color .2s}
.seg button:hover{color:#fff}.seg button[aria-pressed="true"]{color:#07040f;background:#fff}
.prog{position:absolute;left:0;bottom:0;height:2px;width:var(--pr,0%);background:var(--galaxy);transition:width .4s}
#spots{position:absolute;inset:0;pointer-events:none;overflow:hidden}
#spots button{position:absolute;left:0;top:0;width:24px;height:24px;margin:-12px 0 0 -12px;padding:0;border-radius:50%;border:2px solid #07040f;color:#07040f;font:700 .68rem var(--mono);pointer-events:auto;box-shadow:0 0 0 2px rgba(255,255,255,.55),0 2px 10px rgba(0,0,0,.6)}
#spots button.on{box-shadow:0 0 0 3px #fff,0 0 18px 4px rgba(255,255,255,.55)}
.have{background:#62e3b3}.plan{background:#ffc46b}.idea{background:#c9c4d8}
.panel{border-left:1px solid var(--line);background:var(--panel);padding:22px;min-width:0;overflow-y:auto}
.label{display:block;font:400 .68rem var(--mono);letter-spacing:.08em;text-transform:uppercase;color:var(--muted);margin:0 0 4px}
h3{margin:0 0 4px;font:700 1.7rem/1.05 var(--head);letter-spacing:-.035em}
.panel p{margin:0 0 14px}.lead{font-size:1.02rem}.note{font-size:.85rem;color:var(--muted)}
.row{display:flex;flex-wrap:wrap;gap:8px;align-items:center;margin:0 0 12px}
.pill{font:600 .78rem var(--head);color:var(--text);background:var(--panel-2);border:1px solid var(--line);border-radius:999px;padding:6px 12px}
.pill:hover{border-color:var(--accent);color:var(--accent)}.pill[aria-pressed="true"]{border-color:var(--aurora);color:var(--aurora)}
.part-list{list-style:none;margin:8px 0 12px;padding:0;display:grid;gap:6px}
.part-list>li{border:1px solid var(--line);border-radius:12px;background:rgba(255,255,255,.02)}
.part-list>li.on{border-color:var(--line-strong);background:rgba(255,255,255,.05)}
.hd{display:grid;grid-template-columns:auto minmax(0,1fr) auto;align-items:center;gap:10px;width:100%;text-align:left;background:none;border:0;padding:9px 10px}
.hd .n{display:grid;place-items:center;width:22px;height:22px;border-radius:50%;font:700 .66rem var(--mono);color:#07040f}
.nm{display:grid;gap:2px;min-width:0}.nm strong{font-weight:600}.nm span{font:400 .68rem var(--mono);letter-spacing:.06em;text-transform:uppercase;color:var(--muted)}
.st{font:400 .66rem var(--mono);letter-spacing:.08em;text-transform:uppercase;white-space:nowrap}
.st:before{content:"";display:inline-block;width:6px;height:6px;border-radius:50%;margin-right:7px;border:1px solid var(--accent);vertical-align:1px}.st.solid:before{background:var(--accent)}
dl{margin:0;padding:2px 12px 12px 42px}dt{font:400 .66rem var(--mono);letter-spacing:.08em;text-transform:uppercase;color:var(--muted);margin-top:9px}dd{margin:3px 0 0;font-size:.9rem;line-height:1.5}
.views{display:grid;grid-template-columns:repeat(auto-fill,minmax(132px,1fr));gap:8px;margin:8px 0 14px}
.views button{display:grid;gap:6px;text-align:left;font-size:.84rem;line-height:1.25;color:#b4bcc8;background:var(--panel-2);border:1px solid var(--line);border-radius:14px;padding:7px 7px 9px}
.views button:hover{border-color:var(--line-strong);color:#fff}.views button.on{border-color:var(--accent);color:#fff}
.views img{width:100%;aspect-ratio:16/9;object-fit:cover;border-radius:9px;display:block}
.views small{font:400 .6rem var(--mono);letter-spacing:.08em;text-transform:uppercase;color:var(--muted)}
@media(max-width:760px){body{overflow:auto}.x{display:block;height:auto}.stage{aspect-ratio:1/1}.x.live .stage{aspect-ratio:auto;height:92vh}.panel{border-left:0;border-top:1px solid var(--line)}dl{padding-left:12px}.seg button{padding:7px 10px;font-size:.74rem}}
@media(prefers-reduced-motion:reduce){.prog{transition:none}}
</style>
<div class="x" id="x">
 <div class="stage" id="stage">
  <canvas id="cv" aria-label="360 degree view of a room. Drag to look around."></canvas>
  <div id="photoFrame" hidden><div id="photoPanel" role="img" aria-label="Photo concept illustration"></div></div>
  <div id="model" hidden></div>
  <div id="spots"></div>
  <span class="tag" id="tag"></span>
  <p class="msg" id="loading">Opening the view…</p>
  <div class="bar">
   <div class="seg" role="group" aria-label="Kind of view"><button id="mPano" aria-pressed="true">360° view</button><button id="mLive" aria-pressed="false">Live 3D</button><button id="mPhoto" aria-pressed="false">Photo concept</button></div>
   <div class="seg" role="group" aria-label="Move between views"><button id="prev" aria-label="Previous view">←</button><button id="play">Play tour</button><button id="next" aria-label="Next view">→</button></div>
   <div class="seg" id="zoom" role="group" aria-label="Zoom"><button id="more" aria-label="Zoom in">+</button><button id="less" aria-label="Zoom out">−</button><button id="reset">Reset</button></div>
  </div>
  <div class="prog" id="prog"></div>
 </div>
 <div class="panel" id="panel"></div>
</div>
<script>
const data=__DATA__;
const sheets=["sheets/sheet0.jpg","sheets/sheet1.jpg","sheets/sheet2.jpg","sheets/sheet3.jpg","sheets/sheet4.jpg","sheets/sheet5.jpg"];
const sheetMap=[[0,6,14,17],[1,2,3,4],[5,7,8,9],[10,11,12,13],[15,16,18,19],[20,21,22,23]];
const $=id=>document.getElementById(id),c=$('cv'),ctx=c.getContext('2d',{alpha:false}),PI=Math.PI,clamp=(v,a,b)=>Math.min(b,Math.max(a,v));
const esc=t=>String(t).replace(/[&<>"]/g,m=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[m]));
let cur=0,src=null,sw=0,sh=0,ang=0,tilt=0,lens=1,auto=false,token=0,started=0,last=0,pending=false,timer=0,px=new Map(),loaded=false;
let mode='pano',roof=false,slideTimer=0,E=null,markers=true,pick=null;
const cls=s=>s=='On hand'?'have':s=='Planned'?'plan':'idea';
function validElectronics(d){return d&&typeof d=='object'&&d.parts&&Array.isArray(d.placements)&&d.panoRooms&&d.eyes}
function hereParts(){if(!E)return[];const rooms=E.panoRooms[String(data[cur].id)]||[];return E.placements.filter(p=>rooms.includes(p.room)&&E.parts[p.part])}

/* ---- the panel beside the view: what you are looking at, its electronics, and every view ---- */
function drawPanel(){
 const a=data[cur],n=String(cur+1).padStart(2,'0'),list=hereParts(),hasSpots=list.some(p=>Array.isArray(p.pos));
 let h='<span class="label">'+esc(a.section)+' · view '+n+' of '+data.length+'</span><h3>'+esc(roof&&mode=='photo'?'Glazed roof':a.name)+'</h3>';
 h+='<p class="lead">'+esc(a.text)+'</p>';
 if(mode=='photo')h+='<p class="note">Photo concepts are illustrations based on this view. Details, signs and fittings can differ from the model.</p>'+(a.id>=21?'<div class="row"><button class="pill" id="roofBtn">'+(roof?'Back to the outside view':'See the roof')+'</button></div>':'');
 h+='<span class="label">Electronics here · where each part goes and what it checks</span>';
 if(!E)h+='<p class="note">The electronics list is loading…</p>';
 else if(!list.length)h+='<p class="note">No electronics are planned here.</p>';
 else{
  if(hasSpots)h+='<div class="row"><button class="pill" id="markBtn" aria-pressed="'+markers+'">Markers '+(markers?'on':'off')+'</button><span class="note" style="margin:0">'+(mode=='pano'?'Drag the view to find them.':'Markers show in the 360° view.')+'</span></div>';
  h+='<ol class="part-list">';
  list.forEach((p,i)=>{const part=E.parts[p.part],open=p.id==pick;
   h+='<li class="'+(open?'on':'')+'"><button class="hd" data-id="'+esc(p.id)+'" aria-expanded="'+open+'"><span class="n '+cls(part.status)+'">'+(i+1)+'</span><span class="nm"><strong>'+esc(part.name)+'</strong><span>'+esc(p.where)+'</span></span><span class="st'+(part.status=='On hand'?' solid':'')+'">'+esc(part.status)+'</span></button>';
   if(open)h+='<dl><dt>What it does</dt><dd>'+esc(p.does)+'</dd><dt>What it checks</dt><dd>'+esc(p.checks)+'</dd><dt>How the agent uses it</dt><dd>'+esc(p.agent)+'</dd><dt>On the model</dt><dd>'+esc(p.model)+'</dd></dl>';
   h+='</li>'});
  h+='</ol><p class="note">'+esc(E.note||'')+' Green is on hand, amber is planned, gray is an idea.</p>';
 }
 h+='<span class="label">All '+data.length+' views</span><div class="views">';
 data.forEach((v,i)=>{h+='<button data-go="'+i+'" class="'+(i==cur?'on':'')+'"><img alt="" loading="lazy" src="'+v.thumb+'"><span><small>'+String(i+1).padStart(2,'0')+' · '+esc(v.section)+'</small><br>'+esc(v.name)+'</span></button>'});
 h+='</div><p class="note">Design study. The 360° views have pre-rendered lighting and fixed positions. Screens, equipment and the lunar landscape are illustrative. Not validated for construction or printing.</p>';
 const keep=$('panel').scrollTop;$('panel').innerHTML=h;$('panel').scrollTop=keep;
 $('panel').querySelectorAll('.hd').forEach(b=>b.onclick=()=>{pick=pick==b.dataset.id?null:b.dataset.id;drawPanel();drawSpots()});
 $('panel').querySelectorAll('[data-go]').forEach(b=>b.onclick=()=>{$('panel').scrollTop=0;if(mode=='live')setMode('pano');go(+b.dataset.go)});
 if($('markBtn'))$('markBtn').onclick=()=>{markers=!markers;drawPanel();drawSpots()};
 if($('roofBtn'))$('roofBtn').onclick=()=>{roof=!roof;showPhoto();drawPanel()};
}
function drawSpots(){
 const box=$('spots');if(!markers||!E||mode!='pano'||!loaded){box.replaceChildren();return}
 const eye=E.eyes[String(data[cur].id)],list=hereParts();if(!eye){box.replaceChildren();return}
 const asp=c.clientWidth/c.clientHeight,f=lens*Math.min(1,asp*1.03),ct=Math.cos(tilt),st=Math.sin(tilt);
 if(box.children.length!=list.length||box.dataset.v!=cur){box.replaceChildren(...list.map((p,i)=>{const b=document.createElement('button');b.textContent=i+1;b.title=E.parts[p.part].name;b.setAttribute('aria-label',E.parts[p.part].name+': '+p.where);b.onclick=()=>{pick=pick==p.id?null:p.id;drawPanel();drawSpots()};return b}));box.dataset.v=cur}
 list.forEach((p,i)=>{const b=box.children[i];b.className=cls(E.parts[p.part].status)+(p.id==pick?' on':'');
  if(!Array.isArray(p.pos)){b.style.display='none';return}
  const dx=p.pos[0]-eye[0],dy=p.pos[1]-eye[1],dz=p.pos[2]-eye[2],a=Math.atan2(dy,dx)+PI/2-ang,e=Math.atan2(dz,Math.hypot(dx,dy));
  const R=Math.cos(e)*Math.sin(a),F=Math.cos(e)*Math.cos(a),U=Math.sin(e),fw=F*ct+U*st,q=-F*st+U*ct;
  if(fw<.08){b.style.display='none';return}
  const sx=.5+R/fw/(2*f),sy=.5-q/fw*asp/(2*f);
  if(sx<.02||sx>.98||sy<.03||sy>.9){b.style.display='none';return}
  b.style.display='';b.style.transform='translate('+(sx*c.clientWidth).toFixed(1)+'px,'+(sy*c.clientHeight).toFixed(1)+'px)'})
}

/* ---- kinds of view ---- */
function showPhoto(){
 const n=roof?23:data[cur].id,k=sheetMap.findIndex(x=>x.includes(n)),j=sheetMap[k].indexOf(n),b=$('photoPanel');
 b.style.backgroundImage='url("'+sheets[k]+'")';b.style.backgroundPosition=(j%2?'99.6%':'0.4%')+' '+(j>1?'99.6%':'0.4%')
}
function setMode(m){
 pause();mode=m;roof=false;
 for(const [id,k] of [['mPano','pano'],['mLive','live'],['mPhoto','photo']])$(id).setAttribute('aria-pressed',String(mode==k));
 $('x').classList.toggle('live',mode=='live');$('photoFrame').hidden=mode!='photo';$('model').hidden=mode!='live';
 $('zoom').hidden=mode!='pano';$('prev').hidden=$('next').hidden=$('play').hidden=mode=='live';$('tag').hidden=mode=='live';
 if(mode=='live'){const fr=document.createElement('iframe');fr.title='Free 3D walk through the habitat';fr.allowFullscreen=true;fr.src='live.html';$('model').replaceChildren(fr)}else $('model').replaceChildren();
 if(mode=='photo')showPhoto();
 label();drawPanel();drawSpots();if(mode=='pano')requestAnimationFrame(()=>paint(false))
}
function label(){$('tag').textContent=mode=='photo'?'Photo concept · illustration':'360° view · drag to look around';$('play').textContent=auto?'Pause':(mode=='photo'?'Play slides':'Play tour')}
function pause(){clearTimeout(slideTimer);auto=false;label()}
function go(i,run=false){
 roof=false;cur=(i+data.length)%data.length;const item=data[cur],num=++token;pause();loaded=false;pick=null;$('loading').hidden=false;$('loading').textContent='Opening the view…';
 $('prog').style.setProperty('--pr',((cur+1)/data.length*100)+'%');drawPanel();$('spots').replaceChildren();if(mode=='photo')showPhoto();
 const im=new Image;
 im.onload=()=>{if(num!=token)return;
  const off=document.createElement('canvas');sw=off.width=im.width;sh=off.height=im.height;const g=off.getContext('2d');g.drawImage(im,0,0);src=g.getImageData(0,0,sw,sh).data;off.width=off.height=1;
  ang=item.yaw;tilt=item.pitch;lens=item.zoom;auto=run;started=performance.now();loaded=true;$('loading').hidden=true;label();
  if(mode=='photo'){if(auto)slideTimer=setTimeout(()=>{if(cur==data.length-1)pause();else go(cur+1,true)},4800)}
  else if(mode=='pano'){if(auto)requestAnimationFrame(loop);else paint(false)}
 };
 im.onerror=()=>{if(num==token)$('loading').textContent='This view could not load. Try another one.'};im.src=item.pano
}
function paint(fast){
 if(!src||mode!='pano')return;
 const asp=c.clientWidth/c.clientHeight,scale=Math.min(devicePixelRatio||1,Math.sqrt((fast?375000:2000000)/Math.max(1,c.clientWidth*c.clientHeight)));
 const w=Math.max(2,Math.floor(c.clientWidth*scale)),h=Math.max(2,Math.floor(c.clientHeight*scale));
 if(c.width!==w||c.height!==h){c.width=w;c.height=h}
 const out=ctx.createImageData(w,h),dst=out.data,ct=Math.cos(tilt),st=Math.sin(tilt),f=lens*Math.min(1,asp*1.03),dx=2*f/w,center=ang/(PI*2)+.5,bx=sw/(PI*2),by=sh/PI,mid=(center-Math.floor(center))*sw-.5;
 let z=0;
 for(let j=0;j<h;j++){const q=(h-2*j-1)*f/w,forward=ct-q*st,up=st+q*ct,ff=forward*forward;
  for(let i=0;i<w;i++){const u=dx*(i+.5-w*.5);let x=mid+bx*Math.atan2(u,forward),y=sh*.5-.5-by*Math.atan2(up,Math.sqrt(ff+u*u));
   if(x<0)x+=sw;else if(x>=sw)x-=sw;y=Math.max(0,Math.min(sh-1.001,y));const a=x|0,b=y|0,o=4*(b*sw+a),t=a==sw-1?o+4-4*sw:o+4;
   if(fast){dst[z++]=src[o];dst[z++]=src[o+1];dst[z++]=src[o+2];dst[z++]=255;continue}
   const ex=x-a,ey=y-b,h1=(1-ex)*(1-ey),h2=ex*(1-ey),h3=(1-ex)*ey,h4=ex*ey;
   for(let k=0;k<3;k++)dst[z++]=src[o+k]*h1+src[t+k]*h2+src[o+k+sw*4]*h3+src[t+k+sw*4]*h4;
   dst[z++]=255}}
 ctx.putImageData(out,0,0);drawSpots()
}
function redraw(){if(!pending){pending=true;requestAnimationFrame(()=>{pending=false;paint(true)})}clearTimeout(timer);timer=setTimeout(()=>paint(false),160)}
function loop(t){if(!auto||mode!='pano'||!loaded)return;const q=(t-started)/6900;if(q>=1){if(cur==data.length-1){pause();paint(false)}else go(cur+1,true);return}
 if(t-last>31){const a=data[cur],r=q*q*(3-2*q);ang=a.yaw+a.pan*(r-.5);tilt=a.pitch+.048*(r-.5);lens=a.zoom*(1.07-.14*r);paint(true);last=t}requestAnimationFrame(loop)}
function mag(v){pause();lens=clamp(lens*v,.32,1.41);redraw()}
c.addEventListener('wheel',e=>{if(!(e.ctrlKey||e.metaKey))return;e.preventDefault();mag(Math.exp(e.deltaY*.0011))},{passive:false}); // plain wheel scrolls the page, like the CAD view
c.onpointerdown=e=>{pause();c.setPointerCapture(e.pointerId);px.set(e.pointerId,[e.clientX,e.clientY])};
c.onpointerup=c.onpointercancel=c.onlostpointercapture=e=>{px.delete(e.pointerId);redraw()};
c.onpointermove=e=>{const a=px.get(e.pointerId);if(!a)return;const x=e.clientX,y=e.clientY;
 if(px.size==1){ang-=(x-a[0])*lens*1.74/Math.max(350,c.clientWidth);tilt=clamp(tilt+(y-a[1])*lens*1.74/Math.max(350,c.clientWidth),-1.561,1.561)}
 else for(const [id,p] of px)if(id!=e.pointerId)mag(Math.hypot(a[0]-p[0],a[1]-p[1])/Math.max(1,Math.hypot(x-p[0],y-p[1])));
 px.set(e.pointerId,[x,y]);redraw()};
$('prev').onclick=()=>go(cur-1);$('next').onclick=()=>go(cur+1);
$('more').onclick=()=>mag(.84);$('less').onclick=()=>mag(1.18);
$('reset').onclick=()=>{pause();ang=data[cur].yaw;tilt=data[cur].pitch;lens=data[cur].zoom;paint(false)};
$('play').onclick=()=>{if(auto){pause();paint(false)}else go(cur==data.length-1?0:cur,true)};
$('mPano').onclick=()=>setMode('pano');$('mLive').onclick=()=>setMode('live');$('mPhoto').onclick=()=>setMode('photo');
addEventListener('resize',redraw);
addEventListener('keydown',e=>{if(mode=='live')return;if(e.key=='ArrowLeft')go(cur-1);if(e.key=='ArrowRight')go(cur+1)});
fetch('electronics.json').then(r=>r.ok?r.json():Promise.reject(Error('HTTP '+r.status))).then(d=>{if(!validElectronics(d))throw Error('unexpected shape');E=d;drawPanel();drawSpots()}).catch(err=>{console.error('electronics.json',err)});
label();go(0);
</script></html>
"""

LIVE_OVERRIDE = """
/* site look for the free 3D walk (added for the AETHER site) */
@font-face{font-family:"Space Grotesk";font-weight:500;src:url(fonts/space-grotesk-latin-500-normal.woff2) format("woff2")}
@font-face{font-family:"Space Grotesk";font-weight:700;src:url(fonts/space-grotesk-latin-700-normal.woff2) format("woff2")}
@font-face{font-family:"Inter Tight";font-weight:500;src:url(fonts/inter-tight-latin-500-normal.woff2) format("woff2")}
@font-face{font-family:"IBM Plex Mono";font-weight:400;src:url(fonts/ibm-plex-mono-latin-400-normal.woff2) format("woff2")}
body{background:#0c0718;color:#f1f4f8;font:500 14px/1.5 "Inter Tight",system-ui,Arial,sans-serif}
header{border-bottom:1px solid rgba(214,190,255,.13);height:56px;padding:0 14px}header strong,header small{display:none}#floor{margin-left:0}
#stage{inset:56px 314px 0 0;background:radial-gradient(90% 80% at 50% 40%,#22143c 0%,#0c0718 70%)}
aside{top:56px;background:#110a20;border-left:1px solid rgba(214,190,255,.13)}
small,.tag,b{font-family:"IBM Plex Mono",ui-monospace,monospace;color:#a59bbd;letter-spacing:.08em}
h2{font:700 1.5rem/1.1 "Space Grotesk",sans-serif;letter-spacing:-.03em}p{color:#c9c2d8}hr{border-top-color:rgba(214,190,255,.13)}
button,select{background:rgba(9,5,20,.8);color:#a59bbd;border:1px solid rgba(214,190,255,.3);border-radius:999px;font:600 12px "Space Grotesk",sans-serif;padding:7px 12px}
button:hover{background:#1a102e;color:#fff}button.sel{background:#fff;color:#07040f;border-color:transparent}
#play{background:#d9a6ff;color:#07040f}#rooms button{border-radius:10px;color:#c9c2d8}#rooms button:hover,#rooms button.sel{background:#1a102e;color:#fff}
#tools{bottom:64px}
@media(max-width:850px){header{height:64px}#stage{inset:64px 0 36%}}
"""


def main():
    out = os.path.join(ROOT, "public", "realistic")
    html = TEMPLATE.replace("__DATA__", json.dumps(VIEWS, ensure_ascii=False, separators=(",", ":")))
    open(os.path.join(out, "index.html"), "w", encoding="utf-8").write(html)
    live_path = os.path.join(out, "live.html")
    live = open(live_path, encoding="utf-8").read()
    marker = "\n/* site look for the free 3D walk"
    if marker in live:
        live = live[:live.index(marker)] + live[live.index("</style>"):]
    assert live.count("</style>") == 1
    live = live.replace("</style>", LIVE_OVERRIDE + "</style>")
    if True:
        open(live_path, "w", encoding="utf-8").write(live)
    print("index.html", len(html), "bytes;", len(VIEWS), "views")


if __name__ == "__main__":
    main()

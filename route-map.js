"use strict";
// Local itinerary map: geographic coordinates, not device location.
// Map tiles are requested only for the visible viewport.
// Coordinates cross-checked with route lookup, OSM/Mapcarta and published plus codes.
const tripCoordinates={
 tpe:[25.077266,121.232040],airport:[10.31322,123.97683],
 quest:[10.319428,123.903081],ayala:[10.31810,123.90516],
 ayers:[10.330621,123.906947],night:[10.331472,123.908926],
 cross:[10.293502,123.901962],basilica:[10.294019,123.901472],
 fort:[10.292494,123.905853],kkd:[10.291938,123.903609],
 sirao:[10.414041,123.872130],leah:[10.368894,123.873260],
 house:[10.317739,123.901816],pier:[10.29254,123.90852],
 port:[9.649044,123.847429],tarsier:[9.702052,123.936748],
 loboc:[9.636443,124.031897],bilar:[9.664238,124.078484],
 hills:[9.798638,124.167453],savoy:[10.30663,124.01564],
 guitar:[10.290630,123.994406],alfresco:[10.308499,124.011453],
 shrine:[10.31111,124.01528],beach:[10.30344,124.01929],
 cia:[10.300251,124.007877],grocery:[10.30756,124.01371]
};
const rmProject=([lat,lon])=>{const f=Math.sin(Math.max(-85,Math.min(85,lat))*Math.PI/180);return [(lon+180)/360,.5-Math.log((1+f)/(1-f))/(4*Math.PI)]};
const rmClamp=(n,min,max)=>Math.min(max,Math.max(min,n));
const rmReduced=()=>window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const rmIcons=mode=>/直飛/.test(mode||"")?"✈":/快船/.test(mode||"")?"⛴":/Grab|包車|接送|司機|車/.test(mode||"")?"🚗":/步行/.test(mode||"")?"🚶":"●";
class TripRoutePlayer{
 constructor(day,index,container){
  this.day=day;this.dayIndex=index;this.container=container;this.group=0;this.step=0;this.mapReady=false;this.mounted=false;this.playing=false;this.frame=0;this.endTimer=0;this.loadingTimer=0;this.tiles=new Map();this.center=[0,0];this.zoom=10;this.markerPos=null;this.moving=false;this.viewMode="segment";
  this.groups=index===4?[{label:"返台路線 · 2 人",indices:[0,1,2]},{label:"學校接機 · 2 人",indices:[0,3,4,5]}]:[{label:"當日行程",indices:day.rows.map((_,i)=>i)}];
  this.id="route-player-"+(index+1);
  this.render();
  this.updateUI();
  this.bind();
  this.observer=new IntersectionObserver(entries=>{for (const entry of entries){if(entry.isIntersecting){if(!this.mapReady){this.mapReady=true;this.focusSegment();}else this.paint();}else if(this.playing){this.stopPlayback();}}},{rootMargin:"130px 0px",threshold:0});
  this.observer.observe(this.mapEl);
  this.resizeObserver=new ResizeObserver(()=>{if(this.mapReady&&this.mapEl.clientWidth>0){this.fitCurrentView();}});this.resizeObserver.observe(this.mapEl);
 }
 get rowIndices(){return this.groups[this.group].indices}
 get rows(){return this.rowIndices.map(i=>this.day.rows[i])}
 get current(){return this.rows[this.step]}
 get next(){return this.rows[this.step+1]}
 get total(){return this.rows.length}
 coords(row){return tripCoordinates[row.place]}
 render(){
  this.container.id=this.id;this.container.className="route-player";
  this.container.innerHTML=`
   <div class="rp-date-picker"><div class="rp-select-label">選擇日期</div><div class="rp-day-tabs" role="group" aria-label="選擇行程日期">${days.map((d,i)=>`<button type="button" class="rp-day-tab ${i===this.dayIndex?"selected":""}" data-local-day="${i}" aria-pressed="${i===this.dayIndex}" aria-label="Day ${i+1}，${d.date}"><strong>Day ${i+1}</strong><span>${d.date.split("（")[0]}</span></button>`).join("")}</div></div>
   ${this.groups.length>1?`<div class="rp-groups" aria-label="選擇路線">${this.groups.map((g,i)=>`<button type="button" class="rp-group ${i===0?"selected":""}" data-group="${i}" aria-pressed="${i===0}">${g.label}</button>`).join("")}</div>`:""}
   <div class="rp-selection"><label class="rp-select-label" for="${this.id}-jump">選擇行程 <span>站次｜時間｜行程</span></label><div class="rp-select-wrap"><select class="rp-select" id="${this.id}-jump"></select></div></div>
   <div class="rp-active rp-stop-heading" aria-live="polite"><time class="rp-time"></time><h4 class="rp-title"></h4></div>
   <div class="rp-layout">
    <div class="rp-map-column">
     <div class="rp-map-toolbar"><span>互動地圖</span><div class="rp-header-actions"><button class="rp-view" type="button" data-view="all" aria-pressed="false">全日路線</button><button class="rp-view selected" type="button" data-view="segment" aria-pressed="true">聚焦本段</button></div></div>
     <div class="rp-map" aria-label="行程地圖，選擇行程或站點預覽">
      <div class="rp-tiles" aria-hidden="true"></div><canvas class="rp-path" aria-hidden="true"></canvas>
      <div class="rp-pins"></div><div class="rp-traveler" hidden aria-hidden="true">●</div>
      <div class="rp-map-controls"><button type="button" data-zoom="1" aria-label="放大地圖">+</button><button type="button" data-zoom="-1" aria-label="縮小地圖">−</button></div>
      <div class="rp-compass" aria-hidden="true"><span>▲</span> N</div>
      <div class="rp-map-state" role="status">底圖載入中</div>
      <div class="rp-map-credit"><span class="rp-scale"></span><a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener noreferrer">© OpenStreetMap</a></div>
     </div>
     <div class="rp-map-legend"><span><i class="rp-dot current"></i>目前站點</span><span><i class="rp-dot next"></i>下一站</span><span><i class="rp-line"></i>路線示意</span></div>
     <div class="rp-control-area"><div class="rp-step-controls"><button class="rp-prev" type="button">上一步</button><button class="rp-next" type="button">下一步</button></div><div class="rp-progress-row"><div class="rp-progress" role="progressbar" aria-label="目前行程進度" aria-valuemin="1"><div></div></div><span class="rp-counter"></span></div><div class="rp-extra-controls"><button class="rp-play" type="button" aria-pressed="false">▶ 播放</button><button class="rp-reset" type="button">回起點</button></div></div>
    </div>
    <div class="rp-detail">
      <p class="rp-place"></p><p class="rp-description"></p>
      <div class="rp-current-links links-inline"></div>
      <div class="rp-stop-photo" hidden></div>
      <div class="rp-upcoming"><small>下一站</small><strong class="rp-next-name"></strong><span class="rp-next-transport"></span><div class="rp-next-action"></div></div>
    </div>
   </div>
   <div class="rp-extras" hidden></div>
   <p class="rp-disclaimer">地圖為行程模擬，非即時定位；虛線為站點連線，時間為規劃估算。${this.dayIndex===0?"夜市位置待確認。":""}</p>`;
  const q=s=>this.container.querySelector(s);
  this.mapEl=q(".rp-map");this.tilesEl=q(".rp-tiles");this.canvas=q(".rp-path");this.pinsEl=q(".rp-pins");this.traveler=q(".rp-traveler");this.mapState=q(".rp-map-state");this.scale=q(".rp-scale");this.counter=q(".rp-counter");this.title=q(".rp-title");this.time=q(".rp-time");this.place=q(".rp-place");this.nextName=q(".rp-next-name");this.nextTransport=q(".rp-next-transport");this.progress=q(".rp-progress");this.prevBtn=q(".rp-prev");this.nextBtn=q(".rp-next");this.playBtn=q(".rp-play");this.resetBtn=q(".rp-reset");this.select=q(".rp-select");this.desc=q(".rp-description");this.links=q(".rp-current-links");this.photo=q(".rp-stop-photo");this.nextAction=q(".rp-next-action");this.extras=q(".rp-extras");this.renderedRow=-1;
 }
 bind(){
  this.prevBtn.addEventListener("click",()=>{this.stopPlayback();this.go(this.step-1)});
  this.nextBtn.addEventListener("click",()=>{this.stopPlayback();this.go(this.step+1)});
  this.resetBtn.addEventListener("click",()=>{this.stopPlayback();this.go(0,false)});
  this.playBtn.addEventListener("click",()=>{if(this.playing)this.stopPlayback();else this.startPlayback()});
  this.select.addEventListener("change",()=>{this.stopPlayback();this.go(Number(this.select.value))});
  this.container.querySelectorAll("[data-group]").forEach(b=>b.addEventListener("click",()=>this.switchGroup(Number(b.dataset.group))));
  this.container.querySelectorAll("[data-view]").forEach(b=>b.addEventListener("click",()=>{this.viewMode=b.dataset.view;this.fitCurrentView()}));
  this.container.querySelectorAll("[data-zoom]").forEach(b=>b.addEventListener("click",()=>{this.zoom=rmClamp(this.zoom+Number(b.dataset.zoom),3,18);this.viewMode="manual";this.paint();this.updateViewButtons()}));
  let drag=null;
  this.mapEl.addEventListener("pointerdown",e=>{if(e.pointerType==="touch"||e.target.closest("button,a"))return;drag={x:e.clientX,y:e.clientY,center:[...this.center]};this.mapEl.setPointerCapture(e.pointerId);this.mapEl.classList.add("dragging")});
  this.mapEl.addEventListener("pointermove",e=>{if(!drag)return;const scale=256*2**this.zoom;this.center=[drag.center[0]-(e.clientX-drag.x)/scale,rmClamp(drag.center[1]-(e.clientY-drag.y)/scale,0,1)];this.viewMode="manual";this.paint();this.updateViewButtons()});
  const endDrag=()=>{drag=null;this.mapEl.classList.remove("dragging")};this.mapEl.addEventListener("pointerup",endDrag);this.mapEl.addEventListener("pointercancel",endDrag);
 }
 switchGroup(g,target=0){
  if(g<0||g>=this.groups.length)return;
  this.stopPlayback();this.cancelMotion();this.group=g;this.step=rmClamp(target,0,this.total-1);this.viewMode="segment";
  this.container.querySelectorAll("[data-group]").forEach(b=>{const active=Number(b.dataset.group)===g;b.classList.toggle("selected",active);b.setAttribute("aria-pressed",String(active))});
  this.updateUI(true);this.focusSegment();
 }
 jumpToRow(idx){const g=this.groups.findIndex(group=>group.indices.includes(idx));if(g<0)return;const step=this.groups[g].indices.indexOf(idx);this.stopPlayback();this.mapReady=true;if(g!==this.group)this.switchGroup(g,step);else this.go(step,false);this.container.scrollIntoView({behavior:rmReduced()?"auto":"smooth",block:"start"});}
 updateUI(rebuild=false){
  const r=this.current;const rows=this.rows;const rowIndex=this.rowIndices[this.step];
  this.counter.textContent=`${this.step+1} / ${this.total}`;this.time.textContent=r.time;this.title.textContent=r.title;this.place.textContent=places[r.place][0];
  this.nextName.textContent=this.next?places[this.next.place][0]:"已抵達最後一站";
  this.nextTransport.textContent=this.next?(r.leg?`${r.leg.mode} · ${r.leg.time}`:"同一地點 · 辦理下一項安排"):"當日這條路線已完成";
  if(this.renderedRow!==rowIndex){
   this.renderedRow=rowIndex;this.desc.textContent=r.desc;
   this.links.innerHTML=ext(linkMap(r.place),"Google Maps","map-link")+r.links.map(x=>ext(x[0],x[1])).join("");
   this.nextAction.innerHTML=this.next?legAction(r):"";
   const photoKey=({ayala:"city",night:"market",cross:"heritage",sirao:"garden",hills:"hills",tarsier:"tarsier",loboc:"loboc",shrine:"shrine"})[r.place];
   this.photo.hidden=!photoKey;this.photo.innerHTML=photoKey?`<figure><img src="assets/${photoSources[photoKey][0]}.jpg" alt="${photoSources[photoKey][1]}" loading="lazy"><figcaption>${photoSources[photoKey][1]} · ${ext(photoSources[photoKey][2],"照片來源")}</figcaption></figure>`:"";
   this.extras.hidden=!r.stay.length;this.extras.innerHTML=r.stay.length?`<div class="hotels-inline" id="${this.dayIndex===0?"city-hotels":"mactan-hotels"}"><h5>住宿推薦 · 4 人／2 間房</h5><div class="hotel-list">${r.stay.map(hotelCard).join("")}</div><small>照片為飯店實景參考，非保證訂到的房型。請核對日期、房型、可取消條款與實際價格。</small></div>`:"";
  }
  this.progress.setAttribute("aria-valuemax",String(this.total));this.progress.setAttribute("aria-valuenow",String(this.step+1));this.progress.firstElementChild.style.width=`${(this.step+1)/this.total*100}%`;
  this.prevBtn.disabled=this.step===0||this.moving;this.nextBtn.disabled=this.step===this.total-1||this.moving;
  if(rebuild||this.select.options.length!==this.total)this.select.innerHTML=rows.map((item,i)=>`<option value="${i}">${i+1}｜${item.time}｜${item.title}</option>`).join("");
  this.select.value=String(this.step);this.updateViewButtons();
 }
 updateViewButtons(){this.container.querySelectorAll("[data-view]").forEach(b=>{const active=b.dataset.view===this.viewMode;b.classList.toggle("selected",active);b.setAttribute("aria-pressed",String(active))});}
 fit(points){
  const bounds=points.map(rmProject),xs=bounds.map(p=>p[0]),ys=bounds.map(p=>p[1]);const minX=Math.min(...xs),maxX=Math.max(...xs),minY=Math.min(...ys),maxY=Math.max(...ys);
  const w=this.mapEl.clientWidth||340,h=this.mapEl.clientHeight||270;const dx=Math.max(maxX-minX,0.00003),dy=Math.max(maxY-minY,0.00003);
  this.zoom=rmClamp(Math.floor(Math.log2(Math.min(Math.max(w-100,120)/(256*dx),Math.max(h-100,110)/(256*dy)))),3,17);
  this.center=[(minX+maxX)/2,(minY+maxY)/2];this.paint();
 }
 focusSegment(){if(!this.mapReady)return;this.viewMode="segment";this.fit([this.coords(this.current),this.coords(this.next||this.current)]);this.updateViewButtons();}
 fitCurrentView(){if(!this.mapReady)return;if(this.viewMode==="all")this.fit(this.rows.map(r=>this.coords(r)));else if(this.viewMode==="segment")this.focusSegment();else this.paint();this.updateViewButtons();}
 pos(coord){const p=rmProject(coord),size=256*2**this.zoom;return [(p[0]-this.center[0])*size+this.mapEl.clientWidth/2,(p[1]-this.center[1])*size+this.mapEl.clientHeight/2];}
 updateTiles(){
  if(!this.mapReady)return;
  const w=this.mapEl.clientWidth,h=this.mapEl.clientHeight;if(w<1||h<1)return;
  const z=this.zoom,n=2**z,centerX=this.center[0]*n*256,centerY=this.center[1]*n*256,startX=Math.floor((centerX-w/2)/256),endX=Math.floor((centerX+w/2)/256),startY=Math.max(0,Math.floor((centerY-h/2)/256)),endY=Math.min(n-1,Math.floor((centerY+h/2)/256));const needed=new Set();
  for(let y=startY;y<=endY;y++)for(let x=startX;x<=endX;x++){
   const wrapX=((x%n)+n)%n,key=`${z}/${x}/${y}`;needed.add(key);
   let item=this.tiles.get(key);
   if(!item){
    const img=document.createElement("img");img.alt="";img.width=256;img.height=256;img.draggable=false;img.decoding="async";img.className="rp-tile";
    item={img,state:"loading"};this.tiles.set(key,item);
    img.onload=()=>{item.state="loaded";this.tileStatus()};img.onerror=()=>{item.state="failed";img.classList.add("failed");this.tileStatus()};
    // Standard OSM raster tiles: visible tiles only, browser cache, and visible attribution.
    img.src=`https://tile.openstreetmap.org/${z}/${wrapX}/${y}.png`;this.tilesEl.appendChild(img);
   }
   item.img.style.transform=`translate(${Math.round(x*256-centerX+w/2)}px,${Math.round(y*256-centerY+h/2)}px)`;
  }
  for(const [k,item] of this.tiles)if(!needed.has(k)){item.img.remove();this.tiles.delete(k);}
  this.tileStatus();
  const lat=this.coords(this.current)[0]*Math.PI/180,perPixel=156543.03392*Math.cos(lat)/2**z,target=perPixel*70;
  const power=10**Math.floor(Math.log10(target)),nice=[1,2,5,10].map(x=>x*power).filter(x=>x<=target).pop()||power;
  this.scale.textContent=nice>=1000?`${nice/1000} km`:`${nice} m`;this.scale.style.minWidth=`${nice/perPixel}px`;
 }
 tileStatus(){if(!this.tiles.size)return;const values=[...this.tiles.values()],loaded=values.filter(x=>x.state==="loaded").length,loading=values.filter(x=>x.state==="loading").length;this.mapState.hidden=loaded>0;if(loaded===0){this.mapState.textContent=loading?"底圖載入中":"底圖連線失敗 · 仍可預覽站點";this.mapState.classList.toggle("failed",!loading)}this.mapEl.classList.toggle("rp-no-tiles",loaded===0);}
 paint(){
  if(!this.mapReady)return;this.updateTiles();this.drawPaths();this.renderPins();
 }
 drawPaths(){
  const w=this.mapEl.clientWidth,h=this.mapEl.clientHeight;if(!w||!h)return;const ratio=Math.min(devicePixelRatio||1,2);
  this.canvas.width=w*ratio;this.canvas.height=h*ratio;this.canvas.style.width=w+"px";this.canvas.style.height=h+"px";
  const ctx=this.canvas.getContext("2d");ctx.setTransform(ratio,0,0,ratio,0,0);ctx.clearRect(0,0,w,h);const positions=this.rows.map(r=>this.pos(this.coords(r)));
  for(let i=0;i<positions.length-1;i++){
   const a=positions[i],b=positions[i+1];if(a[0]===b[0]&&a[1]===b[1])continue;
   const completed=i<this.step,upcoming=i===this.step;ctx.save();ctx.lineCap="round";ctx.lineJoin="round";ctx.beginPath();ctx.moveTo(...a);ctx.lineTo(...b);ctx.lineWidth=completed?4:3;ctx.strokeStyle=completed?"#08796d":upcoming?"#dd8844":"rgba(65,103,110,.54)";ctx.setLineDash(completed?[6,5]:[7,7]);ctx.stroke();ctx.restore();
  }
  if(this.markerPos){const p=this.pos(this.markerPos);this.traveler.hidden=false;this.traveler.style.left=p[0]+"px";this.traveler.style.top=p[1]+"px";}
  else this.traveler.hidden=true;
 }
 renderPins(){
  const w=this.mapEl.clientWidth,h=this.mapEl.clientHeight;const byPlace=new Map();
  this.rows.forEach((r,j)=>{if(!byPlace.has(r.place))byPlace.set(r.place,[]);byPlace.get(r.place).push(j)});
  this.pinsEl.innerHTML="";
  for(const [place,indices] of byPlace){const pos=this.pos(tripCoordinates[place]);if(pos[0]<-30||pos[1]<-30||pos[0]>w+30||pos[1]>h+30)continue;
   const isCurrent=indices.includes(this.step),isNext=indices.includes(this.step+1)&&!isCurrent,done=indices.every(j=>j<this.step);
   const index=isCurrent?this.step:isNext?this.step+1:indices.find(j=>j>this.step)??indices[indices.length-1];
   const pin=document.createElement("button");pin.type="button";pin.className=`rp-pin ${isCurrent?"current":isNext?"next":done?"done":""}`;pin.style.left=pos[0]+"px";pin.style.top=pos[1]+"px";pin.textContent=String(index+1);pin.title=places[place][0];pin.setAttribute("aria-label",`第 ${index+1} 站 ${places[place][0]}`);pin.addEventListener("click",()=>{this.stopPlayback();this.go(index)});this.pinsEl.append(pin);
   if(isCurrent||isNext){const label=document.createElement("span");label.className=`rp-pin-label ${isCurrent?"current":"next"}`;label.textContent=isCurrent?"目前 · "+places[place][0]:"下一站 · "+places[place][0];label.style.left=rmClamp(pos[0],75,Math.max(75,w-75))+"px";label.style.top=rmClamp(pos[1]+(isCurrent?-27:30),24,h-25)+"px";this.pinsEl.append(label);}
  }
 }
 cancelMotion(){cancelAnimationFrame(this.frame);clearTimeout(this.endTimer);this.markerPos=null;this.moving=false;this.traveler.hidden=true;}
 go(index,animate=true){
  index=rmClamp(index,0,this.total-1);if(index===this.step){this.fitCurrentView();return;}
  this.cancelMotion();const previous=this.current;const target=this.rows[index];const from=this.coords(previous),to=this.coords(target);const mode=index===this.step+1?previous.leg?.mode:"";
  const preserveAll=this.viewMode==="all";this.step=index;this.viewMode=preserveAll?"all":"segment";this.updateUI();if(!this.mapReady){this.mapReady=true;}
  if(!animate||rmReduced()||(from[0]===to[0]&&from[1]===to[1])){this.fitCurrentView();if(this.playing)this.schedulePlay();return;}
  this.moving=true;this.markerPos=from;this.traveler.textContent=rmIcons(mode);this.fit(preserveAll?this.rows.map(r=>this.coords(r)):[from,to]);this.updateUI();
  const duration=850;const start=performance.now();
  const tick=now=>{const raw=rmClamp((now-start)/duration,0,1);const t=raw<.5?2*raw*raw:1-(-2*raw+2)**2/2;this.markerPos=[from[0]+(to[0]-from[0])*t,from[1]+(to[1]-from[1])*t];this.drawPaths();if(raw<1){this.frame=requestAnimationFrame(tick);return}
    this.moving=false;this.markerPos=null;this.traveler.hidden=true;this.fitCurrentView();this.updateUI();if(this.playing)this.schedulePlay();};
  this.frame=requestAnimationFrame(tick);
 }
 startPlayback(){if(this.step===this.total-1){this.go(0,false)}this.playing=true;this.playBtn.textContent="Ⅱ 暫停";this.playBtn.setAttribute("aria-pressed","true");this.schedulePlay();}
 schedulePlay(){clearTimeout(this.endTimer);if(!this.playing)return;if(this.step>=this.total-1){this.stopPlayback();return;}this.endTimer=setTimeout(()=>this.go(this.step+1),1400);}
 stopPlayback(){this.playing=false;clearTimeout(this.endTimer);this.playBtn.textContent="▶ 播放";this.playBtn.setAttribute("aria-pressed","false");}
}
const routePlayers=[];
const tripDaySections=days.map((_,i)=>document.getElementById("day"+(i+1)));
days.forEach((day,i)=>{
 const section=tripDaySections[i];if(!section)return;
 const mapPanel=document.createElement("section");mapPanel.setAttribute("aria-label",`Day ${i+1} 行程`);section.querySelector(".day-header").after(mapPanel);
 routePlayers.push(new TripRoutePlayer(day,i,mapPanel));
});
let visibleTripDay=0;
function showTripDay(index){
 if(index<0||index>=tripDaySections.length)return;
 visibleTripDay=index;
 tripDaySections.forEach((section,i)=>{
  section.hidden=i!==index;
  if(i!==index){const player=routePlayers[i];player.stopPlayback();if(player.moving){player.cancelMotion();player.updateUI();}}
 });
 const player=routePlayers[index];
 if(player.mapReady)requestAnimationFrame(()=>player.fitCurrentView());
 activeSection();
}
function handleTripAnchor(hash){
 const dayMatch=/^#day([1-5])$/.exec(hash);
 if(dayMatch){showTripDay(Number(dayMatch[1])-1);return true;}
 if(hash==="#city-hotels"||hash==="#mactan-hotels"){
  const index=hash==="#city-hotels"?0:3;
  showTripDay(index);
  const player=routePlayers[index];player.stopPlayback();player.go(days[index].rows.findIndex(r=>r.stay.length>0),false);
  return true;
 }
 return false;
}
document.addEventListener("click",e=>{
 const dayButton=e.target.closest("button[data-local-day]");
 if(dayButton){
  const index=Number(dayButton.dataset.localDay);
  if(index===visibleTripDay)return;
  const oldTop=dayButton.getBoundingClientRect().top;
  showTripDay(index);
  const hash="#day"+(index+1);
  if(location.hash!==hash)history.pushState(null,"",hash);
  const target=tripDaySections[index].querySelector('[data-local-day="'+index+'"]');
  if(target){
   window.scrollBy({top:target.getBoundingClientRect().top-oldTop,behavior:"instant"});
   target.focus({preventScroll:true});
  }
  activeSection();
  return;
 }
 const a=e.target.closest('a[href^="#"]');if(!a||e.defaultPrevented||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)return;
 const hash=a.getAttribute("href");
 if(handleTripAnchor(hash)){
  e.preventDefault();
  if(location.hash!==hash)history.pushState(null,"",hash);
  document.getElementById(hash.slice(1))?.scrollIntoView({behavior:rmReduced()?"auto":"smooth",block:"start"});
 }
});
window.addEventListener("hashchange",()=>{if(handleTripAnchor(location.hash)){requestAnimationFrame(()=>document.getElementById(location.hash.slice(1))?.scrollIntoView({block:"start"}));}});
if(handleTripAnchor(location.hash))requestAnimationFrame(()=>document.getElementById(location.hash.slice(1))?.scrollIntoView({block:"start"}));
else showTripDay(0);

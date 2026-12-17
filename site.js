/* Science with Dennett · shared data + river/forest effects for the embedded pages */
(function(){
"use strict";
var SD = window.SD = {};
SD.SITE = "https://sites.google.com/view/dennettscience";
SD.GH = "https://christopherdennett.github.io/dennett-labs/";
SD.SHEET_CSV_URL = "https://docs.google.com/spreadsheets/d/e/2PACX-1vRXI_d8aSZkrhgkoWWrp7zNDDAuFdlsIfQ38jkZH9UXKC4KJAMnlcjjs4Uu75K2jnPjuzDWi6EHTGPW/pub?output=csv";
/* ---------- Jefferson SD 251 school calendars (from the district PDFs in /calendar) ----------
   Normal weeks are 4 days (Mon–Thu); Fridays are no school except the marked 5-day weeks.
   Add a new school year by copying a block below. Dates are "YYYY-MM-DD"; "to" = last day of a range. */
SD.CALENDARS = [
 {year:"2026–27", pdf:"calendar/2026-2027-Calendar.pdf",
  tri:[["Trimester 1","2026-08-24","2026-11-12"],["Trimester 2","2026-11-16","2027-02-25"],["Trimester 3","2027-03-01","2027-05-27"]],
  ev:[
   ["2026-08-17","Teacher prep days (no school)","staff","2026-08-20"],
   ["2026-08-20","Back to School Night","event"],
   ["2026-08-24","First day of school (5-day week)","start","2026-08-28"],
   ["2026-09-07","Labor Day, no school","off"],
   ["2026-10-14","Parent-teacher conferences 4–7 pm, 1-hour early release","early","2026-10-15"],
   ["2026-11-12","End of Trimester 1","tri"],
   ["2026-11-16","Trimester 2 begins","tri"],
   ["2026-11-23","Thanksgiving break, no school","off","2026-11-27"],
   ["2026-11-30","5-day week (school Friday Dec 4)","five","2026-12-04"],
   ["2026-12-21","Christmas break, no school","off","2027-01-01"],
   ["2027-01-27","Parent-teacher conferences, 1-hour early release","early","2027-01-28"],
   ["2027-02-25","End of Trimester 2","tri"],
   ["2027-03-01","Trimester 3 begins","tri"],
   ["2027-03-29","Spring break, no school","off","2027-04-02"],
   ["2027-05-27","Last day of school","start"]]},
 {year:"2027–28", pdf:"calendar/2027-2028-Calendar.pdf",
  tri:[["Trimester 1","2027-08-23","2027-11-11"],["Trimester 2","2027-11-15","2028-02-24"],["Trimester 3","2028-02-28","2028-05-25"]],
  ev:[
   ["2027-08-16","Teacher prep days (no school)","staff","2027-08-19"],
   ["2027-08-19","Back to School Night","event"],
   ["2027-08-23","First day of school (5-day week)","start","2027-08-27"],
   ["2027-09-06","Labor Day, no school","off"],
   ["2027-10-13","Parent-teacher conferences 4–7 pm, early release","early","2027-10-14"],
   ["2027-10-15","PTC comp day, no school","off"],
   ["2027-11-11","End of Trimester 1","tri"],
   ["2027-11-12","PLC / prep day, no school","off"],
   ["2027-11-15","Trimester 2 begins","tri"],
   ["2027-11-22","Thanksgiving break, no school","off","2027-11-26"],
   ["2027-11-29","5-day week (school Friday Dec 3)","five","2027-12-03"],
   ["2027-12-20","Christmas break, no school","off","2027-12-31"],
   ["2028-01-19","Parent-teacher conferences, early release","early","2028-01-20"],
   ["2028-02-24","End of Trimester 2","tri"],
   ["2028-02-28","Trimester 3 begins","tri"],
   ["2028-04-03","Spring break, no school","off","2028-04-07"],
   ["2028-05-25","Last day of school","start"]]}
];
SD.day = function(s){var p=s.split("-");return new Date(+p[0],p[1]-1,+p[2])};
SD.fmtDay = function(d){return ["Sun","Mon","Tue","Wed","Thu","Fri","Sat"][d.getDay()]+" "+["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"][d.getMonth()]+" "+d.getDate()};
/* current trimester, or the next one to start (between trimesters and over summer) */
SD.TRI = (function(){var now=new Date(),today=new Date(now.getFullYear(),now.getMonth(),now.getDate()),all=[];
  SD.CALENDARS.forEach(function(c){c.tri.forEach(function(t){all.push({name:t[0],start:SD.day(t[1]),end:SD.day(t[2]),year:c.year})})});
  for(var i=0;i<all.length;i++){if(today<=all[i].end)return all[i]}
  return all[all.length-1]})();
/* next n calendar events (student-facing; teacher-only days left out) */
SD.upcoming = function(n){var now=new Date(),today=new Date(now.getFullYear(),now.getMonth(),now.getDate()),out=[];
  SD.CALENDARS.forEach(function(c){c.ev.forEach(function(e){if(e[2]==="staff")return;var a=SD.day(e[0]),b=e[3]?SD.day(e[3]):a;if(b>=today)out.push({a:a,b:b,t:e[1],k:e[2]})})});
  out.sort(function(x,y){return x.a-y.a});return out.slice(0,n||5)};
SD.evIcon = {off:"🏕️",early:"⏰",tri:"🚩",five:"📅",start:"🎒",event:"🌲",staff:"🧑‍🏫"};
SD.evWhen = function(e){return SD.fmtDay(e.a)+(e.b>e.a?" – "+SD.fmtDay(e.b):"")};
SD.renderUpcoming = function(host,n){var l=SD.upcoming(n);
  host.innerHTML=l.length?'<ul class="upc">'+l.map(function(e){return'<li class="k-'+e.k+'"><span>'+SD.evIcon[e.k]+'</span><div><b>'+SD.esc(e.t)+'</b><small>'+SD.evWhen(e)+'</small></div></li>'}).join("")+'</ul>':'<p class="muted">No dates posted yet.</p>'};

SD.COURSES = {
  intro: {name:"Intro to Biology", grade:"9th grade", c:"var(--intro)", page:"intro"},
  bio:   {name:"Biology A & B", grade:"10th grade", c:"var(--bio)", page:"biology"},
  bio100:{name:"Bio 100", grade:"Dual enrollment (CSI)", c:"var(--bio100)", page:"bio100"},
  es:    {name:"Earth & Space", grade:"9th grade", c:"var(--es)", page:"earth"},
  env:   {name:"Environmental Science", grade:"Online · grades 11–12", c:"var(--env)", page:"environmental"}
};
/* r = river class used as a difficulty rating (II easy · III medium · IV challenging) */
var L = SD.SITE + "/digital-labs/";
SD.LABS = [
  {t:"Greenhouse in a Bottle", k:"es", e:"🌡️", r:"II", d:"Trap heat in a bottle and see how greenhouse gases warm a planet.", u:L+"greenhouse-in-a-bottle"},
  {t:"Where's the Water?", k:"es", e:"💧", r:"II", d:"Track where Earth's water hides: oceans, ice, aquifers and air.", u:L+"wheres-the-water"},
  {t:"Lava Field Survivors: Natural Selection", k:"intro", e:"🦅", r:"II", d:"Hunt deer mice as a hawk on sand, then on fresh black lava. Watch fur color evolve.", u:L+"naturalselectionsimulator"},
  {t:"Mystery Microbe: Fermentation Lab", k:"bio", e:"🦠", r:"III", d:"Identify a mystery microbe from the gas it makes.", u:L+"mystery-microbe-fermentation-lab"},
  {t:"Potato Osmosis Home Lab", k:"bio bio100", e:"🥔", r:"III", d:"Soak potato cubes in salt water, weigh them, and watch cells swell or shrink.", u:L+"potato-osmosis-home-lab"},
  {t:"Snail & Elodea Lab", k:"bio bio100", e:"🐌", r:"III", d:"Use BTB color to see who makes CO₂ and who uses it, in light and dark.", u:SD.GH+"snail-elodea.html"},
  {t:"Mega-Plate: Evolution of Antibiotic Resistance", k:"bio100", e:"🧫", r:"IV", d:"Watch bacteria evolve their way across a giant antibiotic plate.", u:L+"mega-plate-evolution-of-antibiotic-resistance"},
  {t:"Diffusion and Osmosis Lab", k:"bio100", e:"🧪", r:"IV", d:"Model how particles and water cross a membrane.", u:L+"diffusion-and-osmosis-lab"},
  {t:"Diffusion & Potato Design Lab", k:"bio100", e:"🔬", r:"IV", d:"Design your own test of how potato cells respond to salt water.", u:L+"diffusion-potato-design-lab"},
  {t:"Membrane Border Crossing", k:"bio100", e:"🛂", r:"IV", d:"Guide molecules through the cell membrane checkpoint.", u:L+"membrane-border-crossing"}
];

SD.esc = function(s){return String(s).replace(/[&<>"]/g,function(c){return{"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]})};

/* ---------- river dividers: <div class="river"></div> ---------- */
SD.rivers = function(){
  var wave = function(cls,col,y,amp){var d="M0 "+y;for(var x=0;x<=2400;x+=60)d+=" Q"+(x+30)+" "+(y+(x/60%2?amp:-amp))+" "+(x+60)+" "+y;
    return '<svg class="'+cls+'" viewBox="0 0 2400 54" preserveAspectRatio="none"><path d="'+d+' V54 H0Z" fill="'+col+'"/></svg>'};
  [].forEach.call(document.querySelectorAll(".river"),function(r){
    r.innerHTML=wave("w1","#1f4f63",18,6)+wave("w2","#3d8fb0",28,5)+wave("w3","rgba(232,246,251,.35)",38,3)+'<svg class="fly" aria-hidden="true" viewBox="0 0 48 32" width="44" height="30"><path d="M9 18 C5 15 3 11 1 7 M9 18 C5 16 2 14 0 13 M9 18 C5 17.5 2 18 0 19" fill="none" stroke="#c99a4b" stroke-width=".7" stroke-linecap="round"/><path d="M36 19.5 L38 25 M34 20.5 L34.5 26 M32 21 L30.5 26" stroke="#7a5a2c" stroke-width=".7" stroke-linecap="round"/><path d="M32.5 21 C26 22.5 17 22 9 18" fill="none" stroke="#c99a4b" stroke-width="2.8" stroke-linecap="round"/><ellipse cx="35" cy="20" rx="3.6" ry="2.4" fill="#a87a3a"/><circle cx="39.6" cy="19.4" r="2" fill="#7a5a2c"/><path d="M32 19.5 C26 18 23 15 21 13 C24 13 29 15 33 19Z" fill="rgba(225,238,243,.75)" stroke="#9fb7bf" stroke-width=".5"/><path d="M36.5 18.5 C36.5 12 33 5 27 1 C25.5 6 29 13 33.5 19Z" fill="rgba(235,244,248,.9)" stroke="#9fb7bf" stroke-width=".6"/></svg>';
    r.setAttribute("aria-hidden","true")})};

/* ---------- jumping trout every so often ---------- */
SD.trout = function(){
  var svg='<svg viewBox="0 0 120 46" xmlns="http://www.w3.org/2000/svg"><defs><linearGradient id="tg" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#5d7a4a"/><stop offset=".55" stop-color="#c9a46a"/><stop offset="1" stop-color="#f2e2c4"/></linearGradient></defs><g transform="translate(120 0) scale(-1 1)"><path d="M6 23 C26 4 70 2 96 18 L118 6 L112 23 L118 40 L96 28 C70 44 26 42 6 23Z" fill="url(#tg)"/><path d="M30 22 C50 18 72 18 92 22" stroke="#d9667a" stroke-width="4" opacity=".7"/><circle cx="20" cy="20" r="2.6" fill="#111"/><g fill="#2c3a22"><circle cx="44" cy="13" r="1.6"/><circle cx="58" cy="11" r="1.6"/><circle cx="72" cy="14" r="1.6"/><circle cx="84" cy="17" r="1.4"/><circle cx="52" cy="17" r="1.3"/></g></g></svg>';
  var t=document.createElement("div");t.className="trout";t.innerHTML=svg;t.setAttribute("aria-hidden","true");document.body.appendChild(t);
  function jump(){t.classList.remove("go");void t.offsetWidth;t.classList.add("go");
    setTimeout(function(){var s=document.createElement("div");s.className="splash";s.style.left=(window.innerWidth*0.96-30)+"px";document.body.appendChild(s);setTimeout(function(){s.remove()},1200)},2300)}
  setTimeout(jump,4000);setInterval(jump,45000)};

/* ---------- scroll reveal ---------- */
SD.reveal = function(){var els=document.querySelectorAll(".reveal");
  if(!("IntersectionObserver" in window)){[].forEach.call(els,function(e){e.classList.add("in")});return}
  var io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){e.target.classList.add("in");io.unobserve(e.target)}})},{threshold:.1});
  [].forEach.call(els,function(e){io.observe(e)})};

/* ---------- labs grid ---------- */
SD.labs = function(host,opts){opts=opts||{};var list=SD.LABS.filter(function(l){return!opts.only||l.k.split(" ").indexOf(opts.only)>-1});
  host.innerHTML=list.map(function(l){var ks=l.k.split(" "),c=SD.COURSES[ks[0]];
    return '<article class="lab" data-k="'+l.k+'" style="--c:'+c.c+'"><div class="top"><span class="tag">'+SD.esc(ks.map(function(x){return SD.COURSES[x].name}).join(" · "))+'</span><span class="rapid" title="River class rating: II easy, III medium, IV challenging">Class '+l.r+'</span></div>'+
      '<span class="emoji" aria-hidden="true">'+l.e+'</span><h3>'+SD.esc(l.t)+'</h3><p>'+SD.esc(l.d)+'</p><a class="btn" style="--c:'+c.c+'" href="'+SD.esc(l.u)+'" target="_top">▶ Open lab</a></article>'}).join("")};
SD.labFilters = function(bar,host,empty){
  var F=[["all","All labs","var(--accent2)"]].concat(Object.keys(SD.COURSES).map(function(k){return[k,SD.COURSES[k].name,SD.COURSES[k].c]}));
  var first=bar.firstChild;
  F.forEach(function(f){var b=document.createElement("button");b.className="fbtn";b.type="button";b.dataset.k=f[0];b.textContent=f[1];b.style.setProperty("--c",f[2]);b.onclick=function(){go(f[0])};bar.insertBefore(b,first)});
  function go(k){[].forEach.call(bar.querySelectorAll(".fbtn"),function(b){b.setAttribute("aria-pressed",b.dataset.k===k)});var n=0;
    [].forEach.call(host.children,function(c){var on=k==="all"||c.dataset.k.split(" ").indexOf(k)>-1;c.classList.toggle("hide",!on);if(on)n++});
    if(empty)empty.style.display=n?"none":"block"}
  go("all");return go};

/* ---------- weekly plan from the Google Sheet ---------- */
function parseCSV(t){var rows=[],r=[],f="",q=false;for(var i=0;i<t.length;i++){var c=t[i];
  if(q){if(c=='"'){if(t[i+1]=='"'){f+='"';i++}else q=false}else f+=c}
  else if(c=='"')q=true;else if(c==","){r.push(f);f=""}else if(c=="\n"){r.push(f);rows.push(r);r=[];f=""}else if(c!="\r")f+=c}
  if(f||r.length){r.push(f);rows.push(r)}return rows}
var MAP={intro:"intro","intro to biology":"intro","intro biology":"intro",bio:"bio",biology:"bio","biology a":"bio","biology b":"bio","biology a & b":"bio","bio 100":"bio100",bio100:"bio100","earth & space":"es","earth and space":"es","earth science":"es",environmental:"env","environmental science":"env"};
var ICON={quiz:"📝",test:"📝",assessment:"📝",lab:"🧪",assignment:"✏️",reading:"📖",notes:"📖",lesson:"📖",game:"🎮",video:"🎬"};
var DN=["Sun","Mon","Tue","Wed","Thu","Fri","Sat"];
SD.plan = function(){if(SD._plan)return SD._plan;
  SD._plan=fetch(SD.SHEET_CSV_URL).then(function(r){return r.text()}).then(function(t){var all={};
    parseCSV(t).slice(1).forEach(function(r){var k=MAP[(r[0]||"").trim().toLowerCase()];if(!k||!r[2])return;var dt=new Date(r[1]);if(isNaN(dt))return;dt.setHours(0,0,0,0);
      (all[k]=all[k]||[]).push({dt:dt,item:r[2],type:(r[3]||"").trim(),link:r[5]||"",unit:r[6]||""})});
    Object.keys(all).forEach(function(k){all[k].sort(function(a,b){return a.dt-b.dt})});return all});return SD._plan};
SD.week = function(list){var now=new Date(),mon=new Date(now);mon.setHours(0,0,0,0);mon.setDate(mon.getDate()-((mon.getDay()+6)%7));var sun=new Date(mon);sun.setDate(mon.getDate()+7);
  var wk=list.filter(function(x){return x.dt>=mon&&x.dt<sun});if(wk.length)return{items:wk,label:"This week"};
  return{items:list.filter(function(x){return x.dt>=sun}).slice(0,4),label:"Coming up"}};
SD.renderDays = function(items){var days=[];items.forEach(function(x){var md=(x.dt.getMonth()+1)+"/"+x.dt.getDate();var d=days.filter(function(y){return y.md===md})[0];
    if(!d){d={md:md,dn:DN[x.dt.getDay()],it:[]};days.push(d)}d.it.push(x)});
  return days.map(function(d){return'<div class="day"><div><b>'+d.dn+'</b><small>'+d.md+'</small></div><div>'+d.it.map(function(x){
    var t=x.link?'<a href="'+SD.esc(x.link)+'" target="_blank" rel="noopener">'+SD.esc(x.item)+'</a>':SD.esc(x.item);
    return'<div class="item"><span>'+(ICON[x.type.toLowerCase()]||"•")+'</span>'+t+(x.type?'<span class="ttag">'+SD.esc(x.type)+'</span>':'')+'</div>'}).join("")+'</div></div>'}).join("")};

/* ---------- river-run trimester progress ---------- */
SD.run = function(host){var now=new Date(),T=SD.TRI,p=Math.max(0,Math.min(1,(now-T.start)/(T.end-T.start)));
  host.innerHTML='<div class="run"><svg viewBox="0 0 400 96" preserveAspectRatio="none" aria-hidden="true"><path id="rp" d="M6 70 C60 70 70 30 125 36 S195 78 248 58 S330 18 394 26" fill="none" stroke="#1f4f63" stroke-width="16" stroke-linecap="round"/><path id="rd" d="M6 70 C60 70 70 30 125 36 S195 78 248 58 S330 18 394 26" fill="none" stroke="#3d8fb0" stroke-width="16" stroke-linecap="round"/><path d="M6 70 C60 70 70 30 125 36 S195 78 248 58 S330 18 394 26" fill="none" stroke="rgba(232,246,251,.5)" stroke-width="2" stroke-dasharray="6 14"><animate attributeName="stroke-dashoffset" from="0" to="-40" dur="1.2s" repeatCount="indefinite"/></path></svg><div class="raft"><div>🛶</div></div></div>'+
    '<div class="runMeta"><span>'+(T.start.getMonth()+1)+'/'+T.start.getDate()+' put-in</span><b class="pct" style="color:var(--ink)">0%</b><span>'+(T.end.getMonth()+1)+'/'+T.end.getDate()+' take-out</span></div>';
  var path=host.querySelector("#rp"),done=host.querySelector("#rd"),L=path.getTotalLength(),raft=host.querySelector(".raft"),box=host.querySelector(".run");
  done.style.strokeDasharray=L;done.style.strokeDashoffset=L;done.style.transition="stroke-dashoffset 2.4s cubic-bezier(.3,.8,.3,1)";
  function place(q){var pt=path.getPointAtLength(L*q),r=box.getBoundingClientRect();raft.style.left=(pt.x/400*r.width)+"px";raft.style.top=(pt.y/96*r.height)+"px"}
  place(0);setTimeout(function(){done.style.strokeDashoffset=L*(1-p);place(p);var n=0,t=Math.round(p*100),el=host.querySelector(".pct"),iv=setInterval(function(){n=Math.min(t,n+2);el.textContent=n+"% downriver";if(n>=t)clearInterval(iv)},35)},600);
  window.addEventListener("resize",function(){place(p)})};

SD.init = function(){SD.rivers();SD.trout();SD.reveal()};
})();

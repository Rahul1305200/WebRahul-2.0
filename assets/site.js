
(()=>{const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const RM=matchMedia("(prefers-reduced-motion: reduce)").matches, G=window.gsap, ST=window.ScrollTrigger, SPL=window.SplitText;
const MOTION=!RM&&!!(G&&ST);
if(MOTION)document.documentElement.classList.add("anim");

let lenis=null;
const go=y=>lenis?lenis.scrollTo(y,{offset:-72}):document.querySelector(y)?.scrollIntoView({behavior:RM?"auto":"smooth"});
$$('a[href^="#"]').forEach(a=>a.addEventListener("click",e=>{const id=a.getAttribute("href");if(id.length>1&&document.querySelector(id)){e.preventDefault();closeMenus();go(id)}}));

/* header: mega menus with a blurred page behind */
const veil=$("#veil"),hdr=$("#hdr"),shell=$("#mshell"),pill=$("#npill");
// Keep every floating panel below the actual header, including a scrolling admin toolbar.
const positionPanels=()=>{
 const bar=$("#wpadminbar"),r=bar?.getBoundingClientRect();
 const offset=r&&getComputedStyle(bar).display!=="none"?Math.max(0,r.bottom):0;
 const top=offset+(innerWidth<=767?10:14);
 document.body.style.setProperty("--header-top",top+"px");
 document.body.style.setProperty("--menu-top",Math.ceil(hdr.getBoundingClientRect().bottom+8)+"px");
};
positionPanels();
addEventListener("resize",positionPanels);
addEventListener("scroll",positionPanels,{passive:true});
if(window.ResizeObserver){const headerSize=new ResizeObserver(positionPanels);headerSize.observe(hdr);if($("#wpadminbar"))headerSize.observe($("#wpadminbar"))}
const items=$$(".nav>li[data-menu]").map(li=>({li,btn:li.querySelector("button"),panel:$("#"+li.dataset.menu)}));
let active=-1,closeT=null,pinned=false;
const closeMega=()=>{
 clearTimeout(closeT);active=-1;pinned=false;
 items.forEach(o=>{o.li.classList.remove("open");o.btn.setAttribute("aria-expanded","false");o.panel.classList.remove("is-active")});
 shell.classList.remove("on");
 if(!$("#book").classList.contains("on")){hdr.classList.remove("mega-open");veil.classList.remove("on")}
};
const openMega=i=>{
 clearTimeout(closeT);
 if(innerWidth<=1100||$("#book").classList.contains("on"))return;
 if(active!==i)pinned=false;
 active=i;
 items.forEach((o,n)=>{const on=n===i;o.li.classList.toggle("open",on);o.btn.setAttribute("aria-expanded",String(on));o.panel.classList.toggle("is-active",on)});
 positionPanels();shell.scrollTop=0;shell.classList.add("on");hdr.classList.add("mega-open");veil.classList.add("on");
};
const closeMenus=()=>{closeMega();$("#mnav").classList.remove("on");$("#burger").setAttribute("aria-expanded","false")};
const scheduleClose=()=>{clearTimeout(closeT);if(!pinned&&!shell.contains(document.activeElement))closeT=setTimeout(closeMega,180)};
items.forEach((o,i)=>{
 o.btn.addEventListener("pointerenter",e=>{if(e.pointerType==="mouse")openMega(i)});
 o.btn.addEventListener("click",e=>{e.preventDefault();if(active===i&&pinned)closeMega();else{openMega(i);pinned=true}});
 o.btn.addEventListener("keydown",e=>{if(e.key==="ArrowDown"){e.preventDefault();openMega(i);pinned=true;o.panel.querySelector('a')?.focus()}});
});
hdr.addEventListener("pointerenter",()=>clearTimeout(closeT));
shell.addEventListener("pointerenter",()=>clearTimeout(closeT));
hdr.addEventListener("pointerleave",e=>{if(!shell.contains(e.relatedTarget))scheduleClose()});
shell.addEventListener("pointerleave",e=>{if(!hdr.contains(e.relatedTarget))scheduleClose()});
shell.addEventListener("focusin",()=>clearTimeout(closeT));
document.addEventListener("focusin",e=>{if(active>-1&&!hdr.contains(e.target)&&!shell.contains(e.target))closeMega()});
document.addEventListener("click",e=>{if(active>-1&&!hdr.contains(e.target)&&!shell.contains(e.target))closeMega()});
veil.addEventListener("click",closeMenus);
addEventListener("keydown",e=>{if(e.key==="Escape"){
 const from=active>-1&&shell.contains(document.activeElement)?items[active].btn:null;
 closeMenus();closeAI();from?.focus({preventScroll:true});
}});
addEventListener("resize",()=>{
 if(innerWidth<=1100)closeMega();
 else{$("#mnav").classList.remove("on");$("#burger").setAttribute("aria-expanded","false")}
});
$("#burger").addEventListener("click",()=>{const on=!$("#mnav").classList.contains("on");closeMenus();$("#mnav").classList.toggle("on",on);$("#burger").setAttribute("aria-expanded",on)});

/* booking: Google Calendar appointment schedule, embedded in a small card.
   Paste the booking page link here (Google Calendar > the appointment schedule > Share > Website embed, copy the src).
   Until it is set, the card offers WhatsApp and email instead. */
const BOOKING_URL=window.WR_BOOKING_URL||"";
(()=>{const book=$("#book"),btn=$("#bookBtn"),cal=$("#bkCal");if(!book)return;let opener=null,loaded=false;
  const url=BOOKING_URL.trim(),embed=url&&(/calendar\.google\.com\/calendar\/appointments/.test(url)&&!/[?&]gv=true/.test(url)?url+(url.includes("?")?"&":"?")+"gv=true":url);
  if(!url){book.classList.add("no-cal");$("#bkSub").textContent="Message Rahul and he'll send you a time. He replies within 4 hours."}else $("#bkOpen").href=url;
  const load=()=>{if(loaded||!url)return;loaded=true;const f=document.createElement("iframe");f.src=embed;f.title="Rahul's booking calendar";f.loading="eager";f.addEventListener("load",()=>cal.querySelector(".b-load")?.remove(),{once:true});cal.appendChild(f)};
  const first=()=>[...book.querySelectorAll("button,a[href],iframe")].find(x=>x.getClientRects().length&&!x.closest(".b-top"))||$("#bkX");
  const open=from=>{if(book.classList.contains("on"))return;closeMenus();closeAI();opener=from||btn;load();
    book.classList.add("on");veil.classList.add("on");hdr.classList.add("mega-open");btn.setAttribute("aria-expanded","true");lenis?.stop();
    setTimeout(()=>(url?$("#bkX"):first()).focus({preventScroll:true}),60)};
  const close=()=>{if(!book.classList.contains("on"))return;book.classList.remove("on");veil.classList.remove("on");hdr.classList.remove("mega-open");btn.setAttribute("aria-expanded","false");lenis?.start();window.wrUnlockOverlay?.();opener?.focus({preventScroll:true})};
  window.closeBook=close;
  /* warm the calendar up when the pointer heads for a booking button */
  document.addEventListener("pointerover",e=>{if(e.target.closest?.("[data-book]"))load()},{passive:true});
  document.addEventListener("click",e=>{const t=e.target.closest("[data-book]");if(!t)return;e.preventDefault();e.stopPropagation();t===btn&&book.classList.contains("on")?close():open(t)},true);
  $("#bkX").addEventListener("click",close);veil.addEventListener("click",close);
  addEventListener("keydown",e=>{if(e.key==="Escape")close()});
  /* keep focus inside the card while it is open */
  book.addEventListener("keydown",e=>{if(e.key!=="Tab")return;const f=[...book.querySelectorAll("button,a[href],iframe")].filter(x=>x.getClientRects().length);const a=f[0],z=f[f.length-1];if(e.shiftKey&&document.activeElement===a){e.preventDefault();z.focus()}else if(!e.shiftKey&&document.activeElement===z){e.preventDefault();a.focus()}});
})();

/* manifesto: wrap every word; inline icons from the WebRahul set */
(()=>{const p=$("#mtxt");if(!p)return;p.innerHTML=p.textContent.split(/(\s+)/).map(w=>{const m=w.match(/^\[([a-z-]+)\]$/);if(m)return`<span class="ic"><img src="${window.WR_HOME_ASSETS}icons/wr/${m[1]}.svg" alt=""></span>`;return/^\s+$/.test(w)?w:`<span class="w">${w}</span>`}).join("")})();

/* Industries are visitor-controlled; no timed layout changes. */
(()=>{const menu=$("#ftabs"),grid=$("#fgrid"),box=$("#ftx");if(!menu)return;const tabs=$$("#ftabs .ft"),items=$$("#fgrid .fi");
  const delay=10000;
  let cur=0,inView=false,hover=false,timer=null,started=0,remaining=delay;
  const pause=()=>{
    if(timer===null)return;
    clearTimeout(timer);
    timer=null;
    remaining=Math.max(0,remaining-(performance.now()-started));
  };
  const sync=()=>pause();
  const show=(i,focus)=>{cur=(i+tabs.length)%tabs.length;const k=tabs[cur].dataset.k;
    tabs.forEach((t,n)=>{const on=n===cur;t.classList.toggle("on",on);t.setAttribute("aria-selected",String(on));t.tabIndex=on?0:-1});
    grid.setAttribute("aria-labelledby",tabs[cur].id);
    const vis=items.filter(it=>it.dataset.k.split(" ").includes(k));items.forEach(it=>it.hidden=!vis.includes(it));
    if(MOTION)G.fromTo(vis,{opacity:0,y:14},{opacity:1,y:0,duration:.5,stagger:.05,ease:"power2.out",overwrite:true,clearProps:"transform,opacity"});
    if(focus)tabs[cur].focus({preventScroll:true});
    if(menu.scrollWidth>menu.clientWidth){const tr=tabs[cur].getBoundingClientRect(),mr=menu.getBoundingClientRect();menu.scrollTo({left:menu.scrollLeft+tr.left-mr.left-20,behavior:RM?"auto":"smooth"})}
    pause();remaining=delay;sync()};
  tabs.forEach((t,n)=>t.addEventListener("click",()=>show(n)));
  menu.addEventListener("keydown",e=>{const d={ArrowDown:1,ArrowRight:1,ArrowUp:-1,ArrowLeft:-1}[e.key];if(e.key==="Home"){e.preventDefault();show(0,true)}else if(e.key==="End"){e.preventDefault();show(tabs.length-1,true)}else if(d){e.preventDefault();show(tabs.indexOf(e.target.closest(".ft"))+d,true)}});
  box.addEventListener("pointerenter",e=>{if(e.pointerType==="mouse"){hover=true;sync()}});
  box.addEventListener("pointerleave",()=>{hover=false;sync()});
  box.addEventListener("focusin",sync);box.addEventListener("focusout",()=>queueMicrotask(sync));
  document.addEventListener("visibilitychange",sync);
  new IntersectionObserver(([en])=>{inView=en.isIntersecting;sync()},{threshold:.25}).observe(box);
})();

/* review videos: a muted preview plays while you point at the card; a click (or Enter) opens it with sound */
$$("#reviews .rcard[data-vid],.hero-wall-card[data-vid]").forEach(c=>{const id=c.dataset.vid;let pv=null,t=null;
  const play=()=>{if(RM||!matchMedia("(hover:hover)").matches)return;t=setTimeout(()=>{pv=document.createElement("div");pv.className="prev";pv.innerHTML=`<iframe src="https://player.vimeo.com/video/${id}?background=1&autoplay=1&muted=1&loop=1&dnt=1" allow="autoplay" tabindex="-1" title=""></iframe>`;c.insertBefore(pv,c.children[1]);{const f=pv.querySelector("iframe"),w=c.clientWidth,h=c.clientHeight,H=Math.max(h,w*16/9)*1.02;f.style.height=H+"px";f.style.width=H*16/9+"px"}pv.querySelector("iframe").addEventListener("load",()=>setTimeout(()=>pv&&pv.classList.add("on"),600),{once:true})},250)};
  const stop=()=>{clearTimeout(t);if(pv){const o=pv;pv=null;o.classList.remove("on");setTimeout(()=>o.remove(),600)}};
  c.addEventListener("pointerleave",stop);
  c.addEventListener("click",e=>{if(e.defaultPrevented)return;stop();window.openVid?.(id,c)});
  c.addEventListener("keydown",e=>{if(e.key==="Enter"||e.key===" "){e.preventDefault();window.openVid?.(id,c)}})});

/* FAQ: one answer open at a time, like the reference */
$$("#qa details").forEach(d=>d.addEventListener("toggle",()=>{if(d.open)$$("#qa details").forEach(o=>{if(o!==d)o.open=false})}));

/* footer newsletter: opens the visitor's email app addressed to Rahul (no mailing service is connected yet) */
$("#fwNews")?.addEventListener("submit",e=>{e.preventDefault();const m=$("#fwMail").value.trim();if(!m)return;location.href="mailto:hello@webrahul.com?subject="+encodeURIComponent("Add me to the WebRahul tips list")+"&body="+encodeURIComponent("Please add "+m+" to your web and automation tips emails.")});

/* carousels: arrows and mouse drag settle on a card with one smooth glide; touch swipes use native snap */
$$(".rail").forEach(r=>{const prog=r.id==="wrail"?$("#wprog"):$("#rprog"),cards=()=>[...r.children].filter(c=>c.tagName==="ARTICLE");
  const maxL=()=>r.scrollWidth-r.clientWidth,reduce=()=>matchMedia("(prefers-reduced-motion: reduce)").matches;
  const stops=()=>{const base=r.getBoundingClientRect().left-r.scrollLeft;return [...new Set(cards().map(c=>Math.round(Math.min(maxL(),Math.max(0,c.getBoundingClientRect().left-base)))))]};
  const nearest=x=>{const s=stops();let bi=0;s.forEach((v,i)=>{if(Math.abs(v-x)<Math.abs(s[bi]-x))bi=i});return bi};
  let settleT;const settle=()=>{clearTimeout(settleT);r.classList.toggle("drag",false)};
  const glide=x=>{r.classList.add("drag");r.scrollTo({left:x,behavior:reduce()?"auto":"smooth"});clearTimeout(settleT);r.addEventListener("scrollend",settle,{once:true});settleT=setTimeout(settle,900)};
  r._go=d=>{const s=stops(),i=nearest(r.scrollLeft);glide(s[Math.min(s.length-1,Math.max(0,i+d))])};
  const upd=()=>{const max=maxL(),p=max>0?r.scrollLeft/max:0;if(prog){prog.style.width=Math.max(12,100*r.clientWidth/r.scrollWidth)+"%";prog.style.transform=`translateX(${p*(100/(r.clientWidth/r.scrollWidth)-100)}%)`}
    $$(`.arw[data-rail="${r.id}"]`).forEach(a=>a.disabled=(+a.dataset.d<0&&r.scrollLeft<4)||(+a.dataset.d>0&&r.scrollLeft>max-4))};
  r.addEventListener("scroll",upd,{passive:true});addEventListener("resize",upd);upd();
  let down=false,sx=0,sl=0,moved=false,lx=0,lt=0,v=0;
  r.addEventListener("pointerdown",e=>{if(e.pointerType!=="mouse"||e.button!==0)return;down=true;moved=false;sx=lx=e.clientX;lt=performance.now();v=0;sl=r.scrollLeft;clearTimeout(settleT);r.classList.add("drag")});
  addEventListener("pointermove",e=>{if(!down)return;const d=e.clientX-sx,now=performance.now();if(Math.abs(d)>4)moved=true;v=.8*((e.clientX-lx)/Math.max(1,now-lt))+.2*v;lx=e.clientX;lt=now;r.scrollLeft=sl-d});
  addEventListener("pointerup",()=>{if(!down)return;down=false;if(!moved){settle();return}glide(stops()[nearest(r.scrollLeft-v*220)])});
  r.addEventListener("click",e=>{if(moved){e.preventDefault();e.stopPropagation();moved=false}},true)});
$$(".arw[data-rail]").forEach(a=>a.addEventListener("click",()=>$("#"+a.dataset.rail)?._go?.(+a.dataset.d)));

/* map */
(()=>{const m=$("#mapbox svg");if(!m)return;new IntersectionObserver(([e],o)=>{if(e.isIntersecting){m.classList.add("in");o.disconnect()}},{threshold:.3}).observe(m)})();
/* reach: each country tells its own story. The route from Dhaka draws to the country with a light travelling along it,
   the country lights up, and the site we built there opens as a browser window tied to its city by a thin line.
   Several projects in one country take turns. Countries without a public case study show their client count.
   When nobody is pointing, it tours the case-study countries; pointing or keyboard focus takes over. */
(()=>{const box=$("#mapbox"),svg=box&&box.querySelector("svg.map"),raw=$("#reachData");if(!svg||!raw)return;
  const D=JSON.parse(raw.textContent),rc=$("#rc"),lead=svg.querySelector(".lead"),comet=svg.querySelector(".comet");
  const btns=$$(".rk,.rk-more");const VB=[1000,388];
  let cur=null,si=0,stepT=null,resumeT=null,touring=true,inView=false,ti=0,started=false;
  const esc=t=>t.replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
  const pinI='<svg viewBox="0 0 24 24" fill="currentColor" stroke="none"><path d="M12 2a7 7 0 0 0-7 7c0 5 7 13 7 13s7-8 7-13a7 7 0 0 0-7-7zm0 9.5A2.5 2.5 0 1 1 12 6a2.5 2.5 0 0 1 0 5.5z"/></svg>';
  const card=(c,k)=>{const cn=D.c[c];
    if(k==null){const lab=c==="bd"?"Home base: Dhaka":cn.rank?`#${cn.rank} country by clients`:"";
      return `<article class="rc-card stat"><div class="rc-stat"><b>${cn.n}</b><span>clients in<br>${esc(cn.name)}</span></div><p>${lab}</p><a class="rc-go" href="#contact" data-book>Book a call about your project →</a></article>`}
    const st=D.s[k],n=cn.st.length,pg=n>1?`<span class="rc-pg">${cn.st.map((x,i)=>`<button type="button" data-story="${i}" class="${i===si?"on":""}" aria-label="Show ${esc(D.s[x].name)}" aria-pressed="${i===si}"></button>`).join("")}</span>`:"";
    return `<article class="rc-card"><div class="rc-bar"><i></i><i></i><i></i><span>${esc(st.dom)}</span></div><div class="rc-img"><img src="${window.WR_HOME_ASSETS}img/cases/${st.img}.webp" alt="${esc(st.name)}: project preview">${pg}</div><div class="rc-meta"><b>${esc(st.name)}</b><span class="rc-svc">${esc(st.svc)}</span><div class="rc-foot"><span class="rc-place">${pinI}<span>${esc(st.place)}</span></span><a class="rc-go" href="${st.url}" target="_blank" rel="noopener">Case study ↗</a></div></div></article>`};
  const toVB=(x,y)=>{const r=svg.getBoundingClientRect();return[x/r.width*VB[0],y/r.height*VB[1]]};
  const drawLead=pt=>{const el=rc.lastElementChild;if(!el||matchMedia("(max-width:900px)").matches){lead.classList.remove("on");return}
    const sr=svg.getBoundingClientRect(),er=el.getBoundingClientRect(),[x2,y2]=toVB(er.right-sr.left,er.top-sr.top+12),[x1,y1]=pt;
    lead.setAttribute("d",`M${x1} ${y1}Q${(x1+x2)/2} ${Math.min(y1,y2)-30} ${x2} ${y2}`);lead.classList.add("on");
    if(MOTION)G.fromTo(lead,{strokeDashoffset:60},{strokeDashoffset:0,duration:.8,ease:"power2.out",overwrite:true})};
  const swap=html=>{rc.innerHTML=html;const el=rc.lastElementChild;
    if(MOTION)G.fromTo(el,{opacity:0,y:8},{opacity:1,y:0,duration:.25,ease:"power2.out"})};
  const fly=c=>{const g=svg.querySelector(`.rt[data-c="${c}"]`);svg.querySelectorAll(".rt").forEach(r=>r.classList.toggle("on",r===g));if(!g||!MOTION)return;
    const path=g.querySelector(".route"),L=path.getTotalLength(),o={t:0};G.fromTo(path,{strokeDashoffset:1},{strokeDashoffset:0,duration:.8,ease:"power2.out",overwrite:true});
    G.killTweensOf(comet);G.set(comet,{opacity:1});G.to(o,{t:1,duration:.95,ease:"power2.inOut",onUpdate:()=>{const q=path.getPointAtLength(o.t*L);comet.setAttribute("cx",q.x);comet.setAttribute("cy",q.y)},onComplete:()=>G.to(comet,{opacity:0,duration:.4})})};
  const showStory=()=>{const cn=D.c[cur],k=cn.st[si];svg.querySelectorAll(".pp").forEach(p=>{p.classList.toggle("on",p.dataset.c===cur);p.classList.toggle("cur",p.dataset.p===k)});
    swap(card(cur,k));requestAnimationFrame(()=>drawLead(k?D.s[k].pin:cn.end))};
  const go=(c,why)=>{clearTimeout(stepT);if(!D.c[c])return;const same=c===cur;cur=c;if(!same)si=0;
    svg.classList.add("focus");svg.querySelectorAll(".cty").forEach(g=>g.classList.toggle("on",g.dataset.c===c));
    btns.forEach(b=>b.setAttribute("aria-pressed",String(b.dataset.c===c)));
    if(!same)fly(c);showStory();schedule()};
  const schedule=()=>{clearTimeout(stepT)};
  rc.addEventListener("click",e=>{const b=e.target.closest("[data-story]");if(!b)return;si=Number(b.dataset.story);showStory();rc.lastElementChild.querySelector(`[data-story="${si}"]`)?.focus({preventScroll:true})});
  const take=c=>{touring=false;clearTimeout(resumeT);if(c!==cur)go(c,"user")};
  const release=()=>{clearTimeout(resumeT);resumeT=setTimeout(()=>{touring=true;ti=Math.max(0,D.tour.indexOf(cur));schedule()},2600)};
  btns.forEach(b=>{b.addEventListener("focus",()=>take(b.dataset.c));b.addEventListener("click",()=>take(b.dataset.c));b.addEventListener("pointerleave",release);b.addEventListener("blur",release)});
  svg.addEventListener("click",e=>{const g=e.target.closest(".cty,.pp");if(!g)return;const c=g.dataset.c;
    if(g.classList.contains("pp")&&c===cur){touring=false;clearTimeout(resumeT);si=D.c[c].st.indexOf(g.dataset.p);showStory();schedule();return}take(c)});
  svg.addEventListener("pointerleave",release);rc.addEventListener("pointerenter",()=>{touring=false;clearTimeout(resumeT);clearTimeout(stepT)});rc.addEventListener("pointerleave",()=>{schedule();release()});
  addEventListener("resize",()=>{if(cur){const k=D.c[cur].st[si];drawLead(k?D.s[k].pin:D.c[cur].end)}});
  document.addEventListener("visibilitychange",()=>{if(document.hidden)clearTimeout(stepT);else if(cur)schedule()});
  new IntersectionObserver(([e])=>{inView=e.isIntersecting;if(inView){if(!started){started=true;setTimeout(()=>go(D.tour[0],"tour"),900)}else schedule()}else clearTimeout(stepT)},{threshold:.35}).observe(box);
})();
/* counters */
$$("[data-to]").forEach(b=>new IntersectionObserver(([e],o)=>{if(!e.isIntersecting)return;o.disconnect();if(RM)return;const to=+b.dataset.to,suf=b.dataset.suf||"",t0=performance.now();(function f(n){const p=Math.min(1,(n-t0)/1600),v=Math.round(to*(1-Math.pow(1-p,3)));b.textContent=v.toLocaleString("en-US")+suf;if(p<1)requestAnimationFrame(f)})(t0)},{threshold:.6}).observe(b));

/* Gantt, the reference's behaviour: week lines sit under the week labels, each frame spans its weeks; when the chart
   comes into view the labels and canvas fade in, then every frame grows from zero to its width in turn and its
   dots, tags, icon and title fade in after it */
(()=>{const gt=$("#gt");if(!gt)return;const head=gt.querySelector(".gt-head"),canvas=gt.querySelector(".gt-canvas"),grid=gt.querySelector(".gt-grid"),rowsWrap=gt.querySelector(".gt-rows");
  const labels=[...head.children],rows=$$("#gt .gt-row"),flat=()=>matchMedia("(max-width:900px)").matches;
  grid.innerHTML=labels.map(()=>"<i></i>").join("");const lines=[...grid.children];let anchors=[],played=false;
  const at=w=>{const i=w-1;if(anchors.length<2)return anchors[0]||0;if(i<0)return anchors[0]+(anchors[1]-anchors[0])*i;const L=anchors.length-1;if(i>L)return anchors[L]+(anchors[L]-anchors[L-1])*(i-L);const lo=Math.floor(i);return lo===i?anchors[lo]:anchors[lo]+(anchors[lo+1]-anchors[lo])*(i-lo)};
  const measure=()=>{const cr=canvas.getBoundingClientRect(),rr=rowsWrap.getBoundingClientRect();if(!cr.width||flat())return;
    anchors=labels.map(l=>{const r=l.getBoundingClientRect();return r.left+r.width/2-cr.left});
    lines.forEach((ln,i)=>ln.style.setProperty("--x",anchors[i]/cr.width*100+"%"));
    rows.forEach(r=>{const f=r.querySelector(".gt-frame"),s=+r.dataset.start,e=+r.dataset.end,left=at(s)-(rr.left-cr.left),w=Math.max(1,at(e)-at(s));
      f.style.setProperty("--l",left/rr.width*100+"%");f.style.setProperty("--w",w/rr.width*100+"%");f._w=w})};
  measure();if(window.ResizeObserver)new ResizeObserver(measure).observe(canvas);document.fonts?.ready.then(measure);
  if(RM)return;
  // Match the paper tint to the phase at the reading line or under the pointer.
  let tintedRow;
  const tint = row => {
    if (row === tintedRow) return;
    tintedRow = row;
    canvas.style.setProperty("--phase-tint", row.style.getPropertyValue("--tag"));
  };
  let pendingFrame = 0;
  const followScroll = () => {
    if (pendingFrame) return;
    pendingFrame = requestAnimationFrame(() => {
      pendingFrame = 0;
      const readingLine = innerHeight * .52;
      tint(rows.find(row => row.getBoundingClientRect().bottom > readingLine) || rows[rows.length - 1]);
    });
  };
  new IntersectionObserver(([entry]) => {
    if (entry.isIntersecting) {
      followScroll();
      window.addEventListener("scroll", followScroll, {passive:true});
      window.addEventListener("resize", followScroll);
    } else {
      window.removeEventListener("scroll", followScroll);
      window.removeEventListener("resize", followScroll);
    }
  }).observe(canvas);
  canvas.addEventListener("pointermove", event => {
    const row = event.target.closest(".gt-row");
    if (event.pointerType === "mouse" && row) tint(row);
  });
  canvas.addEventListener("pointerleave", followScroll);

})();


/* hero video: the muted preview starts once the page has loaded; the card opens the full video with sound */
/* video lightbox for every review video (window.openVid); the hero video card was removed 30 Nov */
(()=>{
  // The testimonial poster is the preview; load the remote player only on click.
  const box=$("#vbox"),frame=box.querySelector(".frame");
  let back=null;const open=(id="1232567688",from)=>{back=from||$("#reel");frame.innerHTML='<iframe src="https://player.vimeo.com/video/'+id+'?autoplay=1&title=0&byline=0&portrait=0&dnt=1" allow="autoplay; fullscreen; picture-in-picture" allowfullscreen title="Client video review"></iframe><a class="video-external" href="https://vimeo.com/'+id+'" target="_blank" rel="noopener">Open video on Vimeo ↗</a>';window.closeBook?.();closeAI();box.classList.add("on");if(lenis)lenis.stop();$("#vboxX").focus()};
  const close=()=>{box.classList.remove("on");frame.innerHTML="";if(lenis)lenis.start();window.wrUnlockOverlay?.();back?.focus()};window.openVid=open;
  $("#reel")?.addEventListener("click",()=>open());
  $("#reel")?.addEventListener("keydown",e=>{if(e.key==="Enter"||e.key===" "){e.preventDefault();open()}});
  $("#vboxX").addEventListener("click",close);box.addEventListener("click",e=>{if(e.target===box)close()});
  addEventListener("keydown",e=>{if(e.key==="Escape"&&box.classList.contains("on"))close()})})();
/* the assistant button waits until you have left the hero */
(()=>{const fab=$("#aiFab");const upd=()=>fab.classList.toggle("away",scrollY<innerHeight*.6&&!$("#ai").classList.contains("on"));addEventListener("scroll",upd,{passive:true});upd()})();

$$("#mtxt .w,#mtxt .ic").forEach(w=>w.classList.add("on"));
/* ===== AI assistant =====
   Answers come from WebRahul's own site copy (FAQ, services, process, contact). If a server endpoint is set in
   window.WR_AI_ENDPOINT (POST {messages} -> {reply}), questions go to the real AI instead. */
const KB=[
 {k:"price cost budget how much quote rate charge expensive cheap",a:"Every project gets a clear number before anything starts. Simple n8n automations start around $150 to $300; websites and apps are quoted after a short call, with a free, no-pressure plan within 24 hours.",acts:1},
 {k:"long time timeline weeks fast quick deadline how soon delivery",a:"A straightforward website usually takes 2 to 4 weeks. Something more complex with custom functionality or integrations can take 6 to 8 weeks. You get a realistic timeline before we start, not an optimistic one.",acts:1},
 {k:"figma design file existing designs",a:"Yes. Share your Figma file and it gets built out to match the design. If you don't have one yet, every page is designed in Figma and signed off by you before anything is built."},
 {k:"automation n8n zapier automate workflow make crm integration api",a:"WebRahul connects your tools so the busywork runs itself: n8n or Zapier automations, payments, CRM and API connections. Simple automations start around $150 to $300.",acts:1},
 {k:"wordpress elementor woocommerce shopify ecommerce store shop",a:"Yes: WordPress and Elementor sites, plus custom WooCommerce and Shopify stores that are fast, secure and conversion-focused, from product management and payment gateways to custom features."},
 {k:"app web app booking portal dashboard custom software system",a:"Custom web applications built around the way your business works: booking systems, payment flows, client portals, dashboards and internal tools, with live availability, automatic pricing and email notifications."},
 {k:"seo google rank search ranking traffic",a:"SEO covers technical optimization, content improvement and local search growth to help your business rank higher on Google. Every site is built SEO-ready and fast from the start."},
 {k:"support after launch maintenance retainer update fix",a:"You get 30 days of free support after launch. After that the relationship doesn't have to end: updates, fixes or new features, with a monthly retainer if you want Rahul to stay involved."},
 {k:"edit update myself technical code easy",a:"You don't need to know anything technical. You explain the problem in plain language, and after launch you can update text, images and pages yourself without touching code. Most clients are comfortable within the first day."},
 {k:"who team agency freelancer rahul work with talk contact person",a:"You work with Rahul directly, from first message to launch. Behind the scenes, specialists step in where they add the most value: Kanchon leads WordPress builds, Mostakim handles backend, Aziz covers UI/UX design and research, and Sabbir and Abdur Rahim take on full-stack development."},
 {k:"start begin get started hire book call meeting consultation",a:"Send a message with a rough idea of what you need. Rahul will ask a few questions, and if it looks like a good fit you'll jump on a short call to sort out the details. You'll hear back within 24 hours.",acts:1},
 {k:"where based location country bangladesh dhaka timezone remote",a:"WebRahul is based in Dhaka, Bangladesh, and works with clients in 57+ countries, including the US, UK, Australia and Singapore. Location has never been a problem."},
 {k:"reviews rating experience projects portfolio clients trust proof",a:"1,200+ projects delivered, a 4.9★ average from 1000+ reviews, Top Rated Plus on Upwork and Top Rated on Fiverr. Case studies include Billings Roofing, Mag. Gerhard Lechner, Naudia Lorraine Skincare and Zoomies."},
 {k:"email phone whatsapp reach message",a:"Email hello@webrahul.com or call +880 1957-212007. Rahul replies within 4 hours.",acts:1},
];
const SUG=["How much does a website cost?","How long does a project take?","Can you work from my Figma file?","Do you do automations?"];
const body=$("#aiBody"),sugg=$("#aiSugg"),fab=$("#aiFab"),ai=$("#ai"),inp=$("#aiIn");let greeted=false,hist=[];
const actions=`<div class="acts"><a href="mailto:hello@webrahul.com">Book a free call</a><a class="alt" href="mailto:hello@webrahul.com">Email Rahul</a></div>`;
const add=(who,html)=>{const d=document.createElement("div");d.className="msg "+who;d.innerHTML=html;body.appendChild(d);body.scrollTop=body.scrollHeight;return d};
const typeOut=(el,text,done)=>{let i=0;const step=()=>{i=Math.min(text.length,i+3);el.textContent=text.slice(0,i);body.scrollTop=body.scrollHeight;if(i<text.length)setTimeout(step,12);else done&&done()};step()};
const answer=q=>{const w=q.toLowerCase().replace(/[^a-z0-9\s]/g," ").split(/\s+/).filter(x=>x.length>2);let best=null,bs=0;KB.forEach(e=>{const keys=e.k.split(" ");let s=0;w.forEach(x=>{if(keys.some(k=>k===x||(x.length>3&&k.startsWith(x.slice(0,4)))))s++});if(s>bs){bs=s;best=e}});
  return bs?best:{a:"Good question. That one is best answered by Rahul himself. Send it over and you'll hear back within 4 hours.",acts:1}};
const reply=async q=>{const t=add("bot",'<div class="typing"><i></i><i></i><i></i></div>');t.style.padding="0";hist.push({role:"user",content:q});
  let r=null;if(window.WR_AI_ENDPOINT){try{const res=await fetch(window.WR_AI_ENDPOINT,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({messages:hist})});r={a:(await res.json()).reply,acts:1}}catch(e){r=null}}
  if(!r)r=answer(q);await new Promise(s=>setTimeout(s,650));t.style.padding="";t.innerHTML='<span class="tx"></span>';typeOut(t.querySelector(".tx"),r.a,()=>{if(r.acts)t.insertAdjacentHTML("beforeend",actions);body.scrollTop=body.scrollHeight});hist.push({role:"assistant",content:r.a})};
const renderSug=()=>{sugg.innerHTML=SUG.map(s=>`<button type="button">${s}</button>`).join("");sugg.querySelectorAll("button").forEach(b=>b.onclick=()=>ask(b.textContent))};
const ask=q=>{q=q.trim();if(!q)return;add("me",q.replace(/</g,"&lt;"));inp.value="";sugg.innerHTML="";reply(q)};
const openAI=()=>{closeMenus();window.closeBook?.();fab.setAttribute("aria-expanded","true");ai.classList.add("on");fab.classList.add("hide");if(!greeted){greeted=true;const g=add("bot",'<span class="tx"></span>');typeOut(g.querySelector(".tx"),"Hi! I'm the WebRahul assistant. Ask me about prices, timelines, services or how to get started.",renderSug)}setTimeout(()=>inp.focus(),350)};
const closeAI=()=>{const wasOpen=ai.classList.contains("on");ai.classList.remove("on");fab.classList.remove("hide");fab.setAttribute("aria-expanded","false");if(wasOpen)fab.focus({preventScroll:true})};
fab.addEventListener("click",openAI);$("#aiX").addEventListener("click",closeAI);$("#aiForm").addEventListener("submit",e=>{e.preventDefault();ask(inp.value)});
})();

// Goodspeed adaptation: accessible case accordion and manual image selection.
document.querySelectorAll('.case-item').forEach(item=>item.addEventListener('toggle',()=>{
  if(item.open)document.querySelectorAll('.case-item').forEach(other=>{if(other!==item)other.open=false});
}));
document.querySelectorAll('.case-thumbs button').forEach(button=>button.addEventListener('click',()=>{
  const gallery=button.closest('.case-gallery'),main=gallery.querySelector('.case-main');
  main.src=button.dataset.image;main.alt=button.querySelector('img').alt;
  gallery.querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',String(b===button)));
}));
document.querySelectorAll('.service-card').forEach(card=>{
  card.addEventListener('pointerenter',()=>card.classList.add('is-story'));
  card.addEventListener('pointerleave',()=>card.classList.remove('is-story'));
});

// Keep named footer/menu destinations aligned with the selected content.
document.querySelectorAll('[data-industry]').forEach(a=>a.addEventListener('click',()=>{
 document.querySelector(`#ftabs [data-k="${a.dataset.industry}"]`)?.click();
}));
document.querySelectorAll('a[href^="#case-"]').forEach(a=>a.addEventListener('click',()=>{
 const item=document.querySelector(a.hash);if(item){item.open=true;requestAnimationFrame(()=>item.scrollIntoView({block:'start',behavior:'smooth'}))}
}));
document.querySelectorAll('.case-item>summary').forEach(summary=>summary.addEventListener('click',()=>{
 const item=summary.parentElement;
 if(!item.open){document.querySelectorAll('.case-item').forEach(other=>{if(other!==item)other.open=false});requestAnimationFrame(()=>item.scrollIntoView({block:'start',behavior:'smooth'}))}
}));
// Modal dialogs contain focus and stop background scrolling without resetting scroll position.
(()=>{
 const book=document.querySelector('#book'),video=document.querySelector('#vbox');
 const roots=[document.querySelector('main'),document.querySelector('.ftr'),document.querySelector('#hdr'),document.querySelector('#aiFab')];
 window.wrUnlockOverlay=()=>{document.documentElement.style.overflow='';roots.forEach(e=>{if(e)e.inert=false})};
 const sync=()=>{const on=book.classList.contains('on')||video.classList.contains('on');document.documentElement.style.overflow=on?'hidden':'';roots.forEach(e=>{if(e)e.inert=on})};
 [book,video].forEach(e=>new MutationObserver(sync).observe(e,{attributes:true,attributeFilter:['class']}));
 document.addEventListener('keydown',e=>{
  const modal=video.classList.contains('on')?video:book.classList.contains('on')?book:null;
  if(!modal||e.key!=='Tab')return;
  const list=[...modal.querySelectorAll('button,a[href],iframe,input')].filter(e=>e.getClientRects().length);
  const first=list[0],last=list.at(-1);
  if(e.shiftKey&&document.activeElement===first){e.preventDefault();last?.focus()}
  else if(!e.shiftKey&&document.activeElement===last){e.preventDefault();first?.focus()}
 });
 document.querySelector('#aiFab').setAttribute('aria-expanded','false');
 document.querySelector('#aiFab').setAttribute('aria-controls','ai');
})();


/* tm3 entrance: the team section rises in once when a quarter of it is on screen */
(()=>{const sec=document.getElementById("team");if(!sec||!sec.classList.contains("tm3"))return;if(!("IntersectionObserver" in window)||matchMedia("(prefers-reduced-motion: reduce)").matches){sec.classList.add("is-in");return}const io=new IntersectionObserver(es=>{if(es.some(e=>e.isIntersecting)){sec.classList.add("is-in");io.disconnect()}},{threshold:.25});io.observe(sec)})();

/* work stage: logo tabs switch the project on click only; a panel with data-video set gets a muted loop that plays while on screen */
(()=>{const root=document.getElementById("wk");if(!root||!root.classList.contains("wkx"))return;
const tabs=[...root.querySelectorAll(".wkx-t")],reduce=matchMedia("(prefers-reduced-motion: reduce)").matches;
const show=(tab,focus)=>{tabs.forEach(t=>{const on=t===tab,p=document.getElementById(t.getAttribute("aria-controls"));t.setAttribute("aria-selected",on);t.tabIndex=on?0:-1;if(!p)return;p.hidden=!on;p.classList.toggle("is-in",on);p.querySelectorAll("video").forEach(v=>on?v.play().catch(()=>{}):v.pause())});if(focus)tab.focus()};
tabs.forEach((t,i)=>{t.addEventListener("click",()=>show(t));t.addEventListener("keydown",e=>{const d=e.key==="ArrowRight"?1:e.key==="ArrowLeft"?-1:0;if(e.key==="Home")show(tabs[0],1);else if(e.key==="End")show(tabs[tabs.length-1],1);else if(d){e.preventDefault();show(tabs[(i+d+tabs.length)%tabs.length],1)}})});
const byHash=h=>{const t=tabs.find(t=>"#"+t.getAttribute("aria-controls")===h);if(t)show(t);return t};
document.querySelectorAll('a[href^="#case-"]').forEach(a=>a.addEventListener("click",()=>{if(byHash(a.hash))requestAnimationFrame(()=>document.getElementById("work").scrollIntoView({block:"start",behavior:reduce?"auto":"smooth"}))}));
if(location.hash.startsWith("#case-"))byHash(location.hash);
/* video slots: <div class="wkx-media" data-video="path.mp4"> */
const vids=[];root.querySelectorAll(".wkx-media[data-video]").forEach(m=>{const src=m.dataset.video;if(!src||reduce)return;const img=m.querySelector("img"),v=document.createElement("video");Object.assign(v,{muted:true,loop:true,playsInline:true,preload:"none",src});v.setAttribute("muted","");if(img){v.poster=img.currentSrc||img.src;img.replaceWith(v)}else m.append(v);vids.push(v)});
if(vids.length&&"IntersectionObserver" in window){const io=new IntersectionObserver(es=>es.forEach(e=>{const v=e.target;if(e.isIntersecting&&!v.closest("[hidden]"))v.play().catch(()=>{});else v.pause()}),{threshold:.35});vids.forEach(v=>io.observe(v))}
})();

/* AI button steps aside while the footer's bottom row is on screen, so it never covers those links */
(()=>{const fab=document.getElementById("aiFab"),bot=document.querySelector(".fw-bot");if(!fab||!bot||!("IntersectionObserver" in window))return;new IntersectionObserver(([e])=>fab.classList.toggle("atend",e.isIntersecting)).observe(bot)})();

/* Services menu links open their own row in the Services accordion */
(()=>{const open=h=>{const d=document.querySelector(h);if(!d||!d.matches("details.svx-i"))return;d.open=true};
document.querySelectorAll('a[href^="#svc-"]').forEach(a=>a.addEventListener("click",()=>{open(a.hash);window.closeMenus?.()}));
if(location.hash.startsWith("#svc-"))open(location.hash)})();

/* element reveal: the hero's parts fade up one after another on load; in every other section each block
   (heading, row, card, column) fades up as it enters the screen, staggered with its neighbours.
   Uses the `translate` property, so hover transforms on the same elements keep working. Checked on scroll,
   resize and load (no observers or frame callbacks), so nothing can stay hidden if those are throttled. */
(()=>{
  if(matchMedia("(prefers-reduced-motion: reduce)").matches)return;
  const HERO="#hero :is(.rating,h1,.sub,.ctas,.pr-stats,.hero-work)";
  const BLOCKS=[
    "#industries :is(.sec-head,.ft-side,#fgrid)",
    "#services :is(.sv-head,.svx-i)",
    "#work :is(.wk-head,.wkx-stage,.wkx-tabs)",
    "#process :is(.sv-head,.gt)",
    "#team .tm3-bench-head",
    "#reach :is(.sec-head,.rgrid>*)",
    "#reviews :is(.sec-head,.rcard,.rv-foot)",
    "#why :is(.wy-head,.wy-row)",
    "#faq :is(.left>div,.ask,.qa details)",
    "footer :is(.fw-col,.fw-form,.fw-soc,.fw-mid>*,.fw-brand,.fw-banner)"
  ].join(",");
  const done=(el,d)=>setTimeout(()=>{el.classList.remove("rv","rv-in");el.style.removeProperty("--rv-d")},d+900);
  const hero=[...document.querySelectorAll(HERO)];
  hero.forEach((el,i)=>{el.classList.add("rv");el.style.setProperty("--rv-d",(120+i*90)+"ms")});
  setTimeout(()=>hero.forEach((el,i)=>{el.classList.add("rv-in");done(el,120+i*90)}),40);
  let waiting=[...document.querySelectorAll(BLOCKS)].filter(el=>!el.closest("[hidden],.mega,#ai,#hero"));
  waiting.forEach(el=>el.classList.add("rv"));
  let queued=false;
  const check=()=>{queued=false;const vh=innerHeight,vw=innerWidth,now=[];
    waiting=waiting.filter(el=>{const r=el.getBoundingClientRect();
      const on=r.top<vh*.92&&r.bottom>0&&r.left<vw&&r.right>0&&(r.width||r.height);
      if(on)now.push([r.top,r.left,el]);return !on});
    now.sort((a,b)=>a[0]-b[0]||a[1]-b[1]).forEach(([,,el],i)=>{const dl=Math.min(i*80,480);el.style.setProperty("--rv-d",dl+"ms");el.classList.add("rv-in");done(el,dl)});
    if(!waiting.length){removeEventListener("scroll",ask,true);removeEventListener("resize",ask);clearInterval(poll)}};
  const ask=()=>{if(!queued){queued=true;setTimeout(check,60)}};
  addEventListener("scroll",ask,{passive:true,capture:true});addEventListener("resize",ask);addEventListener("load",ask);
  setTimeout(check,80);
  const poll=setInterval(check,250);
  addEventListener("beforeprint",()=>{waiting.forEach(el=>el.classList.remove("rv"));waiting=[]});
})();


/* ===================== inner pages ===================== */
/* fade up any [data-rv] element as it reaches the screen (same .rv/.rv-in styles as the homepage) */
(()=>{
  const els=[...document.querySelectorAll("[data-rv]")];
  if(!els.length||matchMedia("(prefers-reduced-motion: reduce)").matches)return;
  els.forEach(el=>el.classList.add("rv"));
  let waiting=els,queued=false;
  const done=(el,d)=>setTimeout(()=>{el.classList.remove("rv","rv-in");el.style.removeProperty("--rv-d")},d+900);
  const check=()=>{queued=false;const vh=innerHeight,now=[];
    waiting=waiting.filter(el=>{const r=el.getBoundingClientRect();const on=r.top<vh*.92&&r.bottom>0&&(r.width||r.height);if(on)now.push(el);return!on});
    now.forEach((el,i)=>{const d=Math.min(i*80,480);el.style.setProperty("--rv-d",d+"ms");el.classList.add("rv-in");done(el,d)});
    if(!waiting.length){removeEventListener("scroll",ask,true);clearInterval(poll)}};
  const ask=()=>{if(!queued){queued=true;setTimeout(check,60)}};
  addEventListener("scroll",ask,{passive:true,capture:true});addEventListener("resize",ask);
  setTimeout(check,60);const poll=setInterval(check,250);
})();

/* case-study filter */
(()=>{
  const bar=document.querySelector(".ci-filter"),grid=document.getElementById("ciGrid");if(!bar||!grid)return;
  const empty=document.getElementById("ciEmpty");
  bar.addEventListener("click",e=>{const b=e.target.closest("button[data-f]");if(!b)return;
    bar.querySelectorAll("button").forEach(x=>x.setAttribute("aria-pressed",String(x===b)));
    let shown=0;grid.querySelectorAll(".ci-card").forEach(c=>{const on=b.dataset.f==="all"||c.dataset.cat.split(" ").includes(b.dataset.f);c.hidden=!on;if(on){shown++;c.classList.remove("rv");}});
    if(empty)empty.hidden=shown>0;});
})();

/* contact form: no mail service is connected yet, so it opens the visitor's email app with every field filled in */
(()=>{
  const f=document.getElementById("ctForm");if(!f)return;
  f.addEventListener("submit",e=>{e.preventDefault();
    const d=new FormData(f),name=(d.get("name")||"").trim(),email=(d.get("email")||"").trim(),msg=(d.get("msg")||"").trim();
    for(const [k,v] of [["name",name],["email",email],["msg",msg]]){if(!v){f.querySelector(`[name="${k}"]`).focus();return}}
    const lines=[`Name: ${name}`,`Email: ${email}`];
    if(d.get("site"))lines.push(`Website: ${d.get("site")}`);
    const need=d.getAll("need");if(need.length)lines.push(`Needs: ${need.join(", ")}`);
    if(d.get("budget"))lines.push(`Budget: ${d.get("budget")}`);
    lines.push("",msg);
    location.href="mailto:hello@webrahul.com?subject="+encodeURIComponent("New project from "+name)+"&body="+encodeURIComponent(lines.join("\n"));
    f.classList.add("is-sent");});
})();


/* service page story. Wide, tall screens: the section is pinned and its scroll progress picks the step (the stepper
   opens it, finished steps are marked done, the stage plays its screen); a step title scrolls to that step.
   Other screens: steps are stacked and a step's screen plays once its top comes into view. */
(()=>{
  const ss=document.querySelector(".ss");if(!ss)return;
  const steps=[...ss.querySelectorAll(".ss-step")],tabs=[...ss.querySelectorAll(".ss-tab")];
  const scenes=[...ss.querySelectorAll(".ss-stage .ss-scene")];
  const pinned=matchMedia("(min-width:1101px) and (min-height:760px)");
  const calm=matchMedia("(prefers-reduced-motion: reduce)");
  let cur=-1,queued=false;
  const set=i=>{if(i===cur)return;cur=i;
    steps.forEach((s,k)=>{s.classList.toggle("is-on",k===i);s.classList.toggle("is-done",k<i)});
    scenes.forEach((s,k)=>s.classList.toggle("is-on",k===i));
    tabs.forEach((t,k)=>t.setAttribute("aria-expanded",String(!pinned.matches||k===i)))};
  const run=()=>{const r=ss.getBoundingClientRect();return{r,len:Math.max(r.height-innerHeight,1)}};
  const check=()=>{queued=false;let on=0;
    if(pinned.matches){const {r,len}=run();const p=Math.min(Math.max(-r.top/len,0),.9999);on=Math.floor(p*steps.length)}
    else steps.forEach((s,k)=>{if(s.getBoundingClientRect().top<innerHeight*.75)on=k});
    set(on)};
  const ask=()=>{if(!queued){queued=true;setTimeout(check,30)}};
  tabs.forEach((t,k)=>t.addEventListener("click",()=>{if(!pinned.matches)return;
    const {r,len}=run();scrollTo({top:scrollY+r.top+len*(k+.5)/steps.length,behavior:calm.matches?"auto":"smooth"})}));
  ss.classList.add("is-live");
  addEventListener("scroll",ask,{passive:true});addEventListener("resize",ask);
  pinned.addEventListener("change",()=>{cur=-1;check()});check();

  /* each screen is drawn at its design size (--dw x --dh) and scaled to its box, like a video */
  const fit=b=>{const cs=getComputedStyle(b),dw=+cs.getPropertyValue("--dw")||680,dh=+cs.getPropertyValue("--dh")||560,pad=+cs.getPropertyValue("--pad")||0;
    const k=Math.min(1,(b.clientWidth-2*pad)/dw,(b.clientHeight-2*pad)/dh);   /* never larger than drawn: page text stays on top */if(k>0)b.style.setProperty("--k",k.toFixed(4))};
  const boxes=[...ss.querySelectorAll(".ss-stage-in,.ss-inline")];
  if("ResizeObserver" in window){const ro=new ResizeObserver(es=>es.forEach(e=>fit(e.target)));boxes.forEach(b=>ro.observe(b))}
  const fitAll=()=>boxes.forEach(fit);addEventListener("resize",fitAll);fitAll();
})();

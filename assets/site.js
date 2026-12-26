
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
const items=$$(".nav>li[data-menu]").map(li=>({li,btn:li.querySelector(":scope>:is(a,button)"),panel:$("#"+li.dataset.menu)}));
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
const setMnav=on=>{const m=$("#mnav"),b=$("#burger");if(!m||!b)return;m.classList.toggle("on",on);b.setAttribute("aria-expanded",on);b.setAttribute("aria-label",on?"Close menu":"Open menu");b.querySelector("use")?.setAttribute("href",on?"#x":"#menu");const book=$("#book")?.classList.contains("on");veil.classList.toggle("on",on||book||shell.classList.contains("on"));document.documentElement.classList.toggle("wr-menu-on",on);if(on)lenis?.stop();else if(!book)lenis?.start()};
const closeMenus=()=>{closeMega();setMnav(false)};
const scheduleClose=()=>{clearTimeout(closeT);if(!pinned&&!shell.contains(document.activeElement))closeT=setTimeout(closeMega,180)};
items.forEach((o,i)=>{
 o.btn.addEventListener("pointerenter",e=>{if(e.pointerType==="mouse")openMega(i)});
 let touch=false;o.btn.addEventListener("pointerdown",e=>{touch=e.pointerType==="touch"});
 // a menu word that is a link (Case Studies) goes to its page; by touch the first tap opens the menu, the second one goes
 o.btn.addEventListener("click",e=>{if(o.btn.href&&!(touch&&active!==i))return;e.preventDefault();if(active===i&&pinned)closeMega();else{openMega(i);pinned=true}});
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
 else setMnav(false)
});
$("#burger").addEventListener("click",()=>{const on=!$("#mnav").classList.contains("on");closeMega();setMnav(on)});
$("#mnav").addEventListener("click",e=>{if(e.target.closest("a"))setMnav(false)});
/* the band behind the floating header shows once the page moves; on phones the chat button steps aside while scrolling down */
(()=>{const root=document.documentElement,dock=$("#aiDock");let y0=scrollY;const upd=()=>{const y=scrollY;root.classList.toggle("wr-scrolled",y>4);if(dock&&Math.abs(y-y0)>8){dock.classList.toggle("scrolldn",innerWidth<768&&y>y0&&!$("#ai")?.classList.contains("on"));y0=y}};addEventListener("scroll",upd,{passive:true});upd()})();

/* booking: Google Calendar appointment schedule, embedded in a small card.
   Paste the booking page link here (Google Calendar > the appointment schedule > Share > Website embed, copy the src).
   Until it is set, the card offers WhatsApp and email instead. */
const BOOKING_URL=window.WR_BOOKING_URL||"";
/* the booking page: every Book a call link goes there (book.py); the header button carries the right path */
const BOOK_URL=document.getElementById("bookBtn")?.getAttribute("href")||"book/";
(()=>{const book=$("#book"),btn=$("#bookBtn"),cal=$("#bkCal");if(!book)return;let opener=null,loaded=false;
  const url=BOOKING_URL.trim(),embed=url&&(/calendar\.google\.com\/calendar\/appointments/.test(url)&&!/[?&]gv=true/.test(url)?url+(url.includes("?")?"&":"?")+"gv=true":url);
  if(!url){book.classList.add("no-cal");$("#bkSub").textContent="Message Rahul and he'll send you a time. He replies within 30 minutes."}else $("#bkOpen").href=url;
  const load=()=>{if(loaded||!url)return;loaded=true;const f=document.createElement("iframe");f.src=embed;f.title="Rahul's booking calendar";f.loading="eager";f.addEventListener("load",()=>cal.querySelector(".b-load")?.remove(),{once:true});cal.appendChild(f)};
  const first=()=>[...book.querySelectorAll("button,a[href],iframe")].find(x=>x.getClientRects().length&&!x.closest(".b-top"))||$("#bkX");
  const open=from=>{if(book.classList.contains("on"))return;closeMenus();closeAI();opener=from||btn;load();
    book.classList.add("on");veil.classList.add("on");hdr.classList.add("mega-open");btn.setAttribute("aria-expanded","true");lenis?.stop();
    setTimeout(()=>(url?$("#bkX"):first()).focus({preventScroll:true}),60)};
  const close=()=>{if(!book.classList.contains("on"))return;book.classList.remove("on");veil.classList.remove("on");hdr.classList.remove("mega-open");btn.setAttribute("aria-expanded","false");lenis?.start();window.wrUnlockOverlay?.();opener?.focus({preventScroll:true})};
  window.closeBook=close;
  /* warm the calendar up when the pointer heads for a booking button */
  document.addEventListener("pointerover",e=>{if(e.target.closest?.("[data-book]"))load()},{passive:true});
  document.addEventListener("click",e=>{const t=e.target.closest("[data-book]");if(!t)return;const hr=t.getAttribute("href")||"";if(hr&&hr[0]!=="#")return;e.preventDefault();e.stopPropagation();t===btn&&book.classList.contains("on")?close():open(t)},true);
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
    grid.scrollLeft=0;grid.dispatchEvent(new Event("scroll"));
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
$$(".rail,#fgrid").forEach(r=>{const prog=r.id==="wrail"?$("#wprog"):$("#rprog"),cards=()=>[...r.children].filter(c=>c.tagName==="ARTICLE"&&!c.hidden);
  const maxL=()=>r.scrollWidth-r.clientWidth,reduce=()=>matchMedia("(prefers-reduced-motion: reduce)").matches;
  const stops=()=>{const base=r.getBoundingClientRect().left-r.scrollLeft;return [...new Set(cards().map(c=>Math.round(Math.min(maxL(),Math.max(0,c.getBoundingClientRect().left-base)))))]};
  const nearest=x=>{const s=stops();let bi=0;s.forEach((v,i)=>{if(Math.abs(v-x)<Math.abs(s[bi]-x))bi=i});return bi};
  let settleT;const settle=()=>{clearTimeout(settleT);r.classList.toggle("drag",false)};
  const glide=x=>{r.classList.add("drag");r.scrollTo({left:x,behavior:reduce()?"auto":"smooth"});clearTimeout(settleT);r.addEventListener("scrollend",settle,{once:true});settleT=setTimeout(settle,900)};
  r._go=d=>{const s=stops(),i=nearest(r.scrollLeft);glide(s[Math.min(s.length-1,Math.max(0,i+d))])};
  const upd=()=>{const max=maxL(),p=max>0?r.scrollLeft/max:0;if(prog){prog.style.width=Math.max(12,100*r.clientWidth/r.scrollWidth)+"%";prog.style.transform=`translateX(${p*(100/(r.clientWidth/r.scrollWidth)-100)}%)`}
    $$(`.arw[data-rail="${r.id}"]`).forEach(a=>a.disabled=(+a.dataset.d<0&&r.scrollLeft<4)||(+a.dataset.d>0&&r.scrollLeft>max-4));
    const ct={fgrid:"#fcount",rrail:"#rcount"}[r.id];if(ct&&$(ct))$(ct).textContent=`${nearest(r.scrollLeft)+1} of ${cards().length}`};
  r.addEventListener("scroll",upd,{passive:true});addEventListener("resize",upd);upd();
  let down=false,sx=0,sl=0,moved=false,lx=0,lt=0,v=0;
  r.addEventListener("pointerdown",e=>{if(e.pointerType!=="mouse"||e.button!==0||maxL()<4)return;down=true;moved=false;sx=lx=e.clientX;lt=performance.now();v=0;sl=r.scrollLeft;clearTimeout(settleT);r.classList.add("drag")});
  addEventListener("pointermove",e=>{if(!down)return;const d=e.clientX-sx,now=performance.now();if(Math.abs(d)>4)moved=true;v=.8*((e.clientX-lx)/Math.max(1,now-lt))+.2*v;lx=e.clientX;lt=now;r.scrollLeft=sl-d});
  addEventListener("pointerup",()=>{if(!down)return;down=false;if(!moved){settle();return}glide(stops()[nearest(r.scrollLeft-v*220)])});
  r.addEventListener("click",e=>{if(moved){e.preventDefault();e.stopPropagation();moved=false}},true)});
$$(".arw[data-rail]").forEach(a=>a.addEventListener("click",()=>$("#"+a.dataset.rail)?._go?.(+a.dataset.d)));

/* map */
(()=>{const m=$("#mapbox svg");if(!m)return;new IntersectionObserver(([e],o)=>{if(e.isIntersecting){m.classList.add("in");o.disconnect()}},{threshold:.3}).observe(m)})();
/* reach: each country tells its own story. The route from Bangladesh draws to the country with a light travelling along it,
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
    if(k==null){const lab=c==="bd"?"Home base: Dinajpur":cn.rank?`#${cn.rank} country by clients`:"";
      return `<article class="rc-card stat"><div class="rc-stat"><b>${cn.n}</b><span>clients in<br>${esc(cn.name)}</span></div><p>${lab}</p><a class="rc-go" href="${BOOK_URL}" data-book>Book a call about your project<img src="${window.WR_HOME_ASSETS}icons/wr/book-call.svg" alt="" width="18" height="18"></a></article>`}
    const st=D.s[k],n=cn.st.length,pg=n>1?`<span class="rc-pg">${cn.st.map((x,i)=>`<button type="button" data-story="${i}" class="${i===si?"on":""}" aria-label="Show ${esc(D.s[x].name)}" aria-pressed="${i===si}"></button>`).join("")}</span>`:"";
    return `<article class="rc-card"><div class="rc-bar"><i></i><i></i><i></i><span>${esc(st.dom)}</span></div><div class="rc-img"><img src="${window.WR_HOME_ASSETS}${st.img}" alt="${esc(st.name)}: the website" width="1200" height="675"></div><div class="rc-meta">${pg}<b>${esc(st.name)}</b><span class="rc-svc">${esc(st.svc)}</span><div class="rc-foot"><span class="rc-place">${pinI}<span>${esc(st.place)}</span></span><a class="rc-go" href="${st.url}" target="_blank" rel="noopener">Case study<img src="${window.WR_HOME_ASSETS}icons/wr/arrow-link.svg" alt="" width="18" height="18"></a></div></div></article>`};
  const toVB=(x,y)=>{const r=svg.getBoundingClientRect();return[x/r.width*VB[0],y/r.height*VB[1]]};
  const drawLead=pt=>{const el=rc.lastElementChild;if(!el||matchMedia("(max-width:1100px)").matches){lead.classList.remove("on");return}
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
  /* phones and tablets: the first project is already there, so nothing jumps when the tour starts */
  if(matchMedia("(max-width:1100px)").matches)rc.innerHTML=card(D.tour[0],D.c[D.tour[0]].st[0]);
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
  const labels=[...head.children],rows=$$("#gt .gt-row"),flat=()=>matchMedia("(max-width:1100px)").matches;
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
(()=>{const fab=$("#aiDock")||$("#aiFab");const upd=()=>fab.classList.toggle("away",scrollY<innerHeight*.6&&!$("#ai").classList.contains("on"));addEventListener("scroll",upd,{passive:true});upd()})();

$$("#mtxt .w,#mtxt .ic").forEach(w=>w.classList.add("on"));
/* ===== AI assistant =====
   Answers come from WebRahul's own site copy (FAQ, services, process, contact). If a server endpoint is set in
   window.WR_AI_ENDPOINT (POST {messages} -> {reply}), questions go to the real AI instead. */
const KB=[
 {k:"price cost budget how much quote rate charge expensive cheap",a:"Every project gets a clear number before anything starts. Simple n8n automations start around $150 to $300; websites and apps are quoted after a short call, with a reply within 30 minutes and a free, no-pressure plan.",acts:1},
 {k:"long time timeline weeks fast quick deadline how soon delivery",a:"A straightforward website usually takes 2 to 4 weeks. Something more complex with custom functionality or integrations can take 6 to 8 weeks. You get a realistic timeline before we start, not an optimistic one.",acts:1},
 {k:"figma design file existing designs",a:"Yes. Share your Figma file and it gets built out to match the design. If you don't have one yet, every page is designed in Figma and signed off by you before anything is built."},
 {k:"automation n8n zapier automate workflow make crm integration api",a:"WebRahul connects your tools so the busywork runs itself: n8n or Zapier automations, payments, CRM and API connections. Simple automations start around $150 to $300.",acts:1},
 {k:"wordpress elementor woocommerce shopify ecommerce store shop",a:"Yes: WordPress and Elementor sites, plus custom WooCommerce and Shopify stores that are fast, secure and conversion-focused, from product management and payment gateways to custom features."},
 {k:"app web app booking portal dashboard custom software system",a:"Custom web applications built around the way your business works: booking systems, payment flows, client portals, dashboards and internal tools, with live availability, automatic pricing and email notifications."},
 {k:"seo google rank search ranking traffic",a:"SEO covers technical optimization, content improvement and local search growth to help your business rank higher on Google. Every site is built SEO-ready and fast from the start."},
 {k:"support after launch maintenance retainer update fix",a:"The relationship doesn't have to end at launch: updates, fixes or new features, with a monthly retainer if you want Rahul to stay involved."},
 {k:"edit update myself technical code easy",a:"You don't need to know anything technical. You explain the problem in plain language, and after launch you can update text, images and pages yourself without touching code. Most clients are comfortable within the first day."},
 {k:"who team agency freelancer rahul work with talk contact person",a:"You work with Rahul directly, from first message to launch. Behind the scenes, specialists step in where they add the most value: Kanchon leads WordPress builds, Mostakim handles backend, Aziz covers UI/UX design and research, and Sabbir and Abdur Rahim take on full-stack development."},
 {k:"start begin get started hire book call meeting consultation",a:"Send a message with a rough idea of what you need. Rahul will ask a few questions, and if it looks like a good fit you'll jump on a short call to sort out the details. You'll hear back within 30 minutes.",acts:1},
 {k:"where based location country bangladesh dinajpur dhaka timezone remote",a:"WebRahul is based in Dinajpur, Bangladesh, and works with clients in 57+ countries, including the US, UK, Australia and Singapore. Location has never been a problem."},
 {k:"reviews rating experience projects portfolio clients trust proof",a:"1,500 projects and 1,000+ five-star reviews across Upwork and Fiverr. Case studies include Billings Roofing, Mag. Gerhard Lechner, MYALCHE and Zoomies."},
 {k:"email phone whatsapp reach message",a:"Email hello@webrahul.com or call +880 1957-212007. Rahul replies within 30 minutes.",acts:1},
];
const SUG=["How much does a website cost?","How long does a project take?","Can you work from my Figma file?","Do you do automations?"];
const body=$("#aiBody"),sugg=$("#aiSugg"),fab=$("#aiFab"),ai=$("#ai"),inp=$("#aiIn");let greeted=false,hist=[];
const icon=n=>`<img alt="" src="${$("#ai .ai-hd span img").getAttribute("src").replace("reply-time",n)}">`;
const ICONS={"New website":"website-design","Online store":"ecommerce","Automation":"ai-automation","Web app":"web-app","SEO":"seo","A question":"faq","As soon as possible":"fast-delivery","In the next month":"timeline","Just exploring":"search","How much does a website cost?":"price-tag","How long does a project take?":"timeline","Can you work from my Figma file?":"figma-to-wordpress","Do you do automations?":"ai-automation"};
const choice=s=>`<button type="button">${icon(ICONS[s]||"faq")}${s}</button>`;
const add=(who,html)=>{const d=document.createElement("div");d.className="msg "+who;d.innerHTML=html;body.appendChild(d);body.scrollTop=body.scrollHeight;return d};
const typeOut=(el,text,done)=>{let i=0;const step=()=>{i=Math.min(text.length,i+3);el.textContent=text.slice(0,i);body.scrollTop=body.scrollHeight;if(i<text.length)setTimeout(step,12);else done&&done()};step()};
const answer=q=>{const w=q.toLowerCase().replace(/[^a-z0-9\s]/g," ").split(/\s+/).filter(x=>x.length>2);let best=null,bs=0;KB.forEach(e=>{const keys=e.k.split(" ");let s=0;w.forEach(x=>{if(keys.some(k=>k===x||(x.length>3&&k.startsWith(x.slice(0,4)))))s++});if(s>bs){bs=s;best=e}});
  return bs?best:{a:"Good question. That one is best answered by Rahul himself. Send it over and you'll hear back within 30 minutes.",acts:1}};
const reply=async q=>{const t=add("bot",'<div class="typing"><i></i><i></i><i></i></div>');hist.push({role:"user",content:q});
  let r=null;if(window.WR_AI_ENDPOINT){try{const res=await fetch(window.WR_AI_ENDPOINT,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({messages:hist})});r={a:(await res.json()).reply,acts:1}}catch(e){r=null}}
  if(!r)r=answer(q);await new Promise(s=>setTimeout(s,650));t.innerHTML='<span class="tx"></span>';typeOut(t.querySelector(".tx"),r.a,()=>{if(r.acts)t.insertAdjacentHTML("afterend",doActs());body.scrollTop=body.scrollHeight});hist.push({role:"assistant",content:r.a})};
const renderSug=()=>{sugg.innerHTML=SUG.map(choice).join("");sugg.querySelectorAll("button").forEach(b=>b.onclick=()=>ask(b.textContent));sugg.classList.remove("is-grid");body.appendChild(sugg);body.scrollTop=body.scrollHeight};
const ask=q=>{q=q.trim();if(!q)return;add("me",q.replace(/</g,"&lt;"));inp.value="";sugg.innerHTML="";reply(q)};
const dock=$("#aiDock")||fab,WA="8801957212007";
const NEEDS=["New website","Online store","Automation","Web app","SEO","A question"];
const WHEN=["As soon as possible","In the next month","Just exploring"];
const PAGE=(()=>{const p=location.pathname,m=p.match(/services\/([^/]+)/);
  if(/case-studies\/[^/]+\//.test(p))return{fab:"Want a site like this?",nudge:"Like what you see? Tell me what you need in two taps and I'll reply within 30 minutes with the next step for your free plan."};
  if(m)return{fab:"Get a plan for your project",need:{"ecommerce-automation":"Online store","website-design":"New website","web-apps":"Web app","api-automation":"Automation","seo":"SEO"}[m[1]]};
  return{fab:"Discuss your project"}})();
const lead={need:"",when:""};
const waLink=()=>`https://wa.me/${WA}?text=${encodeURIComponent(`Hi Rahul, I found you on webrahul.com${lead.need?`. I need: ${lead.need}`:""}${lead.when?`. Timing: ${lead.when}`:""}. (${document.title})`)}`;
const mailLink=()=>`mailto:hello@webrahul.com?subject=${encodeURIComponent(lead.need?`${lead.need} project`:"Project enquiry")}&body=${encodeURIComponent(`Hi Rahul,\n\n${lead.need?`I need: ${lead.need}\n`:""}${lead.when?`Timing: ${lead.when}\n`:""}\nA bit about the project:\n`)}`;
const doActs=()=>{body.querySelectorAll(".acts").forEach(a=>a.remove());return actsHtml()};
const actsHtml=()=>`<div class="acts"><a class="btn btn-primary" href="${BOOK_URL}" data-book>Book a free call${$("#bookBtn svg").outerHTML}</a><a class="btn btn-ghost" href="${waLink()}" target="_blank" rel="noopener"><svg class="wa" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path fill="currentColor" d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413Z"/></svg>WhatsApp</a><a class="btn btn-ghost" href="${mailLink()}">${icon("email")}Email</a></div>`;
const chips=(list,fn)=>{sugg.innerHTML=list.map(choice).join("");sugg.querySelectorAll("button").forEach(b=>b.onclick=()=>{const v=b.textContent;add("me",v);sugg.innerHTML="";ai.focus({preventScroll:true});fn(v)});sugg.classList.toggle("is-grid",list.every(s=>s.length<18));body.appendChild(sugg);body.scrollTop=body.scrollHeight};
const say=(text,then,acts)=>{const t=add("bot",'<span class="tx"></span>');typeOut(t.querySelector(".tx"),text,()=>{if(acts)t.insertAdjacentHTML("afterend",doActs());body.scrollTop=body.scrollHeight;then&&then()})};
const askNeed=()=>{const list=PAGE.need?[PAGE.need,...NEEDS.filter(n=>n!==PAGE.need)]:NEEDS;say("Hi, I'm Rahul's assistant. What can we help you with?",()=>chips(list,v=>{if(v==="A question"){say("Sure. Ask me anything, or pick one of these.",renderSug);inp.focus();return}lead.need=v;say("Good. When would you like to start?",()=>chips(WHEN,w=>{lead.when=w;say(`Thanks. ${{"New website":"Websites are","Online store":"Online stores are","Automation":"Automation is","Web app":"Web apps are","SEO":"SEO is"}[v]} exactly what we do. Book a short call to get your free plan, or send a message and Rahul will reply within 30 minutes.`,null,true)}))}))};
const openAI=()=>{closeMenus();window.closeBook?.();hideNudge(true);fab.setAttribute("aria-expanded","true");ai.classList.add("on");dock.classList.add("hide");if(!greeted){greeted=true;askNeed()}setTimeout(()=>(matchMedia("(hover:hover)").matches?inp:ai).focus({preventScroll:true}),350)};
const closeAI=()=>{const wasOpen=ai.classList.contains("on");ai.classList.remove("on");dock.classList.remove("hide");fab.setAttribute("aria-expanded","false");if(wasOpen)fab.focus({preventScroll:true})};
const nudge=$("#aiNudge");let nudged=false;try{nudged=sessionStorage.getItem("wrNudge")==="1"}catch(e){}
function hideNudge(keep){if(nudge)nudge.hidden=true;if(keep){try{sessionStorage.setItem("wrNudge","1")}catch(e){}nudged=true}}
const showNudge=()=>{if(nudged||!nudge||ai.classList.contains("on")||dock.classList.contains("away")||dock.classList.contains("atend"))return;if(PAGE.nudge)$("#aiNudgeT").textContent=PAGE.nudge;nudge.hidden=false;nudged=true;try{sessionStorage.setItem("wrNudge","1")}catch(e){}};
if(nudge){setTimeout(showNudge,25000);addEventListener("scroll",()=>{if(scrollY>(document.documentElement.scrollHeight-innerHeight)*.55)showNudge()},{passive:true});
  $("#aiNudgeGo").addEventListener("click",openAI);$("#aiNudgeX").addEventListener("click",()=>hideNudge(true))}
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
 const roots=[document.querySelector('main'),document.querySelector('.ftr'),document.querySelector('#hdr'),document.querySelector('#aiDock')];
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
/* the chat button and its invitation step aside for the contact card (they covered the form) and for the footer's last line */
(()=>{const fab=document.getElementById("aiDock")||document.getElementById("aiFab"),spots=[...document.querySelectorAll(".cta3-card,.fw-bot")],seen=new Set,nudge=document.getElementById("aiNudge");if(!fab||!spots.length||!("IntersectionObserver" in window))return;
  const io=new IntersectionObserver(es=>{es.forEach(e=>seen[e.isIntersecting?"add":"delete"](e.target));const on=seen.size>0;fab.classList.toggle("atend",on);if(on&&nudge)nudge.hidden=true},{rootMargin:"0px 0px -24px"});
  const end=new IntersectionObserver(([e])=>{seen[e.isIntersecting?"add":"delete"](e.target);fab.classList.toggle("atend",seen.size>0)});
  spots.forEach(s=>(s.matches(".fw-bot")?end:io).observe(s))})();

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
  const HERO="#hero :is(.rating,.hp-proof,h1,.sub,.ctas,.pr-stats,.hero-show)";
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
      const small=vw<=1100,on=r.top<vh*(small?1.6:.92)&&r.left<vw*(small?2:1)&&(r.width||r.height);
      if(on)now.push([r.top,r.left,el]);return !on});
    now.sort((a,b)=>a[0]-b[0]||a[1]-b[1]).forEach(([,,el],i)=>{const dl=innerWidth<=1100?0:Math.min(i*80,480);el.style.setProperty("--rv-d",dl+"ms");el.classList.add("rv-in");done(el,dl)});
    if(!waiting.length){removeEventListener("scroll",ask,true);removeEventListener("resize",ask);clearInterval(poll)}};
  const ask=()=>{if(!queued){queued=true;setTimeout(check,60)}};
  addEventListener("scroll",ask,{passive:true,capture:true});addEventListener("resize",ask);addEventListener("load",ask);
  setTimeout(check,80);
  const poll=setInterval(check,250);
  addEventListener("beforeprint",()=>{waiting.forEach(el=>el.classList.remove("rv"));waiting=[]});
})();

/* closing call to action: the faces pop in. Pointing at a need shows a real project of that kind and asks the matching question; picking it
   fills the hidden field and starts the visitor's line (never over their own words). The contact page uses the same card. */
(()=>{const calm=matchMedia("(prefers-reduced-motion: reduce)");document.querySelectorAll(".cta3,.ct-card").forEach(sec=>{
  const form=sec.querySelector("form");if(!form)return;
  const need=form.querySelector("[name=need]"),text=form.querySelector("textarea"),bar=form.querySelector(".cta3-picks"),picks=[...bar.children],pics=[...form.querySelectorAll(".cta3-stage img")],asks=[...form.querySelectorAll(".cta3-q p")];
  let at=0,want=-1,z=1,wait=0;
  const get=i=>{const m=pics[i];if(m.dataset.src){m.src=m.dataset.src;delete m.dataset.src}return m.decode().catch(()=>{})};
  const ask=i=>asks.forEach((p,k)=>p.classList.toggle("is-on",k===i));
  const show=async i=>{if(want===i)return;want=i;ask(i+1);if(i===at)return;await get(i);if(want!==i||i===at)return;at=i;const mine=++z,e=pics[i],clear=()=>{if(mine===z)pics.forEach(o=>{if(o!==e)o.hidden=true})};
    e.hidden=false;e.style.zIndex=z;if(calm.matches)clear();else e.animate([{clipPath:"inset(100% 0 0 0)"},{clipPath:"inset(0)"}],{duration:650,easing:"cubic-bezier(.76,0,.18,1)"}).onfinish=clear};
  const picked=()=>picks.findIndex(b=>b.getAttribute("aria-pressed")==="true"),press=b=>picks.forEach(x=>x.setAttribute("aria-pressed",String(x===b)));
  picks.forEach((b,i)=>{b.addEventListener("pointerenter",e=>{if(e.pointerType!=="mouse")return;clearTimeout(wait);wait=setTimeout(()=>show(i),110)});
    b.addEventListener("click",e=>{clearTimeout(wait);const on=picks[picked()]!==b,v=text.value.trim(),fresh=!v||picks.some(x=>x.dataset.start.trim()===v);
      press(on?b:null);need.value=on?b.dataset.need:"";if(fresh)text.value=on?b.dataset.start:"";show(i);
      /* a mouse goes straight to the line; on touch the keyboard would cover the card, and keyboard users keep their place */
      if(on&&e.detail&&matchMedia("(hover:hover) and (pointer:fine)").matches){text.focus({preventScroll:true});text.setSelectionRange(text.value.length,text.value.length)}})});
  bar.addEventListener("pointerleave",()=>{clearTimeout(wait);const i=picked();if(i>-1)show(i);else{want=-1;ask(0)}});
  /* after a reload the browser puts the old answers back: match the tabs to them */
  addEventListener("pageshow",()=>{const i=picks.findIndex(b=>b.dataset.need===need.value);if(i>-1){press(picks[i]);show(i)}else need.value=""});
  if(!("IntersectionObserver" in window))return;
  new IntersectionObserver((es,o)=>{if(!es.some(e=>e.isIntersecting))return;o.disconnect();picks.forEach((_,i)=>get(i))},{rootMargin:"500px"}).observe(sec);
  if(calm.matches||!sec.matches(".cta3"))return;sec.classList.add("is-armed");
  new IntersectionObserver((es,o)=>{if(!es.some(e=>e.isIntersecting))return;o.disconnect();sec.classList.add("is-live")},{rootMargin:"0px 0px -25%"}).observe(sec.querySelector(".cta3-h"))})})();
/* cta3-send: the contact card sends to Rahul. No mail service is connected yet, so it opens the visitor's email app
   with the need, the line, their name and email and the page they were on filled in, then says so in the card. */
(()=>{document.querySelectorAll(".cta3-card").forEach(f=>f.addEventListener("submit",e=>{e.preventDefault();
  if(!f.reportValidity())return;const d=new FormData(f),name=d.get("name").trim(),need=d.get("need");
  const lines=[`Name: ${name}`,`Email: ${d.get("email").trim()}`];if(need)lines.push(`Needs: ${need}`);lines.push(`Page: ${document.title}`,"",d.get("msg").trim());
  location.href="mailto:hello@webrahul.com?subject="+encodeURIComponent((need?need+" project":"New project")+" from "+name)+"&body="+encodeURIComponent(lines.join("\n"));
  f.classList.add("is-sent")}))})();


/* ===================== inner pages ===================== */
/* fade up any [data-rv] element as it reaches the screen (same .rv/.rv-in styles as the homepage) */
(()=>{
  const els=[...document.querySelectorAll("[data-rv]")];
  if(!els.length||matchMedia("(prefers-reduced-motion: reduce)").matches)return;
  els.forEach(el=>el.classList.add("rv"));
  let waiting=els,queued=false;
  const done=(el,d)=>setTimeout(()=>{el.classList.remove("rv","rv-in");el.style.removeProperty("--rv-d")},d+900);
  const check=()=>{queued=false;const vh=innerHeight,now=[];
    waiting=waiting.filter(el=>{const r=el.getBoundingClientRect();const on=r.top<vh*(innerWidth<=1100?1.6:.92)&&(r.width||r.height);if(on)now.push(el);return!on});
    now.forEach((el,i)=>{const d=innerWidth<=1100?0:Math.min(i*80,480);el.style.setProperty("--rv-d",d+"ms");el.classList.add("rv-in");done(el,d)});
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

/* blog post: the "On this page" list marks the section being read */
(()=>{const toc=document.querySelector(".bl-toc");if(!toc||!("IntersectionObserver" in window))return;
const map=new Map([...toc.querySelectorAll("a")].map(a=>[decodeURIComponent(a.hash.slice(1)),a]));let cur=null;
const io=new IntersectionObserver(es=>es.forEach(e=>{if(!e.isIntersecting)return;cur&&cur.classList.remove("is-on");cur=map.get(e.target.id)||null;cur&&cur.classList.add("is-on")}),{rootMargin:"-15% 0px -70% 0px"});
map.forEach((a,id)=>{const h=document.getElementById(id);if(h)io.observe(h)})})();


/* service page story: every step stands on its own beside its screen (all sizes). A step's screen plays once its top comes into view. */
(()=>{
  const ss=document.querySelector(".ss");if(!ss)return;
  const steps=[...ss.querySelectorAll(".ss-step")];
  let cur=-1,queued=false;
  const check=()=>{queued=false;let on=0;steps.forEach((s,k)=>{if(s.getBoundingClientRect().top<innerHeight*.75)on=k});
    if(on===cur)return;cur=on;steps.forEach((s,k)=>s.classList.toggle("is-on",k===on))};
  const ask=()=>{if(!queued){queued=true;setTimeout(check,30)}};
  ss.querySelectorAll(".ss-tab").forEach(t=>{t.setAttribute("aria-expanded","true");t.tabIndex=-1});   /* titles, nothing to open */
  addEventListener("scroll",ask,{passive:true});addEventListener("resize",ask);check();

  /* each screen is drawn at its design size (--dw x --dh) and scaled to its box, like a video */
  const fit=b=>{const cs=getComputedStyle(b),dw=+cs.getPropertyValue("--dw")||680,dh=+cs.getPropertyValue("--dh")||560,pad=+cs.getPropertyValue("--pad")||0;
    const u=parseFloat(getComputedStyle(document.documentElement).fontSize)/16||1,k=Math.min(1,(b.clientWidth-2*pad*u)/(dw*u),(b.clientHeight-2*pad*u)/(dh*u));   /* never larger than drawn: page text stays on top */if(k>0)b.style.setProperty("--k",k.toFixed(4))};
  const boxes=[...ss.querySelectorAll(".ss-inline")],fitAll=()=>boxes.forEach(fit);
  if("ResizeObserver" in window){const ro=new ResizeObserver(es=>es.forEach(e=>fit(e.target)));boxes.forEach(b=>ro.observe(b))}
  addEventListener("resize",fitAll);fitAll();
})();

/* Booking page (/book/), markup in book.py. Steps: day and time -> details -> booked.
   Every day is open; the visitor picks any start time on a clock (5-minute steps, at least an hour from now).
   FRONT END ONLY for now. The two calls below are where the calendar API plugs in; they already behave like network
   calls (each month loads once, with a "Checking times…" state), so nothing else here needs to change:
     getBusy(from,to)   -> Rahul's busy times in that range, as [[start,end],…] in ms (e.g. Cal.com /v2/calendars/busy-times)
     sendBooking(data)  -> create the booking (e.g. Cal.com POST /v2/bookings) */
(()=>{const root=document.getElementById("booking");if(!root)return;
const CONFIG={length:30,               // a 30-minute call
  notice:60,ahead:60,                  // at least 1 hour from now, up to 60 days ahead
  start:[10,0]};                       // the time the clock shows first, when it is free
const RM=matchMedia("(prefers-reduced-motion: reduce)").matches,MIN=6e4,DAY=864e5;
const getBusy=(from,to)=>new Promise(r=>setTimeout(()=>r([]),RM?0:450));
const sendBooking=data=>new Promise(r=>setTimeout(()=>r({ok:true,data}),RM?150:900));

const $=(s,el=root)=>el.querySelector(s),$$=(s,el=root)=>[...el.querySelectorAll(s)];
const store={get(k){try{return localStorage.getItem("wr-bk-"+k)}catch(e){return null}},set(k,v){try{localStorage.setItem("wr-bk-"+k,v)}catch(e){}}};
const esc=s=>String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const pad=n=>String(n).padStart(2,"0");

/* ---------- time zone (found for you) and formats ---------- */
const guess=(()=>{try{return Intl.DateTimeFormat().resolvedOptions().timeZone||"UTC"}catch(e){return"UTC"}})();
const valid=z=>{try{new Intl.DateTimeFormat("en",{timeZone:z});return true}catch(e){return false}};
let tz=store.get("tz");if(!tz||!valid(tz))tz=valid(guess)?guess:"UTC";
const h12=(()=>{try{return/h1[12]/.test(new Intl.DateTimeFormat(undefined,{hour:"numeric"}).resolvedOptions().hourCycle||"h23")}catch(e){return true}})();
const F=new Map(),fm=(loc,o)=>{const k=loc+JSON.stringify(o)+tz;if(!F.has(k))F.set(k,new Intl.DateTimeFormat(loc,{timeZone:tz,...o}));return F.get(k)};
const ampm=s=>s.replace(/\s?AM$/," am").replace(/\s?PM$/," pm");
const keyOf=at=>fm("en-CA",{year:"numeric",month:"2-digit",day:"2-digit"}).format(at);
const timeOf=at=>ampm(fm(h12?"en-US":"en-GB",{hour:"numeric",minute:"2-digit",hour12:h12}).format(at));
const dayOf=at=>fm("en-GB",{weekday:"long",day:"numeric",month:"long"}).format(at);
const keyDate=k=>{const[y,m,d]=k.split("-").map(Number);return Date.UTC(y,m-1,d,12)};
const kf=o=>new Intl.DateTimeFormat("en-GB",{timeZone:"UTC",...o});
const keyLabel=k=>kf({weekday:"long",day:"numeric",month:"long"}).format(keyDate(k));
const OLD={Calcutta:"Kolkata",Saigon:"Ho Chi Minh",Kiev:"Kyiv",Rangoon:"Yangon",Katmandu:"Kathmandu",Godthab:"Nuuk"};   // old names some browsers still report
const city=z=>{if(z==="UTC")return"UTC";const c=z.split("/").pop();return(OLD[c]||c).replace(/_/g," ")};
const region=z=>z.includes("/")?z.split("/")[0].replace(/_/g," "):"Coordinated Universal Time";
const OFF=new Map(),offOf=z=>{if(!OFF.has(z)){let v="";try{v=new Intl.DateTimeFormat("en-US",{timeZone:z,timeZoneName:"shortOffset"}).formatToParts(Date.now()).find(p=>p.type==="timeZoneName").value}catch(e){}OFF.set(z,v==="GMT"?"GMT+0":v)}return OFF.get(z)};
/* a wall time in the visitor's zone -> ms (two passes, so daylight-saving days come out right) */
const offAt=ms=>{const p=fm("en-US",{hourCycle:"h23",year:"numeric",month:"numeric",day:"numeric",hour:"numeric",minute:"numeric"}).formatToParts(ms),g=t=>+p.find(x=>x.type===t).value;
  return Date.UTC(g("year"),g("month")-1,g("day"),g("hour")%24,g("minute"))-Math.floor(ms/MIN)*MIN};
const toUtc=(k,h,m)=>{const[y,mo,d]=k.split("-").map(Number),g=Date.UTC(y,mo-1,d,h,m);return g-offAt(g-offAt(g))};

/* ---------- state ---------- */
let view=null,day=null,loading=false,busyR=[],H=10,M=0,AP="am",mode="h",pick=null,booked=null;
const cache=new Map(),STEPS=[0,5,10,15,20,25,30,35,40,45,50,55];
const earliest=()=>Date.now()+CONFIG.notice*MIN,latest=()=>Date.now()+CONFIG.ahead*DAY;
const free=at=>at>=earliest()&&at<=latest()&&!busyR.some(([s,e])=>at<e&&at+CONFIG.length*MIN>s);
const dayOpen=k=>toUtc(k,23,55)>=earliest()&&toUtc(k,0,0)<=latest();
const h24=(h=H,ap=AP)=>h%12+(ap==="pm"?12:0);
const cur=()=>day?toUtc(day,h24(),M):null;
const monthOf=k=>{const[y,m]=k.split("-").map(Number);return{y,m:m-1}};
const cmpM=(a,b)=>(a.y-b.y)*12+(a.m-b.m);
const shift=(v,n)=>{const t=v.y*12+v.m+n;return{y:Math.floor(t/12),m:t%12}};
const lo=()=>monthOf(keyOf(Date.now())),hi=()=>monthOf(keyOf(latest()));
const prefix=v=>`${v.y}-${pad(v.m+1)}-`;
const daysIn=v=>new Date(Date.UTC(v.y,v.m+1,0)).getUTCDate();
const openIn=v=>{const out=[];for(let d=1;d<=daysIn(v);d++){const k=prefix(v)+pad(d);if(dayOpen(k))out.push(k)}return out};

/* ---------- the month ---------- */
const days=$("#bkDays");
function renderCal(){const{y,m}=view,first=Date.UTC(y,m,1),lead=(new Date(first).getUTCDay()+6)%7;
  $("#bkMonth").textContent=kf({month:"long",year:"numeric"}).format(first);
  const today=keyOf(Date.now()),open=loading?[]:openIn(view),tab=open.includes(day)?day:open[0];let h="";
  for(let i=0;i<lead;i++)h+='<span class="bk-d is-pad" aria-hidden="true"></span>';
  for(let d=1;d<=daysIn(view);d++){const k=prefix(view)+pad(d),t=k===today?" is-today":"";
    h+=open.includes(k)?`<button type="button" class="bk-d${t}" data-day="${k}" aria-pressed="${k===day}" tabindex="${k===tab?0:-1}" aria-label="${keyLabel(k)}${k===today?", today":""}">${d}</button>`
       :`<span class="bk-d is-off${t}" aria-hidden="true">${d}</span>`}
  days.innerHTML=h;days.setAttribute("aria-busy",String(loading));
  $('[data-nav="-1"]').disabled=loading||cmpM(view,lo())<=0;$('[data-nav="1"]').disabled=loading||cmpM(view,hi())>=0}
async function goMonth(v,keep){view=v;loading=true;root.classList.add("is-loading");renderCal();renderClock();
  const k=v.y*12+v.m;if(!cache.has(k))cache.set(k,getBusy(Date.UTC(v.y,v.m,1)-14*36e5,Date.UTC(v.y,v.m+1,1)+14*36e5));   /* wide enough for any zone */
  const got=await cache.get(k);busyR=busyR.concat(got);loading=false;root.classList.remove("is-loading");
  const open=openIn(v);if(!(keep&&open.includes(day)))day=open[0]||null;fixTime();renderCal();renderClock()}
const setUrl=k=>{try{const u=new URL(location.href);u.searchParams.set("date",k);history.replaceState(history.state,"",u)}catch(e){}};
function selectDay(k,focus){day=k;fixTime();renderCal();renderClock();setUrl(k);
  if(focus)days.querySelector(`[data-day="${k}"]`)?.focus({preventScroll:true});
  if(innerWidth<1101){const c=$(".bk-clock"),r=c.getBoundingClientRect();if(r.top>innerHeight*.7)c.scrollIntoView({behavior:RM?"auto":"smooth",block:"start"})}}
days.addEventListener("click",e=>{const b=e.target.closest("[data-day]");if(b)selectDay(b.dataset.day,true)});
days.addEventListener("keydown",e=>{const b=e.target.closest("[data-day]");if(!b)return;
  const step={ArrowLeft:-1,ArrowRight:1,ArrowUp:-7,ArrowDown:7}[e.key];if(!step&&e.key!=="Home"&&e.key!=="End")return;e.preventDefault();
  const all=$$("[data-day]",days).map(x=>x.dataset.day);let to;
  if(e.key==="Home")to=all[0];else if(e.key==="End")to=all[all.length-1];
  else{const target=new Date(keyDate(b.dataset.day)+step*DAY).toISOString().slice(0,10);to=step>0?all.find(k=>k>=target):[...all].reverse().find(k=>k<=target)}
  if(to){$$("[data-day]",days).forEach(x=>x.tabIndex=x.dataset.day===to?0:-1);days.querySelector(`[data-day="${to}"]`).focus()}});
$$(".bk-nav").forEach(b=>b.addEventListener("click",()=>{if(!b.disabled)goMonth(shift(view,+b.dataset.nav))}));

/* ---------- the clock: tap or drag the dial, hours then minutes ---------- */
const nums=$("#bkNums"),dial=$("#bkDial");
const hourOk=(h,ap=AP)=>!!day&&STEPS.some(m=>free(toUtc(day,h24(h,ap),m)));
const minOk=m=>!!day&&free(toUtc(day,h24(),m));
const apOk=ap=>!!day&&[12,1,2,3,4,5,6,7,8,9,10,11].some(h=>hourOk(h,ap));
const setWall=(hh,mm)=>{H=hh%12||12;AP=hh<12?"am":"pm";M=mm};
function fixTime(){if(!day||free(cur()))return;                    /* keep the visitor's time when it still fits */
  if(free(toUtc(day,...CONFIG.start)))return setWall(...CONFIG.start);
  for(const s of[15,5])for(let t=0;t<1440;t+=s)if(free(toUtc(day,t/60|0,t%60)))return setWall(t/60|0,t%60)}
function renderClock(){const ready=!loading&&!!day,vals=mode==="h"?[12,1,2,3,4,5,6,7,8,9,10,11]:STEPS;
  $("#bkDayH").textContent=loading?"Checking times…":day?keyLabel(day):"No open days this month";
  $("#bkHourV").textContent=H;$("#bkMinV").textContent=pad(M);
  $$(".bk-seg").forEach(s=>{s.setAttribute("aria-pressed",String(s.dataset.mode===mode));s.disabled=!ready});
  $$(".bk-ampm button").forEach(b=>{b.setAttribute("aria-pressed",String(b.dataset.ap===AP));b.disabled=!ready||!apOk(b.dataset.ap)});
  nums.setAttribute("aria-label",mode==="h"?"Hours":"Minutes");
  nums.innerHTML=vals.map((v,i)=>{const a=i*Math.PI/6,x=50+40*Math.sin(a),y=50-40*Math.cos(a),on=v===(mode==="h"?H:M),ok=ready&&(mode==="h"?hourOk(v):minOk(v));
    return `<button type="button" class="bk-n" data-v="${v}" style="left:${x.toFixed(2)}%;top:${y.toFixed(2)}%" aria-pressed="${on}"${ok?"":" disabled"} aria-label="${mode==="h"?v+" o'clock":pad(v)+" minutes"}">${mode==="h"?v:pad(v)}</button>`}).join("");
  dial.style.setProperty("--a",vals.indexOf(mode==="h"?H:M)*30+"deg");dial.classList.toggle("is-off",!ready);
  const at=cur(),ok=ready&&free(at);
  $("#bkClockMsg").textContent=!ready?"":ok?`${timeOf(at)} – ${timeOf(at+CONFIG.length*MIN)}, ${city(tz)} time`:"That time has passed. Pick a later time.";
  $("#bkClockMsg").classList.toggle("is-bad",ready&&!ok);
  renderAside()}
function setVal(v){if(mode==="h"){if(!hourOk(v))return;H=v;if(!minOk(M)){const m=STEPS.find(minOk);if(m!=null)M=m}}else{if(!minOk(v))return;M=v}renderClock()}
let drag=false;
const fromPoint=e=>{const r=dial.getBoundingClientRect(),x=e.clientX-r.left-r.width/2,y=e.clientY-r.top-r.height/2;if(Math.hypot(x,y)<r.width*.12)return;
  let a=Math.atan2(x,-y)*180/Math.PI;if(a<0)a+=360;const i=Math.round(a/30)%12;setVal(mode==="h"?(i||12):i*5)};
dial.addEventListener("pointerdown",e=>{if(loading||!day||e.button>0)return;drag=true;dial.setPointerCapture(e.pointerId);fromPoint(e);e.preventDefault()});
dial.addEventListener("pointermove",e=>{if(drag)fromPoint(e)});
const endDrag=()=>{if(!drag)return;drag=false;if(mode==="h")setTimeout(()=>{mode="m";renderClock()},RM?0:160)};
dial.addEventListener("pointerup",endDrag);dial.addEventListener("pointercancel",()=>{drag=false});
nums.addEventListener("click",e=>{if(e.detail)return;const b=e.target.closest("[data-v]");if(!b)return;   /* keyboard: Enter or Space on a number */
  setVal(+b.dataset.v);if(mode==="h"){mode="m";renderClock();nums.querySelector('[aria-pressed="true"]')?.focus()}});
$$(".bk-seg").forEach(s=>{s.addEventListener("click",()=>{mode=s.dataset.mode;renderClock()});
  s.addEventListener("keydown",e=>{const d={ArrowUp:1,ArrowDown:-1}[e.key];if(!d)return;e.preventDefault();mode=s.dataset.mode;
    if(mode==="h"){let h=H;for(let i=0;i<12;i++){h=(h+d+11)%12+1;if(hourOk(h)){setVal(h);break}}}
    else{let m=M;for(let i=0;i<12;i++){m=(m+d*5+60)%60;if(minOk(m)){setVal(m);break}}}renderClock()})});
$$(".bk-ampm button").forEach(b=>b.addEventListener("click",()=>{AP=b.dataset.ap;
  if(!free(cur())){for(let t=0;t<720;t+=15){const hh=h24(12,AP)+(t/60|0);if(free(toUtc(day,hh,t%60))){setWall(hh,t%60);break}}}renderClock()}));

/* ---------- "Your call": fills in as you pick ---------- */
function renderAside(){const at=pick||(root.dataset.step==="date"&&!loading&&day&&free(cur())?cur():null);
  $$("[data-f=day]").forEach(x=>x.textContent=at?dayOf(at):day&&!loading?keyLabel(day):"Pick a day");
  $$("[data-f=time]").forEach(x=>x.textContent=at?`${timeOf(at)} – ${timeOf(at+CONFIG.length*MIN)}`:"Pick a time");
  $$("[data-f=tz]").forEach(x=>x.textContent=`${city(tz)} time (${offOf(tz)})`);
  $("#bkGo").disabled=!at}
$("#bkGo").addEventListener("click",()=>{const at=cur();if(!at||!free(at))return;pick=at;toDetails()});

/* ---------- time zone: shown as one line, Change opens a search ---------- */
const tzBtn=$("#bkTzBtn"),pop=$("#bkTzPop"),q=$("#bkTzQ"),list=$("#bkTzList");
const ZONES=(()=>{let z=[];try{z=Intl.supportedValuesOf("timeZone")}catch(e){}
  if(!z.length)z=["UTC","Europe/London","Europe/Dublin","Europe/Paris","Europe/Berlin","Europe/Zurich","Europe/Vienna","Europe/Amsterdam","America/New_York","America/Chicago","America/Denver","America/Los_Angeles","America/Toronto","America/Sao_Paulo","Asia/Dubai","Asia/Kolkata","Asia/Dhaka","Asia/Singapore","Asia/Tokyo","Australia/Sydney"];
  if(!z.includes("UTC"))z.push("UTC");return z})();
let act=0,shown=[];
function renderTz(){$("#bkTzLabel").textContent=`${city(tz)} time (${offOf(tz)})`}
function renderZones(){const s=q.value.trim().toLowerCase().replace(/\s+/g,"_"),nowT=Date.now();
  const lead=[tz,guess].filter((z,i,a)=>a.indexOf(z)===i);
  shown=(s?ZONES.filter(z=>z.toLowerCase().includes(s)||city(z).toLowerCase().replace(/ /g,"_").includes(s)||offOf(z).toLowerCase().replace(/\s/g,"").includes(s)):[...lead,...ZONES.filter(z=>!lead.includes(z))]).slice(0,200);
  act=Math.min(act,Math.max(0,shown.length-1));
  list.innerHTML=shown.length?shown.map((z,i)=>{let t="";try{t=ampm(new Intl.DateTimeFormat(h12?"en-US":"en-GB",{timeZone:z,hour:"numeric",minute:"2-digit",hour12:h12}).format(nowT))}catch(e){}
    return `<li role="option" id="bkz${i}" data-tz="${esc(z)}" aria-selected="${z===tz}" class="${i===act?"is-act":""}"><b>${esc(city(z))}${z===guess&&!s?" · your device":""}</b><small>${esc(region(z))} · ${offOf(z)}</small><time>${t}</time></li>`}).join("")
    :'<li class="bk-none" role="option" aria-disabled="true">No time zone matches that. Try a big city near you.</li>';
  q.setAttribute("aria-activedescendant",shown.length?"bkz"+act:"")}
const openTz=()=>{pop.hidden=false;tzBtn.setAttribute("aria-expanded","true");q.value="";act=0;renderZones();q.focus({preventScroll:true})};
const closeTz=(back=true)=>{if(pop.hidden)return;pop.hidden=true;tzBtn.setAttribute("aria-expanded","false");if(back)tzBtn.focus()};
const setTz=z=>{tz=z;store.set("tz",z);F.clear();closeTz();if(!openIn(view).includes(day))day=openIn(view)[0]||null;fixTime();renderTz();renderCal();renderClock()};
tzBtn.addEventListener("click",()=>pop.hidden?openTz():closeTz());
q.addEventListener("input",()=>{act=0;renderZones()});
q.addEventListener("keydown",e=>{if(e.key==="ArrowDown"||e.key==="ArrowUp"){e.preventDefault();act=Math.max(0,Math.min(shown.length-1,act+(e.key==="ArrowDown"?1:-1)));
    $$("li",list).forEach((li,i)=>li.classList.toggle("is-act",i===act));q.setAttribute("aria-activedescendant","bkz"+act);list.children[act]?.scrollIntoView({block:"nearest"})}
  else if(e.key==="Enter"){e.preventDefault();if(shown[act])setTz(shown[act])}
  else if(e.key==="Escape"){e.preventDefault();closeTz()}});
list.addEventListener("click",e=>{const li=e.target.closest("[data-tz]");if(li)setTz(li.dataset.tz)});
document.addEventListener("pointerdown",e=>{if(!pop.hidden&&!pop.contains(e.target)&&!tzBtn.contains(e.target))closeTz(false)});

/* ---------- steps and browser back ---------- */
function show(step,how="push"){root.dataset.step=step;closeTz(false);if(step==="date")pick=null;
  $$(".bk-step").forEach(s=>{const on=s.dataset.s===step;s.hidden=!on;if(on){s.classList.remove("is-in");void s.offsetWidth;s.classList.add("is-in")}});
  if(how==="push")history.pushState({bk:step},"");else if(how==="replace")history.replaceState({bk:step},"");
  renderAside();
  const r=root.getBoundingClientRect(),top=parseFloat(getComputedStyle(root).scrollMarginTop)||0;
  if(r.top<top-2||r.top>innerHeight*.5)root.scrollIntoView({behavior:RM?"auto":"smooth",block:"start"});
  $(`.bk-step[data-s="${step}"] [data-focus]`)?.focus({preventScroll:true})}
function toDetails(){if(!pick)return;show("details");setTimeout(()=>{const n=$("#bkName");if(!n.value&&innerWidth>767)n.focus({preventScroll:true})},RM?0:320)}
root.addEventListener("click",e=>{const t=e.target.closest("[data-goto]");if(!t)return;
  root.dataset.step==="details"&&history.state?.bk==="details"?history.back():show(t.dataset.goto)});
addEventListener("popstate",e=>{const s=e.state?.bk;if(!s)return;
  if(s==="done"&&booked){pick=booked.at;show("done","none")}else if(s==="details"&&!booked&&free(cur())){pick=cur();show("details","none")}else{booked=null;show("date","none");renderClock()}});
history.replaceState({bk:"date"},"");

/* ---------- details ---------- */
const form=$(".bk-s2"),nameEl=$("#bkName"),mailEl=$("#bkMail");
const field=(el,ok,msg)=>{const f=el.closest(".bk-field");f.classList.toggle("is-bad",!ok);el.setAttribute("aria-invalid",String(!ok));f.querySelector(".bk-err").textContent=ok?"":msg;return ok};
const checkName=()=>field(nameEl,nameEl.value.trim().length>1,"Please add your name.");
const checkMail=()=>field(mailEl,/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(mailEl.value.trim()),mailEl.value.trim()?"That email doesn't look right. Check for typos.":"Please add your email, so the invite reaches you.");
[[nameEl,checkName],[mailEl,checkMail]].forEach(([el,fn])=>{el.addEventListener("blur",()=>{if(el.value.trim())fn()});el.addEventListener("input",()=>{if(el.closest(".bk-field").classList.contains("is-bad"))fn()})});
form.addEventListener("submit",async e=>{e.preventDefault();$(".bk-fail").hidden=true;
  const okN=checkName(),okM=checkMail();if(!okN||!okM){(okN?mailEl:nameEl).focus();return}
  const btn=$(".bk-confirm"),lbl=$(".bk-lbl",btn);btn.classList.add("is-busy");btn.setAttribute("aria-busy","true");lbl.textContent="Booking…";
  const data={start:new Date(pick).toISOString(),end:new Date(pick+CONFIG.length*MIN).toISOString(),timeZone:tz,
    name:nameEl.value.trim(),email:mailEl.value.trim(),note:$("#bkNote").value.trim()};
  try{const r=await sendBooking(data);if(!r||!r.ok)throw new Error("not booked");
    booked={...data,at:pick};busyR.push([pick,pick+CONFIG.length*MIN]);renderDone();show("done","replace")}   /* that time is taken now */
  catch(err){$(".bk-fail").hidden=false}
  finally{btn.classList.remove("is-busy");btn.removeAttribute("aria-busy");lbl.textContent="Confirm booking"}});

/* ---------- booked, with add-to-calendar ---------- */
const TITLE="Project call with Rahul (WebRahul)";
const stamp=t=>new Date(t).toISOString().replace(/[-:]/g,"").replace(/\.\d{3}/,"");
function renderDone(){const b=booked,end=b.at+CONFIG.length*MIN,first=b.name.split(/\s+/)[0];
  const about=`30-minute project call with Rahul Das, WebRahul.${b.note?"\nNote: "+b.note:""}\nQuestions: hello@webrahul.com`;
  $("#bkDoneH").textContent=`You're booked, ${first}.`;
  $("#bkDoneP").innerHTML=`The invite with the Google Meet link is on its way to <b>${esc(b.email)}</b>.`;
  $("#bkGcal").href="https://calendar.google.com/calendar/render?action=TEMPLATE&text="+encodeURIComponent(TITLE)+"&dates="+stamp(b.at)+"/"+stamp(end)+"&details="+encodeURIComponent(about)+"&location="+encodeURIComponent("Google Meet");
  $("#bkIcs").onclick=()=>{const fold=s=>s.replace(/\\/g,"\\\\").replace(/;/g,"\\;").replace(/,/g,"\\,").replace(/\n/g,"\\n");
    const ics=["BEGIN:VCALENDAR","VERSION:2.0","PRODID:-//WebRahul//Booking//EN","CALSCALE:GREGORIAN","METHOD:PUBLISH","BEGIN:VEVENT",
      `UID:${stamp(b.at)}-${b.email.replace(/[^a-z0-9]/gi,"")}@webrahul.com`,`DTSTAMP:${stamp(Date.now())}`,`DTSTART:${stamp(b.at)}`,`DTEND:${stamp(end)}`,
      `SUMMARY:${fold(TITLE)}`,`DESCRIPTION:${fold(about)}`,"LOCATION:Google Meet","END:VEVENT","END:VCALENDAR"].join("\r\n");
    const a=document.createElement("a");a.href=URL.createObjectURL(new Blob([ics],{type:"text/calendar"}));a.download="webrahul-call.ics";document.body.appendChild(a);a.click();
    setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove()},500)}}

/* the header's Book a call button scrolls to the card on this page */
document.addEventListener("click",e=>{const t=e.target.closest("[data-book]");if(!t||root.contains(t))return;e.preventDefault();
  if(root.dataset.step==="details")show("date");root.scrollIntoView({behavior:RM?"auto":"smooth",block:"start"})},true);

/* ---------- start: this month (or the ?date= one); an empty month moves on ---------- */
renderTz();
(async()=>{let want=null;try{want=new URLSearchParams(location.search).get("date")}catch(e){}
  if(!/^\d{4}-\d{2}-\d{2}$/.test(want||""))want=null;
  let v=want?monthOf(want):lo();if(cmpM(v,lo())<0||cmpM(v,hi())>0){v=lo();want=null}
  await goMonth(v);
  if(want&&dayOpen(want)){day=want;fixTime();renderCal();renderClock()}
  else if(!day&&cmpM(view,hi())<0)await goMonth(shift(view,1))})();
})();

/* case study steps (7 Dec 2026): only a step in the middle of the screen animates; the dot runs while the list is visible */
(()=>{const lists=document.querySelectorAll(".csx-steps");if(!lists.length||!("IntersectionObserver" in window))return;
 lists.forEach(l=>{const io=new IntersectionObserver(es=>es.forEach(e=>e.target.classList.toggle("is-live",e.isIntersecting)),{rootMargin:"-28% 0px -28% 0px"});
  l.querySelectorAll(":scope>li").forEach(li=>io.observe(li));
  new IntersectionObserver(([e])=>l.classList.toggle("is-on",e.isIntersecting)).observe(l)})})();

/* keyword links (7 Dec 2026): in running text, the first mention of a service keyword on a page becomes a bold link to
   that service (no underline). One link per service per page; never on the service's own page, in headings, buttons,
   links, forms or the demo screens. */
(()=>{const P=window.WR_HOME_ASSETS||"",here=location.pathname;
 const MAP=[["services/ecommerce-automation/",[/\bWooCommerce\b/,/\beCommerce automation\b/i,/\babandoned carts?\b/i]],
  ["services/api-automation/",[/\bautomations?\b/i,/\bn8n\b/,/\bAPI integrations?\b/i]],
  ["services/web-apps/",[/\bCRM\b/,/\bweb apps?\b/i,/\bbooking systems?\b/i]],
  ["services/website-design/",[/\bwebsite design\b/i,/\bWordPress\b/,/\bUI\/UX\b/]],
  ["services/seo/",[/\bSEO\b/,/\bGEO\b/,/\bAEO\b/]]];
 const skip="a,h1,h2,h3,h4,h5,button,label,form,nav,header,footer,[aria-hidden=true],.ssc,.ss-scene,.ss-inline,.csx-tool,.csx-quote,.csx-res,.cta3,.hw-col,.mshell,.mnav,.sep,.ss-who";
 const blocks=[...document.querySelectorAll("main p, main li")].filter(e=>!e.closest(skip));
 for(const [path,list] of MAP){ if(here.includes("/"+path))continue;
  let done=false;
  for(const re of list){ if(done)break;
   for(const el of blocks){ if(done)break;
    const w=document.createTreeWalker(el,NodeFilter.SHOW_TEXT,{acceptNode:n=>n.parentElement.closest(skip)?NodeFilter.FILTER_REJECT:NodeFilter.FILTER_ACCEPT});
    let n; while((n=w.nextNode())){const m=re.exec(n.data); if(!m)continue;
     const r=n.splitText(m.index); r.splitText(m[0].length);
     const a=document.createElement("a"); a.className="kw"; a.href=P+path; a.textContent=r.data; r.replaceWith(a); done=true; break;}
   }}}})();

/* case study results: count each number up from its old value once the cards come on screen (7 Dec 2026) */
(()=>{const els=document.querySelectorAll(".csx-res");if(!els.length)return;
  const fmt=(b,v)=>(b.dataset.gPre||"")+Math.round(v).toLocaleString("en-US")+(b.dataset.gSuf||"");
  const run=ul=>{ul.classList.add("is-grown");
    if(matchMedia("(prefers-reduced-motion: reduce)").matches)return;
    ul.querySelectorAll("[data-g-to]").forEach(b=>{const a=+b.dataset.gFrom,z=+b.dataset.gTo;if(a===z)return;
      const t0=performance.now(),d=1400;b.textContent=fmt(b,a);
      const step=t=>{const k=Math.min(1,(t-t0)/d),e=1-Math.pow(1-k,3);b.textContent=fmt(b,a+(z-a)*e);if(k<1)requestAnimationFrame(step)};
      requestAnimationFrame(step)})};
  if(!("IntersectionObserver" in window)){els.forEach(run);return}
  const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){run(e.target);io.unobserve(e.target)}}),{rootMargin:"0px 0px -18% 0px"});
  els.forEach(e=>io.observe(e))})();

/* case studies menu: the picture shows the project you point at */
(()=>{const m=document.getElementById("m-work"),card=m?.querySelector(".feat a");if(!card)return;
  const pic=card.querySelector("img"),name=card.querySelector(".ul"),text=card.querySelector(".s");let wait=0,want="";
  const show=a=>{if(want===a.href)return;want=a.href;const n=new Image();n.src=a.dataset.img;n.decode().catch(()=>{}).then(()=>{if(want!==a.href)return;pic.src=n.src;pic.alt=a.dataset.name+" project";name.textContent=a.dataset.name;text.textContent=a.dataset.text;card.href=a.href})};
  m.querySelectorAll("a[data-img]").forEach(a=>{a.addEventListener("pointerenter",()=>{clearTimeout(wait);wait=setTimeout(()=>show(a),90)});a.addEventListener("pointerleave",()=>clearTimeout(wait));a.addEventListener("focus",()=>show(a))})})();

/* hero showcase: the website scrolls down once and comes back to its top, then stays still. Pointing at it scrolls it again. A tab wipes to
   the next website. Each project then shows its key point (tell). */
(()=>{const box=document.querySelector(".hero-show");if(!box)return;
  const btns=[...box.querySelectorAll(".hs-tabs button")],lay=[...box.querySelectorAll(".hs-win,.hs-ph")].map(f=>[...f.children]),stage=box.querySelector(".hs-stage"),
    cap=box.querySelector(".hs-cap>div"),link=box.querySelector(".hs-cap a"),auto=box.querySelector(".hs-auto"),calm=matchMedia("(prefers-reduced-motion: reduce)");
  let at=0,want=0,z=1,wait=0,runs=[];
  const pics=i=>lay.map(l=>l[i].firstElementChild);
  const get=i=>Promise.all(pics(i).map(m=>{if(m.dataset.src){m.src=m.dataset.src;delete m.dataset.src}return m.decode().catch(()=>{})}));
  const halt=()=>{runs.forEach(r=>r.cancel());runs=[]};
  const roll=delay=>{if(calm.matches||runs.some(r=>r.playState==="running"))return;halt();
    runs=pics(at).map((m,k)=>{const f=m.parentElement.clientHeight,d=Math.max(0,Math.min(m.offsetHeight-f,f*(k?1.7:2.1)));
      return m.animate([{transform:"none",easing:"cubic-bezier(.45,0,.3,1)"},{transform:`translateY(${-d}px)`,offset:.64},{transform:`translateY(${-d}px)`,offset:.72,easing:"cubic-bezier(.6,0,.2,1)"},{transform:"none"}],{duration:7600,delay})})};
  /* each project's key point, once: the client's problem, then what we did about it. Afterwards the result stays. */
  const seen=new Set(),chip=[...auto.querySelectorAll(".hs-ic img,.hs-tx>span")];let turn=0;
  const tell=i=>{const d=btns[i].dataset,mine=++turn;chip[0].src=chip[0].src.replace(/[^/]+\.svg/,d.icon+".svg");chip[2].textContent=d.before;chip[3].textContent=d.after;auto.hidden=false;
    if(calm.matches||seen.has(i)){auto.classList.remove("is-new");return}seen.add(i);auto.classList.add("is-new");
    auto.animate([{opacity:0,transform:"translateY(16px)"},{opacity:1,transform:"none"}],{duration:600,easing:"cubic-bezier(.22,1,.36,1)"});setTimeout(()=>{if(mine===turn)auto.classList.remove("is-new")},2100)};
  const show=async i=>{want=i;if(i===at)return;await get(i);if(want!==i||i===at)return;halt();at=i;const mine=++z;
    lay.forEach((l,k)=>{const e=l[i],clear=()=>{if(mine===z)l.forEach(o=>{if(o!==e)o.hidden=true})};e.hidden=false;e.style.zIndex=z;
      if(calm.matches)clear();else e.animate([{clipPath:"inset(100% 0 0 0)"},{clipPath:"inset(0)"}],{duration:700,delay:k*90,easing:"cubic-bezier(.76,0,.18,1)",fill:"backwards"}).onfinish=clear});
    const b=btns[i],d=b.dataset;btns.forEach(x=>x.setAttribute("aria-pressed",x===b));auto.hidden=true;setTimeout(()=>{if(at===i&&mine===z)tell(i)},900);
    cap.firstElementChild.textContent=d.name;cap.lastElementChild.textContent=d.svc;link.href=stage.href=d.href;
    link.setAttribute("aria-label",`Read the ${d.name} case study`);stage.setAttribute("aria-label",`${d.name}: read case study`);
    if(!calm.matches)cap.animate([{opacity:0},{opacity:1}],{duration:400,easing:"ease"});roll(1600)};
  btns.forEach((b,i)=>{b.addEventListener("pointerenter",e=>{if(e.pointerType!=="mouse")return;clearTimeout(wait);wait=setTimeout(()=>show(i),110)});
    b.addEventListener("pointerleave",()=>clearTimeout(wait));b.addEventListener("focus",()=>show(i));b.addEventListener("click",()=>show(i))});
  stage.addEventListener("pointerenter",e=>{if(e.pointerType==="mouse")roll(0)});
  auto.hidden=true;
  addEventListener("load",()=>{(window.requestIdleCallback||setTimeout)(()=>btns.forEach((_,i)=>get(i)));
    new IntersectionObserver((es,o)=>{if(!es.some(e=>e.isIntersecting))return;o.disconnect();get(0).then(()=>{if(at===0)roll(1800)});setTimeout(()=>{if(at===0)tell(0)},1600)},{threshold:.35}).observe(stage)})
})();
/* How we work video: people who ask for less motion get the still picture */
if(matchMedia("(prefers-reduced-motion:reduce)").matches)document.querySelectorAll(".hw-video").forEach(v=>{v.removeAttribute("autoplay");v.pause();v.controls=true});
/* phones: the demo videos have their own crop, so they get its first picture too */
if(matchMedia("(max-width:767px)").matches)document.querySelectorAll("video[data-phone-poster]").forEach(v=>v.poster=v.dataset.phonePoster);

/* text on every screen: the last line never holds one lonely word, and a word is never split at its hyphen */
(()=>{const NB="\u00a0",WJ="\u2060",root=document.querySelector("main")||document.body;
  root.querySelectorAll("p,li,blockquote,figcaption,summary,dd,b,span,small").forEach(e=>{
    if(e.closest("svg,video,button,h1,h2,h3,h4,.ssc,.ai,.sep,[data-split],[data-count]"))return;
    const last=[...e.childNodes].reverse().find(c=>c.nodeType===3?c.data.trim():c.nodeType===1&&!c.matches("svg,i,img"));
    if(!last||last.nodeType!==3)return;
    const t=last.data.replace(/\s+$/,"");if(t.length<24)return;
    let b=e;while(b!==root&&getComputedStyle(b).display.startsWith("inline"))b=b.parentElement;
    const fit=b.clientWidth/(parseFloat(getComputedStyle(e).fontSize)*.5),max=Math.min(15,fit?fit*.6:12);   /* never wider than most of its own box */
    let out=t,i=t.length;const tail=()=>out.length-i-1;i=out.lastIndexOf(" ");
    while(i>0&&tail()<8){const h=out.lastIndexOf(" ",i-1);if(h<1||out.length-h>max)break;out=out.slice(0,i)+NB+out.slice(i+1);i=h}   /* a last word of 8 letters or more stands on its own */
    if(out!==t)last.data=out});
  const w=document.createTreeWalker(root,NodeFilter.SHOW_TEXT),a=[];let n;while(n=w.nextNode())if(/\w-[a-z]/i.test(n.data)&&!n.parentElement.closest("script,style,svg,textarea"))a.push(n);
  a.forEach(n=>n.data=n.data.replace(/[A-Za-z0-9]+(?:-[A-Za-z0-9]+)+/g,m=>m.length>17?m:m.replace(/-/g,WJ+"-"+WJ)))
  /* a number stays with its unit and its range: "30 minutes", "6 to 8 weeks" */
  const u=document.createTreeWalker(root,NodeFilter.SHOW_TEXT),c=[];while(n=u.nextNode())if(/\d (to \d|weeks?|days?|minutes?|hours?|months?|years?|countries|projects)\b/.test(n.data)&&!n.parentElement.closest("script,style,svg,textarea,.ssc,.ai"))c.push(n);
  c.forEach(n=>n.data=n.data.replace(/(\d) to (\d)/g,"$1"+NB+"to"+NB+"$2").replace(/(\d[\d,+]*) (weeks?|days?|minutes?|hours?|months?|years?|countries|projects)\b/g,"$1"+NB+"$2"))})();

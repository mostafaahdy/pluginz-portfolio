/* Fills the page from content.js and runs the small tools. */
{
const $=(s,r=document)=>r.querySelector(s), $$=(s,r=document)=>[...r.querySelectorAll(s)];
const still=matchMedia('(prefers-reduced-motion: reduce)').matches;
const D=window.SITE, me=D.contact;
const store={get:k=>{try{return localStorage.getItem(k)}catch{return null}},set:(k,v)=>{try{localStorage.setItem(k,v)}catch{}}};
const at=(o,p)=>p.split('.').reduce((a,k)=>a?.[k],o);
let lang=store.get('pz-lang')==='ar'?'ar':'en', T=D[lang];

/* ---------- text ---------- */
// card background, card text, section colour behind it
const CARD=[['#1A2539','#EEF2F7','#E04A26'],['#EEF2F7','#0F1622','#F5C0AC'],['#0F1622','#EEF2F7','#E1E7EF'],['#1A2539','#EEF2F7','#F5C0AC'],['#EEF2F7','#0F1622','#E04A26'],['#0F1622','#EEF2F7','#E1E7EF']];
const chips=a=>`<ul class="chips">${a.map(x=>`<li>${x}</li>`).join('')}</ul>`;
const cover=(p,name)=>p.cover?`<img src="${p.cover}" alt="${name}" loading="lazy">`:ART[p.art]();

function render(){
  T=D[lang];
  const h=document.documentElement; h.lang=lang; h.dir=lang==='ar'?'rtl':'ltr'; document.title=T.title;
  $$('[data-t]').forEach(e=>e.textContent=at(T,e.dataset.t)??'');
  $$('[data-label]').forEach(e=>e.setAttribute('aria-label',at(T,e.dataset.label)));
  $$('[data-alt]').forEach(e=>e.alt=at(T,e.dataset.alt));
  $('.brand').setAttribute('aria-label',T.title);
  const L=$('#lang'); L.textContent=lang==='ar'?'English':'العربية'; L.lang=lang==='ar'?'en':'ar';
  $('#nav').innerHTML='<i></i>'+Object.entries(T.nav).map(([k,v])=>`<a href="#${k}">${v}</a>`).join('');
  $('#say').innerHTML=T.about.split(' ').map(w=>`<span>${w}</span>`).join(' ');
  $('#facts').innerHTML=T.facts.map(([a,b])=>`<div><dt><bdi${/^[\d.]+[+%]?$/.test(a)?' dir="ltr"':''}>${a}</bdi></dt><dd>${b}</dd></div>`).join('');
  $('#steps').innerHTML=T.layers.map(l=>`<div class="step"><div class="art">${ART[l.art]()}</div><small>${T.areas[l.area]}</small><h3>${l.name}</h3><p>${l.text}</p>${chips(l.skills)}<p class="tl"><bdi>${l.tools}</bdi></p></div>`).join('');
  $('#cards').innerHTML=D.projects.map((p,i)=>{
    const x=p[lang], [bg,fg]=CARD[i%6];
    return `<div class="card" style="--bg:${bg};--fg:${fg}"><h3>${x.name}<small>${T.kinds[p.kind]}<b> · </b><br>${x.type}</small></h3><div class="txt"><p>${x.text}</p><button class="btn" type="button" data-case="${i}">${T.details}</button></div><div class="cover">${cover(p,x.name)}</div></div>`;
  }).join('');
  $('#services-list').innerHTML=['run','build'].map(k=>`<div><h3>${T.areas[k]}</h3><ul>${T.services[k].map(s=>`<li>${s}</li>`).join('')}</ul></div>`).join('');
  $('#filters').innerHTML=Object.entries(T.toolGroups).map(([k,v])=>`<button type="button" data-g="${k}" aria-pressed="${k==='all'}">${v}</button>`).join('');
  $$('#wall li').forEach(l=>l.className='');
  $('#edu').innerHTML=T.edu.map(([a,b])=>`<li>${a}<span>${b}</span></li>`).join('');
  const need=$('#need'), was=need.selectedIndex;
  need.innerHTML=T.form.options.map(o=>`<option>${o}</option>`).join(''); need.selectedIndex=Math.max(0,was);
  $('#who').placeholder=T.form.name;
  $('#formnote').textContent=me.whatsapp||me.email?T.form.note:T.form.noteCopy;
  const url={site:'pluginz.co',linkedin:'LinkedIn',facebook:'Facebook',instagram:'Instagram'};
  $('#links').innerHTML=(me.email?`<li><a href="mailto:${me.email}">${me.email}</a></li>`:'')
    +(me.whatsapp?`<li><a href="https://wa.me/${me.whatsapp}"><bdi dir="ltr">+${me.whatsapp}</bdi></a></li>`:'')
    +Object.keys(url).filter(k=>me[k]).map(k=>`<li><a href="${me[k]}">${url[k]}</a></li>`).join('');
  $('#wa').hidden=!me.whatsapp; $('#mail').hidden=!me.email;
  $('#logos').innerHTML=D.clients.map(([f,n])=>`<li><img src="${LOGOS[f]||'assets/clients/'+f}" alt="${n}"></li>`).join('');
  $$('[data-book]').forEach(a=>a.href=me.book);
  topo(); policy(); frame(true);
}

/* ---------- language and theme change with a circular wipe ---------- */
const menu=o=>{$('header').classList.toggle('open',o);$('#menu').setAttribute('aria-expanded',o);$('#menu').textContent=o?T.close:T.menu};
$('#menu').onclick=()=>menu(!$('header').classList.contains('open'));
$('#nav').onclick=()=>menu(false);
function wipe(e,go){
  const b=e.currentTarget.getBoundingClientRect(), x=b.x+b.width/2, y=b.y+b.height/2;
  if(still||!document.startViewTransition)return go();
  document.startViewTransition(go).ready.then(()=>document.documentElement.animate(
    {clipPath:[`circle(0 at ${x}px ${y}px)`,`circle(${Math.hypot(Math.max(x,innerWidth-x),Math.max(y,innerHeight-y))}px at ${x}px ${y}px)`]},
    {duration:750,easing:'cubic-bezier(.6,0,.2,1)',pseudoElement:'::view-transition-new(root)'})).catch(()=>{});
}
$('#lang').onclick=e=>{menu(false);wipe(e,()=>{lang=lang==='ar'?'en':'ar';store.set('pz-lang',lang);render();dispatchEvent(new Event('langchange'))})};

/* ---------- light and dark ---------- */
const root=document.documentElement, dark=()=>root.dataset.theme==='dark';
const paint=()=>{$('#theme').setAttribute('aria-pressed',dark());$('meta[name=theme-color]').content=dark()?'#0F1622':'#F6F8FB'};
$('#theme').onclick=e=>wipe(e,()=>{root.dataset.theme=dark()?'light':'dark';store.set('pz-theme',root.dataset.theme);paint();dispatchEvent(new Event('themechange'))});
paint();

/* ---------- everything tied to scrolling ---------- */
let last=-1, navOn='', queued=false;
// drawings only move while they are the one being looked at
function play(e,go){if(e.live===go)return;e.live=go;e.classList.toggle('live',go);e.querySelectorAll('svg').forEach(v=>go?v.unpauseAnimations():v.pauseAnimations())}
const seen=new IntersectionObserver(l=>l.forEach(x=>play(x.target,x.isIntersecting)));
$$('#neat,#messy').forEach(e=>seen.observe(e));
const mid=e=>{const b=e.getBoundingClientRect();return b.top+b.height/2};
function frame(force){
  const y=scrollY, H=innerHeight; if(!force&&y===last)return; last=y;
  // measure everything first, then change things: mixing the two makes the browser lay the page out again and again
  const near=e=>{const b=e.getBoundingClientRect();return b.bottom>-H&&b.top<H*2?b:null};
  const say=near($('#say')), words=say?$$('#say span'):[], stack=near($('#stack')), st=stack?$$('.step'):[], mids=[...st].map(mid);
  const work=near($('#projects')), cs=work?[...$$('.card')]:[], tops=cs.map(k=>k.getBoundingClientRect().top), tall=cs.map(k=>k.offsetHeight);
  $('header').classList.toggle('on',y>60);
  // about: words light up as they are read
  if(say){const p=still?2:(H*.86-say.top)/(H*.5+say.height*.4);
    words.forEach((w,i)=>{const o=Math.min(1,Math.max(.3,.3+(p*words.length-i)*.35)).toFixed(2);if(w.o!==o)w.style.setProperty('--o',w.o=o)})}
  // expertise: the layer that matches the text in the middle of the screen
  if(stack){let on=0,best=1e9; mids.forEach((m,i)=>{const d=Math.abs(m-H/2);if(d<best){best=d;on=i}});
    st.forEach((s,i)=>s.classList.toggle('on',i===on));
    $$('.plane').forEach((s,i)=>{s.classList.toggle('on',i===on);s.classList.toggle('gone',i<on);play(s,i===on&&stack.bottom>0&&stack.top<H)})}
  // projects: covered cards step back, the background takes the colour of the current one
  $('#projects').classList.toggle('near',!!work);
  if(work){let c=0; tops.forEach((t,i)=>{if(t<H*.55)c=i});
    cs.forEach((k,i)=>{const n=i+1<cs.length, q=n&&!still?Math.min(1,Math.max(0,1-(tops[i+1]-88)/(H*.8))):0, t=q?`scale(${(1-q*.06).toFixed(4)})`:'';
      if(k.t!==t)k.style.transform=k.t=t;
      k.classList.toggle('under',n&&Math.abs(tops[i+1]-tops[i])<1&&tall[i]<=tall[i+1]);
      play(k,i===c&&work.bottom>0&&work.top<H)});
    const box=$('#projects'), bg=CARD[c%6][2]; if(box.bg!==bg)box.style.backgroundColor=box.bg=bg}
  // menu marker
  const above=id=>$('#'+id).getBoundingClientRect().top<H*.45;
  let now=''; for(const id of Object.keys(T.nav))if(above(id))now=id;
  if(now==='clients'&&above('lab'))now='';
  if(now!==navOn||force){navOn=now; let hit;
    $$('#nav a').forEach(a=>{const o=a.hash==='#'+now;a.classList.toggle('on',o);if(o)hit=a});
    const i=$('#nav i'); if(hit){i.style.width=hit.offsetWidth+'px';i.style.transform=`translateX(${hit.offsetLeft}px)`}else i.style.width=0}
}
addEventListener('scroll',()=>{if(!queued){queued=true;requestAnimationFrame(()=>{queued=false;frame()})}},{passive:true});
addEventListener('resize',()=>frame(true));

/* ---------- project details ---------- */
const box=$('#case');
document.addEventListener('click',e=>{
  const b=e.target.closest('[data-case]');
  if(b){const p=D.projects[b.dataset.case], x=p[lang], part=(t,s)=>s?.length?`<div><h3>${t}</h3><ul>${s.map(d=>`<li>${d}</li>`).join('')}</ul></div>`:'';
    $('#case-body').innerHTML=`<div class="cover">${cover(p,x.name)}</div><h2 id="case-t">${x.name}</h2><p>${x.text}</p>${part(T.need,x.need)}${part(T.did,x.did)}${part(T.after,x.after)}<div><h3>${T.tech}</h3>${chips(p.tech)}</div><div class="cta2"><a class="btn" href="${p.link[lang]||p.link.en}">${T.full}</a><button class="btn line" type="button" data-shut>${T.close}</button></div>`;
    box.showModal(); box.scrollTop=0}
  if(e.target.closest('[data-shut]')||e.target===box)box.close();
});

/* ---------- cable slider ---------- */
$('#cable').oninput=e=>e.target.parentNode.style.setProperty('--v',e.target.value+'%');

/* ---------- network policy ---------- */
const N={net:[60,130],fw:[210,130],sw:[360,130],srv:[545,38],staff:[545,130],guest:[545,222]};
const line=a=>'M'+a.map(k=>N[k].join(' ')).join('L');
const icon={net:'M-15 0a15 15 0 1 0 30 0a15 15 0 1 0-30 0M-15 0H15M0-15c-9 9-9 21 0 30c9-9 9-21 0-30',fw:'M0-16L14-10V2C14 10 6 15 0 17C-6 15-14 10-14 2V-10z',sw:'M-18-8H18V8H-18zM-10 0h.1M-3 0h.1M4 0h.1M11 0h.1',srv:'M-14-15H14V-3H-14zM-14 3H14V15H-14zM-8-9h.1M-8 9h.1',staff:'M-16-12H16V8H-16zM-7 14H7',guest:'M-15-4q15-14 30 0M-9 3q9-8 18 0M0 10h.1'};
function topo(){
  const links=[['net','fw'],['fw','sw'],['sw','srv'],['sw','staff'],['sw','guest']].map(a=>`<path d="${line(a)}"/>`).join('');
  const nodes=Object.entries(N).map(([k,[x,y]])=>`<g transform="translate(${x} ${y})"><circle r="29" fill="${k==='srv'?'#E04A26':'#2E405A'}"/><path d="${icon[k]}" fill="none" stroke="#EEF2F7" stroke-width="3.500" stroke-linecap="round" stroke-linejoin="round"/><text y="49">${T.policy.n[k]}</text></g>`).join('');
  $('#topo').innerHTML=`<svg viewBox="0 0 620 282" role="img" aria-label="${T.policy.t}"><g fill="none" stroke="#6B82A0" stroke-width="4">${links}</g><g id="flow"></g>${nodes}</svg>`;
}
function policy(){
  const fw=$('#r-fw').checked, vl=$('#r-vlan').checked, open=(fw?0:1)+(vl?0:1);
  const flows=[{path:['staff','sw','srv'],ok:1},{path:fw?['net','fw']:['net','fw','sw','srv'],stop:fw},{path:vl?['guest','sw']:['guest','sw','srv'],stop:vl}];
  $('#flow').innerHTML=flows.map((q,i)=>{
    const col=q.ok?'var(--c)':'var(--bad)', d=line(q.path);
    const dots=still?'':[0,1].map(j=>{const when=`dur="2.200s" begin="${-i*.5-j*1.1}s" repeatCount="indefinite"`;
      return `<circle r="7" style="fill:${col}"><animateMotion ${when} path="${d}"/>${q.stop?`<animate attributeName="opacity" values="1;1;0" keyTimes="0;.7;1" ${when}/>`:''}</circle>`}).join('');
    return (q.stop?'':`<path d="${d}" fill="none" style="stroke:${col}" stroke-width="4"/>`)+dots}).join('');
  const v=$('#verdict'); v.textContent=T.policy.s[open]; v.classList.toggle('bad',open>0);
}
$('#r-fw').onchange=$('#r-vlan').onchange=policy;

/* ---------- terminal ---------- */
const E=D.en, out=$('#out');
const CMD={
  help:()=>'about   services   work   clients   contact   clear',
  about:()=>E.term.about,
  services:()=>E.layers.map(l=>`${l.name}: ${l.skills.join(', ')}`).join('\n'),
  work:()=>D.projects.map((p,i)=>`${i+1}  ${p.en.name}`).join('\n'),
  clients:()=>D.clients.map(c=>c[1]).join(', '),
  contact:()=>`${me.email}\n+${me.whatsapp}`
};
const say=(t,b)=>{const e=document.createElement(b?'b':'span');e.textContent=t+'\n';out.append(e)};
function run(s){
  s=s.trim(); if(!s)return; const k=s.toLowerCase();
  if(k==='clear')out.textContent='';
  else{say('$ '+s,1);say(Object.hasOwn(CMD,k)?CMD[k]():`${s}: ${E.term.unknown}`)}
  const t=$('.term'); t.scrollTop=t.scrollHeight;
}
$('#keys').innerHTML=['about','services','work','clients','contact','clear'].map(k=>`<button type="button">${k}</button>`).join('');
$('#keys').onclick=e=>{if(e.target.tagName==='BUTTON')run(e.target.textContent)};
$('#cmdform').onsubmit=e=>{e.preventDefault();run($('#cmd').value);$('#cmd').value=''};
$('.term').onclick=()=>{if(!String(getSelection()))$('#cmd').focus({preventScroll:true})};

/* ---------- tools ---------- */
$('#filters').onclick=e=>{
  const b=e.target.closest('button'); if(!b)return; const g=b.dataset.g;
  $$('#filters button').forEach(x=>x.setAttribute('aria-pressed',x===b));
  $$('#wall li').forEach(l=>l.className=g==='all'?'':l.dataset.g===g?'yes':'no');
};

/* ---------- message: opens as a draft, nothing is sent or stored by the page ---------- */
const text=()=>{const f=T.form, who=$('#who').value.trim(), more=$('#more').value.trim(); return `${f.hi} ${who||'...'}. ${f.need} ${$('#need').value}.${more?'\n\n'+more:''}`};
const go=u=>{const a=document.createElement('a');a.href=u;a.target='_blank';a.rel='noopener';a.click()};
$('#wa').onclick=()=>go(`https://wa.me/${me.whatsapp}?text=${encodeURIComponent(text())}`);
$('#mail').onclick=()=>go(`mailto:${me.email}?subject=${encodeURIComponent($('#need').value)}&body=${encodeURIComponent(text())}`);
$('#copy').onclick=async()=>{const n=$('#formnote');try{await navigator.clipboard.writeText(text());n.textContent=T.form.copied}catch{n.textContent=`${T.form.failed}: ${text()}`}};
$('#msg').onsubmit=e=>e.preventDefault();

/* ---------- start ---------- */
$('#wall').innerHTML=Object.entries(D.tools).flatMap(([g,a])=>a.map(x=>`<li data-g="${g}">${x}</li>`)).join('');
$('#planes').innerHTML=D.en.layers.map((l,i)=>`<div class="plane" style="--i:${i};z-index:${9-i}">${ART[l.art]()}</div>`).join('');
$('#neat').innerHTML=ART.cables(false); $('#messy').innerHTML=ART.cables(true);
say(E.term.hello); run('services');
render();
// keep a half-written message if the page reloads in this tab
const KEY='pz-draft';
try{const d=JSON.parse(sessionStorage.getItem(KEY)||'null'); if(d){$('#who').value=d.who||'';$('#need').selectedIndex=d.need|0;$('#more').value=d.more||''}}catch{}
$('#msg').addEventListener('input',()=>{try{sessionStorage.setItem(KEY,JSON.stringify({who:$('#who').value,need:$('#need').selectedIndex,more:$('#more').value}))}catch{}});
document.fonts?.ready.then(()=>frame(true));
document.fonts?.addEventListener('loadingdone',()=>frame(true)); // the Arabic font arrives later and changes the word widths
}

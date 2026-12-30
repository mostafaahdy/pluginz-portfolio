/* Cube intro, hero contour lines, portrait scan and the word you fly through. */
{
const $=s=>document.querySelector(s), still=matchMedia('(prefers-reduced-motion: reduce)').matches;
const clamp=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)), ease=x=>1-Math.pow(1-clamp(x),3);
const LOGO=new Path2D('M0 0H515L204 517H75L321 111H0Z');
const HOLE=new Path2D('M569 0H698L452 406H773V517H258Z');
const ratio=m=>Math.min(m,devicePixelRatio||1);
let revealAt=still?-1e9:Infinity;          // when the portrait turns from scan to photo

/* ---------- 1. intro: cubes build the logo, then burst ---------- */
{
  const box=$('#intro'), how=performance.getEntriesByType('navigation')[0]?.type; let done=false;
  const go=()=>$('.hero').classList.remove('wait');
  if(!still)$('.hero').classList.add('wait');
  const end=()=>{if(done)return;done=true;box.classList.add('off');setTimeout(go,150);revealAt=performance.now()+150;setTimeout(()=>box.remove(),500)};
  $('#skip').onclick=end;
  // plays on every visit and every refresh; skipped for the back button and for links that open a section directly
  if(still||how==='back_forward'||(how!=='reload'&&location.hash.length>1)){box.remove();done=true;setTimeout(go,120);revealAt=still?-1e9:performance.now()+200}
  else{
    const s=document.createElement('script');
    s.src='https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js';
    s.integrity='sha384-CI3ELBVUz9XQO+97x6nwMDPosPR5XvsxW2ua7N1Xeygeh1IxtgqtCkGfQY9WWdHu'; s.crossOrigin='anonymous';
    const late=setTimeout(end,3000); s.onerror=end;
    s.onload=()=>{clearTimeout(late); if(done)return; try{play()}catch{end()}};
    document.head.append(s);
  }
  function play(){
    const T=THREE, W=innerWidth, H=innerHeight, asp=W/H, lw=asp<1?30:42, vw=asp<1?37:78, vh=vw/asp;
    const cols=Math.ceil(vw*1.35), rows=Math.ceil(Math.min(vh*1.35,96)), n=cols*rows;
    const R=new T.WebGLRenderer({antialias:true}); R.setPixelRatio(ratio(1.75)); R.setSize(W,H); box.prepend(R.domElement);
    const S=new T.Scene(); S.background=new T.Color('#0F1622');
    const fov=36, far=vh/2/Math.tan(fov*Math.PI/360), cam=new T.PerspectiveCamera(fov,asp,.1,400);
    S.add(new T.AmbientLight('#7C8FB0',.6));
    const sun=new T.DirectionalLight('#ffffff',1.05); sun.position.set(-20,26,34); S.add(sun);
    const glow=new T.PointLight('#E04A26',1.6,90,1.4); glow.position.set(14,-10,9); S.add(glow);
    // read the mark onto the cube grid: 1 and 2 are its two halves
    const lh=Math.round(lw*517/773), cv=document.createElement('canvas'); cv.width=lw*8; cv.height=lh*8;
    const g=cv.getContext('2d',{willReadFrequently:true}); g.scale(cv.width/773,cv.height/517);
    g.fillStyle='#f00'; g.fill(LOGO); g.fillStyle='#00f'; g.fill(HOLE);
    const px=g.getImageData(0,0,cv.width,cv.height).data;
    const hit=(cx,cy)=>{let a=0,b=0;for(let y=1;y<8;y+=2)for(let x=1;x<8;x+=2){const i=((cy*8+y)*cv.width+cx*8+x)*4;a+=px[i]>99;b+=px[i+2]>99}return a>7?1:b>6?2:0};
    const M=new T.InstancedMesh(new T.BoxGeometry(.95,.95,1.6),new T.MeshLambertMaterial(),n), o=new T.Object3D(), C=[];
    const lit=new T.Color('#E04A26'), key=new T.Color('#E04A26'), mix=new T.Color();
    const x0=Math.floor((cols-lw)/2), y0=Math.floor((rows-lh)/2);
    for(let r=0;r<rows;r++)for(let c=0;c<cols;c++){
      const lx=c-x0, ly=r-y0, k=lx>=0&&lx<lw&&ly>=0&&ly<lh?hit(lx,ly):0, x=c-cols/2+.5, y=rows/2-r-.5, a=Math.random();
      C.push({x,y,k,a,z:a*.55,d:Math.hypot(x,y),t:k?.25+(lx/lw)*.85+Math.random()*.12+(k===2?.2:0):0,rx:Math.random()*5-2.5,ry:Math.random()*5-2.5,base:new T.Color().setHSL(.605,.37,.12+a*.07)});
    }
    const G=new T.Group(); G.add(M); S.add(G);
    const t0=performance.now(); let shown=false; setTimeout(end,4200);
    (function loop(){
      if(done){R.dispose();return}
      const t=(performance.now()-t0)/1000, dolly=Math.pow(clamp((t-2.05)/1.15),3);
      C.forEach((q,i)=>{
        const u=q.k?ease((t-q.t)/.42):0, e=Math.pow(clamp((t-2-q.d*.011)/1.1),2);
        o.position.set(q.x*(1+e*.9),q.y*(1+e*.9),q.z+Math.sin(t*1.3+q.x*.25+q.y*.2)*.18+u*2.3+(q.k?Math.sin(u*Math.PI)*1.6:0)+e*(8+q.a*34));
        o.rotation.set(q.rx*e,q.ry*e,0); o.updateMatrix(); M.setMatrixAt(i,o.matrix);
        if(!shown||q.k)M.setColorAt(i,mix.copy(q.base).lerp(q.k===2?key:lit,u));
      });
      shown=true; M.instanceMatrix.needsUpdate=true; M.instanceColor.needsUpdate=true;
      G.rotation.set(-.34+t*.03,.2-t*.05,.03); cam.position.set(0,0,far*(1-dolly*.93)); R.render(S,cam);
      if(t>2.95)end(); requestAnimationFrame(loop);
    })();
  }
}

/* ---------- 2. hero: contour lines behind, scan over the portrait ---------- */
{
  const hero=$('.hero'), fig=$('.figure'); let P={x:-9e3,y:-9e3,at:-9e9}, on=true, moved=-9e9, run=0, netAt=0, scanAt=0;
  new IntersectionObserver(e=>{on=e.at(-1).isIntersecting;if(on&&!run)run=requestAnimationFrame(loop)}).observe(hero);
  addEventListener('scroll',()=>moved=performance.now(),{passive:true});
  hero.addEventListener('pointermove',e=>{
    P={x:e.clientX,y:e.clientY,at:performance.now()};
    document.querySelectorAll('h1 span').forEach(s=>{const b=s.getBoundingClientRect();s.style.setProperty('--x',e.clientX-b.x+'px');s.style.setProperty('--y',e.clientY-b.y+'px')});
  });

  // flowing contour lines: they drift slowly and light up around the pointer
  const cv=$('#net'), g=cv.getContext('2d'), CELL=20; let W, H, k, col={}, F, nx, ny, T0=Math.random()*40;
  const tone=()=>{const s=getComputedStyle(document.documentElement), v=x=>s.getPropertyValue(x).trim(); col={line:v('--lines'),edge:v('--edge'),near:v('--near')}};
  const HS=Float32Array.from({length:4096},()=>Math.random()), hs=(x,y,z)=>HS[(x*73+y*179+z*283)&4095], sm=t=>t*t*t*(t*(t*6-15)+10);
  function noise(x,y,z){
    const i=Math.floor(x),j=Math.floor(y),l=Math.floor(z),u=sm(x-i),v=sm(y-j),w=sm(z-l), L=(a,b,t)=>a+(b-a)*t;
    const q=m=>L(L(hs(i,j,m),hs(i+1,j,m),u),L(hs(i,j+1,m),hs(i+1,j+1,m),u),v); return L(q(l),q(l+1),w);
  }
  function lay(){k=ratio(1.25); W=hero.clientWidth; H=hero.clientHeight; cv.width=W*k; cv.height=H*k; nx=Math.ceil(W/CELL)+1; ny=Math.ceil(H/CELL)+1; F=new Float32Array(nx*ny); tone()}
  function net(){
    const z=T0+(still?0:performance.now()/14000), sc=CELL/(W<700?150:215), path=new Path2D();
    for(let j=0;j<ny;j++)for(let i=0;i<nx;i++)F[j*nx+i]=noise(i*sc,j*sc,z)*.78+noise(i*sc*2.1+9,j*sc*2.1+5,z*1.3)*.22;
    for(const lv of [.36,.5,.64])for(let j=0;j<ny-1;j++)for(let i=0;i<nx-1;i++){
      const a=F[j*nx+i]-lv,b=F[j*nx+i+1]-lv,c=F[(j+1)*nx+i+1]-lv,d=F[(j+1)*nx+i]-lv, s=(a>0)|(b>0)<<1|(c>0)<<2|(d>0)<<3;
      if(!s||s===15)continue; const x=i*CELL,y=j*CELL, p=[];
      if(a>0!==b>0)p.push(x+CELL*a/(a-b),y); if(b>0!==c>0)p.push(x+CELL,y+CELL*b/(b-c)); if(c>0!==d>0)p.push(x+CELL*d/(d-c),y+CELL); if(d>0!==a>0)p.push(x,y+CELL*a/(a-d));
      for(let n=0;n+3<p.length;n+=4){path.moveTo(p[n],p[n+1]);path.lineTo(p[n+2],p[n+3])}
    }
    g.setTransform(k,0,0,k,0,0); g.clearRect(0,0,W,H); g.lineCap='round';
    g.save(); g.translate(1.6,2); g.strokeStyle=col.edge; g.lineWidth=2.4; g.stroke(path); g.restore();
    g.strokeStyle=col.line; g.lineWidth=1.7; g.stroke(path);
    const b=hero.getBoundingClientRect(), x=P.x-b.x, y=P.y-b.y;
    if(x>-300&&y>-300){const q=g.createRadialGradient(x,y,0,x,y,260);q.addColorStop(0,col.near);q.addColorStop(1,'transparent');g.strokeStyle=q;g.lineWidth=2.4;g.stroke(path)}
  }
  addEventListener('themechange',()=>{tone();net()});
  lay(); net();

  const c2=$('#scan'), gl=c2.getContext('webgl',{alpha:true,premultipliedAlpha:true}); let draw=null;
  const VS='attribute vec2 a;varying vec2 v;void main(){v=vec2(a.x,1.-a.y);gl_Position=vec4(a*2.-1.,0.,1.);}';
  const FS=`precision highp float;
    varying vec2 v; uniform sampler2D T,M; uniform float t,d;
    float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
    float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
    float fb(vec2 p){return n(p)*.55+n(p*2.3)*.3+n(p*5.1)*.15;}
    float l(vec2 u){return dot(texture2D(T,u).rgb,vec3(.3,.59,.11));}
    void main(){
      vec4 p=texture2D(T,v); vec3 B=vec3(.88,.29,.15),C=vec3(1.,.62,.45);
      // where the scan shows: under the pointer, or below the line that drops at the start
      float m=max(texture2D(M,v).r,smoothstep(-.05,.05,v.y-d));
      float f=m+(fb(v*vec2(8.,12.)+vec2(0.,-t*.6))-.5)*.62, r=smoothstep(.45,.5,f), e=exp(-abs(f-.475)*34.);
      vec2 q=vec2(1./905.,1./1380.)*1.6;
      float gx=l(v+vec2(q.x,0.))-l(v-vec2(q.x,0.)), gy=l(v+vec2(0.,q.y))-l(v-vec2(0.,q.y)), k=smoothstep(.02,.15,length(vec2(gx,gy)));
      // orange light along the outline
      float w1=0.,w2=0.; for(int i=1;i<9;i++){float o=float(i)*.0055,g=1.-float(i)/9.; w1+=(1.-texture2D(T,v-vec2(o,o*.12)).a)*g; w2+=(1.-texture2D(T,v+vec2(o,-o*.25)).a)*g;}
      w1/=4.; w2/=4.; vec3 rim=B*w1*w1*.5+C*w2*w2*.32;
      float L=l(v), dt=1.-smoothstep(L*.62,L*.62+.13,length(fract(v*vec2(66.,100.6))-.5)), bd=smoothstep(.43,.5,abs(fract(L*8.)-.5));
      vec3 s=mix(vec3(.05,.08,.14),vec3(.2,.29,.44),L)+C*(k*.95+dt*.5*(.3+L)+bd*.12)+C*exp(-abs(fract(v.y-t*.11)-.5)*70.)*.45+rim;
      vec3 c=mix(p.rgb*1.04+rim*.75,s,r)+vec3(1.,.8,.65)*e*1.25;
      gl_FragColor=vec4(min(c,1.)*p.a,p.a);
    }`;
  function setup(im){
    const sh=(t,s)=>{const x=gl.createShader(t);gl.shaderSource(x,s);gl.compileShader(x);if(!gl.getShaderParameter(x,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(x));return x};
    const pr=gl.createProgram(); gl.attachShader(pr,sh(gl.VERTEX_SHADER,VS)); gl.attachShader(pr,sh(gl.FRAGMENT_SHADER,FS));
    gl.linkProgram(pr); if(!gl.getProgramParameter(pr,gl.LINK_STATUS))throw Error('link'); gl.useProgram(pr);
    gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([0,0,1,0,0,1,1,1]),gl.STATIC_DRAW);
    const loc=gl.getAttribLocation(pr,'a'); gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc,2,gl.FLOAT,false,0,0);
    const tex=u=>{gl.activeTexture(gl.TEXTURE0+u);gl.bindTexture(gl.TEXTURE_2D,gl.createTexture());
      for(const w of [gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(gl.TEXTURE_2D,w,gl.CLAMP_TO_EDGE);
      for(const w of [gl.TEXTURE_MIN_FILTER,gl.TEXTURE_MAG_FILTER])gl.texParameteri(gl.TEXTURE_2D,w,gl.LINEAR)};
    tex(0); gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,im); tex(1);
    const U=x=>gl.getUniformLocation(pr,x); gl.uniform1i(U('T'),0); gl.uniform1i(U('M'),1); const ut=U('t'), ud=U('d');
    const mk=document.createElement('canvas'); mk.width=96; mk.height=146; const m=mk.getContext('2d'); m.fillRect(0,0,96,146);
    return now=>{
      const b=fig.getBoundingClientRect(), q=ratio(1.5), w=Math.round(b.width*q), hh=Math.round(b.height*q);
      if(c2.width!==w||c2.height!==hh){c2.width=w;c2.height=hh}
      m.fillStyle='rgba(0,0,0,.05)'; m.fillRect(0,0,96,146);
      let x=(P.x-b.x)/b.width*96, y=(P.y-b.y)/b.height*146, s=1;
      if(now-P.at>2600&&now>revealAt+2600){const a=now/1000;x=51+Math.sin(a*.7)*24;y=66+Math.sin(a*.47)*34;s=clamp(Math.sin(a*.35)*3)}   // idle: it wanders on its own
      if(!still&&s>0){const R=23,z=m.createRadialGradient(x,y,2,x,y,R);z.addColorStop(0,`rgba(255,255,255,${.34*s})`);z.addColorStop(1,'rgba(255,255,255,0)');m.fillStyle=z;m.fillRect(x-R,y-R,R*2,R*2)}
      gl.viewport(0,0,w,hh); gl.activeTexture(gl.TEXTURE1); gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,mk);
      gl.uniform1f(ut,still?3:now/1000); gl.uniform1f(ud,-.1+1.3*clamp((now-revealAt)/1700));
      gl.clearColor(0,0,0,0); gl.clear(gl.COLOR_BUFFER_BIT); gl.drawArrays(gl.TRIANGLE_STRIP,0,4); fig.classList.add('gl');
    };
  }
  const plain=()=>{draw=null;fig.classList.remove('gl')};       // no WebGL: the normal photo stays
  if(gl){const im=new Image();im.onload=()=>{try{draw=setup(im);draw(performance.now())}catch(e){console.warn(e.message);plain()}};im.src=window.PORTRAIT;c2.addEventListener('webglcontextlost',plain)}
  let rs;
  // The portrait gets about 30 pictures a second and the slow lines about 15, never both in one frame.
  // Nothing is drawn under the intro, while the page scrolls, or once the hero is off screen.
  function loop(now){
    run=on?requestAnimationFrame(loop):0;
    if(!on||document.hidden||revealAt===Infinity||now-moved<140)return;
    if(!still&&now-netAt>62&&(!draw||now-scanAt<30)){netAt=now;net()}
    else if(draw&&now-scanAt>30){scanAt=now;try{draw(now)}catch{plain()}}
  }
  if(!run)run=requestAnimationFrame(loop);
  addEventListener('resize',()=>{clearTimeout(rs);rs=setTimeout(()=>{if(hero.clientWidth!==W||Math.abs(hero.clientHeight-H)>90){lay();net()}},120)});
}

/* ---------- 3. the word that opens onto the projects ---------- */
{
  const sec=$('#flood'), cv=$('#word'), g=cv.getContext('2d',{alpha:false}); let F=null, queued=false, was='', rest;
  const ar=()=>document.documentElement.lang==='ar', word=()=>window.SITE[ar()?'ar':'en'].word;
  const font=c=>{c.font=`800 100px ${ar()?'Alexandria':'Montserrat'}, sans-serif`;c.direction=ar()?'rtl':'ltr';c.textAlign='center';c.textBaseline='middle'};
  function measure(){          // find the roomiest spot inside the letters: that is where the camera flies in
    const c=document.createElement('canvas'), x=c.getContext('2d',{willReadFrequently:true}); font(x);
    const w=Math.ceil(x.measureText(word()).width)+20, h=170; c.width=w; c.height=h; font(x); x.fillText(word(),w/2,h/2);
    const a=x.getImageData(0,0,w,h).data, ink=(i,j)=>i>=0&&j>=0&&i<w&&j<h&&a[(j*w+i)*4+3]>128; let best={r:1,x:w/2,y:h/2,v:-99};
    const room=(i,j)=>{for(let r=1;r<40;r++)for(let k=0;k<16;k++){const t=k*Math.PI/8;if(!ink(Math.round(i+Math.cos(t)*r),Math.round(j+Math.sin(t)*r)))return r}return 40};
    for(let j=0;j<h;j+=2)for(let i=0;i<w;i+=2)if(ink(i,j)){const r=room(i,j), v=r-Math.abs(i-w/2)/w*4;if(v>best.v)best={r,x:i,y:j,v}}
    F={w:w-20,x:best.x-w/2,y:best.y-h/2,r:best.r}; draw();
  }
  function draw(sharp,at){            // light while moving, sharp as soon as the page rests
    if(!F)return; const b=sec.getBoundingClientRect(), W=cv.clientWidth, H=cv.clientHeight, k=ratio(sharp===true||W<760?1.5:1); if(at===undefined&&(b.top>H||b.bottom<0))return;
    if(sharp!==true&&W>=760&&at===undefined){clearTimeout(rest);rest=setTimeout(draw,160,true)}
    if(cv.width!==Math.round(W*k)||cv.height!==Math.round(H*k)){cv.width=Math.round(W*k);cv.height=Math.round(H*k);was=''}
    const p=at??(still?0:clamp(-b.top/(b.height-H))), q=clamp((p-.12)/.72), z0=W*.9/F.w, z1=Math.hypot(W,H)/2/F.r*1.15;
    const z=z0*Math.pow(z1/z0,q*q*(3-2*q)), s=clamp(q*2.2), full=q>=.985, key=[full||z,s,document.documentElement.lang,document.documentElement.dataset.theme,F.w].join();
    if(key===was)return; was=key;
    g.setTransform(1,0,0,1,0,0); g.fillStyle=document.documentElement.dataset.theme==='dark'?'#0F1622':'#F6F8FB'; g.fillRect(0,0,cv.width,cv.height); g.fillStyle='#E04A26';
    if(full){g.fillRect(0,0,cv.width,cv.height);return}
    g.setTransform(z*k,0,0,z*k,W*k/2-F.x*s*z*k,H*k/2-F.y*s*z*k); font(g); g.fillText(word(),0,0);
  }
  // draw a few steps early, behind the intro, so the first scroll into the word does not stutter
  const warm=(i=0)=>{if(still||scrollY>innerHeight)return;if(i>8){was='';draw();return}draw(false,.1+i*.09);requestAnimationFrame(()=>warm(i+1))};
  const load=()=>Promise.all([document.fonts.load('800 100px Montserrat','WORK'),document.fonts.load('800 100px Alexandria','أعمالنا')]).then(measure,measure).then(()=>warm());
  const ask=()=>{if(!queued){queued=true;requestAnimationFrame(()=>{queued=false;draw()})}};
  addEventListener('scroll',ask,{passive:true}); addEventListener('resize',ask); addEventListener('langchange',load); addEventListener('themechange',()=>draw());
  load();
}
}

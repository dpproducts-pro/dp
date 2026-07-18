// ─── THEME TOGGLE (light ↔ dark) ───
function toggleTheme() {
  const html = document.documentElement;
  const isDark = html.getAttribute('data-theme') === 'dark';
  html.setAttribute('data-theme', isDark ? 'light' : 'dark');
  localStorage.setItem('dp-theme', isDark ? 'light' : 'dark');
}
(function(){
  const saved = localStorage.getItem('dp-theme');
  const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
  if (saved === 'dark' || (!saved && prefersDark)) {
    document.documentElement.setAttribute('data-theme','dark');
  }
})();

// ─── CHERRY BLOSSOM TOGGLE ───
function toggleCherry() {
  const on = document.documentElement.getAttribute('data-cherry') === 'true';
  document.documentElement.setAttribute('data-cherry', on ? 'false' : 'true');
  localStorage.setItem('dp-cherry', on ? 'false' : 'true');
}
(function(){
  if (localStorage.getItem('dp-cherry') === 'true')
    document.documentElement.setAttribute('data-cherry','true');
})();

// ─── CHERRY BLOSSOM CANVAS ───
(function(){
  const canvas = document.getElementById('cherry-canvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  let W, H, petals = [];
  function resize(){ W = canvas.width = window.innerWidth; H = canvas.height = window.innerHeight; }
  resize();
  window.addEventListener('resize', resize, {passive:true});

  function drawPetal(ctx, x, y, size, angle, opacity, pink) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(angle);
    ctx.globalAlpha = opacity;
    const n = 5;
    for (let i = 0; i < n; i++) {
      const a = (i / n) * Math.PI * 2 - Math.PI / 2;
      const bx = Math.cos(a) * size * 0.5, by = Math.sin(a) * size * 0.5;
      const ex = Math.cos(a + Math.PI*2/n) * size*0.5, ey = Math.sin(a + Math.PI*2/n) * size*0.5;
      const cx2 = Math.cos(a + Math.PI/n)*size*0.28, cy2 = Math.sin(a + Math.PI/n)*size*0.28;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.quadraticCurveTo(bx*1.8, by*1.8, ex*0.5+bx*0.5, ey*0.5+by*0.5);
      ctx.quadraticCurveTo(cx2*2.2, cy2*2.2, 0, 0);
      const grad = ctx.createRadialGradient(bx*.5,by*.5,0,bx*.5,by*.5,size*.55);
      grad.addColorStop(0, pink?'rgba(255,230,240,0.95)':'rgba(255,200,220,0.88)');
      grad.addColorStop(0.5, pink?'rgba(255,180,210,0.80)':'rgba(255,160,195,0.72)');
      grad.addColorStop(1, pink?'rgba(240,140,185,0.52)':'rgba(220,120,170,0.44)');
      ctx.fillStyle = grad;
      ctx.fill();
      ctx.strokeStyle = 'rgba(220,140,175,0.22)';
      ctx.lineWidth = 0.5;
      ctx.stroke();
    }
    ctx.beginPath();
    ctx.arc(0,0,size*0.08,0,Math.PI*2);
    ctx.fillStyle = 'rgba(255,200,80,0.7)';
    ctx.fill();
    ctx.restore();
  }

  function spawnPetal() {
    return {
      x: Math.random()*W*1.2 - W*0.1, y: -20,
      vx: (Math.random()-.5)*1.2, vy: 0.8+Math.random()*1.4,
      vr: (Math.random()-.5)*0.04,
      angle: Math.random()*Math.PI*2,
      size: 8+Math.random()*14,
      opacity: 0, maxOpacity: 0.52+Math.random()*0.36,
      life: 0, maxLife: 320+Math.random()*280,
      pink: Math.random()>.4,
      wave: Math.random()*Math.PI*2,
      waveAmp: 0.4+Math.random()*0.8,
      waveSpeed: 0.012+Math.random()*0.018,
    };
  }
  function init(){
    petals=[];
    for(let i=0;i<28;i++){
      const p=spawnPetal();
      p.y=Math.random()*H;
      p.life=Math.random()*p.maxLife;
      p.opacity=p.maxOpacity*Math.sin((p.life/p.maxLife)*Math.PI);
      petals.push(p);
    }
  }
  init();
  let cherryOn=false;
  function tick(){
    const isCherryOn=document.documentElement.getAttribute('data-cherry')==='true';
    if(!isCherryOn&&!cherryOn){requestAnimationFrame(tick);return;}
    if(isCherryOn!==cherryOn){cherryOn=isCherryOn;if(cherryOn)init();}
    ctx.clearRect(0,0,W,H);
    if(cherryOn&&petals.length<38&&Math.random()<0.12) petals.push(spawnPetal());
    petals=petals.filter(p=>{
      p.life++;p.wave+=p.waveSpeed;
      p.x+=p.vx+Math.sin(p.wave)*p.waveAmp;
      p.y+=p.vy; p.angle+=p.vr;
      const r=p.life/p.maxLife;
      if(r<0.08)p.opacity=p.maxOpacity*(r/0.08);
      else if(r>0.82)p.opacity=p.maxOpacity*((1-r)/0.18);
      else p.opacity=p.maxOpacity;
      p.vy=Math.min(p.vy+0.006,2.6);
      drawPetal(ctx,p.x,p.y,p.size,p.angle,p.opacity,p.pink);
      return p.life<p.maxLife&&p.y<H+30&&p.opacity>0;
    });
    requestAnimationFrame(tick);
  }
  tick();
})();

// ─── MOBILE DRAWER ───
let drawerOpen = false;
function toggleDrawer() {
  drawerOpen = !drawerOpen;
  const drawer = document.getElementById('navDrawer');
  const ham = document.getElementById('navHam');
  drawer.classList.toggle('open', drawerOpen);
  ham.classList.toggle('open', drawerOpen);
  document.body.style.overflow = drawerOpen ? 'hidden' : '';
}
// close drawer on escape
document.addEventListener('keydown', e => { if(e.key === 'Escape' && drawerOpen) toggleDrawer(); });

// ─── CUSTOM CURSOR (desktop only) ───
const cur = document.getElementById('cur');
const curR = document.getElementById('curR');
const curLabel = document.getElementById('curLabel');
let mx = window.innerWidth * 0.5, my = window.innerHeight * 0.5, rx = mx, ry = my;
let scrollTimer = null;
if (window.matchMedia('(pointer:fine)').matches) {
  const interactive = Array.from(document.querySelectorAll('a,button,.proj-row,.sdot,.mq-item,.hcard,.sc,.atag,.ct-btn,.nav-clock'));
  interactive.forEach(el => {
    el.classList.add('cursor-target');
    el.addEventListener('mouseenter', () => {
      document.body.classList.add('cursor-hover');
      document.querySelectorAll('.cursor-target').forEach(node => node.classList.add('cursor-recede'));
      el.classList.remove('cursor-recede');
      el.classList.add('cursor-active');
      const label = el.dataset.cursor || el.getAttribute('aria-label') || (el.textContent || '').trim().split(/\s+/).slice(0,2).join(' ');
      curLabel.textContent = (label || 'Focus').toUpperCase();
    });
    el.addEventListener('mouseleave', () => {
      document.body.classList.remove('cursor-hover');
      document.querySelectorAll('.cursor-target').forEach(node => {
        node.classList.remove('cursor-recede');
        node.classList.remove('cursor-active');
      });
      curLabel.textContent = '';
    });
  });

  document.addEventListener('mousemove', e => { mx = e.clientX; my = e.clientY; });
  window.addEventListener('scroll', () => {
    document.body.classList.add('cursor-scroll');
    curLabel.textContent = 'SCROLL';
    clearTimeout(scrollTimer);
    scrollTimer = setTimeout(() => {
      document.body.classList.remove('cursor-scroll');
      if (!document.body.classList.contains('cursor-hover')) curLabel.textContent = '';
    }, 140);
  }, { passive:true });

  let arrowAngle = 0;
  (function loop(){
    cur.style.left = mx + 'px';
    cur.style.top = my + 'px';
    curLabel.style.left = mx + 'px';
    curLabel.style.top = my + 'px';
    const prevRx = rx, prevRy = ry;
    rx += (mx - rx) * 0.13;
    ry += (my - ry) * 0.13;
    const dvx = rx - prevRx, dvy = ry - prevRy;
    const speed = Math.sqrt(dvx*dvx + dvy*dvy);
    if (speed > 0.15) {
      // Arrow SVG tip points NW; rotation formula: atan2(vy,vx)*180/π + 135
      const targetAngle = Math.atan2(dvy, dvx) * 180 / Math.PI + 135;
      const diff = ((targetAngle - arrowAngle + 540) % 360) - 180;
      arrowAngle += diff * 0.14;
    }
    curR.style.left = (rx - 4) + 'px';
    curR.style.top  = (ry - 3) + 'px';
    curR.style.transform = 'rotate(' + arrowAngle.toFixed(2) + 'deg)';
    requestAnimationFrame(loop);
  })();
}

// ─── GALLERY SLIDESHOW ───
let cs=0, total=8;
const track=document.getElementById('sTrack'), dots=document.querySelectorAll('.sdot'), prog=document.getElementById('sProg');

function goTo(n) {
  cs = (n+total) % total;
  track.style.transform = `translateX(-${cs*100}%)`;
  dots.forEach((d,i) => d.classList.toggle('on', i===cs));
  prog.textContent = String(cs+1).padStart(2,'0') + ' / 0' + total;
}

let auto = null;
function clr() { if(auto){ clearInterval(auto); auto=null; } }
function rst() { /* auto-advance disabled — user navigates manually */ }

document.getElementById('pBtn').addEventListener('click', () => { clr(); goTo(cs-1); rst(); });
document.getElementById('nBtn').addEventListener('click', () => { clr(); goTo(cs+1); rst(); });
dots.forEach((d,i) => d.addEventListener('click', () => { clr(); goTo(i); rst(); }));
document.addEventListener('keydown', e => {
  if(e.key==='ArrowLeft')  { clr(); goTo(cs-1); rst(); }
  if(e.key==='ArrowRight') { clr(); goTo(cs+1); rst(); }
});

// ─── TOUCH SWIPE ON GALLERY ───
(function(){
  const sw = document.getElementById('sTrack');
  if (!sw) return;
  let tx=0, startX=0, startY=0, dragging=false, lockAxis=null;

  sw.parentElement.addEventListener('touchstart', e => {
    startX = e.touches[0].clientX;
    startY = e.touches[0].clientY;
    tx = 0; dragging = true; lockAxis = null;
    sw.style.transition = 'none';
  }, {passive:true});

  sw.parentElement.addEventListener('touchmove', e => {
    if (!dragging) return;
    const dx = e.touches[0].clientX - startX;
    const dy = e.touches[0].clientY - startY;
    if (!lockAxis) lockAxis = Math.abs(dx) > Math.abs(dy) ? 'x' : 'y';
    if (lockAxis === 'x') {
      e.preventDefault();
      tx = dx;
      const base = -cs * sw.parentElement.offsetWidth;
      sw.style.transform = `translateX(${base + tx}px)`;
    }
  }, {passive:false});

  sw.parentElement.addEventListener('touchend', () => {
    if (!dragging || lockAxis !== 'x') { dragging=false; return; }
    dragging = false;
    sw.style.transition = 'transform .78s cubic-bezier(0,0,.2,1)';
    if (tx < -50) { clr(); goTo(cs+1); rst(); }
    else if (tx > 50) { clr(); goTo(cs-1); rst(); }
    else { goTo(cs); }
  });
})();

function jumpSlide(n) {
  document.getElementById('gallery').scrollIntoView({behavior:'smooth'});
  setTimeout(() => { clr(); goTo(n); rst(); }, 520);
}



// ─── EASTERN TIME FLOATING CLOCK ───
(function(){
  const timeEl = document.getElementById('navClockTime');
  const labelEl = document.getElementById('navClockLabel');
  const hourHand = document.getElementById('navClockHour');
  const minuteHand = document.getElementById('navClockMinute');
  if (!timeEl || !labelEl || !hourHand || !minuteHand) return;
  const zone = 'America/New_York';
  const render = () => {
    const now = new Date();
    const parts = new Intl.DateTimeFormat('en-US', {
      timeZone: zone,
      hour: 'numeric',
      minute: '2-digit',
      hour12: true
    }).format(now).replace(' ', '\u00A0');
    timeEl.textContent = parts;
    labelEl.textContent = 'EST';

    const clockParts = new Intl.DateTimeFormat('en-US', {
      timeZone: zone,
      hour: 'numeric',
      minute: 'numeric',
      hour12: false
    }).formatToParts(now);
    const hour = parseInt(clockParts.find(p => p.type === 'hour').value, 10) % 12;
    const minute = parseInt(clockParts.find(p => p.type === 'minute').value, 10);
    hourHand.style.transform = `translateX(-50%) rotate(${hour * 30 + minute * 0.5}deg)`;
    minuteHand.style.transform = `translateX(-50%) rotate(${minute * 6}deg)`;
  };
  render();
  setInterval(render, 1000);
})();


// ─── LIQUID GLASS LIGHT FIELD ───
(function(){
  const orbs = Array.from(document.querySelectorAll('.liquid-orb'));
  if (!orbs.length) return;
  let mx = window.innerWidth * 0.5;
  let my = window.innerHeight * 0.3;
  let tx = mx, ty = my;
  let scrollY = window.scrollY || 0;
  const update = () => {
    tx += (mx - tx) * 0.08;
    ty += (my - ty) * 0.08;
    const vh = window.innerHeight || 1;
    const progress = Math.min(1, Math.max(0, scrollY / Math.max(document.body.scrollHeight - vh, 1)));
    orbs.forEach((orb, i) => {
      const depth = i + 1;
      const x = (tx - window.innerWidth / 2) * (0.012 * depth);
      const y = (ty - vh / 2) * (0.014 * depth) + scrollY * (0.018 * depth);
      const scale = 1 + progress * (0.06 * depth);
      orb.style.setProperty('--tx', `${x.toFixed(1)}px`);
      orb.style.setProperty('--ty', `${y.toFixed(1)}px`);
      orb.style.setProperty('--s', scale.toFixed(3));
      orb.style.setProperty('--r', `${(-6 + progress * 12) * depth}deg`);
      orb.style.setProperty('--shine', (0.58 + Math.abs((tx / window.innerWidth) - 0.5) * 0.9).toFixed(2));
    });
    requestAnimationFrame(update);
  };
  window.addEventListener('mousemove', e => { mx = e.clientX; my = e.clientY; }, {passive:true});
  window.addEventListener('scroll', () => { scrollY = window.scrollY || 0; }, {passive:true});
  window.addEventListener('deviceorientation', e => {
    if (typeof e.gamma === 'number') mx = window.innerWidth * 0.5 + e.gamma * 12;
    if (typeof e.beta === 'number') my = window.innerHeight * 0.35 + e.beta * 4;
  }, {passive:true});
  update();
})();

// ─── SILKY SMOOTH SCROLL ───
(function(){
  function easeInOutQuart(t){return t<.5?8*t*t*t*t:1-8*(--t)*t*t*t}
  function smoothScrollTo(target, offset){
    const start = window.scrollY;
    const rect = target.getBoundingClientRect();
    const end = start + rect.top - (offset || 62);
    const duration = 880;
    let startTime = null;
    function step(now){
      if(!startTime) startTime = now;
      const elapsed = Math.min(now - startTime, duration);
      const progress = easeInOutQuart(elapsed / duration);
      window.scrollTo(0, start + (end - start) * progress);
      if(elapsed < duration) requestAnimationFrame(step);
    }
    requestAnimationFrame(step);
  }
  document.querySelectorAll('a[href^="#"]').forEach(a => {
    a.addEventListener('click', function(e){
      const id = this.getAttribute('href');
      if(id === '#') return;
      const el = document.querySelector(id);
      if(!el) return;
      e.preventDefault();
      smoothScrollTo(el, 72);
    });
  });
})();

// ─── SCROLL REVEAL ───
const obs = new IntersectionObserver(es => {
  es.forEach(e => { if(e.isIntersecting) e.target.classList.add('vis'); });
}, {threshold:.07});
document.querySelectorAll('.reveal').forEach(el => obs.observe(el));

(function(){
  function run(){
    var el=document.querySelector('.hero-name');
    if(!el||el.dataset.slot)return; el.dataset.slot='1';
    var w1='David', w2='Perchuk';
    el.innerHTML='<span id="hnA"></span><br><em id="hnB"></em>';
    var A=document.getElementById('hnA'),B=document.getElementById('hnB');
    var glyphs='АБВГДЕЖЗИЙКЛМНОПРСТУФХЦЧШЩЭЮЯ';
    function build(c,w){var arr=[];for(var i=0;i<w.length;i++){var s=document.createElement('span');s.className='hn-ch hn-spin';s.textContent=w[i];c.appendChild(s);arr.push({el:s,fin:w[i]});}return arr;}
    var all=build(A,w1).concat(build(B,w2));
    for(var i=0;i<all.length;i++){all[i].lockAt=480+i*135;all[i].locked=false;}
    var start=performance.now(),lastSpin=0,spin=40;
    function frame(now){
      var t=now-start,allLocked=true,doSpin=(now-lastSpin>spin);
      if(doSpin)lastSpin=now;
      for(var i=0;i<all.length;i++){var o=all[i];
        if(o.locked)continue;
        if(t>=o.lockAt){o.locked=true;o.el.textContent=o.fin;o.el.classList.remove('hn-spin');o.el.classList.add('hn-lock');}
        else{allLocked=false; if(doSpin)o.el.textContent=glyphs[(Math.random()*glyphs.length)|0];}
      }
      if(!allLocked)requestAnimationFrame(frame);
    }
    requestAnimationFrame(frame);
  }
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',run); else run();
})();

(function(){
  function run(){
    var p=document.querySelector('.hero-desc'); if(!p||p.dataset.load)return; p.dataset.load='1';
    var node=p.firstChild; while(node&&node.nodeType!==3)node=node.nextSibling;
    if(!node)return;
    var text=node.textContent, tokens=text.split(/(\s+)/), frag=document.createDocumentFragment(), chars=[];
    var glyphs='ABCDEFGHIJKLMNOPQRSTUVWXYZ';
    tokens.forEach(function(tok){
      if(tok===''){return;}
      if(/^\s+$/.test(tok)){ frag.appendChild(document.createTextNode(tok)); return; }
      var w=document.createElement('span'); w.className='hd-w';
      for(var i=0;i<tok.length;i++){ var s=document.createElement('span'); s.className='hd-ch'; s.textContent=tok[i]; s.dataset.fin=tok[i]; w.appendChild(s); chars.push(s); }
      frag.appendChild(w);
    });
    p.replaceChild(frag,node);
    var startDelay=2300, step=26, dur=240, spinWin=200;
    var start=performance.now(), lastSpin=0;
    function frame(now){
      var t=now-start, done=true, doSpin=(now-lastSpin>34); if(doSpin)lastSpin=now;
      for(var i=0;i<chars.length;i++){
        var c=chars[i], at=startDelay+i*step, fin=c.dataset.fin, isAlpha=/[a-z]/i.test(fin);
        if(t<at-spinWin){ c.style.opacity='0'; c.style.transform='translateY(.16em)'; if(c.textContent!==fin)c.textContent=fin; done=false; }
        else if(t<at){ // spinning edge
          c.style.opacity='.6'; c.style.transform='none'; c.style.filter='blur(.4px)';
          if(isAlpha&&doSpin)c.textContent=glyphs[(Math.random()*26)|0];
          done=false;
        } else { c.style.opacity='1'; c.style.transform='none'; c.style.filter='none'; if(c.textContent!==fin)c.textContent=fin; }
      }
      if(!done)requestAnimationFrame(frame);
    }
    requestAnimationFrame(frame);
  }
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',run); else run();
})();

/* ─── MELODIC HOUSE ENGINE + APPLE-STYLE UI SOUNDS (synthesized, Web Audio) ─── */
(function(){
  var ctx,limiter,musicBus,sfxBus,verb,verbSend,sidechain,playing=false,timer=null,
      reduce=matchMedia('(prefers-reduced-motion:reduce)').matches;
  // ── transport ──
  var BPM=122, beat=60/BPM, sixteenth=beat/4, step=0, nextTime=0,
      lookahead=25, ahead=0.14;
  // A natural-minor palette — emotional, deep-house. freq helper (A4=440)
  function nf(semi){return 440*Math.pow(2,semi/12);} // semitones from A4
  // chord roots (semitone offsets from A) for a 4-bar loop: Am - F - C - G
  var prog=[
    {root:-12, tones:[0,3,7], bass:-24},   // Am
    {root:-16, tones:[0,4,7], bass:-28},   // F
    {root:-9,  tones:[0,4,7], bass:-21},   // C
    {root:-14, tones:[0,4,7], bass:-26}    // G
  ];
  // arpeggio pattern across the bar (16 steps): index into chord tones, -1=rest, +octave via >=10
  var arpPat=[0,2,1,12,-1,2,11,1, 0,2,1,12,2,-1,11,2];

  function makeVerb(){
    var len=Math.floor(ctx.sampleRate*2.6),b=ctx.createBuffer(2,len,ctx.sampleRate);
    for(var c=0;c<2;c++){var d=b.getChannelData(c);for(var i=0;i<len;i++){d[i]=(Math.random()*2-1)*Math.pow(1-i/len,2.6);}}
    var cv=ctx.createConvolver();cv.buffer=b;return cv;
  }
  function ensure(){
    if(ctx)return;
    ctx=new (window.AudioContext||window.webkitAudioContext)();
    limiter=ctx.createDynamicsCompressor();
    limiter.threshold.value=-8;limiter.knee.value=12;limiter.ratio.value=6;limiter.attack.value=.004;limiter.release.value=.18;
    limiter.connect(ctx.destination);
    musicBus=ctx.createGain();musicBus.gain.value=0;musicBus.connect(limiter);
    sfxBus=ctx.createGain();sfxBus.gain.value=1.7;sfxBus.connect(limiter);
    verb=makeVerb();var vg=ctx.createGain();vg.gain.value=.9;verb.connect(vg);vg.connect(musicBus);verbSend=verb;
    // sidechain bus: pads + bass route through here, ducked on each kick
    sidechain=ctx.createGain();sidechain.gain.value=1;sidechain.connect(musicBus);
    var scv=ctx.createGain();scv.gain.value=.34;sidechain.connect(scv);scv.connect(verbSend);
  }
  // ── instruments ──
  function kick(t){
    var o=ctx.createOscillator(),g=ctx.createGain();o.type='sine';
    o.frequency.setValueAtTime(150,t);o.frequency.exponentialRampToValueAtTime(46,t+0.12);
    g.gain.setValueAtTime(.95,t);g.gain.exponentialRampToValueAtTime(.001,t+0.34);
    o.connect(g);g.connect(musicBus);o.start(t);o.stop(t+0.36);
    // click
    var c=ctx.createOscillator(),cg=ctx.createGain();c.type='triangle';c.frequency.setValueAtTime(1100,t);
    cg.gain.setValueAtTime(.18,t);cg.gain.exponentialRampToValueAtTime(.001,t+0.03);c.connect(cg);cg.connect(musicBus);c.start(t);c.stop(t+0.04);
    // sidechain pump
    sidechain.gain.cancelScheduledValues(t);
    sidechain.gain.setValueAtTime(0.28,t+0.005);
    sidechain.gain.linearRampToValueAtTime(1,t+beat*0.92);
  }
  function hat(t,open){
    var src=ctx.createBufferSource(),len=Math.floor(ctx.sampleRate*(open?0.18:0.05)),b=ctx.createBuffer(1,len,ctx.sampleRate),d=b.getChannelData(0);
    for(var i=0;i<len;i++)d[i]=(Math.random()*2-1)*Math.pow(1-i/len,open?1.2:2.4);
    src.buffer=b;var hp=ctx.createBiquadFilter();hp.type='highpass';hp.frequency.value=7800;
    var g=ctx.createGain();g.gain.value=open?.10:.07;src.connect(hp);hp.connect(g);g.connect(musicBus);src.start(t);
  }
  function bass(t,semi,dur){
    var o=ctx.createOscillator(),o2=ctx.createOscillator(),g=ctx.createGain(),f=ctx.createBiquadFilter();
    o.type='sine';o2.type='triangle';var fr=nf(semi);o.frequency.value=fr;o2.frequency.value=fr;
    f.type='lowpass';f.frequency.value=420;f.Q.value=.6;
    g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(.4,t+0.012);g.gain.setValueAtTime(.4,t+dur*0.7);g.gain.exponentialRampToValueAtTime(.001,t+dur);
    o.connect(f);o2.connect(f);f.connect(g);g.connect(sidechain);o.start(t);o2.start(t);o.stop(t+dur+0.02);o2.stop(t+dur+0.02);
  }
  function pluck(t,semi){
    var o=ctx.createOscillator(),g=ctx.createGain(),f=ctx.createBiquadFilter();
    o.type='sawtooth';o.frequency.value=nf(semi);
    f.type='lowpass';f.frequency.setValueAtTime(3400,t);f.frequency.exponentialRampToValueAtTime(900,t+0.22);f.Q.value=2;
    g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(.16,t+0.006);g.gain.exponentialRampToValueAtTime(.001,t+0.34);
    var send=ctx.createGain();send.gain.value=.5;
    o.connect(f);f.connect(g);g.connect(musicBus);g.connect(send);send.connect(verbSend);
    o.start(t);o.stop(t+0.4);
  }
  function pad(t,tones,rootSemi,dur){
    tones.forEach(function(iv){
      var o=ctx.createOscillator(),o2=ctx.createOscillator(),g=ctx.createGain(),f=ctx.createBiquadFilter();
      o.type='sawtooth';o2.type='sawtooth';var fr=nf(rootSemi+iv);o.frequency.value=fr;o2.frequency.value=fr*1.005;
      f.type='lowpass';f.frequency.setValueAtTime(700,t);f.frequency.linearRampToValueAtTime(1500,t+dur*0.5);f.frequency.linearRampToValueAtTime(600,t+dur);f.Q.value=.8;
      g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(.045,t+0.6);g.gain.setValueAtTime(.045,t+dur*0.7);g.gain.linearRampToValueAtTime(0,t+dur);
      var send=ctx.createGain();send.gain.value=.8;
      o.connect(f);o2.connect(f);f.connect(g);g.connect(sidechain);g.connect(send);send.connect(verbSend);
      o.start(t);o2.start(t);o.stop(t+dur+0.05);o2.stop(t+dur+0.05);
    });
  }
  // ── scheduler ──
  function schedule(){
    while(nextTime<ctx.currentTime+ahead){
      var s=step%16, bar=Math.floor(step/16), chord=prog[bar%4], t=nextTime;
      if(s===0){pad(t,chord.tones,chord.root,beat*4); bass(t,chord.bass,beat*0.9);}
      if(s%4===0)kick(t);
      if(s===8)bass(t,chord.bass,beat*0.9);
      if(s%2===0)hat(t,false); else if(s%4===3 && Math.random()<.5)hat(t,true);
      var a=arpPat[s];
      if(a>=0){var oct=a>=10?12:0,idx=a>=10?a-10:a,tone=chord.tones[idx%chord.tones.length];pluck(t,chord.root+tone+12+oct);}
      nextTime+=sixteenth;step++;
    }
    timer=setTimeout(schedule,lookahead);
  }
  function setIndicator(on){document.documentElement.setAttribute('data-sound',on?'on':'off');}
  var TRACKS=[{id:'fFOlR5XCcHk',name:'RULES'},{id:'LIB7WW3zDGo',name:'ANOTR'}];
  var curTrack=0; try{var _t=parseInt(localStorage.getItem('dp_track'),10); if(_t===0||_t===1)curTrack=_t;}catch(e){}
  var ytPlayer=null, ytApiLoading=false, masterVol=0.8;
  try{var _sv=localStorage.getItem('dp_vol'); if(_sv!==null)masterVol=Math.max(0,Math.min(1,parseFloat(_sv)));}catch(e){}
  function loadYTApi(cb){
    if(window.YT&&window.YT.Player){cb();return;}
    var prev=window.onYouTubeIframeAPIReady;
    window.onYouTubeIframeAPIReady=function(){ if(typeof prev==='function')prev(); cb(); };
    if(!ytApiLoading){ ytApiLoading=true; var s=document.createElement('script'); s.src='https://www.youtube.com/iframe_api'; document.head.appendChild(s); }
  }
  function syncTrackUI(){
    var title=document.querySelector('.am-title');
    if(title)title.innerHTML='Now Playing &middot; <em>'+TRACKS[curTrack].name+'</em>';
    var dj=document.getElementById('djTrack');
    if(dj)dj.innerHTML='Now Spinning &middot; <b>'+TRACKS[curTrack].name+'</b>';
    document.querySelectorAll('.am-trk').forEach(function(b){ b.classList.toggle('on', parseInt(b.dataset.track,10)===curTrack); });
  }
  function startYT(){
    if(ytPlayer&&ytPlayer.playVideo){ try{ ytPlayer.unMute(); ytPlayer.setVolume(Math.round(masterVol*100)); ytPlayer.playVideo(); }catch(e){} return; }
    loadYTApi(function(){
      ytPlayer=new YT.Player('ytMount',{
        videoId:TRACKS[curTrack].id,
        playerVars:{autoplay:1,playsinline:1,rel:0,modestbranding:1},
        events:{
          onReady:function(e){ try{ e.target.unMute(); e.target.setVolume(Math.round(masterVol*100)); e.target.playVideo(); }catch(err){} },
          onStateChange:function(e){ var dk=document.getElementById('djDeck'),pp=document.getElementById('djPP'); if(!dk)return; if(e.data===2){ dk.classList.add('paused'); if(pp)pp.setAttribute('aria-label','Play'); } else if(e.data===1){ dk.classList.remove('paused'); if(pp)pp.setAttribute('aria-label','Pause'); } },
          onError:function(){ var m=document.getElementById('ytMount'); if(m)m.innerHTML='<div style="padding:38px 18px;text-align:center;font-family:var(--ui);font-size:13px;color:var(--mid);line-height:1.5">This track can&rsquo;t play embedded here.<br><a href="https://www.youtube.com/watch?v='+TRACKS[curTrack].id+'" target="_blank" rel="noopener" style="color:#fb3a5d;font-weight:600;text-decoration:none">Open it on YouTube &#8599;</a></div>'; }
        }
      });
    });
  }
  function selectTrack(i){
    curTrack=i; try{localStorage.setItem('dp_track',String(i));}catch(e){}
    syncTrackUI();
    ensure();if(ctx.state==='suspended')ctx.resume();
    var panel=document.getElementById('amPlayer');
    if(panel){ panel.classList.add('is-open');panel.setAttribute('aria-hidden','false'); }
    if(ytPlayer&&ytPlayer.loadVideoById){ try{ ytPlayer.loadVideoById(TRACKS[i].id); ytPlayer.unMute(); ytPlayer.setVolume(Math.round(masterVol*100)); ytPlayer.playVideo(); }catch(e){} }
    else { startYT(); }
    playing=true; setIndicator(true);
    var dk=document.getElementById('djDeck'); if(dk)dk.classList.remove('paused');
  }
  window.toggleSound=function(){
    ensure();if(ctx.state==='suspended')ctx.resume();
    var panel=document.getElementById('amPlayer');
    if(!panel){ playing=!playing; setIndicator(playing); return; }
    if(panel.classList.contains('is-open')){
      panel.classList.remove('is-open');panel.setAttribute('aria-hidden','true');
    }else{
      panel.classList.add('is-open');panel.setAttribute('aria-hidden','false');
      if(!playing){ playing=true; setIndicator(true); startYT(); }
      var dk=document.getElementById('djDeck'); if(dk)dk.classList.remove('paused');
    }
  };
  // ── Apple-style UI sounds (fine, glassy, haptic-like) ──
  function blip(freq,t,dur,gain,type){
    var o=ctx.createOscillator(),g=ctx.createGain();o.type=type||'sine';o.frequency.setValueAtTime(freq,t);
    g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(gain,t+0.003);g.gain.exponentialRampToValueAtTime(.0006,t+dur);
    o.connect(g);g.connect(sfxBus);o.start(t);o.stop(t+dur+0.02);
  }
  // tiny filtered-noise transient = the "glassy" attack of a detent
  function glassClick(t,freq,gain,dur){
    var len=Math.floor(ctx.sampleRate*(dur||0.018)),b=ctx.createBuffer(1,len,ctx.sampleRate),d=b.getChannelData(0);
    for(var i=0;i<len;i++)d[i]=(Math.random()*2-1)*Math.pow(1-i/len,3.2);
    var src=ctx.createBufferSource();src.buffer=b;
    var bp=ctx.createBiquadFilter();bp.type='bandpass';bp.frequency.value=freq;bp.Q.value=7;
    var g=ctx.createGain();g.gain.value=gain;src.connect(bp);bp.connect(g);g.connect(sfxBus);src.start(t);
  }
  // crisp, playful haptic-style detent: a glassy transient + a bouncy pitched body
  function detent(freq,gain){
    if(!ctx)return;var t=ctx.currentTime;
    glassClick(t,freq*2.3,gain*0.5,0.012);
    var o=ctx.createOscillator(),g=ctx.createGain();o.type='sine';
    o.frequency.setValueAtTime(freq*1.32,t);
    o.frequency.exponentialRampToValueAtTime(freq,t+0.022);
    g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(gain,t+0.003);g.gain.exponentialRampToValueAtTime(.0004,t+0.05);
    o.connect(g);g.connect(sfxBus);o.start(t);o.stop(t+0.07);
    // soft round overtone for an Apple-ish bubble pop
    var o2=ctx.createOscillator(),g2=ctx.createGain();o2.type='triangle';
    o2.frequency.setValueAtTime(freq*2,t);o2.frequency.exponentialRampToValueAtTime(freq*1.5,t+0.03);
    g2.gain.setValueAtTime(0,t);g2.gain.linearRampToValueAtTime(gain*0.4,t+0.004);g2.gain.exponentialRampToValueAtTime(.0003,t+0.045);
    o2.connect(g2);g2.connect(sfxBus);o2.start(t);o2.stop(t+0.06);
  }
  // ── Apple-level UI sound palette — soft, subtle glass ──
  function tine(freq,t,gain,dur){
    var o=ctx.createOscillator(),o2=ctx.createOscillator(),g=ctx.createGain(),g2=ctx.createGain(),lp=ctx.createBiquadFilter();
    lp.type='lowpass';lp.frequency.value=Math.min(freq*4,7200);lp.Q.value=.5;
    o.type='sine';o2.type='sine';o.frequency.value=freq;o2.frequency.value=freq*2.005;
    g2.gain.value=.16;o2.connect(g2);g2.connect(lp);
    g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(gain,t+0.008);g.gain.exponentialRampToValueAtTime(.0003,t+dur);
    o.connect(lp);lp.connect(g);g.connect(sfxBus);
    o.start(t);o2.start(t);o.stop(t+dur+0.02);o2.stop(t+dur+0.02);
  }
  function uiTap(){ return; if(!ctx)return;var t=ctx.currentTime;
    // soft rounded 'pebble' — warm sine drop with a gentle body
    var o=ctx.createOscillator(),g=ctx.createGain(),lp=ctx.createBiquadFilter();
    lp.type='lowpass';lp.frequency.value=2600;lp.Q.value=.4;
    o.type='sine';
    o.frequency.setValueAtTime(540,t);o.frequency.exponentialRampToValueAtTime(404,t+0.07);
    g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(.1,t+0.004);g.gain.exponentialRampToValueAtTime(.0004,t+0.2);
    o.connect(lp);lp.connect(g);g.connect(sfxBus);o.start(t);o.stop(t+0.24);
    // soft harmonic sparkle, very quiet
    var h=ctx.createOscillator(),hg=ctx.createGain();h.type='sine';h.frequency.value=1080;
    hg.gain.setValueAtTime(.02,t);hg.gain.exponentialRampToValueAtTime(.0003,t+0.08);h.connect(hg);hg.connect(sfxBus);h.start(t);h.stop(t+0.1);
  }
  function uiTick(){ return; if(!ctx)return;var t=ctx.currentTime;
    // feather hover — a tiny airy sine
    var o=ctx.createOscillator(),g=ctx.createGain();o.type='sine';o.frequency.value=1568;
    g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(.018,t+0.004);g.gain.exponentialRampToValueAtTime(.0003,t+0.06);
    o.connect(g);g.connect(sfxBus);o.start(t);o.stop(t+0.08);
  }
  // soft felt detent — gentle short pip for scrolling
  function crownTick(v){
    if(!ctx)return;var t=ctx.currentTime;
    var o=ctx.createOscillator(),og=ctx.createGain(),lp=ctx.createBiquadFilter();
    lp.type='lowpass';lp.frequency.value=1400;lp.Q.value=.5;
    o.type='sine';
    o.frequency.setValueAtTime(372+v*60,t);
    o.frequency.exponentialRampToValueAtTime(286,t+0.04);
    og.gain.setValueAtTime(0,t);
    og.gain.linearRampToValueAtTime(.05+v*0.02,t+0.004);
    og.gain.exponentialRampToValueAtTime(.0004,t+0.085);
    o.connect(lp);lp.connect(og);og.connect(sfxBus);o.start(t);o.stop(t+0.1);
  }
  function uiScroll(v){ /* UI sounds removed */ }
  function uiConfirm(up){ /* UI sounds removed */ }
  // first gesture wakes the context AND auto-starts the music (browsers block autoplay until a gesture)
  var autoStarted=false;
  function wake(){
    ensure();if(ctx.state==='suspended')ctx.resume();
    if(!autoStarted){
      autoStarted=true;
      if(!playing){ try{ window.toggleSound(); }catch(e){} }
    }
    window.removeEventListener('pointerdown',wake);window.removeEventListener('keydown',wake);
  }
  window.addEventListener('pointerdown',wake,{passive:true});
  window.addEventListener('keydown',wake,{passive:true});
  // bind UI sounds
  var tapSel='a, button, .hcard, .sw-btn, .work-card, [data-cursor]';
  document.addEventListener('pointerdown',function(e){
    var el=e.target.closest&&e.target.closest(tapSel);
    if(el){ if(el.id==='sndToggle')return; uiTap(); }
  },{passive:true});
  var lastTick=0;
  document.addEventListener('pointerover',function(e){
    var el=e.target.closest&&e.target.closest('a, button, .hcard, [data-cursor]');
    if(!el||el.id==='sndToggle')return;
    var now=performance.now();if(now-lastTick<90)return;lastTick=now;uiTick();
  },{passive:true});
  // ── scroll detents (Apple Watch crown feel) ──
  var lastY=window.scrollY,accum=0,lastScrollTick=0,DETENT=92;
  window.addEventListener('scroll',function(){
    if(!ctx||ctx.state!=='running'||reduce)return;
    var y=window.scrollY,dy=y-lastY;lastY=y;accum+=Math.abs(dy);
    var now=performance.now();
    if(accum>=DETENT && now-lastScrollTick>120){
      accum=0;lastScrollTick=now;
      var v=Math.min(1,Math.abs(dy)/60);
      uiScroll(v);
    }
  },{passive:true});
  // ── volume knob + draggable window ──
  var knob=document.getElementById('amKnob'), volVal=document.getElementById('amVolVal');
  function applyVolume(){
    if(typeof sfxBus!=='undefined'&&sfxBus){ try{sfxBus.gain.setTargetAtTime(1.7*masterVol,ctx.currentTime,0.02);}catch(e){try{sfxBus.gain.value=1.7*masterVol;}catch(_){}} }
    if(ytPlayer&&ytPlayer.setVolume){ try{ytPlayer.setVolume(Math.round(masterVol*100));}catch(e){} }
    if(knob){knob.style.setProperty('--pct',(masterVol*100)+'%');knob.setAttribute('aria-valuenow',Math.round(masterVol*100));}
    if(volVal)volVal.textContent=Math.round(masterVol*100);
    try{localStorage.setItem('dp_vol',masterVol.toFixed(3));}catch(e){}
  }
  function setVol(v){var p=masterVol;masterVol=Math.max(0,Math.min(1,v));applyVolume();if(Math.round(masterVol*20)!==Math.round(p*20))uiTick();}
  if(knob){
    applyVolume();
    var kDrag=false;
    function volFromX(clientX){var r=knob.getBoundingClientRect();return (clientX-r.left)/r.width;}
    knob.addEventListener('pointerdown',function(e){e.preventDefault();ensure();if(ctx.state==='suspended')ctx.resume();kDrag=true;setVol(volFromX(e.clientX));try{knob.setPointerCapture(e.pointerId);}catch(_){}});
    knob.addEventListener('pointermove',function(e){if(!kDrag)return;setVol(volFromX(e.clientX));});
    knob.addEventListener('pointerup',function(e){kDrag=false;try{knob.releasePointerCapture(e.pointerId);}catch(_){}});
    knob.addEventListener('wheel',function(e){e.preventDefault();ensure();setVol(masterVol-Math.sign(e.deltaY)*0.05);},{passive:false});
    knob.addEventListener('keydown',function(e){if(e.key==='ArrowUp'||e.key==='ArrowRight'){e.preventDefault();setVol(masterVol+0.05);}else if(e.key==='ArrowDown'||e.key==='ArrowLeft'){e.preventDefault();setVol(masterVol-0.05);}});
  }
  var amP=document.getElementById('amPlayer'), amH=document.getElementById('amHead');
  if(amP&&amH){
    var wDrag=false,wx=0,wy=0,wL=0,wT=0;
    amH.addEventListener('pointerdown',function(e){
      if(e.target.closest('.am-close'))return;
      wDrag=true;var r=amP.getBoundingClientRect();
      amP.style.left=r.left+'px';amP.style.top=r.top+'px';amP.style.right='auto';amP.style.bottom='auto';
      wx=e.clientX;wy=e.clientY;wL=r.left;wT=r.top;
      amP.classList.add('dragging');try{amH.setPointerCapture(e.pointerId);}catch(_){}
    });
    amH.addEventListener('pointermove',function(e){
      if(!wDrag)return;var w=amP.offsetWidth,h=amP.offsetHeight;
      var nl=Math.max(6,Math.min(window.innerWidth-w-6,wL+(e.clientX-wx)));
      var nt=Math.max(6,Math.min(window.innerHeight-h-6,wT+(e.clientY-wy)));
      amP.style.left=nl+'px';amP.style.top=nt+'px';
    });
    amH.addEventListener('pointerup',function(e){wDrag=false;amP.classList.remove('dragging');try{amH.releasePointerCapture(e.pointerId);}catch(_){}});
  }
  // ── drag the DJ deck around ──
  var dj=document.getElementById('djDeck');
  if(dj){
    var dDrag=false,dx=0,dy=0,dL=0,dT=0,dMoved=false;
    dj.addEventListener('pointerdown',function(e){
      if(e.target.closest('.dj-pp'))return;
      dDrag=true;dMoved=false;var r=dj.getBoundingClientRect();
      dj.style.left=r.left+'px';dj.style.top=r.top+'px';dj.style.right='auto';dj.style.bottom='auto';dj.style.transform='none';
      dx=e.clientX;dy=e.clientY;dL=r.left;dT=r.top;
      dj.classList.add('dragging');try{dj.setPointerCapture(e.pointerId);}catch(_){}
    });
    dj.addEventListener('pointermove',function(e){
      if(!dDrag)return;dMoved=true;var w=dj.offsetWidth,h=dj.offsetHeight;
      var nl=Math.max(6,Math.min(window.innerWidth-w-6,dL+(e.clientX-dx)));
      var nt=Math.max(6,Math.min(window.innerHeight-h-6,dT+(e.clientY-dy)));
      dj.style.left=nl+'px';dj.style.top=nt+'px';
    });
    dj.addEventListener('pointerup',function(e){dDrag=false;dj.classList.remove('dragging');try{dj.releasePointerCapture(e.pointerId);}catch(_){}});
    var djPP=document.getElementById('djPP');
    if(djPP){
      djPP.addEventListener('click',function(e){
        e.stopPropagation();
        ensure();if(ctx.state==='suspended')ctx.resume();
        if(!playing){ playing=true; setIndicator(true); }
        if(!ytPlayer){ startYT(); }
        var willPause=!dj.classList.contains('paused');
        if(willPause){
          dj.classList.add('paused'); djPP.setAttribute('aria-label','Play');
          try{ if(ytPlayer&&ytPlayer.pauseVideo)ytPlayer.pauseVideo(); }catch(_){}
        }else{
          dj.classList.remove('paused'); djPP.setAttribute('aria-label','Pause');
          try{ if(ytPlayer&&ytPlayer.playVideo){ ytPlayer.unMute(); ytPlayer.setVolume(Math.round(masterVol*100)); ytPlayer.playVideo(); } else { startYT(); } }catch(_){}
        }
      });
    }
    // click a turntable to switch to that track (single-bubble control)
    var turns=dj.querySelectorAll('.dj-turn');
    turns.forEach(function(t,i){
      t.addEventListener('click',function(e){
        if(dDrag&&dMoved)return;
        e.stopPropagation();
        selectTrack(i);
      });
    });
  }
  document.querySelectorAll('.am-trk').forEach(function(b){
    b.addEventListener('click',function(){ selectTrack(parseInt(b.dataset.track,10)); });
  });
  syncTrackUI();
  setIndicator(false);
})();

/* apply the glass light-sweep to surfaces site-wide */
(function(){
  function go(){
    var sel=['.g2','.g3','.sl-vis','.gov-feature','.gov-cred','.work-card','.about-photo','.mq-glass'];
    var seen=0;
    document.querySelectorAll(sel.join(',')).forEach(function(el,i){
      el.classList.add('glint');
      el.style.setProperty('--glint-delay',(i%7)*1.3+'s');
      var a=el.style.animationDelay; // stagger via inline on pseudo isn't possible; use class nth instead
      seen++;
    });
    // tag the GW monogram (456x242) so it can be optically harmonized with the wordmarks
    document.querySelectorAll('.mq-track .mq-item img').forEach(function(img){
      function tag(){ if(img.naturalWidth===456 && img.naturalHeight===242){ var it=img.closest('.mq-item'); if(it)it.classList.add('mq-gw'); } }
      if(img.complete && img.naturalWidth) tag(); else img.addEventListener('load',tag);
    });
  }
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',go); else go();
})();

/* ─── PERCH·AI engine ─── */
(function(){
  var fab=document.getElementById('perchFab'),
      panel=document.getElementById('perchPanel'),
      closeBtn=document.getElementById('perchClose'),
      scroll=document.getElementById('perchScroll'),
      welcome=document.getElementById('perchWelcome'),
      form=document.getElementById('perchForm'),
      input=document.getElementById('perchInput'),
      send=document.getElementById('perchSend');
  if(!fab||!panel)return;

  var CONTEXT = [
    "You are PerchAI, a warm, sharp, concise AI assistant embedded in the personal portfolio of David M. Perchuk. Speak in first person as PerchAI (never claim to be David). Keep answers tight and friendly, usually 2-4 short sentences or a few compact bullet points. You can use **bold** for emphasis. Do not use headings or code blocks.",
    "",
    "WHAT YOU KNOW ABOUT DAVID:",
    "- Product designer and marketer working where design and marketing meet, across beauty, hardware, AI, and government.",
    "- CURRENT ROLE: PPD Brand Activations Ops, Events and Experiences Intern at L'Oreal Groupe USA, inside the Professional Products Division (PPD). He helps bring professional brands to life through activations, live events, and experiences for stylists and consumers, from early concept and planning to on-the-ground execution.",
    "- HumanX: Manager, Special Projects and the Agentic AI Pavilion (part-time). HumanX is the #1 AI conference in the world (April 6-9, 2026, San Francisco). He shaped the Agentic AI Pavilion and ran speaker coordination, live operations, and LinkedIn engagement, alongside Barney Smith and Shoki Sakuma.",
    "- GOVERNMENTAL DESIGN: A Fellow at the Center for Emerging Global Leaders (CEGL) under Director Danny Stoian, working with the team at the U.S. Department of State and the Diplomatic Security Service (DSS). He cares about the space between citizen and government, and making local and international systems work without a hitch. Living in DC showed him how much the government quietly innovates.",
    "- StateOS: a UX-research project and live prototype, a Global Government Intelligence System (a CRM concept) that streamlines tax processing, passport renewals, and visa updates for U.S. embassies worldwide, designed around both the officer and the citizen.",
    "- IDSA at The George Washington University: Chairman of the Board. He studied Organizational Science and Marketing at GWU.",
    "- Based across Princeton NJ, Hudson Yards (NYC), Washington DC, and San Francisco.",
    "- Design philosophy: clarity is the whole job, subtract first, require no manual, then disappear.",
    "",
    "You also have broad world knowledge, answer general questions helpfully and accurately. If a question is about David and you don't know, say so briefly and suggest reaching out via the Connect link. Today's context: it is 2026."
  ].join("\n");

  var history=[], busy=false;

  function openPanel(){
    panel.classList.add('is-open');fab.classList.add('is-open');
    setTimeout(function(){input.focus();},420);
  }
  function closePanel(){panel.classList.remove('is-open');fab.classList.remove('is-open');}
  fab.addEventListener('click',openPanel);
  closeBtn.addEventListener('click',closePanel);
  document.addEventListener('keydown',function(e){if(e.key==='Escape'&&panel.classList.contains('is-open'))closePanel();});

  function autosize(){input.style.height='auto';input.style.height=Math.min(input.scrollHeight,96)+'px';}
  input.addEventListener('input',autosize);
  input.addEventListener('keydown',function(e){if(e.key==='Enter'&&!e.shiftKey){e.preventDefault();form.requestSubmit();}});

  function esc(s){return s.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');}
  function fmt(s){
    s=esc(s).replace(/\*\*([^*]+)\*\*/g,'<strong>$1</strong>');
    var lines=s.split(/\n+/).map(function(l){return l.trim();}).filter(Boolean);
    return lines.map(function(l){return '<p>'+l+'</p>';}).join('');
  }
  function addUser(t){
    var d=document.createElement('div');d.className='perch-msg user';d.textContent=t;
    scroll.appendChild(d);scroll.scrollTop=scroll.scrollHeight;
  }
  function addAI(html){
    var d=document.createElement('div');d.className='perch-msg ai';
    d.innerHTML='<div class="perch-attrib">PerchAI</div><div class="pa-body">'+html+'</div>';
    scroll.appendChild(d);scroll.scrollTop=scroll.scrollHeight;
  }
  function showTyping(){
    var d=document.createElement('div');d.className='perch-typing';d.id='perchTyping';
    d.innerHTML='<span></span><span></span><span></span>';
    scroll.appendChild(d);scroll.scrollTop=scroll.scrollHeight;
  }
  function hideTyping(){var t=document.getElementById('perchTyping');if(t)t.remove();}

  async function ask(q){
    if(busy||!q.trim())return;busy=true;send.disabled=true;
    if(welcome){welcome.style.display='none';}
    addUser(q);input.value='';autosize();
    showTyping();panel.classList.add('thinking');
    var msgs=[{role:'user',content:CONTEXT},{role:'assistant',content:"Understood, I'm PerchAI, ready to help."}];
    history.forEach(function(m){msgs.push(m);});
    msgs.push({role:'user',content:q});
    try{
      var reply=await window.claude.complete({messages:msgs});
      hideTyping();panel.classList.remove('thinking');
      reply=(reply||'').trim()||"I didn't catch that, could you rephrase?";
      addAI(fmt(reply));
      history.push({role:'user',content:q});
      history.push({role:'assistant',content:reply});
      if(history.length>16)history=history.slice(-16);
    }catch(err){
      hideTyping();panel.classList.remove('thinking');
      addAI('<p>I had trouble reaching my intelligence just now. Please try again in a moment.</p>');
    }
    busy=false;send.disabled=false;input.focus();
  }

  form.addEventListener('submit',function(e){e.preventDefault();ask(input.value);});
  document.querySelectorAll('.perch-chip').forEach(function(c){
    c.addEventListener('click',function(){ask(c.textContent);});
  });

  /* ── Apple-Intelligence dictation ── */
  (function(){
    var mic=document.getElementById('perchMic'),
        overlay=document.getElementById('perchDictate'),
        cancelBtn=document.getElementById('perchDictateCancel'),
        doneBtn=document.getElementById('perchDictateDone'),
        waveBox=document.getElementById('perchWave'),
        tEl=document.getElementById('perchTranscript'),
        hintEl=document.getElementById('perchDictateHint'),
        orbCore=overlay&&overlay.querySelector('.pd-orb-core');
    if(!mic||!overlay)return;
    var SR=window.SpeechRecognition||window.webkitSpeechRecognition;
    if(!SR){ mic.style.display='none'; return; } // graceful: hide if unsupported

    // build 28 waveform bars
    var BARS=28, bars=[];
    for(var i=0;i<BARS;i++){var b=document.createElement('i');waveBox.appendChild(b);bars.push(b);}

    var rec=null, listening=false, finalText='', interim='',
        audioCtx=null, analyser=null, micStream=null, rafId=null, data=null, baseInput='';

    function setTranscript(){
      if(!finalText && !interim){ tEl.innerHTML='<span class="pd-placeholder">Listening&hellip;</span>'; return; }
      tEl.innerHTML = escapeHtml(finalText) + (interim?'<span class="pd-interim"> '+escapeHtml(interim)+'</span>':'');
      tEl.scrollTop=tEl.scrollHeight;
    }
    function escapeHtml(s){return (s||'').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');}

    async function startMeter(){
      try{
        micStream=await navigator.mediaDevices.getUserMedia({audio:true});
        audioCtx=new (window.AudioContext||window.webkitAudioContext)();
        var src=audioCtx.createMediaStreamSource(micStream);
        analyser=audioCtx.createAnalyser();analyser.fftSize=64;analyser.smoothingTimeConstant=.78;
        src.connect(analyser);data=new Uint8Array(analyser.frequencyBinCount);
        meter();
      }catch(e){ /* mic viz optional; recognition can still run */ }
    }
    function meter(){
      rafId=requestAnimationFrame(meter);
      if(!analyser)return;
      analyser.getByteFrequencyData(data);
      var sum=0;
      for(var i=0;i<BARS;i++){
        var v=data[Math.floor(i/BARS*data.length)]/255;
        var h=0.3+v*2.4;
        bars[i].style.transform='scaleY('+h.toFixed(2)+')';
        bars[i].style.opacity=(0.45+v*0.55).toFixed(2);
        sum+=v;
      }
      if(orbCore){var amp=Math.min(1,sum/BARS*2.4);orbCore.style.transform='scale('+(1+amp*0.16).toFixed(3)+')';}
    }
    function stopMeter(){
      if(rafId)cancelAnimationFrame(rafId);rafId=null;
      if(micStream){micStream.getTracks().forEach(function(t){t.stop();});micStream=null;}
      if(audioCtx){audioCtx.close();audioCtx=null;}
      analyser=null;
      bars.forEach(function(b){b.style.transform='scaleY(0.3)';b.style.opacity='.45';});
      if(orbCore)orbCore.style.transform='';
    }

    function openDict(){
      baseInput=input.value.trim();finalText='';interim='';
      overlay.classList.add('is-on');overlay.setAttribute('aria-hidden','false');
      mic.classList.add('is-live');hintEl.textContent='Speak now \u00b7 tap done when finished';
      setTranscript();
      rec=new SR();rec.continuous=true;rec.interimResults=true;rec.lang='en-US';
      rec.onresult=function(e){
        interim='';
        for(var i=e.resultIndex;i<e.results.length;i++){
          var r=e.results[i];
          if(r.isFinal)finalText+=(finalText?' ':'')+r[0].transcript.trim();
          else interim+=r[0].transcript;
        }
        setTranscript();
      };
      rec.onerror=function(ev){
        if(ev.error==='not-allowed'||ev.error==='service-not-allowed'){
          hintEl.textContent='Microphone access denied';
        }else if(ev.error==='no-speech'){ hintEl.textContent='Didn\u2019t catch that \u2014 keep talking'; }
      };
      rec.onend=function(){ if(listening){ try{rec.start();}catch(e){} } }; // auto-restart while open
      listening=true;
      try{rec.start();}catch(e){}
      startMeter();
    }
    function closeDict(commit){
      listening=false;
      if(rec){rec.onend=null;try{rec.stop();}catch(e){}rec=null;}
      stopMeter();
      overlay.classList.remove('is-on');overlay.setAttribute('aria-hidden','true');
      mic.classList.remove('is-live');
      var spoken=(finalText+' '+interim).trim();
      if(commit && spoken){
        input.value=(baseInput?baseInput+' ':'')+spoken;
        autosize();input.focus();
      }
      finalText='';interim='';
    }
    mic.addEventListener('click',function(){ overlay.classList.contains('is-on')?closeDict(true):openDict(); });
    doneBtn.addEventListener('click',function(){closeDict(true);});
    cancelBtn.addEventListener('click',function(){closeDict(false);});
    document.addEventListener('keydown',function(e){if(e.key==='Escape'&&overlay.classList.contains('is-on')){e.stopPropagation();closeDict(false);}},true);
  })();
})();


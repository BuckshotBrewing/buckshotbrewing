(() => {
  'use strict';
  function start(){
  const $ = id => document.getElementById(id);
  const root = document.documentElement;
  const header = $('mast'), menu = $('menu'), trigger = document.querySelector('.hamburger');
  const art = $('art'), search = $('finder');
  const motionPreference = matchMedia('(prefers-reduced-motion: reduce)');
  const compact = matchMedia('(max-width: 990px), (max-height: 560px)');
  root.classList.add('enhanced');

  function setMenu(open) {
    menu.classList.toggle('open', open);
    trigger.setAttribute('aria-expanded', String(open));
    trigger.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
  }
  trigger.onclick = () => {
    const open = !menu.classList.contains('open');
    setMenu(open);
    if (open) menu.querySelector('a').focus({preventScroll:true});
  };
  compact.addEventListener('change', () => setMenu(false));
  document.addEventListener('click', e => {
    if (!trigger.contains(e.target) && (!menu.contains(e.target) || e.target.closest('a'))) setMenu(false);
  });
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && menu.classList.contains('open')) {setMenu(false); trigger.focus();}
  });
  document.addEventListener('focusin', e => {
    if (!header.contains(e.target)) setMenu(false);
  });

  for (const modal of [art, search]) {
    modal.querySelector('.close').onclick = () => modal.close();
    modal.onclick = event => {
      if (event.target !== modal) return;
      const r = modal.getBoundingClientRect();
      if (event.clientX < r.left || event.clientX > r.right || event.clientY < r.top || event.clientY > r.bottom) modal.close();
    };
  }
  document.querySelectorAll('[data-art]').forEach(btn => btn.onclick = () => {
    art.showModal();
    art.scrollTop = 0;
  });

  // This searches this document only. All inventory and transactions remain on Shopify.
  const index = [
    ['Buckshot Lager', '#lager', 'beer american golden minnesota concepts can crisp clean taste deer camp last light'],
    ['Where to buy', '#where-to-buy', 'beer find near me availability restaurants bars stores locations locator coming soon'],
    ['Launch updates', '#updates', 'contact tasting email newsletter sign up signup notifications launch date release'],
    ['Outdoors', '#outdoors', 'lake and river days fishing hunting opening weekend dog pickup tailgates stories cabin golf campfire'],
    ['Official merch', '#merch', 'store shop merchandise gear hats caps apparel orange heather gray caramel black white trucker'],
    ['Industry inquiries', '#industry', 'business carry distributors restaurants retailers events wholesale sales contact'],
    ['Our mission', '#lager', 'type 1 diabetes t1d research cure giving'],
    ['Sales and contact', '#industry', 'inquiry email phone contact']
  ];
  function findSections() {
    const words = $('query').value.trim().toLowerCase().split(/\s+/);
    const hits = index.filter(([name,,keys]) => words.every(w => (name+' '+keys).toLowerCase().includes(w)));
    const results = $('results');
    results.replaceChildren();
    hits.forEach(([name,href]) => {
      const link = document.createElement('a');
      link.href = href;
      link.textContent = name;
      link.onclick = () => search.close();
      results.append(link);
    });
    if (!hits.length) results.textContent = 'No matching section. Try “merch” or “launch”.';
    $('count').textContent = hits.length + (hits.length === 1 ? ' section' : ' sections');
  }
  $('search-open').onclick = () => {
    setMenu(false);
    $('query').value = '';
    findSections();
    search.showModal();
    $('query').focus();
  };
  $('query').oninput = findSections;
  $('query').onkeydown = e => {if (e.key === 'Enter') $('results').querySelector('a')?.click();};

  const track = $('top'), scene = track.querySelector('.hero'), poster = $('poster'), surface = $('can');
  const handle = document.querySelector('.model'), meter = document.querySelector('.meter i');
  const forward = $('next'), previous = $('previous'), hint = document.querySelector('.hint');
  const artConfig = window.BUCKSHOT_ART;
  const originalFront = poster.getAttribute('src'), originalBack = $('back-image').getAttribute('src');
  const projection = window.BuckshotProjection;
  const faceLabel = d => d === 0 || d === 360 ? 'front' : d === 180 ? 'back' : d === 90 || d === 270 ? 'provisional side' : 'angled view';
  let rotating = false, localReduce = false, failed = false, angle = 0;
  let range = 0, start = 0, frame = 0, previousDegree = null, pointer = null, draw, viewerTask;
  let activeMode, heroGone=false;
  const arrows = [previous.innerHTML,forward.innerHTML];
  const sourceHint = $('instructions').textContent;

  function showStill(back) {
    surface.hidden = true;
    poster.hidden = false;
    const nextSrc = back ? originalBack : originalFront;
    if (nextSrc !== poster.getAttribute('src')) poster.src = nextSrc;
    poster.alt = back ? $('back-image').alt : $('front-image').alt;
    angle = back ? 180 : 0;
    $('angle').textContent=angle+'°';
    forward.textContent='Back'; previous.textContent='Front';
    forward.setAttribute('aria-pressed', String(back)); previous.setAttribute('aria-pressed', String(!back));
    forward.setAttribute('aria-label', 'Show back concept');
    previous.setAttribute('aria-label', 'Show front concept');
    $('spoken').textContent = poster.alt;
  }

  // Measuring the seat instead of the transformed model keeps resize and
  // font changes independent of the current position in the turn.
  const motion=window.BuckshotMotion;
  const seat=document.querySelector('.seat'), shadow=document.querySelector('.shadow');
  const intro=document.querySelector('.intro'), mission=document.querySelector('.mission');
  const lake=document.querySelector('.landscape'), wash=document.querySelector('.wash');
  const stacked=matchMedia('(max-aspect-ratio: 9/10), (max-width: 680px) and (orientation: portrait)');
  let geometry, lastTime;
  function caption(el,amount,shift) {
    el.style.opacity=String(amount);
    el.style.visibility=amount>0?'visible':'hidden';
    el.style.transform='translate3d(0,'+(1-amount)*shift+'px,0)';
  }
  function restore() {
    handle.style.transform=shadow.style.transform=lake.style.transform='';
    shadow.style.opacity=wash.style.opacity='';
    caption(intro,1,0);
    caption(mission,0,0);
    lastTime=null;
  }
  function place() {
    if(!geometry) return;
    const t=motion.progress(scrollY-start,range);
    if(t===lastTime) return;
    lastTime=t;
    const shot=motion.pose(t,geometry);
    handle.style.transform='translate3d('+shot.dx+'px,'+shot.dy+'px,0) rotate('+shot.tilt+'deg) scale('+shot.scale+')';
    shadow.style.transform='translateX('+shot.dx+'px) scale('+(1+(1-shot.shadow)*.21)+')';
    shadow.style.opacity=String(shot.shadow);
    lake.style.transform='scale('+shot.zoom+')';
    wash.style.opacity=String(shot.wash);
    caption(intro,shot.intro,0);
    caption(mission,shot.mission,18);
    render(shot.angle);
  }
  function render(deg) {
    angle=deg;
    if(previousDegree===deg)return;
    previousDegree=deg;
    // The same sleeve and light are used throughout, including both endpoints.
    // The dialog and still mode share the same pair of website concepts.
    draw(deg);
    if(surface.hidden){surface.hidden=false;poster.hidden=true;}
    const whole=Math.round(deg);
    $('angle').textContent=whole+'°';
    meter.style.transform='scaleX('+Math.max(.012,deg/360)+')';
    handle.setAttribute('aria-valuenow',String(whole));
    handle.setAttribute('aria-valuetext',whole+' degrees, '+faceLabel(whole));
  }
  function measure() {
    const box=scene.getBoundingClientRect(), slot=seat.getBoundingClientRect();
    const trackBox=track.getBoundingClientRect();
    const offset=Math.max(0,-parseFloat(getComputedStyle(scene).top)||0);
    start=trackBox.top+scrollY+offset;
    range=Math.max(0,trackBox.height-box.height);
    geometry=slot.width>0&&slot.height>0 ? {
      w:box.width, h:box.height, bar:Math.max(header.offsetHeight,offset),
      portrait:stacked.matches,
      seat:{cx:slot.left-box.left+slot.width/2,cy:slot.top-box.top+slot.height/2,
        w:slot.width,h:slot.height}
    } : null;
    previousDegree=lastTime=null;
    queueFrame();
  }
  function update() {
    frame=0;
    const gone=scrollY>=track.offsetHeight-1;
    if(rotating){
      if(heroGone&&!gone){previousDegree=lastTime=null;}
      try{place();}catch{failed=true;viewerTask=null;draw=null;setMode();return;}
    }else if(gone&&!heroGone&&angle===180) {
      // Retain the motion setting, but not a back face from a previous visit.
      showStill(false);
    }
    heroGone=gone;
    if(menu.classList.contains('open') && scene.getBoundingClientRect().top < -2)setMenu(false);
  }
  function queueFrame(){if(!frame)frame=requestAnimationFrame(update);}
  window.addEventListener('scroll',queueFrame,{passive:true});
  window.addEventListener('resize',measure,{passive:true});
  function reenter(){
    if(document.visibilityState==='hidden')return;
    pointer=null;
    if(motionPreference.matches!==(root.dataset.motion==='system')||
       Boolean(motionPreference.matches||localReduce)!==root.classList.contains('static'))setMode();
    else measure();
  }
  window.addEventListener('pageshow',reenter);
  document.addEventListener('visibilitychange',reenter);
  if (typeof ResizeObserver!=='undefined') {
    const sensor=new ResizeObserver(measure);
    for(const node of [scene,seat,intro,header,$('lager'),$('outdoors')])sensor.observe(node);
  }
  document.fonts?.ready.then(measure);

  // A direct gesture seeks to the corresponding point in the pinned section.
  // The document scroll position remains the single source of rotation. Wheel
  // and vertical touch input are never canceled or re-routed.
  function seek(deg) {
    if (!rotating || !range) return;
    const target = deg > 360 || deg < 0 ? ((deg % 360) + 360) % 360 : deg;
    window.scrollTo({top:start+motion.timeAt(target)*range,behavior:'instant'});
    queueFrame();
  }
  function step(dir) {
    if (!rotating) {if(!previous.disabled)showStill(dir>0);return;}
    const nearest = Math.round(angle / 90);
    const target = (Math.abs(angle-nearest*90)<.5 ? nearest+dir : dir>0 ? Math.ceil(angle/90) : Math.floor(angle/90))*90;
    seek(target);
    const n = target > 360 ? 90 : target < 0 ? 270 : target;
    $('spoken').textContent = n + ' degrees, ' + faceLabel(n);
  }
  previous.onclick = () => step(-1);
  forward.onclick = () => step(1);
  handle.onpointerdown = e => {
    if (!rotating || !e.isPrimary || e.button !== 0) return;
    pointer = {id:e.pointerId, x:e.clientX, y:e.clientY, angle, width:handle.offsetWidth, moved:false};
    handle.setPointerCapture?.(e.pointerId);
  };
  handle.onpointermove = e => {
    if (!pointer || pointer.id !== e.pointerId) return;
    const dx=pointer.x-e.clientX,dy=pointer.y-e.clientY;
    if (!pointer.moved && Math.abs(dy)>Math.abs(dx) && Math.abs(dy)>6) {pointer=null;return;}
    if (!pointer.moved && Math.abs(dx)<6) return;
    pointer.moved=true;
    seek(pointer.angle+dx/pointer.width*135);
  };
  handle.onlostpointercapture = handle.onpointercancel = handle.onpointerup = () => {pointer=null;};
  handle.onkeydown = e => {
    if (!rotating) return;
    const map = {ArrowLeft:-15,ArrowDown:-15,ArrowRight:15,ArrowUp:15,PageUp:90,PageDown:-90};
    if (e.key==='Home' || e.key==='End') seek(e.key==='Home'?0:360);
    else if (Object.hasOwn(map,e.key)) seek(Math.max(0,Math.min(360,Math.round(angle/15)*15+map[e.key])));
    else return;
    e.preventDefault();
  };

  // Keep content below the hero in view when its pinned travel changes.
  function snapshot(){
    return {y:scrollY,hero:track.offsetHeight};
  }
  function align(old) {
    const now=snapshot();
    let y=old.y;
    if(old.y>=old.hero-1)y+=now.hero-old.hero;
    else if(now.hero<old.hero)y=Math.max(0,old.y+now.hero-old.hero);
    if(Math.abs(y-scrollY)>.5)window.scrollTo({top:y,behavior:'instant'});
  }
  async function setMode() {
    const token = activeMode = Symbol();
    pointer = null;
    const reduced=motionPreference.matches || localReduce;
    // No time-based autoplay and no persisted motion override. A device
    // preference always wins over this tab's explicit still-view toggle.
    if(!reduced) {
      if(!rotating&&!root.classList.contains('static')){
        previous.disabled=forward.disabled=true;
        hint.textContent='Loading can';
      }
      if(!failed&&!viewerTask) {
        const mask=new Image();mask.src=originalFront;
        viewerTask=Promise.resolve().then(()=>projection.viewer(surface,artConfig,mask)).catch(()=>null);
      }
      const spin=await viewerTask;
      if(activeMode!==token)return;
      draw=spin;failed=!spin;
    }
    if (activeMode !== token) return;
    const old=snapshot();
    previous.disabled=forward.disabled=false;
    rotating = Boolean(draw) && !reduced && !failed;
    root.classList.toggle('static',reduced);
    root.classList.toggle('rotating',rotating);
    const system=motionPreference.matches;
    root.dataset.motion=system?'system':localReduce?'manual':failed?'unavailable':'scroll';
    const retrySpin=failed&&!reduced;
    const mode=$('motion-here');
    $('motion').hidden=mode.hidden=system;
    $('motion').textContent=localReduce?'Enable scroll motion':'Reduce motion';
    mode.textContent=retrySpin?'Retry':localReduce?'Resume':'Use stills';
    const action=localReduce?'Resume scroll rotation':'Use stills for the can';
    mode.setAttribute('aria-label',retrySpin?'Retry can rotation':action);
    $('mode-reason').textContent=system?'Still views. Your device requests reduced motion.':
      localReduce?'You selected still views. Choose Resume to turn scroll motion on.':
      failed?'Can rotation is unavailable. Use Front and Back or try again.':'Scroll rotation is on.';
    if (rotating) {
      previous.innerHTML = arrows[0]; forward.innerHTML = arrows[1];
      previous.removeAttribute('aria-pressed'); forward.removeAttribute('aria-pressed');
      handle.tabIndex=0;
      handle.setAttribute('role','slider');
      handle.setAttribute('aria-label','Rotate Buckshot Lager can');
      handle.setAttribute('aria-valuemin','0'); handle.setAttribute('aria-valuemax','360');
      previous.setAttribute('aria-label','Rotate can back 90 degrees');
      forward.setAttribute('aria-label','Rotate can forward 90 degrees');
      hint.textContent='Scroll to rotate';
      $('instructions').textContent=sourceHint;
    } else {
      for (const attr of ['role','tabindex','aria-valuemin','aria-valuemax','aria-valuenow','aria-valuetext','aria-label']) handle.removeAttribute(attr);
      hint.textContent = system?'Reduced motion · OS':localReduce?'Manual stills':'Stills · Load error';
      $('instructions').textContent = $('mode-reason').textContent+' Choose Front or Back for a still view of the concept.';
      restore();
      showStill(false);
    }
    hint.title=$('mode-reason').textContent;
    align(old);
    measure();
  }
  motionPreference.addEventListener('change',setMode);
  function changeMotion(){
    if(motionPreference.matches)return;
    localReduce=!localReduce;
    return setMode();
  }
  $('motion').onclick=changeMotion;
  $('motion-here').onclick=()=>{
    if(!failed||localReduce||motionPreference.matches)return changeMotion();
    failed=false;viewerTask=null;return setMode();
  };
  measure();
  setMode().then(() => {
    // A deep link may have been followed before the image map finished decoding.
    if (location.hash && document.getElementById(location.hash.slice(1))) {
      document.getElementById(location.hash.slice(1)).scrollIntoView({block:'start'});
    }
  });
  }
  if (document.getElementById('age-content').hidden) window.addEventListener('buckshot:entry',start,{once:true});
  else start();
})();

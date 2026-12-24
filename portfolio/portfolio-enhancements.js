(() => {
  const cover=document.querySelector('.hero video');
  const sound=document.getElementById('coverSound');
  const motion=document.getElementById('motion');
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  if(cover&&sound){
    const sync=()=>{sound.classList.toggle('is-unmuted',!cover.muted);sound.setAttribute('aria-pressed',String(!cover.muted));sound.setAttribute('aria-label',cover.muted?'Unmute video audio':'Mute video audio');motion.classList.toggle('is-playing',!cover.paused);motion.setAttribute('aria-label',cover.paused?'Play cover animation':'Pause cover animation');motion.setAttribute('aria-pressed',String(!cover.paused));};
    let manuallyPaused=false,coverVisible=false,readyForMotion=false;
    cover.muted=true;cover.volume=1;
    const playCover=()=>{if(!cover.getAttribute('src'))cover.src=cover.dataset.src;return cover.play().catch(()=>{});};
    sound.addEventListener('click',()=>{cover.muted=!cover.muted;cover.volume=1;if(!cover.muted){manuallyPaused=false;playCover();}sync();});
    motion.addEventListener('click',()=>{manuallyPaused=!cover.paused;if(manuallyPaused)cover.pause();else playCover();});
    ['volumechange','play','pause'].forEach(event=>cover.addEventListener(event,sync));
    const syncVisibility=()=>{if(!coverVisible||document.hidden||reduced.matches||manuallyPaused)cover.pause();else if(readyForMotion)playCover();};
    if('IntersectionObserver' in window)new IntersectionObserver(entries=>{coverVisible=entries[0].isIntersecting;syncVisibility();},{threshold:.05}).observe(cover);
    else coverVisible=true;
    document.addEventListener('visibilitychange',syncVisibility);
    reduced.addEventListener?.('change',syncVisibility);
    // The full-resolution source starts after the lightweight cover poster gets a chance to paint.
    const poster=new Image();poster.fetchPriority='high';poster.src=cover.poster;
    Promise.race([poster.decode().catch(()=>{}),new Promise(resolve=>setTimeout(resolve,600))])
      .then(()=>requestAnimationFrame(()=>{readyForMotion=true;syncVisibility();}));
    sync();
    // Keep the elastic feel inside the cover, without moving the page off its background.
    let startY=null,reset;
    const stretch=distance=>{if(reduced.matches)return;cover.style.transform=`scale(${1+Math.min(Math.max(distance,0)/1800,.09)})`;clearTimeout(reset);reset=setTimeout(()=>{cover.style.transform='';},160);};
    window.addEventListener('touchstart',e=>{startY=scrollY<=0?e.touches[0].clientY:null;},{passive:true});
    window.addEventListener('touchmove',e=>{if(startY!==null&&scrollY<=0)stretch(e.touches[0].clientY-startY);},{passive:true});
    window.addEventListener('touchend',()=>{startY=null;cover.style.transform='';},{passive:true});
    window.addEventListener('wheel',e=>{if(scrollY<=0&&e.deltaY<0)stretch(-e.deltaY*2);},{passive:true});
  }
  const menu=document.querySelector('.portfolio-menu'),nav=document.querySelector('.portfolio-nav');
  const mobile=matchMedia('(max-width: 1000px)');
  function setMenu(open){document.body.classList.toggle('portfolio-menu-open',open);document.documentElement.classList.toggle('portfolio-menu-open',open);menu.setAttribute('aria-expanded',String(open));menu.setAttribute('aria-label',open?'Close navigation':'Open navigation');nav.inert=mobile.matches&&!open;}
  menu.addEventListener('click',()=>setMenu(menu.getAttribute('aria-expanded')!=='true'));
  nav.addEventListener('click',e=>{if(e.target.closest('a'))setMenu(false);});
  document.addEventListener('keydown',e=>{if(e.key==='Escape'&&menu.getAttribute('aria-expanded')==='true'){setMenu(false);menu.focus();}if(e.key==='Tab'&&mobile.matches&&menu.getAttribute('aria-expanded')==='true'){const items=[...nav.querySelectorAll('a'),menu];if(e.shiftKey&&document.activeElement===items[0]){e.preventDefault();menu.focus();}else if(!e.shiftKey&&document.activeElement===menu){e.preventDefault();items[0].focus();}}});
  mobile.addEventListener?.('change',()=>setMenu(false));setMenu(false);
  const form=document.getElementById('projectEnquiryForm'),status=document.getElementById('enquiryStatus');
  form?.addEventListener('submit',async event=>{
    event.preventDefault();if(!form.reportValidity())return;
    const endpoint=window.ADNN_ENQUIRY_ENDPOINT;
    if(!endpoint){status.textContent='Enquiry is temporarily unavailable. Please email adnnoptmz@gmail.com.';return;}
    const button=form.querySelector('[type="submit"]');button.disabled=true;form.setAttribute('aria-busy','true');status.textContent='Sending enquiry…';
    const data=new FormData(form);data.append('timestamp',new Date().toISOString());data.append('pageUrl',location.href);data.append('source','Website enquiry form');
    try{const response=await fetch(endpoint,{method:'POST',body:data,mode:'no-cors'});if(response.type!=='opaque'&&!response.ok)throw new Error('Request failed');form.reset();status.textContent='Enquiry submitted. Thank you.';}
    catch{status.textContent='Could not send. Your message is saved here—please try again or email adnnoptmz@gmail.com.';}
    finally{button.disabled=false;form.removeAttribute('aria-busy');}
  });
  const about=document.getElementById('about');
  const tools=window.PORTFOLIO_TOOLS||[];
  if(!about||!tools.length)return;
  const tip=document.createElement('div');tip.className='tool-glass-label';tip.id='portfolio-tool-label';tip.setAttribute('role','tooltip');tip.hidden=true;document.body.append(tip);
  let current=null;
  function hide(){if(current)current.removeAttribute('aria-describedby');current=null;tip.hidden=true;tip.classList.remove('is-open');}
  function show(button){
    if(current&&current!==button)current.removeAttribute('aria-describedby');
    current=button;tip.textContent=button.dataset.toolName;tip.hidden=false;
    const r=button.getBoundingClientRect(),t=tip.getBoundingClientRect();
    tip.style.left=Math.max(10,Math.min(innerWidth-t.width-10,r.left+r.width/2-t.width/2))+'px';
    tip.style.top=(r.top-t.height-12<10?r.bottom+12:r.top-t.height-12)+'px';
    button.setAttribute('aria-describedby',tip.id);requestAnimationFrame(()=>{if(current===button)tip.classList.add('is-open');});
  }
  tools.forEach(tool=>{
    const button=document.createElement('button');button.type='button';button.className='tool-icon-target';button.dataset.toolName=tool.name;button.setAttribute('aria-label',tool.name);
    button.style.left=tool.x+'%';button.style.top=tool.y+'%';
    button.addEventListener('pointerenter',event=>{if(event.pointerType!=='touch')show(button);});
    button.addEventListener('pointerleave',()=>{if(document.activeElement!==button)hide();});
    button.addEventListener('focus',()=>show(button));button.addEventListener('blur',hide);
    button.addEventListener('click',()=>show(button));about.append(button);
  });
  document.addEventListener('pointerdown',event=>{if(!event.target.closest('.tool-icon-target'))hide();});
  document.addEventListener('keydown',event=>{if(event.key==='Escape')hide();});
  window.addEventListener('scroll',hide,{passive:true});window.addEventListener('resize',hide,{passive:true});
})();

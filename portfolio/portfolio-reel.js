(() => {
  const video=document.getElementById('closingReel');
  const panel=video?.parentElement;
  if(!video||!panel)return;
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  const pause=panel.querySelector('.closing-pause');
  const expand=panel.querySelector('.closing-expand');
  let manualPause=false,visible=false;
  const dialog=document.createElement('dialog');
  dialog.className='reel-dialog';
  dialog.setAttribute('aria-label','Original Studio Manifesto reel');
  const close=document.createElement('button');
  close.className='reel-close';close.type='button';close.textContent='×';close.setAttribute('aria-label','Close reel');
  const large=document.createElement('video');
  large.src=video.getAttribute('src');large.controls=true;large.playsInline=true;large.preload='none';large.loop=true;
  dialog.append(close,large);document.body.append(dialog);
  function sync(){
    if(visible&&!manualPause&&!reduced.matches&&!dialog.open&&!document.hidden) video.play().catch(()=>{});
    else video.pause();
  }
  function label(){pause.textContent=video.paused?'▶':'Ⅱ';pause.setAttribute('aria-label',video.paused?'Play manifesto reel':'Pause manifesto reel');}
  video.addEventListener('play',label);video.addEventListener('pause',label);label();
  pause.addEventListener('click',()=>{manualPause=!video.paused;if(manualPause)video.pause();else video.play().catch(()=>{});});
  expand.addEventListener('click',()=>{
    video.pause();large.currentTime=video.currentTime;
    if(typeof dialog.showModal==='function')dialog.showModal();else dialog.setAttribute('open','');
    large.play().catch(()=>{});close.focus();
  });
  function shut(){large.pause();if(typeof dialog.close==='function')dialog.close();else{dialog.removeAttribute('open');sync();expand.focus();}}
  close.addEventListener('click',shut);
  dialog.addEventListener('click',e=>{if(e.target===dialog){const r=dialog.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)shut();}});
  dialog.addEventListener('close',()=>{large.pause();video.currentTime=large.currentTime||video.currentTime;sync();expand.focus();});
  document.addEventListener('visibilitychange',sync);
  if('IntersectionObserver' in window)new IntersectionObserver(entries=>{visible=entries[0].isIntersecting;sync();},{threshold:.1}).observe(video);
  else {visible=true;sync();}
  reduced.addEventListener?.('change',sync);
})();

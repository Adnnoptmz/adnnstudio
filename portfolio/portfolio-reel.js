(() => {
  const video=document.getElementById('closingReel');
  const panel=video?.parentElement;
  if(!video||!panel)return;
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  const pause=panel.querySelector('#reelPlay');
  const sound=panel.querySelector('#reelSound');
  const expand=panel.querySelector('.closing-expand');
  let manualPause=false,visible=false;
  const dialog=document.createElement('dialog');
  dialog.className='reel-dialog';
  dialog.setAttribute('aria-label','Original Studio Manifesto reel');
  const close=document.createElement('button');
  close.className='reel-close';close.type='button';close.textContent='×';close.setAttribute('aria-label','Close reel');
  const large=document.createElement('video');
  large.controls=true;large.playsInline=true;large.preload='none';large.loop=true;
  const loadVideo=()=>{if(!video.hasAttribute('src'))video.src=video.dataset.src;};
  const playVideo=()=>{loadVideo();return video.play().catch(()=>{});};
  dialog.append(close,large);document.body.append(dialog);
  function sync(){
    if(visible&&!manualPause&&!reduced.matches&&!dialog.open&&!document.hidden) playVideo();
    else video.pause();
  }
  function label(){pause.classList.toggle('is-playing',!video.paused);pause.setAttribute('aria-label',video.paused?'Play manifesto reel':'Pause manifesto reel');pause.setAttribute('aria-pressed',String(!video.paused));sound.classList.toggle('is-unmuted',!video.muted);sound.setAttribute('aria-label',video.muted?'Unmute video audio':'Mute video audio');sound.setAttribute('aria-pressed',String(!video.muted));}
  video.addEventListener('play',label);video.addEventListener('pause',label);video.addEventListener('volumechange',label);label();
  sound.addEventListener('click',()=>{video.muted=!video.muted;video.volume=1;if(!video.muted)playVideo();label();});
  pause.addEventListener('click',()=>{manualPause=!video.paused;if(manualPause)video.pause();else playVideo();});
  expand.addEventListener('click',()=>{
    video.pause();if(!large.hasAttribute('src'))large.src=video.dataset.src;large.currentTime=video.currentTime;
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

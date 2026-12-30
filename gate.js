(() => {
  // This is only a browser-side intro. It is not a security boundary.
  const passcode = '2720';
  const gate = document.getElementById('intro-gate');
  const form = document.getElementById('unlock-form');
  const field = document.getElementById('gate-password');
  const feedback = document.getElementById('gate-feedback');
  const page = document.querySelector('main');
  const guide = document.getElementById('welcome-guide');
  document.getElementById('start-exploring').addEventListener('click',()=>guide.close());
  guide.addEventListener('close',()=>page.focus({preventScroll:true}));

  const layout=gate.querySelector('.gate-layout');
  const motion=!matchMedia('(prefers-reduced-motion: reduce)').matches;
  let moodTimer, unlocking=false;
  function setMood(value,timeout=0){
    clearTimeout(moodTimer);
    layout.dataset.mood=value;
    if(timeout) moodTimer=setTimeout(()=>setMood('idle'),timeout);
  }
  gate.querySelector('#face-right')?.addEventListener('pointerenter',()=>{
    if(!unlocking && (!layout.dataset.mood || layout.dataset.mood==='idle')) setMood('happy',700);
  });

  form.addEventListener('submit',(event)=>{
    event.preventDefault();
    if(unlocking)return;
    if(field.value.trim()!==passcode){
      setMood('wrong',1100);
      feedback.textContent='Incorrect password. Try again.';
      field.setAttribute('aria-invalid','true');
      field.focus();field.select();
      return;
    }
    unlocking=true;
    feedback.textContent='';
    setMood('happy');
    field.blur();
    // Keep the sky and dragon mounted. Dissolve just the password controls,
    // then let the date float up into the same scene.
    gate.classList.add('is-unlocking');
    document.body.classList.add('gate-revealing');
    window.dispatchEvent(new Event('collage-unlock'));
    setTimeout(()=>{
      document.body.classList.remove('gate-locked');
    },motion?210:0);
    setTimeout(()=>{
      gate.hidden=true;
      page.inert=false;
      document.body.classList.remove('gate-revealing');
      guide.showModal();
    },motion?850:0);
  });
  field.addEventListener('input',()=>{feedback.textContent='';field.removeAttribute('aria-invalid');if(!unlocking)setMood('typing',700);});
})();

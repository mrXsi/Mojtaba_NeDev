(() => {
  const $ = (s, root=document) => root.querySelector(s);
  const $$ = (s, root=document) => [...root.querySelectorAll(s)];
  const loader = $('#loader');
  window.addEventListener('load',()=>setTimeout(()=>loader?.classList.add('done'),450));
  $('#year').textContent = new Date().getFullYear();

  // Reveal on scroll, with a no-JS fallback in CSS/HTML.
  const revealEls = $$('.reveal');
  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver(entries=>{
      entries.forEach(entry=>{
        if(entry.isIntersecting){entry.target.classList.add('visible');observer.unobserve(entry.target);}
      });
    },{threshold:.12});
    revealEls.forEach(el=>observer.observe(el));
  } else revealEls.forEach(el=>el.classList.add('visible'));

  // Optional premium motion; the site remains functional without GSAP.
  if (window.gsap && window.ScrollTrigger && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
    gsap.registerPlugin(ScrollTrigger);
    gsap.to('.hero-art',{y:35,ease:'none',scrollTrigger:{trigger:'.hero',start:'top top',end:'bottom top',scrub:true}});
    gsap.to('.moon',{y:65,ease:'none',scrollTrigger:{trigger:'.hero',start:'top top',end:'bottom top',scrub:true}});
  }

  const menu = $('#mobileMenu');
  $('#menuToggle')?.addEventListener('click',()=>menu.classList.toggle('open'));
  $$('#mobileMenu a').forEach(a=>a.addEventListener('click',()=>menu.classList.remove('open')));

  let lang = 'fa';
  const langBtn = $('#langToggle');
  langBtn?.addEventListener('click',()=>{
    lang = lang === 'fa' ? 'en' : 'fa';
    document.documentElement.lang = lang;
    document.documentElement.dir = lang === 'fa' ? 'rtl' : 'ltr';
    document.body.classList.toggle('en',lang === 'en');
    $$('[data-fa][data-en]').forEach(el=>{el.textContent=el.dataset[lang];});
    langBtn.textContent = lang === 'fa' ? 'EN' : 'FA';
    document.title = lang === 'fa' ? 'Mojtaba Nemati — Digital Creator' : 'Mojtaba Nemati — Digital Creator';
  });

  // Ambient audio is intentionally optional and starts only after explicit user action.
  let audioCtx = null, oscillator = null, gain = null, soundOn = false;
  const soundBtn = $('#soundToggle');
  soundBtn?.addEventListener('click',()=>{
    try{
      if(!soundOn){
        const AC = window.AudioContext || window.webkitAudioContext;
        if(!AC) throw new Error('Audio unavailable');
        audioCtx = audioCtx || new AC();
        oscillator = audioCtx.createOscillator(); gain = audioCtx.createGain();
        oscillator.type='sine'; oscillator.frequency.value=55;
        gain.gain.value=.012; oscillator.connect(gain); gain.connect(audioCtx.destination);
        oscillator.start(); soundOn=true; soundBtn.style.background='rgba(131,201,255,.18)';
        toast('Ambient tone enabled');
      }else{
        oscillator?.stop(); oscillator=null; soundOn=false; soundBtn.style.background='';
        toast('Ambient tone disabled');
      }
    }catch(e){toast('Audio is not supported in this browser');}
  });

  function toast(message){
    const el=$('#toast'); if(!el)return;
    el.textContent=message;el.classList.add('show');
    clearTimeout(toast.timer);toast.timer=setTimeout(()=>el.classList.remove('show'),2200);
  }
  window.portfolioToast = toast;
})();
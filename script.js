// Mobile nav toggle
const navToggle = document.getElementById('navToggle');
const mobileNav = document.getElementById('mobileNav');
if(navToggle && mobileNav){
  navToggle.addEventListener('click', () => {
    const isOpen = mobileNav.classList.toggle('open');
    navToggle.setAttribute('aria-expanded', isOpen ? 'true' : 'false');
  });
  mobileNav.querySelectorAll('a').forEach(link => {
    link.addEventListener('click', () => {
      mobileNav.classList.remove('open');
      navToggle.setAttribute('aria-expanded', 'false');
    });
  });
}

// Gentle ambient pulse on the hero waveform — respects reduced motion via CSS media query disabling animation-duration globally,
// so we additionally guard the JS animation loop itself.
const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const line = document.getElementById('waveline');
if(line && !prefersReduced){
  const base = [0,55, 20,55, 30,20, 40,90, 50,55, 70,55, 80,35, 90,75, 100,55, 320,55];
  let t = 0;
  function animate(){
    t += 0.04;
    const pts = base.slice();
    // wiggle the spike points slightly for a "live signal" feel
    for(let i=2;i<9*2;i+=2){
      const wob = Math.sin(t + i) * 4;
      pts[i+1] = base[i+1] + wob;
    }
    line.setAttribute('points', pts.reduce((acc,v,i)=> acc + v + (i%2===0?',':' '), ''));
    requestAnimationFrame(animate);
  }
  requestAnimationFrame(animate);
}
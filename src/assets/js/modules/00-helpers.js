  const motionPreference = matchMedia('(prefers-reduced-motion: reduce)');
  const reduce = motionPreference.matches;
  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => [...c.querySelectorAll(s)];

  const yr = $('#year'); if (yr) yr.textContent = new Date().getFullYear();

  

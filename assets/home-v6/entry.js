// Start with beer content hidden in the markup, including when JS or storage fails.
(() => {
  'use strict';
  const gate = document.getElementById('entry');
  const page = document.getElementById('age-content');
  const accept = document.getElementById('yes');
  const key = 'buckshot_age_verified_v5';
  const verified = () => { try { return localStorage.getItem(key) === 'yes'; } catch { return false; } };
  function enter(focus) {
    gate.close();
    page.hidden = false;
    page.removeAttribute('inert');
    if (focus) {
      const target = document.getElementById(location.hash.slice(1));
      if (target && page.contains(target)) target.scrollIntoView({block:'start'});
      document.getElementById('main').focus({preventScroll:true});
      window.dispatchEvent(new Event('resize'));
    }
    window.dispatchEvent(new Event('buckshot:entry'));
  }
  function requestEntry(){
    page.setAttribute('inert','');
    page.hidden = true;
    if (gate.open) gate.close();
    gate.showModal();
    accept.focus({preventScroll:true});
  }
  // Some browsers can dismiss a dialog with a noncancelable native close
  // request. Never let that leave the visitor on an empty page.
  gate.setAttribute('closedby','none');
  gate.oncancel = event => event.preventDefault();
  gate.addEventListener('keydown',event => {
    if(event.key==='Escape')event.preventDefault();
  });
  gate.addEventListener('close',() => {
    if (page.hidden && !gate.open) requestEntry();
  });
  accept.onclick = () => {
    try { localStorage.setItem(key,'yes'); } catch { /* allow only this document */ }
    enter(true);
  };
  if (typeof gate.showModal !== 'function') return;
  accept.disabled = false;
  document.getElementById('entry-help').hidden = true;
  if (verified()) enter(false);
  else requestEntry();
  // A fragment jump can move focus back to the body after showModal().
  // Leave focus alone when a visitor has already tabbed to the exit.
  function checkFocus(){
    requestAnimationFrame(() => {
      if (gate.open && page.hidden && !gate.contains(document.activeElement)) accept.focus({preventScroll:true});
    });
  }
  addEventListener('hashchange',checkFocus);
  addEventListener('load',checkFocus,{once:true});
  addEventListener('pageshow',event => {
    if (event.persisted && !verified()) requestEntry();
    checkFocus();
  });
  addEventListener('storage',event => {
    if ((event.key === key || event.key === null) && !verified() && !gate.open) requestEntry();
  });
})();

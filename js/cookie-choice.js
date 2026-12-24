/*
  Cookie choice for kautilyaroshan.com.
  Every page loads this file above its Google Tag Manager code.

  In Tag Manager, the tags for Analytics, Clarity and TruConversion start on the
  event "tools_allowed". This file sends that event on every page, unless the
  visitor picked "Accept only essential". Then no tool runs, and the cookies the
  tools saved on this website are deleted.

  To change the words in the banner, edit TEXT.
*/
(function () {
  'use strict';

  var TEXT = 'Essential cookies help this website to improve user experience. ' +
    'I also use cookies to count and record visits. Choose Accept only essential to turn those off.';
  var DAYS = 180; // how long the answer is remembered

  var root = document.documentElement;
  var note = null;

  // The answer: "all", "essential" or "" when the visitor has not chosen yet.
  function answer() {
    var found = document.cookie.match(/(?:^|; )cookie_choice=(all|essential)(?:;|$)/);
    return found ? found[1] : '';
  }

  function setCookie(name, value, seconds, domain) {
    document.cookie = name + '=' + value + '; path=/; max-age=' + seconds + '; samesite=lax' +
      (domain ? '; domain=' + domain : '') + (location.protocol === 'https:' ? '; secure' : '');
  }

  // Everything else saved on this website comes from the tools.
  function removeToolCookies() {
    try { localStorage.clear(); sessionStorage.clear(); } catch (e) { /* storage is blocked */ }
    document.cookie.split('; ').forEach(function (pair) {
      var name = pair.split('=')[0];
      if (!name || name === 'cookie_choice') return;
      setCookie(name, '', 0);
      setCookie(name, '', 0, location.hostname);
    });
  }

  function startTools() {
    window.dataLayer = window.dataLayer || [];
    window.dataLayer.push({ event: 'tools_allowed' });
  }

  // Clarity wants to hear about a real yes. In Europe it saves no cookies without it.
  function tellClarity() {
    window.clarity = window.clarity || function () {
      (window.clarity.q = window.clarity.q || []).push(arguments);
    };
    window.clarity('consentv2', { ad_Storage: 'denied', analytics_Storage: 'granted' });
  }

  function open() {
    if (note) { note.focus(); return; }
    note = document.createElement('section');
    note.className = 'cookie-note';
    note.setAttribute('aria-label', 'Cookies');
    note.tabIndex = -1;
    note.innerHTML = '<p>' + TEXT + ' <a class="inline" href="privacy.html">Privacy and cookies</a></p>' +
      '<div><button type="button" class="btn btn--outline" value="essential">Accept only essential</button>' +
      '<button type="button" class="btn btn--outline" value="all">Accept all</button></div>';
    note.addEventListener('click', function (e) { if (e.target.value) choose(e.target.value); });
    document.body.insertBefore(note, document.body.children[1]); // right after "Skip to content"
    root.classList.add('has-cookie-note');
    new ResizeObserver(function () {
      if (note) root.style.setProperty('--cookie-note', note.offsetHeight + 'px');
    }).observe(note);
  }

  function choose(value) {
    var before = current;
    current = value;
    setCookie('cookie_choice', value, DAYS * 86400);
    note.remove();
    note = null;
    root.classList.remove('has-cookie-note');
    showAnswer();
    if (value === 'all') {
      tellClarity();
      if (before === 'essential') startTools();
    } else if (before !== 'essential') {
      location.reload(); // a fresh load is the only sure way to stop tools that already run
    }
  }

  // The privacy page shows the answer and a button to change it.
  function showAnswer() {
    var box = document.getElementById('cookie-choice');
    if (!box) return;
    box.hidden = false;
    box.querySelector('p').textContent = {
      all: 'Your choice now: Accept all.',
      essential: 'Your choice now: Accept only essential.'
    }[current] || 'You have not chosen yet, so the tools are on.';
  }

  var current = answer();
  if (current === 'essential') {
    removeToolCookies();
  } else {
    if (current === 'all') tellClarity();
    startTools();
  }

  document.addEventListener('DOMContentLoaded', function () {
    if (!current) open();
    showAnswer();
    var box = document.getElementById('cookie-choice');
    if (box) box.querySelector('button').addEventListener('click', function () { open(); note.focus(); });
  });

  // The back button can bring back a page that still follows an older answer.
  window.addEventListener('pageshow', function (e) {
    if (e.persisted && answer() !== current) location.reload();
  });
})();

import React from 'react';import {createRoot} from 'react-dom/client';import './index.css';import App from './App.jsx';
createRoot(document.getElementById('root')).render(<App/>);
if('serviceWorker'in navigator&&location.protocol==='https:')navigator.serviceWorker.register('sw.js');

addEventListener('focusin',e=>{if(/INPUT|TEXTAREA/.test(e.target.tagName)&&e.target.type!=='range')setTimeout(()=>e.target.scrollIntoView({block:'center',behavior:'smooth'}),300)});

// Keyboard-aware nav: hide only while a text field is focused AND the visual viewport has actually shrunk.
{const vv=window.visualViewport;const isField=el=>el&&/INPUT|TEXTAREA/.test(el.tagName)&&!['range','checkbox','radio','file','button'].includes(el.type);
 const kbH=()=>vv?Math.max(0,innerHeight-vv.height):0;
 const upd=()=>{const h=kbH();document.documentElement.style.setProperty('--kb',h+'px');document.body.classList.toggle('kb',isField(document.activeElement)&&h>120)};
 const later=()=>{upd();setTimeout(upd,150);setTimeout(upd,500)};
 vv&&vv.addEventListener('resize',upd);['focusin','focusout','hashchange','pageshow','orientationchange'].forEach(e=>addEventListener(e,later));
 addEventListener('hashchange',()=>{if(isField(document.activeElement))document.activeElement.blur();document.body.classList.remove('kb')});
 addEventListener('pagehide',()=>document.body.classList.remove('kb'));document.addEventListener('visibilitychange',()=>{document.body.classList.remove('kb');later()})}
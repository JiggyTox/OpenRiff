// Visit counter for the site's owner. No cookies, nothing kept on this device, no outside trackers.
{const API='https://openriff-stats.openriff.workers.dev/hit';
const send=t=>navigator.sendBeacon?.(API,JSON.stringify({t,p:location.pathname,l:document.documentElement.lang}));
if(location.hostname==='jiggytox.github.io'){
 addEventListener('load',()=>send('view'));
 addEventListener('click',e=>{if(e.target.closest?.('a[href$="OpenRiff-Setup.exe"]'))send('download');if(e.target.closest?.('a.coffee'))send('coffee')});
 setInterval(()=>{if(!document.hidden)send('alive')},60000);
}}

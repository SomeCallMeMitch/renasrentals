// Usage: npm i playwright, then node render.mjs (turns the four pages into pictures)
import {chromium} from 'playwright';
import {fileURLToPath} from 'node:url';
const D=fileURLToPath(new URL('../',import.meta.url));
const b=await chromium.launch();
for(const [n,o,w,s] of [['desktop-home','1-desktop-homepage',1440,1.5],['desktop-details','2-desktop-home-details',1440,1.5],['phone-home','3-phone-homepage',390,2],['phone-details','4-phone-home-details',390,2]]){
 const p=await b.newPage({viewport:{width:w,height:900},deviceScaleFactor:s});
 await p.goto('file://'+D+'design-source/'+n+'.html');await p.evaluate(()=>document.fonts.ready);
 const r=await p.evaluate(()=>{const W=innerWidth,o=[],small=[];for(const e of document.querySelectorAll('body *')){const q=e.getBoundingClientRect();if(q.right>W+1&&!e.closest('svg'))o.push(e.className||e.tagName);if(e.scrollWidth>e.clientWidth+1&&e.clientWidth&&!e.closest('svg'))o.push('clip '+(e.className||e.tagName)+' '+e.textContent.slice(0,30));if([...e.childNodes].some(c=>c.nodeType==3&&c.textContent.trim())&&parseFloat(getComputedStyle(e).fontSize)<14)small.push(e.textContent)}return [document.documentElement.scrollHeight,document.fonts.check('16px Figtree'),o,small]});
 console.log(n,JSON.stringify(r));
 await p.screenshot({path:D+o+'.png',fullPage:true});await p.close();
}
await b.close();

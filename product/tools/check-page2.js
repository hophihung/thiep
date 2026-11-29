const fs=require('fs');
const f='page2/index.html';
let h=fs.readFileSync(f,'utf8');
const keep=[];
h=h.replace(/srcdoc="[^"]*"/g,m=>{keep.push(m);return '@@S'+(keep.length-1)+'@@';});
let n=0;
h=h.replace(/<span\s+class="a_GcMg zYq_BQ"\s+style=[^>]*text-decoration-line:underline[^>]*>\s*<\/span>/g,()=>{n++;return '';});
fs.writeFileSync(f,h.replace(/@@S(\d+)@@/g,(m,i)=>keep[+i]));
console.log('removed spans',n);
// ---- kiểm tra
const g=h; // bản đã bỏ srcdoc
const miss=[...new Set([...fs.readFileSync(f,'utf8').matchAll(/(?:src|href)=["']?(assets\/[\w.\-]+)/g)].map(m=>m[1]))].filter(p=>!fs.existsSync('page2/'+p));
console.log('missing assets:',miss);
const cssUrls=[...new Set([...g.matchAll(/url\(["']?(assets\/[\w.\-]+)/g)].map(m=>m[1]))].filter(p=>!fs.existsSync('page2/'+p));
console.log('missing css assets:',cssUrls);
const body=g.slice(g.indexOf('<body'));
const open=(body.match(/<div[\s>]/g)||[]).length, close=(body.match(/<\/div>/g)||[]).length;
console.log('div open/close',open,close);
const ids=[...g.matchAll(/\sid=["']?([\w\-]+)/g)].map(m=>m[1]); const d=ids.filter((x,i)=>ids.indexOf(x)!==i);
console.log('duplicate ids:',[...new Set(d)].slice(0,10));
console.log('crossorigin:',/crossorigin/.test(g),'| enhance.css:',g.includes('enhance.css'),'| enhance.js:',g.includes('enhance.js'),'| footer:',/footer-overflow-container lang/.test(g));
console.log('external http resources (src/url):',[...new Set([...g.matchAll(/(?:src=["']?|url\(["']?)(https?:\/\/[^"'\s)>]+)/g)].map(m=>m[1]))]);
console.log('map links:',(g.match(/map-link/g)||[]).length);

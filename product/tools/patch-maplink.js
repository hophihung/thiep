const fs=require('fs');
const f='page2/index.html';
let h=fs.readFileSync(f,'utf8');
const keep=[];
h=h.replace(/srcdoc="[^"]*"/g,m=>{keep.push(m);return '@@S'+(keep.length-1)+'@@';});
const url='https://maps.google.com/?cid=16361473723713521753';
let n=0;
h=h.replace(/(<span\s+class=a_GcMg\s+style=[^>]*text-decoration-line:underline[^>]*>)(\s*Link\s+Map\s+dưới\s+nì\s+nè\s*)(<\/span>)/g,(m,a,t,c)=>{n++;return `<a class="map-link" href="${url}" target="_blank" rel="noopener">${a}${t}${c}</a>`;});
h=h.replace(/@@S(\d+)@@/g,(m,i)=>keep[+i]);
// cho phép cửa sổ mở từ khung bản đồ thoát khỏi sandbox (tránh lỗi "refused to connect")
h=h.replace('sandbox="allow-popups allow-top-navigation-by-user-activation allow-scripts','sandbox="allow-popups allow-popups-to-escape-sandbox allow-top-navigation-by-user-activation allow-scripts');
fs.writeFileSync(f,h);
console.log('wrapped',n,'escape-sandbox',h.includes('allow-popups-to-escape-sandbox'));


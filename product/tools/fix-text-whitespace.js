// Chuẩn hoá khoảng trắng trong văn bản của Page 2.
// Canva dùng white-space: pre / pre-wrap cho chữ, nên nếu trình định dạng code (Prettier/Format Document)
// xuống dòng + thụt lề bên trong thẻ <span>, các khoảng trắng đó sẽ hiện ra thật và đẩy chữ lệch/tràn khỏi khung.
// Chạy: node tools/fix-text-whitespace.js
const fs = require('fs');
const f = require('path').join(__dirname, '..', 'page2', 'index.html');
let h = fs.readFileSync(f, 'utf8');
const keep = [];
h = h.replace(/srcdoc="[^"]*"/g, (m) => { keep.push(m); return '@@S' + (keep.length - 1) + '@@'; });

let spans = 0, gaps = 0;
// 1) nội dung từng <span class=a_GcMg ...>
h = h.replace(/(<span\b[^>]*\bclass="?a_GcMg[^>]*>)([\s\S]*?)(<\/span>)/g, (m, a, c, z) => {
  const before = c;
  c = c.replace(/\s*<br\s*\/?>\s*/g, '<br>');
  if (c.replace(/<br>/g, '').trim() === '') c = c.includes('<br>') ? c.replace(/\s+/g, '') : ' ';
  else c = c.replace(/\s+/g, ' ').trim();
  if (c !== before) spans++;
  return a + c + z;
});
// 2) khoảng trắng thừa giữa các thẻ bên trong <p> chữ (giữa </span>, <br>, <p ...>)
h = h.replace(/(<p\b[^>]*class="?_28USrA[^>]*>|<\/span>|<br>)\s+(?=<(?:span|\/p|br))/g, (m, a) => { gaps++; return a; });

fs.writeFileSync(f, h.replace(/@@S(\d+)@@/g, (m, i) => keep[+i]));
console.log('span đã chuẩn hoá:', spans, '| khe trống đã bỏ:', gaps);

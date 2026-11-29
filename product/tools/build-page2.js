// Tạo product/page2/index.html từ reference/page2.html:
// tách ảnh/font base64 ra thư mục assets, bỏ script, giữ nguyên CSS + DOM của Canva.
const fs = require('fs'), path = require('path'), crypto = require('crypto');
const root = path.join(__dirname, '..');
const src = path.join(root, '..', 'reference', 'page2.html');
const outDir = path.join(root, 'page2');
const assets = path.join(outDir, 'assets');
fs.mkdirSync(assets, { recursive: true });

let h = fs.readFileSync(src, 'utf8');
// giữ nguyên nội dung iframe (bản đồ Google): ảnh trong đó phải để dạng data: vì CSP của iframe không cho tải file ngoài
const keep = [];
h = h.replace(/srcdoc="[^"]*"/g, (m) => { keep.push(m); return '@@SRCDOC' + (keep.length - 1) + '@@'; });
const exts = { 'image/png': 'png', 'image/jpeg': 'jpg', 'image/webp': 'webp', 'image/svg+xml': 'svg', 'image/gif': 'gif',
  'font/woff': 'woff', 'font/woff2': 'woff2', 'application/font-woff': 'woff', 'image/x-icon': 'ico', 'image/vnd.microsoft.icon': 'ico' };
const seen = new Map();
h = h.replace(/data:([a-zA-Z0-9\/+.\-]+);base64,([A-Za-z0-9+\/=]+)/g, (m, mime, data) => {
  const b = Buffer.from(data, 'base64');
  const name = crypto.createHash('sha1').update(b).digest('hex').slice(0, 12) + '.' + (exts[mime] || mime.split('/').pop());
  if (!seen.has(name)) { fs.writeFileSync(path.join(assets, name), b); seen.set(name, b.length); }
  return 'assets/' + name;
});
// ảnh có crossorigin="anonymous" sẽ bị chặn khi mở bằng file:// -> bỏ thuộc tính này
h = h.replace(/\scrossorigin(=(?:"[^"]*"|'[^']*'|[^\s>]*))?/g, '');
h = h.replace(/<meta\s+http-equiv=content-security-policy[^>]*>/gi, '');
h = h.replace(/<script[\s\S]*?<\/script>/g, '');
// bỏ chân trang Điều khoản & Chính sách quyền riêng tư
h = h.replace(/<div class=footer-overflow-container[\s\S]*?(?=<\/div>\s*<\/div>\s*<\/div>\s*<div class=_C1wYA)/, '');
h = h.replace(/<!--\s*Page saved with SingleFile[\s\S]*?-->/, '');
h = h.replace(/<div id=envidictionary[\s\S]*?(?=<\/body>)/, '');
// hiệu ứng riêng của Page 2 (file nằm cạnh index.html, không bị ghi đè khi build lại)
h = h.replace('<meta name=app-name content=export_website>', '<meta name=app-name content=export_website><link rel="stylesheet" href="enhance.css">');
h = /<\/body>/.test(h) ? h.replace(/<\/body>/, '<script src="enhance.js"></script></body>') : h + '<script src="enhance.js"></script>';
h = h.replace(/@@SRCDOC(\d+)@@/g, (m, i) => keep[+i]);
fs.writeFileSync(path.join(outDir, 'index.html'), h);
console.log('html bytes', h.length, 'assets', seen.size);



// sau khi build, chạy: node tools/patch-maplink.js để gắn link Google Maps


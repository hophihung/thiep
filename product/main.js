// Page 1 — chỉ xử lý riêng Page 1. Page 2 nằm ở product/page2/ (độc lập hoàn toàn).
const fit = document.getElementById('fit');
function resize() {
  const s = Math.min(window.innerWidth / 360, window.innerHeight / 720);
  fit.style.transform = `scale(${s}) translate(-180px, -360px)`;
}
window.addEventListener('resize', resize);
resize();

// Bấm con dấu sáp -> hiệu ứng nhỏ rồi chuyển sang Page 2
const seal = document.getElementById('seal');
seal.addEventListener('click', (e) => {
  e.preventDefault();
  const p = document.getElementById('page1');
  p.classList.add('opening');
  p.classList.add('leaving');           // các phần tử trượt lên + mờ dần (intro.css)
  setTimeout(() => document.body.classList.add('leaving'), 450);
  setTimeout(() => { window.location.href = seal.dataset.next; }, 950);
});

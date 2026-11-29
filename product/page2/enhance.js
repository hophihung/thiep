/* Page 2 — hiệu ứng xuất hiện khi cuộn.
   Tự phân loại từng phần tử và gán data-fx. Muốn đổi hiệu ứng cho một phần tử:
   thêm data-fx="..." trực tiếp vào thẻ .DF_utQ trong index.html (giá trị có sẵn sẽ được giữ nguyên). */
(function () {
  if (!('IntersectionObserver' in window)) return;
  var root = document.documentElement;
  var scroller = document.querySelector('.ZRRuDw') || null;
  var sections = document.querySelectorAll('section[id^="PB"]');
  var VALID = ['rise', 'rise-slow', 'slide-left', 'slide-right', 'zoom', 'fade', 'draw', 'lines'];

  // các dòng chữ nhìn thấy (bỏ lớp chữ trong suốt chỉ dùng để đổ bóng)
  function visibleLines(el) {
    return [].filter.call(el.querySelectorAll('p'), function (p) {
      return !/color:\s*transparent/.test(p.getAttribute('style') || '');
    });
  }

  function classify(el, sec) {
    if (el.querySelector('iframe')) return 'zoom';
    var hasImg = !!el.querySelector('img');
    var hasText = visibleLines(el).length > 0;
    if (!hasImg && !hasText && el.querySelector('svg')) return 'draw';

    var r = el.getBoundingClientRect(), s = sec.getBoundingClientRect();
    if (hasText && !hasImg) {
      var lines = visibleLines(el);
      var txt = lines.map(function (p) { return p.textContent; }).join('').trim();
      var multi = lines.length > 1 || /<br/i.test(el.innerHTML) || txt.length > 60;
      if (multi) return 'lines';
      return r.height > 40 ? 'rise-slow' : 'rise';
    }
    if (hasImg) {
      if (r.width * r.height > s.width * s.height * 0.45) return 'fade';        // ảnh nền lớn
      if (r.width < 80) return 'zoom';                                           // hình nhỏ, ngôi sao...
      var cx = (r.left + r.width / 2 - s.left) / s.width;
      if (Math.abs(cx - 0.5) < 0.12) return 'zoom';
      return cx < 0.5 ? 'slide-left' : 'slide-right';
    }
    return 'rise';
  }

  var io = new IntersectionObserver(function (entries) {
    entries.forEach(function (en) {
      if (en.isIntersecting) { en.target.classList.add('rv-in'); io.unobserve(en.target); }
    });
  }, { root: scroller, threshold: 0.12, rootMargin: '0px 0px -6% 0px' });

  var items = [];
  sections.forEach(function (sec) {
    var all = sec.querySelectorAll('.DF_utQ');
    var tops = [].filter.call(all, function (el) { return !el.parentElement.closest('.DF_utQ'); });
    tops.forEach(function (el, i) {
      var fx = el.getAttribute('data-fx');
      if (VALID.indexOf(fx) < 0) { fx = classify(el, sec); el.setAttribute('data-fx', fx); }
      el.style.setProperty('--rv-delay', Math.min(i * 70, 560) + 'ms');
      if (fx === 'lines') {
        visibleLines(el).forEach(function (p, k) { p.classList.add('rv-line'); p.style.setProperty('--line-delay', (k * 140) + 'ms'); });
      }
      items.push(el);
    });
  });

  root.classList.add('js-reveal');
  items.forEach(function (el) { io.observe(el); });
})();

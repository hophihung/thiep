/* Page 2: hiệu ứng xuất hiện khi cuộn + chân trang (Điều khoản / Quyền riêng tư) */
(function () {
  var scroller = document.querySelector('.ZRRuDw') || null;
  var root = document.documentElement;
  var sections = document.querySelectorAll('section[id^="PB"]');
  if (!('IntersectionObserver' in window)) return;
  root.classList.add('js-reveal');

  var io = new IntersectionObserver(function (entries) {
    entries.forEach(function (en) {
      if (en.isIntersecting) { en.target.classList.add('rv-in'); io.unobserve(en.target); }
    });
  }, { root: scroller, threshold: 0.12, rootMargin: '0px 0px -6% 0px' });

  sections.forEach(function (sec) {
    // chỉ lấy phần tử ngoài cùng của lớp nội dung (không lấy phần tử lồng nhau)
    var all = sec.querySelectorAll('.DF_utQ');
    var tops = [].filter.call(all, function (el) { return !el.parentElement.closest('.DF_utQ'); });
    tops.forEach(function (el, i) {
      el.classList.add('rv');
      if (el.querySelector('img') && !el.querySelector('p')) el.classList.add('rv-img');
      el.style.setProperty('--rv-delay', Math.min(i * 70, 560) + 'ms');
      io.observe(el);
    });
  });

  // Chân trang: mở/đóng hộp thoại
  var backdrop = document.getElementById('modal_backdrop');
  function show(m, on) {
    if (!m) return;
    m.style.opacity = on ? 1 : ''; m.style.visibility = on ? 'visible' : ''; m.style.pointerEvents = on ? 'auto' : '';
    if (backdrop) { backdrop.style.opacity = on ? 1 : ''; backdrop.style.visibility = on ? 'visible' : ''; backdrop.style.pointerEvents = on ? 'auto' : ''; }
  }
  var m1 = document.getElementById('modal'), m2 = document.getElementById('privacy_policy_modal');
  function on(id, fn) { var e = document.getElementById(id); if (e) e.addEventListener('click', fn); }
  on('report_button', function () { show(m1, true); });
  on('privacy_policy_button', function () { show(m2, true); });
  on('form_close_initial', function () { show(m1, false); });
  on('form_close_privacy_policy', function () { show(m2, false); });
  on('modal_backdrop', function () { show(m1, false); show(m2, false); });
  on('form_report', function () { var b = document.getElementById('form_report'); window.open(b.getAttribute('data-report-url'), '_blank'); });
})();

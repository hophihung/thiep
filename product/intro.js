// Page 1 — chạy hiệu ứng xuất hiện sau khi ảnh và font đã sẵn sàng
(function () {
  var page = document.getElementById('page1');
  var imgs = [].slice.call(page.querySelectorAll('img'));

  function decoded(img) {
    return img.decode ? img.decode().catch(function () {}) : Promise.resolve();
  }
  var assets = Promise.all(imgs.map(decoded));
  var fonts = document.fonts && document.fonts.ready ? document.fonts.ready : Promise.resolve();
  var timeout = new Promise(function (r) { setTimeout(r, 2000); }); // không chờ quá 2 giây

  Promise.race([Promise.all([assets, fonts]), timeout]).then(function () {
    requestAnimationFrame(function () { page.classList.add('ready'); });
  });
})();

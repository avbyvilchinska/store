/* ТАЇНА — поведінка сторінки tayina/index.html */
(function () {
  'use strict';

  var DIRECT = 'https://ig.me/m/av.by.vilchinska';
  var toastEl = document.getElementById('tyToast');
  var toastTimer;

  function toast(msg) {
    if (!toastEl) return;
    toastEl.textContent = msg;
    toastEl.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { toastEl.classList.remove('show'); }, 3600);
  }

  // Копіюємо готове повідомлення, щоб його можна було вставити в Direct.
  function copyText(text) {
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(text).then(function () {
          toast('Текст скопійовано — вставте його в чат Direct');
        }, function () {});
      }
    } catch (e) {}
  }

  /* ---------- Вікно перегляду ---------- */
  try {
    var cards = Array.prototype.slice.call(document.querySelectorAll('.ty-card'));
    var dlg = document.getElementById('tyDialog');
    var dImg = document.getElementById('tyDImg');
    var dTitle = document.getElementById('tyDTitle');
    var dText = document.getElementById('tyDText');
    var dCount = document.getElementById('tyDCount');
    var dCta = document.getElementById('tyDCta');
    var idx = 0;

    function show(i) {
      if (!cards.length) return;
      idx = (i + cards.length) % cards.length;
      var c = cards[idx];
      var img = c.querySelector('img');
      dImg.src = img.getAttribute('src');
      dImg.alt = img.getAttribute('alt') || '';
      dTitle.textContent = c.dataset.title;
      dText.textContent = c.dataset.text;
      dCount.textContent = (idx + 1) + ' / ' + cards.length;
      dCta.dataset.msg = 'Вітаю! Хочу вишити орнамент «' + c.dataset.title + '».';
    }

    function open(i) {
      show(i);
      if (dlg.showModal) { if (!dlg.open) dlg.showModal(); }
      else { dlg.setAttribute('open', ''); }
      document.documentElement.style.overflow = 'hidden';
    }

    function close() {
      if (dlg.close) dlg.close(); else dlg.removeAttribute('open');
      document.documentElement.style.overflow = '';
    }

    if (dlg && cards.length) {
      cards.forEach(function (c, i) {
        c.addEventListener('click', function () { open(i); });
      });
      document.getElementById('tyDClose').addEventListener('click', close);
      document.getElementById('tyDPrev').addEventListener('click', function () { show(idx - 1); });
      document.getElementById('tyDNext').addEventListener('click', function () { show(idx + 1); });
      // клік по затемненню поза вікном
      dlg.addEventListener('click', function (e) { if (e.target === dlg) close(); });
      dlg.addEventListener('close', function () { document.documentElement.style.overflow = ''; });
      document.addEventListener('keydown', function (e) {
        if (!dlg.open) return;
        if (e.key === 'ArrowLeft') show(idx - 1);
        if (e.key === 'ArrowRight') show(idx + 1);
      });
      dCta.addEventListener('click', function () { copyText(dCta.dataset.msg || ''); });
    }
  } catch (e) {}

  /* ---------- Кнопка «Написати в Direct» ---------- */
  var nameBtn = document.getElementById('tyNameBtn');
  if (nameBtn) {
    nameBtn.addEventListener('click', function () {
      copyText('Вітаю! Хочу своє слово на вишивці.');
    });
  }

  /* ---------- Кнопки «Замовити» на сторінці одягу ---------- */
  Array.prototype.forEach.call(document.querySelectorAll('.ty-prod .ty-btn[data-msg]'), function (b) {
    b.addEventListener('click', function () { copyText(b.dataset.msg); });
  });

  /* ---------- Галерея зі свайпом ---------- */
  Array.prototype.forEach.call(document.querySelectorAll('.ty-gallery'), function (g) {
    var track = g.querySelector('.ty-g-track');
    var dots = g.querySelectorAll('.ty-g-dots button');
    var n = track.children.length;
    function cur() { return Math.round(track.scrollLeft / track.clientWidth); }
    function go(i) { i = Math.max(0, Math.min(n - 1, i)); track.scrollTo({ left: i * track.clientWidth, behavior: 'smooth' }); }
    track.addEventListener('scroll', function () {
      var c = cur();
      Array.prototype.forEach.call(dots, function (d, k) { d.classList.toggle('active', k === c); });
    }, { passive: true });
    Array.prototype.forEach.call(dots, function (d, k) { d.addEventListener('click', function () { go(k); }); });
    var l = g.querySelector('.ty-g-arrow.left'), r = g.querySelector('.ty-g-arrow.right');
    if (l) l.addEventListener('click', function () { go(cur() - 1); });
    if (r) r.addEventListener('click', function () { go(cur() + 1); });
  });
})();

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

  /* ---------- Ім’я хрестиком ---------- */
  try {
    var input = document.getElementById('tyNameInput');
    var canvas = document.getElementById('tyCanvas');
    var preview = document.getElementById('tyPreview');
    var nameBtn = document.getElementById('tyNameBtn');
    if (!input || !canvas) return;

    var RED = '#8E1B1F', BLACK = '#1b1713';
    var ROWS = 11;                       // висота літер у «клітинках»
    var FONT = '800 ' + ROWS + 'px "Arial Black", Arial, "Helvetica Neue", sans-serif';

    // Малюємо літери на маленькому полотні й перетворюємо пікселі на хрестики.
    function cellsFor(text) {
      var c = document.createElement('canvas');
      var ctx = c.getContext('2d');
      ctx.font = FONT;
      var w = Math.ceil(ctx.measureText(text).width) + 2;
      c.width = w; c.height = ROWS + 4;
      ctx.font = FONT; ctx.textBaseline = 'alphabetic';
      ctx.fillStyle = '#000';
      ctx.fillText(text, 1, ROWS + 1);
      var d = ctx.getImageData(0, 0, c.width, c.height).data;
      var cells = [];
      for (var y = 0; y < c.height; y++) {
        for (var x = 0; x < c.width; x++) {
          if (d[(y * c.width + x) * 4 + 3] > 120) cells.push([x, y]);
        }
      }
      return { cells: cells, w: c.width, h: c.height };
    }

    function cross(ctx, x, y, s, color) {
      var m = s * 0.14, lw = Math.max(1.2, s * 0.26);
      ctx.strokeStyle = color; ctx.lineWidth = lw; ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(x + m, y + m); ctx.lineTo(x + s - m, y + s - m);
      ctx.moveTo(x + s - m, y + m); ctx.lineTo(x + m, y + s - m);
      ctx.stroke();
    }

    function draw(text) {
      var res = cellsFor(text);
      var box = canvas.getBoundingClientRect();
      var W = Math.max(200, Math.round(box.width)) , H = Math.round(box.height) || 160;
      var dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = W * dpr; canvas.height = H * dpr;
      var ctx = canvas.getContext('2d');
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, W, H);

      // розмір клітинки: вписуємо в ширину й висоту
      var s = Math.floor(Math.min(W / (res.w + 2), (H - 30) / (ROWS + 6), 18));
      if (s < 3) s = 3;
      var gw = res.w * s, gh = ROWS * s;
      var ox = Math.round((W - gw) / 2);
      var oy = Math.round((H - gh) / 2) - Math.round(s * 1.5);

      res.cells.forEach(function (p) {
        if (p[1] > ROWS + 1) return;
        cross(ctx, ox + p[0] * s, oy + (p[1] - 1) * s, s, RED);
      });

      // ромб із чотирьох хрестиків (мотив із орнаментів) під написом
      var cx = Math.round(W / 2), cy = oy + gh + Math.round(s * 2.6), t = Math.max(7, s * 1.05);
      cross(ctx, cx - t / 2, cy - t - t / 2, t, BLACK);
      cross(ctx, cx - t - t / 2, cy - t / 2, t, RED);
      cross(ctx, cx + t - t / 2, cy - t / 2, t, RED);
      cross(ctx, cx - t / 2, cy + t - t / 2, t, BLACK);
      // ряди дрібних хрестиків ліворуч і праворуч від ромба
      var u = Math.max(4, t * 0.5), n = Math.max(0, Math.min(9, Math.floor((W / 2 - t * 3 - 12) / (u * 1.4))));
      for (var k = 0; k < n; k++) {
        var dx = t * 2.4 + k * u * 1.4;
        cross(ctx, cx - dx - u, cy - u / 2, u, BLACK);
        cross(ctx, cx + dx, cy - u / 2, u, BLACK);
      }
    }

    function normalize(v) {
      return (v || '').replace(/\s+/g, ' ').trim().toUpperCase();
    }

    function update() {
      var v = normalize(input.value);
      var demo = !v;
      preview.classList.toggle('is-demo', demo);
      draw(demo ? 'ОЛЕНА' : v);
      nameBtn.dataset.msg = demo
        ? 'Вітаю! Хочу індивідуальний орнамент зі своїм ім’ям.'
        : 'Вітаю! Хочу індивідуальний орнамент зі своїм ім’ям: ' + input.value.trim() + '.';
    }

    input.addEventListener('input', update);
    window.addEventListener('resize', update);
    nameBtn.addEventListener('click', function () { copyText(nameBtn.dataset.msg || ''); });
    document.getElementById('tyNameForm').addEventListener('submit', function (e) {
      e.preventDefault();
      copyText(nameBtn.dataset.msg || '');
      window.open(DIRECT, '_blank', 'noopener');
    });

    // шрифти можуть завантажитися пізніше — малюємо ще раз
    update();
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(update);
  } catch (e) {}
})();

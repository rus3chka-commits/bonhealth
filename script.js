/* BonHealth — script.js */
(function () {
  'use strict';

  var WA_NUMBER = '996506061061';
  var PRICE_PICKUP = 1300;
  var PRICE_DELIVERY = 1500;

  function waLink(text) {
    return 'https://wa.me/' + WA_NUMBER + '?text=' + encodeURIComponent(text);
  }

  /* ---------- Ссылки WhatsApp с готовым текстом ---------- */
  document.querySelectorAll('[data-wa-product]').forEach(function (a) {
    a.href = waLink('Здравствуйте! Хочу заказать масло BonHealth: ' + a.getAttribute('data-wa-product'));
  });
  document.querySelectorAll('[data-wa]').forEach(function (a) {
    a.href = waLink(a.getAttribute('data-wa'));
  });

  /* ---------- Шапка: тень при скролле + высота для якорей ---------- */
  var header = document.getElementById('header');
  var root = document.documentElement;
  function setHeaderH() { root.style.setProperty('--header-h', header.offsetHeight + 'px'); }
  function onScroll() { header.classList.toggle('is-scrolled', window.scrollY > 10); }
  onScroll(); setHeaderH();
  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', setHeaderH);
  header.addEventListener('transitionend', setHeaderH);

  /* ---------- Бургер-меню ---------- */
  var burger = document.getElementById('burger');
  var nav = document.getElementById('nav');
  function setMenu(open) {
    nav.classList.toggle('is-open', open);
    burger.setAttribute('aria-expanded', String(open));
    burger.setAttribute('aria-label', open ? 'Закрыть меню' : 'Открыть меню');
  }
  burger.addEventListener('click', function () { setMenu(!nav.classList.contains('is-open')); });
  nav.addEventListener('click', function (e) { if (e.target.closest('a')) setMenu(false); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') setMenu(false); });
  document.addEventListener('click', function (e) {
    if (nav.classList.contains('is-open') && !header.contains(e.target)) setMenu(false);
  });

  /* ---------- Активный пункт меню и появление блоков ---------- */
  if ('IntersectionObserver' in window) {
    var links = Array.prototype.slice.call(document.querySelectorAll('.nav__list a'));
    var spy = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (!en.isIntersecting) return;
        links.forEach(function (l) { l.classList.toggle('is-active', l.getAttribute('href') === '#' + en.target.id); });
      });
    }, { rootMargin: '-45% 0px -50% 0px' });
    links.forEach(function (l) { var s = document.querySelector(l.getAttribute('href')); if (s) spy.observe(s); });

    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) { en.target.classList.add('is-visible'); io.unobserve(en.target); }
      });
    }, { threshold: 0.1, rootMargin: '0px 0px -40px 0px' });
    document.querySelectorAll('.reveal').forEach(function (el) { io.observe(el); });
  } else {
    document.querySelectorAll('.reveal').forEach(function (el) { el.classList.add('is-visible'); });
  }

  /* ---------- Вкладки ---------- */
  document.querySelectorAll('[data-tabs]').forEach(function (box) {
    var tabs = Array.prototype.slice.call(box.querySelectorAll('[role="tab"]'));
    function select(tab) {
      tabs.forEach(function (t) {
        var on = t === tab;
        t.setAttribute('aria-selected', String(on));
        t.tabIndex = on ? 0 : -1;
        document.getElementById(t.getAttribute('aria-controls')).hidden = !on;
      });
    }
    tabs.forEach(function (t, i) {
      t.addEventListener('click', function () { select(t); });
      t.addEventListener('keydown', function (e) {
        var dir = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0;
        if (!dir) return;
        var next = tabs[(i + dir + tabs.length) % tabs.length];
        select(next); next.focus();
      });
    });
  });

  /* ---------- FAQ ---------- */
  document.querySelectorAll('.faq__q').forEach(function (btn) {
    btn.addEventListener('click', function () {
      var item = btn.closest('.faq__item');
      var open = !item.classList.contains('is-open');
      item.classList.toggle('is-open', open);
      btn.setAttribute('aria-expanded', String(open));
    });
  });

  /* ---------- Калькулятор ---------- */
  var calc = document.getElementById('calc');
  if (calc) {
    var totalEl = document.getElementById('calc-total');
    var noteEl = document.getElementById('calc-note');
    var btn = document.getElementById('calc-btn');

    var update = function () {
      var qty = +calc.querySelector('input[name="qty"]:checked').value;
      var way = calc.querySelector('input[name="way"]:checked').value;
      var total, note, wayText, free = false;

      if (way === 'pickup') {
        total = qty * PRICE_PICKUP;
        note = 'Самовывоз в Бишкеке, Караколе или Оше, 10:00–18:00';
        wayText = 'самовывоз';
      } else if (qty === 1) {
        total = PRICE_DELIVERY;
        note = 'Доставка по Кыргызстану за сутки';
        wayText = 'доставка';
      } else if (qty === 2) {
        total = 2 * PRICE_PICKUP;
        note = '+ стоимость доставки уточнит менеджер';
        wayText = 'доставка';
      } else {
        total = 3 * PRICE_PICKUP;
        note = 'Доставка бесплатно';
        wayText = 'бесплатная доставка';
        free = true;
      }

      totalEl.textContent = total + ' сом';
      noteEl.textContent = note;
      noteEl.classList.toggle('is-free', free);

      var word = qty === 1 ? 'масло' : 'масла';
      btn.href = waLink('Здравствуйте! Хочу заказать масло BonHealth: ' + qty + ' ' + word + ', ' + wayText + '. Сумма: ' + total + ' сом.');
    };
    calc.addEventListener('change', update);
    update();
  }

  /* ---------- Слайдер первого экрана: свайп влево ---------- */
  var slider = document.getElementById('hero-slider');
  if (slider) {
    var viewport = slider.querySelector('.slider__viewport');
    var track = slider.querySelector('.slider__track');
    var dotsBox = slider.querySelector('.slider__dots');
    var originals = Array.prototype.slice.call(track.children);
    var count = originals.length;
    var INTERVAL = 5000;
    var DURATION = 780;                                  // быстрый динамичный переход
    var EASE = 'cubic-bezier(.83, 0, .17, 1)';           // резкий разгон и мягкая остановка
    var reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduceMotion) DURATION = 1;

    // клоны по краям — для бесконечной прокрутки
    if (count > 1) {
      var firstClone = originals[0].cloneNode(true);
      var lastClone = originals[count - 1].cloneNode(true);
      [firstClone, lastClone].forEach(function (c) {
        c.setAttribute('aria-hidden', 'true');
        var im = c.querySelector('img');
        im.removeAttribute('fetchpriority');
        im.alt = '';
      });
      track.appendChild(firstClone);
      track.insertBefore(lastClone, originals[0]);
    }

    var pos = count > 1 ? 1 : 0;       // позиция в ленте с клонами
    var busy = false, timer = null, hovered = false;

    var width = function () { return viewport.getBoundingClientRect().width; };
    var setPos = function (p, animate, offset) {
      track.style.transition = animate ? 'transform ' + DURATION + 'ms ' + EASE : 'none';
      track.style.transform = 'translate3d(' + (-p * width() + (offset || 0)) + 'px,0,0)';
    };
    var realIndex = function () { return (pos - 1 + count) % count; };

    var dots = originals.map(function (s, i) {
      s.setAttribute('role', 'group');
      s.setAttribute('aria-roledescription', 'слайд');
      s.setAttribute('aria-label', (i + 1) + ' из ' + count);
      var b = document.createElement('button');
      b.type = 'button';
      b.setAttribute('aria-label', 'Фото ' + (i + 1) + ' из ' + count);
      b.addEventListener('click', function () { goTo(i + 1); });
      dotsBox.appendChild(b);
      return b;
    });
    var updateDots = function () {
      var r = realIndex();
      dots.forEach(function (d, i) {
        d.setAttribute('aria-current', 'false');
        if (i === r) { void d.offsetWidth; d.setAttribute('aria-current', 'true'); }   // перезапуск полоски
      });
    };

    var schedule = function () {
      clearTimeout(timer);
      if (count < 2 || hovered || document.hidden) return;
      timer = setTimeout(function () { goTo(pos + 1); }, INTERVAL);
    };

    var goTo = function (p) {
      if (busy || count < 2) return;
      busy = true;
      pos = p;
      setPos(pos, true);
      updateDots();
      schedule();
      setTimeout(function () {
        if (pos >= count + 1) { pos = 1; setPos(pos, false); }
        if (pos <= 0) { pos = count; setPos(pos, false); }
        busy = false;
      }, DURATION + 20);
    };

    slider.querySelector('.slider__arrow--prev').addEventListener('click', function () { goTo(pos - 1); });
    slider.querySelector('.slider__arrow--next').addEventListener('click', function () { goTo(pos + 1); });

    // перетаскивание пальцем и мышкой
    var drag = null;
    viewport.addEventListener('pointerdown', function (e) {
      if (busy || count < 2 || (e.pointerType === 'mouse' && e.button !== 0)) return;
      drag = { x: e.clientX, y: e.clientY, t: Date.now(), dx: 0, active: false, id: e.pointerId };
    });
    viewport.addEventListener('pointermove', function (e) {
      if (!drag || e.pointerId !== drag.id) return;
      var dx = e.clientX - drag.x, dy = e.clientY - drag.y;
      if (!drag.active) {
        if (Math.abs(dx) < 6) return;
        if (Math.abs(dy) > Math.abs(dx)) { drag = null; return; }   // вертикальный скролл — не мешаем
        drag.active = true;
        clearTimeout(timer);
        viewport.classList.add('is-dragging');
        try { viewport.setPointerCapture(e.pointerId); } catch (err) { /* ok */ }
      }
      drag.dx = dx;
      setPos(pos, false, dx);
    });
    var endDrag = function () {
      if (!drag) return;
      var d = drag; drag = null;
      viewport.classList.remove('is-dragging');
      if (!d.active) return;
      var fast = Math.abs(d.dx) / Math.max(1, Date.now() - d.t) > 0.5;
      if (Math.abs(d.dx) > width() * 0.18 || (fast && Math.abs(d.dx) > 30)) {
        goTo(d.dx < 0 ? pos + 1 : pos - 1);
      } else {
        busy = true;
        setPos(pos, true);
        setTimeout(function () { busy = false; schedule(); }, DURATION + 20);
      }
    };
    viewport.addEventListener('pointerup', endDrag);
    viewport.addEventListener('pointercancel', endDrag);
    viewport.addEventListener('lostpointercapture', endDrag);

    // клавиатура
    slider.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowLeft') goTo(pos - 1);
      if (e.key === 'ArrowRight') goTo(pos + 1);
    });

    // пауза при наведении и в фоновой вкладке
    slider.addEventListener('mouseenter', function () { hovered = true; slider.classList.add('is-paused'); clearTimeout(timer); });
    slider.addEventListener('mouseleave', function () { hovered = false; slider.classList.remove('is-paused'); updateDots(); schedule(); });
    document.addEventListener('visibilitychange', function () { if (!document.hidden) { updateDots(); } schedule(); });
    window.addEventListener('resize', function () { if (!busy) setPos(pos, false); });

    // после загрузки страницы подгружаем остальные фото, чтобы листание не мигало
    window.addEventListener('load', function () {
      track.querySelectorAll('img[loading="lazy"]').forEach(function (im) { im.loading = 'eager'; });
    });

    slider.style.setProperty('--interval', INTERVAL + 'ms');
    setPos(pos, false);
    if (count > 1) { updateDots(); schedule(); } else { dotsBox.hidden = true; }
  }

  /* ---------- Чат-заявка → WhatsApp ---------- */
  var chat = document.getElementById('chat');
  var toggle = document.getElementById('chat-toggle');
  var teaser = document.getElementById('chat-teaser');
  var form = document.getElementById('chat-form');

  function storageGet(k) { try { return sessionStorage.getItem(k); } catch (e) { return null; } }
  function storageSet(k, v) { try { sessionStorage.setItem(k, v); } catch (e) { /* без хранилища — ок */ } }

  // Мягкий звук уведомления (Web Audio, без файлов).
  // Браузеры разрешают звук только после первого действия посетителя на странице.
  var audioCtx = null, chimePending = false;
  function playChime() {
    var AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    try {
      if (!audioCtx) audioCtx = new AC();
      if (audioCtx.state === 'suspended') audioCtx.resume();
      if (audioCtx.state !== 'running') { chimePending = true; return; }
      var t = audioCtx.currentTime;
      [[880, 0], [1318.5, 0.12]].forEach(function (n) {
        var o = audioCtx.createOscillator(), g = audioCtx.createGain();
        o.type = 'sine';
        o.frequency.value = n[0];
        g.gain.setValueAtTime(0.0001, t + n[1]);
        g.gain.exponentialRampToValueAtTime(0.18, t + n[1] + 0.02);
        g.gain.exponentialRampToValueAtTime(0.0001, t + n[1] + 0.6);
        o.connect(g); g.connect(audioCtx.destination);
        o.start(t + n[1]); o.stop(t + n[1] + 0.65);
      });
      chimePending = false;
    } catch (e) { /* без звука — ок */ }
  }
  function unlockAudio() {
    var AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    try {
      if (!audioCtx) audioCtx = new AC();
      audioCtx.resume().then(function () {
        if (chimePending && toggle.classList.contains('has-badge')) playChime();
      });
    } catch (e) { /* ок */ }
    window.removeEventListener('pointerdown', unlockAudio);
    window.removeEventListener('keydown', unlockAudio);
  }
  window.addEventListener('pointerdown', unlockAudio);
  window.addEventListener('keydown', unlockAudio);

  var greeted = false;
  function hideTeaser() {
    teaser.classList.remove('is-shown');
    toggle.classList.remove('has-badge');
    chimePending = false;
    storageSet('bh-teaser', '1');
  }
  function setChat(open) {
    chat.classList.toggle('is-open', open);
    toggle.setAttribute('aria-expanded', String(open));
    toggle.setAttribute('aria-label', open ? 'Закрыть чат' : 'Открыть чат');
    if (open) {
      hideTeaser();
      if (!greeted) {
        // при первом открытии — «менеджер печатает…», затем приветствие
        greeted = true;
        chat.classList.add('is-typing');
        setTimeout(function () { chat.classList.remove('is-typing'); }, 900);
      }
      setTimeout(function () { form.elements.name.focus({ preventScroll: true }); }, 250);
    }
  }
  toggle.addEventListener('click', function () { setChat(!chat.classList.contains('is-open')); });
  chat.querySelector('.chat__close').addEventListener('click', function () { setChat(false); toggle.focus(); });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && chat.classList.contains('is-open')) { setChat(false); toggle.focus(); }
  });

  // Уведомление «Чем мы можем вам помочь?» — красная точка + звук, один раз за визит, через 8 секунд
  teaser.querySelector('.chat-teaser__text').addEventListener('click', function () { setChat(true); });
  teaser.querySelector('.chat-teaser__x').addEventListener('click', function () {
    teaser.classList.remove('is-shown');   // точка остаётся, пока чат не открыт
  });
  if (!storageGet('bh-teaser')) {
    setTimeout(function () {
      if (chat.classList.contains('is-open')) return;
      toggle.classList.add('has-badge');
      teaser.classList.add('is-shown');
      toggle.setAttribute('aria-label', 'Открыть чат — 1 новое сообщение');
      playChime();
    }, 8000);
  }

  form.elements.name.addEventListener('input', function () { this.classList.remove('is-invalid'); });
  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var f = form.elements;
    var name = f.name.value.trim();
    if (!name) { f.name.classList.add('is-invalid'); f.name.focus(); return; }

    var lines = [
      'Здравствуйте! Заявка с сайта BonHealth.',
      'Имя: ' + name,
      'Интересует: ' + f.product.value
    ];
    if (f.city.value.trim()) lines.push('Город: ' + f.city.value.trim());
    if (f.msg.value.trim()) lines.push('Сообщение: ' + f.msg.value.trim());

    var url = waLink(lines.join('\n'));
    var w = window.open(url, '_blank');
    if (!w) window.location.href = url;
    setChat(false);
    form.reset();
  });

  /* ---------- Год ---------- */
  var y = document.getElementById('year');
  if (y) y.textContent = new Date().getFullYear();
})();

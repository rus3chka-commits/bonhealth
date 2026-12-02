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

  /* ---------- Чат-заявка → WhatsApp ---------- */
  var chat = document.getElementById('chat');
  var toggle = document.getElementById('chat-toggle');
  var teaser = document.getElementById('chat-teaser');
  var form = document.getElementById('chat-form');

  function storageGet(k) { try { return sessionStorage.getItem(k); } catch (e) { return null; } }
  function storageSet(k, v) { try { sessionStorage.setItem(k, v); } catch (e) { /* без хранилища — ок */ } }

  function hideTeaser() { teaser.classList.remove('is-shown'); storageSet('bh-teaser', '1'); }
  function setChat(open) {
    chat.classList.toggle('is-open', open);
    toggle.setAttribute('aria-expanded', String(open));
    toggle.setAttribute('aria-label', open ? 'Закрыть чат' : 'Открыть чат');
    if (open) {
      hideTeaser();
      setTimeout(function () { form.elements.name.focus({ preventScroll: true }); }, 250);
    }
  }
  toggle.addEventListener('click', function () { setChat(!chat.classList.contains('is-open')); });
  chat.querySelector('.chat__close').addEventListener('click', function () { setChat(false); toggle.focus(); });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && chat.classList.contains('is-open')) { setChat(false); toggle.focus(); }
  });

  // Подсказка «Есть вопрос?» — один раз за визит, через 12 секунд
  teaser.querySelector('.chat-teaser__text').addEventListener('click', function () { setChat(true); });
  teaser.querySelector('.chat-teaser__x').addEventListener('click', hideTeaser);
  if (!storageGet('bh-teaser')) {
    setTimeout(function () {
      if (!chat.classList.contains('is-open')) teaser.classList.add('is-shown');
    }, 12000);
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

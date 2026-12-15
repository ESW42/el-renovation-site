/* EL Rénovation Toiture : comportements du site.
   Tout le contenu est visible sans ce fichier ; il ajoute seulement le geste. */
(() => {
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const calm = matchMedia('(prefers-reduced-motion: reduce)');
  const PHONE = '0690 06 99 53', WA = 'https://wa.me/590690069953';

  /* ---------- navigation : pleine sur le contenu, se retire en descendant ---------- */
  const nav = $('[data-nav]');
  if (nav) {
    let last = scrollY, ticking = false;
    const update = () => {
      const y = scrollY;
      nav.classList.toggle('is-solid', y > 24);
      nav.classList.toggle('is-away', y > 640 && y > last + 2 && !document.body.classList.contains('menu-open'));
      if (y < last - 2 || y < 640) nav.classList.remove('is-away');
      last = y; ticking = false;
    };
    addEventListener('scroll', () => { if (!ticking) { ticking = true; requestAnimationFrame(update); } }, { passive: true });
    update();
    nav.addEventListener('focusin', () => nav.classList.remove('is-away'));
  }

  /* ---------- menu plein écran ---------- */
  const burger = $('.burger'), menu = $('#menu');
  if (burger && menu) {
    $$('.menu-links a', menu).forEach((a, i) => a.style.setProperty('--i', i));
    const here = location.pathname;
    $$('.menu-links a, .nav-links a').forEach((a) => { if (a.getAttribute('href') === here) a.setAttribute('aria-current', 'page'); });
    const set = (open, back = true) => {
      burger.setAttribute('aria-expanded', open);
      $('.burger-t', burger).textContent = open ? 'Fermer' : 'Menu';
      menu.classList.toggle('is-open', open);
      menu.toggleAttribute('inert', !open);
      document.body.classList.toggle('menu-open', open);
      document.documentElement.style.overflow = open ? 'hidden' : '';
      if (open) setTimeout(() => $('a', menu)?.focus({ preventScroll: true }), 300);
      else if (back) burger.focus({ preventScroll: true });
    };
    burger.addEventListener('click', () => set(burger.getAttribute('aria-expanded') !== 'true'));
    menu.addEventListener('click', (e) => { if (e.target.closest('a')) set(false, false); });
    addEventListener('keydown', (e) => { if (e.key === 'Escape' && menu.classList.contains('is-open')) set(false); });
    matchMedia('(min-width: 1061px)').addEventListener('change', (m) => { if (m.matches) set(false, false); });
  }

  /* ---------- avant / après : la couche recouvre la tôle ---------- */
  $$('[data-ba]').forEach((ba) => {
    const input = $('input', ba);
    const put = (v) => {
      v = Math.max(0, Math.min(100, v));
      ba.style.setProperty('--p', v + '%');
      input.value = Math.round(v);
      input.setAttribute('aria-valuetext', `${Math.round(100 - v)} % de la toiture repeinte`);
    };
    put(+input.value || 50);
    let touched = false;
    input.addEventListener('input', () => { touched = true; put(+input.value); });
    /* le glissé suit le doigt même hors de l'input invisible */
    ba.addEventListener('pointerdown', (e) => {
      touched = true;
      const r = ba.getBoundingClientRect();
      const at = (x) => put(((x - r.left) / r.width) * 100);
      at(e.clientX);
      const move = (ev) => at(ev.clientX);
      const up = () => { removeEventListener('pointermove', move); removeEventListener('pointerup', up); };
      addEventListener('pointermove', move); addEventListener('pointerup', up);
    });
    /* en défilant, la peinture avance d'elle-même, jusqu'à ce que le visiteur prenne la main */
    if (ba.hasAttribute('data-scrub') && !calm.matches) {
      let raf = 0;
      const scrub = () => {
        raf = 0;
        if (touched) return;
        const r = ba.getBoundingClientRect(), vh = innerHeight;
        const k = Math.max(0, Math.min(1, (vh - r.top) / (vh + r.height * 0.4)));
        put(96 - 70 * (1 - Math.pow(1 - k, 2)));
      };
      const io = new IntersectionObserver(([e]) => {
        if (e.isIntersecting) addEventListener('scroll', onScroll, { passive: true });
        else removeEventListener('scroll', onScroll);
      });
      const onScroll = () => { if (!raf) raf = requestAnimationFrame(scrub); };
      io.observe(ba); scrub();
    }
  });

  /* choix du chantier montré */
  $$('[data-pair]').forEach((b) => b.addEventListener('click', () => {
    $$('[data-pair]').forEach((x) => x.setAttribute('aria-pressed', x === b));
    $$('[data-pair-panel]').forEach((p) => { p.hidden = p.dataset.pairPanel !== b.dataset.pair; });
  }));

  /* ---------- titres : un léger tassement en entrant, créé seulement hors écran ---------- */
  const rvs = $$('[data-rv]:not(.statement)');
  if (rvs.length && 'IntersectionObserver' in window && !calm.matches) {
    const vh = innerHeight;
    const later = rvs.filter((el) => el.getBoundingClientRect().top > vh);
    later.forEach((el) => el.classList.add('rv-wait'));
    const io = new IntersectionObserver((es) => es.forEach((e) => {
      if (!e.isIntersecting) return;
      e.target.classList.add('rv-go');
      requestAnimationFrame(() => e.target.classList.remove('rv-wait'));
      io.unobserve(e.target);
    }), { rootMargin: '0px 0px -8% 0px' });
    later.forEach((el) => io.observe(el));
  }

  /* ---------- entrées en cascade : seulement pour ce qui est encore sous l'écran au chargement ---------- */
  if ('IntersectionObserver' in window && !calm.matches) {
    const sets = [['.index', 'li > .row', 90], ['.price-list', 'li > .price-row', 90], ['.steps', '.step', 110], ['.gallery', 'li', 70], ['.strip', 'li', 90], ['.duo', '.ba', 120], ['.figures', 'div', 90], ['.faq', 'details', 60], ['.zones-l ul', 'li', 28], ['.rules', 'li', 60]];
    const vh = innerHeight, step = new Map();
    const items = [];
    sets.forEach(([box, item, ms]) => $$(box).forEach((b) => $$(':scope > ' + item, b).forEach((el) => {
      const r = el.getBoundingClientRect();
      if (r.top < vh * 0.92 || r.left >= innerWidth) return;
      el.classList.add('st-wait'); step.set(el, ms); items.push(el);
    })));
    /* les chiffres comptent jusqu'à leur valeur quand ils arrivent */
    const count = (dd) => {
      const t = [...dd.childNodes].find((n) => n.nodeType === 3 && /\d/.test(n.nodeValue)); if (!t) return;
      const end = parseInt(t.nodeValue, 10), rest = t.nodeValue.replace(/^\d+/, ''); if (!end) return;
      const t0 = performance.now(), dur = 1100;
      const tick = (now) => { const k = Math.min(1, (now - t0) / dur); t.nodeValue = Math.round(end * (1 - Math.pow(1 - k, 4))) + rest; if (k < 1) requestAnimationFrame(tick); };
      requestAnimationFrame(tick);
    };
    const io = new IntersectionObserver((es) => {
      es.filter((e) => e.isIntersecting).sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top || a.boundingClientRect.left - b.boundingClientRect.left)
        .forEach((e, k) => {
          const el = e.target; io.unobserve(el);
          el.style.setProperty('--dl', Math.min(k * step.get(el), 600) + 'ms');
          el.classList.add('st-go');
          requestAnimationFrame(() => requestAnimationFrame(() => el.classList.remove('st-wait')));
          if (el.parentElement.matches('.figures')) setTimeout(() => count($('dd', el)), Math.min(k * 90, 600));
        });
    }, { rootMargin: '0px 0px -6% 0px' });
    items.forEach((el) => io.observe(el));

    /* phrase d'accroche : les mots passent à l'encre au rythme de la lecture */
    $$('.statement').forEach((st) => {
      st.removeAttribute('data-rv');
      const io2 = new IntersectionObserver(([e]) => {
        if (!e.isIntersecting) return; io2.disconnect();
        const walk = document.createTreeWalker(st, NodeFilter.SHOW_TEXT); const texts = [];
        while (walk.nextNode()) texts.push(walk.currentNode);
        texts.forEach((t) => {
          const frag = document.createDocumentFragment();
          t.nodeValue.split(/([ \n\t]+)/).forEach((w) => { if (!w) return; if (!w.trim()) frag.append(w); else { const s = document.createElement('span'); s.className = 'wd'; s.textContent = w; frag.append(s); } });
          t.replaceWith(frag);
        });
        const words = $$('.wd', st);
        const paint = () => {
          const r = st.getBoundingClientRect();
          const p = Math.max(0, Math.min(1, (innerHeight * 0.8 - r.top) / (r.height + innerHeight * 0.25)));
          const n = Math.round(p * words.length);
          words.forEach((w, i) => w.classList.toggle('on', i < n));
          if (n >= words.length) { removeEventListener('scroll', onS); st.classList.remove('is-reading'); }
        };
        let raf = 0; const onS = () => { if (!raf) raf = requestAnimationFrame(() => { raf = 0; paint(); }); };
        paint(); st.classList.add('is-reading');
        addEventListener('scroll', onS, { passive: true });
      }, { rootMargin: '0px' });
      io2.observe(st);
    });
  }

  /* ---------- réalisations : filtres et visionneuse ---------- */
  const grid = $('#galerie');
  if (grid) {
    $$('.filters button').forEach((b) => b.addEventListener('click', () => {
      $$('.filters button').forEach((x) => x.setAttribute('aria-pressed', x === b));
      $$('li', grid).forEach((li) => { li.hidden = b.dataset.f !== 'tout' && li.dataset.cat !== b.dataset.f; });
    }));
    const dlg = $('#lightbox'), big = $('img', dlg);
    let from = null;
    grid.addEventListener('click', (e) => {
      const btn = e.target.closest('button[data-full]'); if (!btn) return;
      from = btn; big.src = btn.dataset.full; big.alt = $('img', btn).alt; dlg.showModal();
    });
    dlg.addEventListener('click', (e) => { if (e.target === dlg || e.target === big) dlg.close(); });
    dlg.addEventListener('close', () => from?.focus());
  }

  /* ---------- devis ---------- */
  const form = $('#devis');
  if (form) {
    const prices = { peinture: 29, renovation: 40, installation: 99 };
    const labels = { peinture: 'Peinture de toiture tôle', renovation: 'Rénovation de toiture tôle', installation: 'Pose de toiture tôle neuve', remplacement: 'Remplacement de tôles', etancheite: 'Étanchéité de toiture', fuite: 'Recherche et réparation de fuite', nettoyage: 'Nettoyage et démoussage' };
    const surf = $('#surface'), out = $('#surface-out'), est = $('#estimation'), estNote = $('#estimation-note');
    const fmt = (n) => n.toLocaleString('fr-FR') + ' €';
    const calc = () => {
      const s = $('input[name=service]:checked', form)?.value, m = +surf.value;
      out.value = m + ' m²';
      if (prices[s]) { est.textContent = 'Dès ' + fmt(Math.round(prices[s] * m)); estNote.textContent = `Base ${prices[s]} €/m² pour ${m} m². Le prix final dépend de l'état des tôles et de l'accès, et il est fixé après la visite gratuite.`; }
      else if (s) { est.textContent = 'Sur devis'; estNote.textContent = 'Ce type de travaux se chiffre après avoir vu la toiture. La visite et le devis sont gratuits.'; }
      else { est.textContent = '—'; estNote.textContent = 'Choisissez un type de travaux pour voir une première estimation.'; }
    };
    const q = new URLSearchParams(location.search);
    const pre = q.get('service'); if (pre) { const r = $(`input[name=service][value="${CSS.escape(pre)}"]`, form); if (r) r.checked = true; }
    const col = q.get('couleur'); if (col) $('#message').value = `Couleur souhaitée : ${col}. `;
    form.addEventListener('input', calc); calc();

    const need = [['nom', 'Indiquez votre nom.'], ['tel', 'Indiquez un numéro pour vous rappeler.'], ['commune', 'Choisissez votre commune.']];
    const check = () => {
      let first = null;
      const s = $('#service-err'), none = !$('input[name=service]:checked', form);
      s.textContent = none ? 'Choisissez un type de travaux.' : ''; if (none) first ??= $('input[name=service]', form);
      need.forEach(([id, msg]) => {
        const f = $('#' + id), e = $('#' + id + '-err');
        const short = id === 'tel' && f.value.trim() && f.value.replace(/\D/g, '').length < 10;
        const bad = !f.value.trim() || short;
        e.textContent = bad ? (short ? 'Ce numéro semble incomplet.' : msg) : '';
        f.setAttribute('aria-invalid', bad); if (bad) first ??= f;
      });
      const c = $('#consent'), ce = $('#consent-err');
      ce.textContent = c.checked ? '' : 'Cochez la case pour que nous puissions vous recontacter.'; if (!c.checked) first ??= c;
      first?.focus();
      return !first;
    };
    const summary = () => {
      const s = $('input[name=service]:checked', form)?.value;
      return `Bonjour, je souhaite un devis.\nTravaux : ${labels[s] || '-'}\nSurface : ${surf.value} m²\nCommune : ${$('#commune').value}\nNom : ${$('#nom').value}\nTéléphone : ${$('#tel').value}\n${$('#message').value}`;
    };
    const note = $('#send-err');
    const endpoint = form.dataset.endpoint;
    if (!endpoint) { $('#photos-field')?.remove(); $('#wa')?.remove(); }
    $('#wa')?.addEventListener('click', (e) => { e.currentTarget.href = WA + '?text=' + encodeURIComponent(summary()); });
    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      if ($('input[name="site-web"]', form)?.value) return;
      if (!check()) return;
      if (!endpoint) {
        window.open(WA + '?text=' + encodeURIComponent(summary()), '_blank', 'noopener');
        note.textContent = `WhatsApp s'ouvre avec votre demande déjà rédigée : ajoutez quelques photos du toit et envoyez. Sans WhatsApp, appelez le ${PHONE}.`;
        return;
      }
      const btn = $('button[type=submit]', form); btn.disabled = true; $('.t', btn).textContent = 'Envoi en cours';
      try {
        const res = await fetch(endpoint, { method: 'POST', body: new FormData(form), headers: { Accept: 'application/json' } });
        if (!res.ok) throw new Error(res.status);
        const tel = $('#tel').value || 'le numéro indiqué';
        const done = document.createElement('p'); done.className = 'sent'; done.setAttribute('role', 'status'); done.tabIndex = -1;
        done.textContent = `Demande reçue. Nous vous rappelons au ${tel} pour fixer la visite gratuite.`;
        form.replaceChildren(done); done.focus();
      } catch {
        btn.disabled = false; $('.t', btn).textContent = 'Envoyer ma demande';
        note.textContent = `L'envoi n'a pas abouti. Appelez le ${PHONE} ou écrivez-nous sur WhatsApp.`;
      }
    });
  }

  /* ---------- barre mobile : absente quand des boutons de contact sont déjà à l'écran ---------- */
  const bar = $('.bar');
  const spots = $$('.hero .acts, .phero .acts, .close .acts, #devis, .foot-legal, .nf .acts');
  if (bar && spots.length && 'IntersectionObserver' in window) {
    const seen = new Set();
    const io = new IntersectionObserver((es) => {
      es.forEach((e) => (e.isIntersecting ? seen.add(e.target) : seen.delete(e.target)));
      bar.classList.toggle('off', seen.size > 0);
    });
    spots.forEach((s) => io.observe(s));
  }
})();

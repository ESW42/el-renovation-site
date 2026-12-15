(() => {
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* menu */
  const burger = $('.burger'), menu = $('#menu');
  if (burger && menu) {
    const set = (open) => {
      burger.setAttribute('aria-expanded', open);
      burger.setAttribute('aria-label', open ? 'Fermer le menu' : 'Ouvrir le menu');
      menu.classList.toggle('open', open);
      menu.toggleAttribute('inert', !open);
      document.body.style.overflow = open ? 'hidden' : '';
    };
    burger.addEventListener('click', () => set(burger.getAttribute('aria-expanded') !== 'true'));
    menu.addEventListener('click', (e) => { if (e.target.closest('a')) set(false); });
    addEventListener('keydown', (e) => { if (e.key === 'Escape') set(false); });
  }

  /* before / after */
  $$('.ba').forEach((ba) => {
    const input = $('input', ba);
    const put = (v) => { ba.style.setProperty('--p', v + '%'); input.value = v; input.setAttribute('aria-valuetext', `${Math.round(v)} % avant`); };
    input.addEventListener('input', () => put(+input.value));
    if (ba.dataset.sweep !== undefined && !still) {
      let t0 = null; const from = 92, to = 38, dur = 1800;
      const go = (t) => { t0 ??= t; const k = Math.min(1, (t - t0) / dur); const e = 1 - Math.pow(1 - k, 4); put(from + (to - from) * e); if (k < 1) requestAnimationFrame(go); };
      put(from); setTimeout(() => requestAnimationFrame(go), 700);
    } else put(+input.value || 50);
  });

  /* colour picker */
  const picker = $('#couleurs');
  if (picker) {
    const roof = $$('.roof', picker), name = $('.swname', picker), cta = $('#cta-couleur', picker);
    $$('.sw button', picker).forEach((b) => b.addEventListener('click', () => {
      $$('.sw button', picker).forEach((x) => x.setAttribute('aria-pressed', x === b));
      roof.forEach((r) => r.setAttribute('fill', b.dataset.c));
      name.textContent = b.dataset.n;
      if (cta) cta.href = cta.href.split('?')[0] + '?service=peinture&couleur=' + encodeURIComponent(b.dataset.n);
    }));
  }

  /* rails */
  $$('[data-rail]').forEach((wrap) => {
    const rail = $('.rail', wrap);
    const step = (d) => rail.scrollBy({ left: d * rail.clientWidth * 0.8, behavior: still ? 'auto' : 'smooth' });
    $('[data-prev]', wrap)?.addEventListener('click', () => step(-1));
    $('[data-next]', wrap)?.addEventListener('click', () => step(1));
    rail.addEventListener('keydown', (e) => { if (e.key === 'ArrowRight') step(1); if (e.key === 'ArrowLeft') step(-1); });
  });

  /* heading reveal */
  const rvs = $$('.rv');
  if (rvs.length && 'IntersectionObserver' in window && !still) {
    const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { rootMargin: '0px 0px -10% 0px' });
    rvs.forEach((el) => io.observe(el));
  } else rvs.forEach((el) => el.classList.add('in'));

  /* towns light up one by one */
  const towns = $$('.towns li');
  if (towns.length && !still) {
    const tio = new IntersectionObserver((es) => {
      if (!es[0].isIntersecting) return; tio.disconnect();
      towns.forEach((li, i) => setTimeout(() => li.classList.add('on'), 60 * i));
    }, { threshold: .3 });
    tio.observe($('.towns'));
  } else towns.forEach((li) => li.classList.add('on'));

  /* gallery filter + lightbox */
  const grid = $('#galerie');
  if (grid) {
    $$('.filters button').forEach((b) => b.addEventListener('click', () => {
      $$('.filters button').forEach((x) => x.setAttribute('aria-pressed', x === b));
      $$('figure', grid).forEach((f) => { f.hidden = b.dataset.f !== 'tout' && f.dataset.cat !== b.dataset.f; });
    }));
    const dlg = $('#lightbox'), big = $('img', dlg);
    grid.addEventListener('click', (e) => {
      const btn = e.target.closest('button'); if (!btn) return;
      const img = $('img', btn); big.src = btn.dataset.full; big.alt = img.alt; dlg.showModal();
    });
    dlg.addEventListener('click', (e) => { if (e.target === dlg) dlg.close(); });
  }

  /* quote form */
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
      else if (s) { est.textContent = 'Sur devis'; estNote.textContent = "Ce type de travaux se chiffre après avoir vu la toiture. La visite et le devis sont gratuits."; }
      else { est.textContent = '—'; estNote.textContent = 'Choisissez un type de travaux pour voir une première estimation.'; }
    };
    const q = new URLSearchParams(location.search);
    const pre = q.get('service'); if (pre) { const r = $(`input[name=service][value="${CSS.escape(pre)}"]`, form); if (r) r.checked = true; }
    const col = q.get('couleur'); if (col) $('#message').value = `Couleur souhaitée : ${col}. `;
    form.addEventListener('input', calc); calc();

    const need = [['nom', 'Indiquez votre nom.'], ['tel', 'Indiquez un numéro pour vous rappeler.'], ['commune', 'Choisissez votre commune.']];
    const check = () => {
      let ok = true;
      need.forEach(([id, msg]) => { const f = $('#' + id), e = $('#' + id + '-err'); const bad = !f.value.trim() || (id === 'tel' && f.value.replace(/\D/g, '').length < 10); e.textContent = bad ? (id === 'tel' && f.value.trim() ? 'Ce numéro semble incomplet.' : msg) : ''; f.setAttribute('aria-invalid', bad); if (bad && ok) { f.focus(); ok = false; } });
      const s = $('#service-err'); const none = !$('input[name=service]:checked', form); s.textContent = none ? 'Choisissez un type de travaux.' : ''; if (none) ok = false;
      const c = $('#consent'), ce = $('#consent-err'); ce.textContent = c.checked ? '' : 'Cochez la case pour que nous puissions vous recontacter.'; if (!c.checked) ok = false;
      return ok;
    };
    const summary = () => {
      const s = $('input[name=service]:checked', form)?.value;
      return `Bonjour, je souhaite un devis.\nTravaux : ${labels[s] || '-'}\nSurface : ${surf.value} m²\nCommune : ${$('#commune').value}\nNom : ${$('#nom').value}\nTéléphone : ${$('#tel').value}\n${$('#message').value}`;
    };
    $('#wa')?.addEventListener('click', (e) => { e.currentTarget.href = 'https://wa.me/590690069953?text=' + encodeURIComponent(summary()); });
    const endpoint = form.dataset.endpoint;
    if (!endpoint) { $('#photos-field')?.remove(); $('#wa')?.remove(); }
    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      if (!check()) return;
      if ($('input[name="site-web"]', form)?.value) return;
      if (!endpoint) {
        window.open('https://wa.me/590690069953?text=' + encodeURIComponent(summary()), '_blank', 'noopener');
        $('#send-err').style.color = 'inherit';
        $('#send-err').textContent = "WhatsApp s'ouvre avec votre demande déjà rédigée : ajoutez quelques photos du toit et envoyez. Sans WhatsApp, appelez le 0690 06 99 53.";
        return;
      }
      const btn = $('button[type=submit]', form); btn.disabled = true; btn.querySelector('.t').textContent = 'Envoi en cours';
      try {
        const res = await fetch(endpoint, { method: 'POST', body: new FormData(form), headers: { Accept: 'application/json' } });
        if (!res.ok) throw new Error(res.status);
        form.innerHTML = `<p class="sent" role="status">Demande reçue. Nous vous rappelons au ${$('#tel')?.value || 'numéro indiqué'} pour fixer la visite gratuite.</p>`;
      } catch (err) {
        btn.disabled = false; btn.querySelector('.t').textContent = 'Envoyer ma demande';
        $('#send-err').textContent = "L'envoi n'a pas abouti. Appelez le 0690 06 99 53 ou envoyez votre demande par WhatsApp.";
      }
    });
  }
})();

// Mobile action bar: hidden while a block of contact buttons is already on screen
(() => {
  const bar = document.querySelector('.bar');
  const spots = document.querySelectorAll('.hero .actions, .phero .actions, .close .actions, #devis');
  if (!bar || !spots.length || !('IntersectionObserver' in window)) return;
  const seen = new Set();
  const io = new IntersectionObserver((entries) => {
    for (const e of entries) e.isIntersecting ? seen.add(e.target) : seen.delete(e.target);
    bar.classList.toggle('off', seen.size > 0);
  });
  spots.forEach((s) => io.observe(s));
})();

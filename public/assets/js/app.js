/* REVAGY — interakcje i animacje prototypu. Bez zależności. */
(() => {
  'use strict';

  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const hasIO = 'IntersectionObserver' in window;
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  const pl = new Intl.NumberFormat('pl-PL');
  // Ten plik działa na stronie głównej i na podstronach. Każda sekcja startuje osobno: błąd w jednej
  // (np. brak elementu w HTML danej strony) nie wyłącza pozostałych, w tym FAQ (#111).
  const sekcja = (nazwa, fn) => {
    try { fn(); } catch (err) { console.error(`[app.js] ${nazwa}:`, err); }
  };

  /* Nagłówek i menu (klasa is-scrolled, panele, nakładka mobilna): public/assets/js/nav.js (T-053, D-064). */

  /* ---------- pojawianie się sekcji ---------- */
  sekcja('pojawianie', () => {
    const reveals = $$('.reveal');
    if (hasIO && !reduced) {
      document.documentElement.classList.add('js-motion');
      const io = new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          entry.target.classList.add('is-in');
          io.unobserve(entry.target);
        });
      }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
      reveals.forEach((el) => io.observe(el));
    }
  });

  /* ---------- liczniki ---------- */
  sekcja('liczniki', () => {
    const counters = $$('[data-count]');
    if (hasIO && !reduced) {
      const run = (el) => {
        const target = Number(el.dataset.count);
        const start = performance.now();
        const dur = 1400;
        const tick = (now) => {
          const p = clamp((now - start) / dur, 0, 1);
          el.textContent = pl.format(Math.round(target * (1 - Math.pow(1 - p, 4))));
          if (p < 1) requestAnimationFrame(tick);
        };
        requestAnimationFrame(tick);
      };
      const io = new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          run(entry.target);
          io.unobserve(entry.target);
        });
      }, { threshold: 0.6 });
      counters.forEach((el) => io.observe(el));
    }
  });

  /* ---------- filmy: odtwarzaj tylko w kadrze ---------- */
  sekcja('filmy', () => {
    const videos = $$('video[data-autoplay]');
    const userPaused = new WeakSet();
    const tryPlay = (v) => { const p = v.play(); if (p && p.catch) p.catch(() => {}); };
    if (hasIO && !reduced) {
      const io = new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
          const v = entry.target;
          if (entry.isIntersecting && !userPaused.has(v)) tryPlay(v);
          else v.pause();
        });
      }, { threshold: 0.15 });
      videos.forEach((v) => io.observe(v));
    }
    const toggle = $('[data-video-toggle]');
    const mainVideo = $('[data-main-video]');
    if (toggle && mainVideo) {
      const sync = () => {
        toggle.setAttribute('aria-pressed', String(mainVideo.paused));
      };
      toggle.addEventListener('click', () => {
        if (mainVideo.paused) { userPaused.delete(mainVideo); tryPlay(mainVideo); }
        else { userPaused.add(mainVideo); mainVideo.pause(); }
      });
      mainVideo.addEventListener('play', sync);
      mainVideo.addEventListener('pause', sync);
      sync();
    }
    // Przyciski wstrzymania innych filmów (np. hero): data-video-pause="<id filmu>". Zmienia się tylko aria-pressed.
    $$('[data-video-pause]').forEach((btn) => {
      const v = document.getElementById(btn.dataset.videoPause);
      if (!v) return;
      const sync = () => btn.setAttribute('aria-pressed', String(v.paused));
      btn.addEventListener('click', () => {
        if (v.paused) { userPaused.delete(v); tryPlay(v); }
        else { userPaused.add(v); v.pause(); }
      });
      v.addEventListener('play', sync);
      v.addEventListener('pause', sync);
      sync();
    });
  });

  /* ---------- efekty zależne od scrolla ---------- */
  sekcja('scroll', () => {
    const parallax = $('[data-parallax]');
    const hero = $('[data-hero]');
    const scaler = $('[data-scale]');
    let ticking = false;
    const frame = () => {
      ticking = false;
      const vh = window.innerHeight;
      if (parallax && hero) {
        const r = hero.getBoundingClientRect();
        if (r.bottom > 0) parallax.style.transform = `translate3d(0, ${clamp(-r.top * 0.16, 0, 90).toFixed(1)}px, 0)`;
      }
      if (scaler) {
        const r = scaler.parentElement.getBoundingClientRect();
        const p = clamp((vh - r.top) / (vh * 0.75), 0, 1);
        scaler.style.setProperty('--s', (0.86 + 0.14 * (1 - Math.pow(1 - p, 3))).toFixed(4));
      }
    };
    if (!reduced) {
      const request = () => { if (!ticking) { ticking = true; requestAnimationFrame(frame); } };
      window.addEventListener('scroll', request, { passive: true });
      window.addEventListener('resize', request);
      // Pierwszy pomiar w najbliższej klatce, a nie w trakcie skryptu: bez wymuszonego przeliczenia układu
      // całej strony w zadaniu startowym (T-045, TBT). Wartości trafiają na ekran w tej samej klatce co dotąd.
      request();
    }
  });

  /* ---------- podgląd „na żywo” w hero ---------- */
  sekcja('podgląd w hero', () => {
    const feed = $('[data-feed]');
    if (feed && !reduced) {
      const stamps = ['teraz', '1 min', '3 min', '6 min'];
      setInterval(() => {
        if (document.hidden) return;
        const last = feed.lastElementChild;
        if (!last) return;
        last.classList.remove('enter');
        feed.prepend(last);
        void last.offsetWidth;
        last.classList.add('enter');
        $$('time', feed).forEach((t, i) => { t.textContent = stamps[i] || ''; });
      }, 2800);
    }
  });

  /* ---------- kalkulator ---------- */
  sekcja('kalkulator', () => {
    const people = $('#calc-people');
    const hours = $('#calc-hours');
    const rate = $('#calc-rate');
    const shares = $$('input[name="share"]');
    const wyniki = ['#res-hours', '#res-year', '#res-fte', '#out-people', '#out-hours', '#out-rate', '#lab-now', '#lab-after', '#bar-after'];
    if (people && hours && rate && shares.length && wyniki.every((sel) => $(sel))) {
      const shown = { hours: 0, year: 0, fte: 0 };
      let raf;
      const setFill = (input) => {
        const p = ((input.value - input.min) / (input.max - input.min)) * 100;
        input.style.setProperty('--p', `${p}%`);
      };
      const paint = () => {
        $('#res-hours').textContent = pl.format(Math.round(shown.hours));
        $('#res-year').textContent = pl.format(Math.round(shown.year / 1000) * 1000);
        $('#res-fte').textContent = shown.fte.toFixed(1).replace('.', ',');
      };
      // Odnośnik pod wynikiem niesie policzony proces do pola wiadomości formularza (#368, kontakt.js). Tylko po zmianie
      // suwaka lub udziału: wartości startowe nie są danymi odwiedzającego. Te same zaokrąglenia co na ekranie.
      const cta = $('#kalkulator a[data-kontakt-temat]');
      const opisz = (n, h, r, share, target) => {
        if (!cta) return;
        const liczba = (x) => pl.format(x).replace(/\s/g, ' ');
        cta.dataset.kontaktWiadomosc = `Z kalkulatora: osoby: ${n}, godziny tygodniowo na osobę: ${h}, koszt godziny: ${r} zł, `
          + `automatyzacja: ${Math.round(share * 100)}% tej pracy. Szacunek: ${liczba(Math.round(target.hours))} h miesięcznie, `
          + `${liczba(Math.round(target.year / 1000) * 1000)} zł rocznie.`;
      };
      const update = (instant) => {
        const n = Number(people.value);
        const h = Number(hours.value);
        const r = Number(rate.value);
        const share = Number((shares.find((s) => s.checked) || shares[1] || shares[0]).value);
        const now = n * h * 4.33;
        const saved = now * share;
        const target = { hours: saved, year: saved * 12 * r, fte: saved / 160 };
        if (!instant) opisz(n, h, r, share, target);

        $('#out-people').textContent = pl.format(n);
        $('#out-hours').textContent = `${h} h`;
        $('#out-rate').textContent = `${r} zł`;
        [people, hours, rate].forEach(setFill);
        $('#lab-now').textContent = `${pl.format(Math.round(now))} h`;
        $('#lab-after').textContent = `${pl.format(Math.round(now - saved))} h`;
        $('#bar-after').style.width = `${(1 - share) * 100}%`;

        cancelAnimationFrame(raf);
        if (instant || reduced) { Object.assign(shown, target); paint(); return; }
        const from = Object.assign({}, shown);
        const start = performance.now();
        const step = (t) => {
          const p = clamp((t - start) / 450, 0, 1);
          const e = 1 - Math.pow(1 - p, 3);
          Object.keys(target).forEach((k) => { shown[k] = from[k] + (target[k] - from[k]) * e; });
          paint();
          if (p < 1) raf = requestAnimationFrame(step);
        };
        raf = requestAnimationFrame(step);
      };
      [people, hours, rate].concat(Array.from(shares)).forEach((el) => el.addEventListener('input', () => update(false)));
      update(true);
    }
  });

  /* ---------- proces: sticky scroll ---------- */
  sekcja('proces', () => {
    const story = $('[data-story]');
    if (story) {
      const steps = $$('.story-step', story);
      const panes = $$('.pane', story);
      const title = $('[data-story-title]', story);
      const names = ['audyt', 'projekt', 'wdrożenie', 'opieka'];
      let active = 0;
      const setActive = (i) => {
        if (i === active) return;
        active = i;
        steps.forEach((s, k) => s.classList.toggle('is-active', k === i));
        panes.forEach((p, k) => p.classList.toggle('is-active', k === i));
        if (title) title.textContent = names[i];
      };
      const pick = () => {
        const mid = window.innerHeight * 0.55;
        let best = 0;
        let bestDist = Infinity;
        steps.forEach((s, i) => {
          const r = s.getBoundingClientRect();
          const d = Math.abs((r.top + r.bottom) / 2 - mid);
          if (d < bestDist) { bestDist = d; best = i; }
        });
        setActive(best);
      };
      let pending = false;
      window.addEventListener('scroll', () => {
        if (pending) return;
        pending = true;
        requestAnimationFrame(() => { pending = false; pick(); });
      }, { passive: true });
      steps.forEach((s, i) => s.addEventListener('click', () => setActive(i)));
    }
  });

  /* ---------- karuzela ---------- */
  sekcja('karuzela', () => {
    const car = $('[data-carousel]');
    if (car) {
      const prev = $('[data-car-prev]');
      const next = $('[data-car-next]');
      const stepSize = () => {
        const card = car.firstElementChild;
        return card ? card.getBoundingClientRect().width + 20 : 400;
      };
      const syncNav = () => {
        const max = car.scrollWidth - car.clientWidth - 4;
        if (prev) prev.disabled = car.scrollLeft <= 4;
        if (next) next.disabled = car.scrollLeft >= max;
      };
      const go = (dir) => car.scrollBy({ left: dir * stepSize(), behavior: reduced ? 'auto' : 'smooth' });
      if (prev) prev.addEventListener('click', () => go(-1));
      if (next) next.addEventListener('click', () => go(1));
      car.addEventListener('scroll', syncNav, { passive: true });
      window.addEventListener('resize', syncNav);
      car.addEventListener('keydown', (e) => {
        if (e.key === 'ArrowRight') { e.preventDefault(); go(1); }
        if (e.key === 'ArrowLeft') { e.preventDefault(); go(-1); }
      });
      // przeciąganie myszą
      let down = false; let startX = 0; let startLeft = 0; let moved = false;
      car.addEventListener('pointerdown', (e) => {
        if (e.pointerType !== 'mouse' || e.button !== 0) return;
        down = true; moved = false; startX = e.clientX; startLeft = car.scrollLeft;
      });
      window.addEventListener('pointermove', (e) => {
        if (!down) return;
        const dx = e.clientX - startX;
        if (!moved && Math.abs(dx) > 6) {
          moved = true;
          car.classList.add('is-drag');
          // Puszczenie przycisku poza oknem też kończy przeciąganie (#115).
          try { car.setPointerCapture(e.pointerId); } catch (err) { /* wskaźnik już nieaktywny */ }
        }
        if (moved) car.scrollLeft = startLeft - dx;
      });
      const koniec = () => {
        if (!down) return;
        down = false;
        if (moved) {
          car.classList.remove('is-drag');
          const s = stepSize();
          car.scrollTo({ left: Math.round(car.scrollLeft / s) * s, behavior: reduced ? 'auto' : 'smooth' });
        }
      };
      // Przerwany wskaźnik albo utrata fokusu okna kończą przeciąganie tak samo jak puszczenie przycisku (#115).
      window.addEventListener('pointerup', koniec);
      window.addEventListener('pointercancel', koniec);
      window.addEventListener('blur', koniec);
      requestAnimationFrame(syncNav); // odczyt szerokości w klatce, nie w zadaniu startowym (T-045)
    }
  });

  /* ---------- marquee: podwój zawartość dla płynnej pętli ---------- */
  sekcja('marquee', () => {
    const marquees = $$('[data-marquee]');
    marquees.forEach((row) => {
      $$('li', row).forEach((li, i) => {
        const clone = li.cloneNode(true);
        clone.setAttribute('aria-hidden', 'true');
        if ((i + 1) % 7 === 4) clone.dataset.tone = 'accent';
        else if ((i + 1) % 4 === 2) clone.dataset.tone = 'ink';
        row.appendChild(clone);
      });
    });
    if (marquees.length) {
      const syncMarquee = () => marquees.forEach((row) => {
        const first = row.firstElementChild;
        const clone = row.children[row.children.length >> 1];
        if (first && clone) {
          row.style.setProperty('--marquee-shift', `${first.getBoundingClientRect().left - clone.getBoundingClientRect().left}px`);
        }
      });
      requestAnimationFrame(syncMarquee); // odczyt położeń w klatce, nie w zadaniu startowym (T-045)
      if ('ResizeObserver' in window) {
        const ro = new ResizeObserver(syncMarquee);
        marquees.forEach((row) => ro.observe(row));
      }
      window.addEventListener('resize', () => requestAnimationFrame(syncMarquee));
      if (document.fonts && document.fonts.ready) document.fonts.ready.then(syncMarquee);
    }
  });

  /* ---------- pakiety ---------- */
  sekcja('pakiety', () => {
    const plans = $('[data-plans]');
    if (plans) {
      const tabs = $$('[data-mode]', plans.parentElement).filter((el) => el.matches('button'));
      // Wzorzec ARIA tabs (#125): jedna zakładka w kolejności Tab (roving tabindex), strzałki, Home i End
      // przełączają i przenoszą fokus; panel wskazuje aktywną zakładkę przez aria-labelledby.
      const wybierz = (tab, fokus) => {
        tabs.forEach((t) => {
          const aktywna = t === tab;
          t.setAttribute('aria-selected', String(aktywna));
          t.tabIndex = aktywna ? 0 : -1;
        });
        plans.dataset.mode = tab.dataset.mode;
        if (tab.id) plans.setAttribute('aria-labelledby', tab.id);
        if (fokus) tab.focus();
      };
      tabs.forEach((tab, i) => {
        tab.addEventListener('click', () => wybierz(tab, false));
        tab.addEventListener('keydown', (e) => {
          if (e.altKey || e.ctrlKey || e.metaKey) return; // np. Alt+strzałka = wstecz w przeglądarce
          const cel = { ArrowRight: i + 1, ArrowLeft: i - 1, Home: 0, End: tabs.length - 1 }[e.key];
          if (cel === undefined) return;
          e.preventDefault();
          wybierz(tabs[(cel + tabs.length) % tabs.length], true);
        });
      });
    }
  });

  /* ---------- FAQ ---------- */
  sekcja('FAQ', () => {
    $$('[data-faq] .qa').forEach((qa) => {
      const btn = $('button', qa);
      if (!btn) return;
      btn.addEventListener('click', () => {
        const open = !qa.classList.contains('is-open');
        qa.classList.toggle('is-open', open);
        btn.setAttribute('aria-expanded', String(open));
      });
    });
  });

  /* ---------- kopiowanie adresu kontaktowego ---------- */
  sekcja('kopiowanie adresu', () => {
    $$('[data-copy]').forEach((btn) => {
      const msg = $('[data-copy-msg]', btn.parentElement);
      btn.addEventListener('click', async () => {
        let done = false;
        try { await navigator.clipboard.writeText(btn.dataset.copy); done = true; } catch (err) { /* schowek niedostępny */ }
        if (msg) msg.textContent = done ? ' Skopiowano.' : ` Adres: ${btn.dataset.copy}`;
      });
    });
  });
})();

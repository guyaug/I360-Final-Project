/* Park It Right — shared script
   1. Menu button on phones
   2. "All steps" list open on wide screens, collapsed on phones
   3. Checklists that remember ticked boxes (saved in this browser only)
   4. Fuel stabilizer calculator
   5. Print button */
{
  // Saved data can be missing or blocked; never let that break the page.
  const store = {
    get(key) { try { return JSON.parse(localStorage.getItem(key)); } catch (e) { return null; } },
    set(key, val) { try { localStorage.setItem(key, JSON.stringify(val)); } catch (e) { /* ignore */ } }
  };

  // 1. Menu button
  const menuBtn = document.querySelector('.menu-btn');
  const nav = document.getElementById('site-nav');
  if (menuBtn && nav) {
    menuBtn.addEventListener('click', () => {
      const open = menuBtn.getAttribute('aria-expanded') === 'true';
      menuBtn.setAttribute('aria-expanded', String(!open));
      nav.classList.toggle('open', !open);
    });
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && nav.classList.contains('open')) {
        nav.classList.remove('open');
        menuBtn.setAttribute('aria-expanded', 'false');
        menuBtn.focus();
      }
    });
  }

  // 2. All-steps list
  const allSteps = document.querySelector('.all-steps');
  if (allSteps && window.matchMedia) {
    const wide = window.matchMedia('(min-width: 761px)');
    const setOpen = () => { allSteps.open = wide.matches; };
    setOpen();
    if (wide.addEventListener) wide.addEventListener('change', setOpen);
  }

  // 3. Checklists
  document.querySelectorAll('[data-save]').forEach((list) => {
    const key = 'pir-' + list.dataset.save;
    let saved = store.get(key) || {};
    const boxes = Array.from(list.querySelectorAll('input[type=checkbox]'));
    const fields = Array.from(list.querySelectorAll('.log input, .log textarea'));
    const progress = list.querySelector('.progress');
    const bar = list.querySelector('.bar i');

    const render = () => {
      boxes.forEach((b) => { b.checked = !!saved[b.id]; });
      fields.forEach((f) => { f.value = saved[f.id] || ''; });
      const done = boxes.filter((b) => b.checked).length;
      if (progress) progress.textContent = done + ' of ' + boxes.length + ' done';
      if (bar) bar.style.width = (boxes.length ? (done / boxes.length) * 100 : 0) + '%';
    };
    boxes.forEach((b) => b.addEventListener('change', () => {
      saved[b.id] = b.checked; store.set(key, saved); render();
    }));
    fields.forEach((f) => f.addEventListener('input', () => {
      saved[f.id] = f.value; store.set(key, saved);
    }));

    const clearBtn = list.querySelector('.clear');
    if (clearBtn) {
      let undo = null;
      let timer = null;
      clearBtn.addEventListener('click', () => {
        if (undo) {               // second click within 6 s = undo
          saved = undo; undo = null; clearTimeout(timer);
          clearBtn.textContent = 'Clear all';
        } else {
          undo = saved; saved = {};
          clearBtn.textContent = 'Undo clear';
          timer = setTimeout(() => { undo = null; clearBtn.textContent = 'Clear all'; }, 6000);
        }
        store.set(key, saved);
        render();
      });
    }
    render();
  });

  // 4. Stabilizer calculator
  const calc = document.getElementById('calc');
  if (calc) {
    const tank = document.getElementById('tank');
    const unit = document.getElementById('unit');
    const ozPer = document.getElementById('oz-per');
    const galPer = document.getElementById('gal-per');
    const out = document.getElementById('calc-out');
    const saved = store.get('pir-calc');
    if (saved) {
      tank.value = saved.tank; unit.value = saved.unit;
      ozPer.value = saved.ozPer; galPer.value = saved.galPer;
    }
    const run = () => {
      const t = parseFloat(tank.value);
      const o = parseFloat(ozPer.value);
      const g = parseFloat(galPer.value);
      store.set('pir-calc', { tank: tank.value, unit: unit.value, ozPer: ozPer.value, galPer: galPer.value });
      if (!(t > 0) || !(o > 0) || !(g > 0)) {
        out.innerHTML = '<span>Enter your tank size and the ratio printed on your bottle.</span>';
        return;
      }
      const gallons = unit.value === 'L' ? t / 3.785 : t;
      const oz = gallons * (o / g);
      const ml = oz * 29.57;
      out.innerHTML =
        '<span>Add about</span><b>' + oz.toFixed(1) + ' fl oz</b>' +
        '<span class="mono">= ' + Math.round(ml) + ' mL for ' + t + ' ' + (unit.value === 'L' ? 'L' : 'gal') + ' of fuel</span>';
    };
    calc.addEventListener('input', run);
    calc.addEventListener('submit', (e) => e.preventDefault());
    run();
  }

  // 5. Print
  document.querySelectorAll('.print-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      try { window.print(); } catch (e) { /* some previews block printing */ }
    });
  });
}

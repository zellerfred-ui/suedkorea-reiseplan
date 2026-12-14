/* ==========================================================================
   Südkorea Reiseführer 2026/27 — Interaktive Helfer
   - Tag-Schnellauswahl
   - Etappen-Filter auf der Übersichtsseite
   - Interaktive Checkliste mit localStorage
   - KRW <-> EUR Schnellrechner
   - Barrierefreiheits-Fokusmodus & Druckfunktion
   ========================================================================== */

(function () {
  'use strict';

  const KRW_PER_EUR = 1500; // Richtwert: 1.500 KRW ≈ 1,00 €
  const CHECKLIST_KEY = 'sk2026_checklist_v1';
  const ACCESS_FOCUS_KEY = 'sk2026_access_focus';

  /* 1. Tag-Schnellauswahl im Header */
  const dayJump = document.getElementById('day-jump');
  if (dayJump) {
    dayJump.addEventListener('change', function () {
      if (this.value) {
        window.location.href = this.value;
      }
    });
  }

  /* 2. Druckbutton */
  document.querySelectorAll('[data-print]').forEach(function (btn) {
    btn.addEventListener('click', function () {
      window.print();
    });
  });

  /* 3. Barrierefreiheits-Fokusmodus */
  const accessToggle = document.getElementById('access-focus-toggle');
  if (accessToggle) {
    const saved = localStorage.getItem(ACCESS_FOCUS_KEY) === '1';
    if (saved) {
      document.body.classList.add('access-focus');
      accessToggle.classList.add('is-active');
      accessToggle.setAttribute('aria-pressed', 'true');
    }
    accessToggle.addEventListener('click', function () {
      const active = document.body.classList.toggle('access-focus');
      accessToggle.classList.toggle('is-active', active);
      accessToggle.setAttribute('aria-pressed', String(active));
      localStorage.setItem(ACCESS_FOCUS_KEY, active ? '1' : '0');
    });
  }

  /* 4. Etappen-Filter auf der Übersichtsseite */
  const filterBtns = document.querySelectorAll('[data-filter]');
  const dayCards = document.querySelectorAll('[data-stage]');
  if (filterBtns.length && dayCards.length) {
    filterBtns.forEach(function (btn) {
      btn.addEventListener('click', function () {
        const filter = this.getAttribute('data-filter');
        filterBtns.forEach(function (b) {
          b.classList.toggle('is-active', b === btn);
          b.setAttribute('aria-pressed', String(b === btn));
        });
        dayCards.forEach(function (card) {
          const stage = card.getAttribute('data-stage');
          const show = filter === 'all' || stage === filter;
          card.classList.toggle('is-hidden', !show);
        });
      });
    });
  }

  /* 5. Interaktive Checkliste mit localStorage */
  const checklistItems = document.querySelectorAll('[data-check-id]');
  const progressText = document.getElementById('checklist-progress-text');
  const resetBtn = document.getElementById('checklist-reset');

  if (checklistItems.length) {
    let savedState = {};
    try {
      savedState = JSON.parse(localStorage.getItem(CHECKLIST_KEY) || '{}');
    } catch (e) {
      savedState = {};
    }

    function updateProgress() {
      const total = checklistItems.length;
      let done = 0;
      checklistItems.forEach(function (cb) {
        const item = cb.closest('.checklist__item');
        if (cb.checked) {
          done++;
          if (item) item.classList.add('is-checked');
        } else if (item) {
          item.classList.remove('is-checked');
        }
      });
      if (progressText) {
        progressText.textContent = done + ' von ' + total + ' erledigt';
      }
    }

    checklistItems.forEach(function (cb) {
      const id = cb.getAttribute('data-check-id');
      if (savedState[id]) {
        cb.checked = true;
      }
      cb.addEventListener('change', function () {
        savedState[id] = cb.checked;
        localStorage.setItem(CHECKLIST_KEY, JSON.stringify(savedState));
        updateProgress();
      });
    });

    if (resetBtn) {
      resetBtn.addEventListener('click', function () {
        savedState = {};
        localStorage.removeItem(CHECKLIST_KEY);
        checklistItems.forEach(function (cb) {
          cb.checked = false;
        });
        updateProgress();
      });
    }

    updateProgress();
  }

  /* 6. KRW <-> EUR Schnellrechner */
  const krwInput = document.getElementById('krw-input');
  const eurInput = document.getElementById('eur-input');
  if (krwInput && eurInput) {
    function fromKrw(val) {
      const n = parseFloat(val);
      if (isNaN(n)) {
        eurInput.value = '';
        return;
      }
      eurInput.value = (n / KRW_PER_EUR).toFixed(2);
    }

    function fromEur(val) {
      const n = parseFloat(val);
      if (isNaN(n)) {
        krwInput.value = '';
        return;
      }
      krwInput.value = Math.round(n * KRW_PER_EUR);
    }

    krwInput.addEventListener('input', function () {
      fromKrw(this.value);
    });

    eurInput.addEventListener('input', function () {
      fromEur(this.value);
    });

    document.querySelectorAll('[data-krw-preset]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        const val = this.getAttribute('data-krw-preset');
        krwInput.value = val;
        fromKrw(val);
      });
    });

    // Initialwert setzen
    krwInput.value = '15000';
    fromKrw('15000');
  }
})();

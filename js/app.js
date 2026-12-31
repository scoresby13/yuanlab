// ===== ANIMATED COUNTER =====
function animateCounter(element, target, suffix = '', duration = 1600) {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    element.textContent = target.toLocaleString() + suffix;
    return;
  }
  const startTime = performance.now();

  function update(currentTime) {
    const elapsed = currentTime - startTime;
    const progress = Math.min(elapsed / duration, 1);
    const eased = 1 - Math.pow(1 - progress, 3);
    const current = Math.round(target * eased);
    element.textContent = current.toLocaleString() + suffix;
    if (progress < 1) requestAnimationFrame(update);
  }

  requestAnimationFrame(update);
}

// ===== QR CODE REVEAL =====
function initQRReveals() {
  document.querySelectorAll('[data-toggle-qr]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const cardId = btn.getAttribute('data-toggle-qr');
      const card = document.getElementById(cardId);
      if (!card) return;
      const qrSection = card.querySelector('.qr-section');
      const isRevealed = !qrSection.hidden;

      if (isRevealed) {
        qrSection.hidden = true;
        btn.setAttribute('aria-expanded', 'false');
        btn.innerHTML = '<span class="icon" aria-hidden="true">🔍</span> Click to Reveal QR Code';
      } else {
        qrSection.hidden = false;
        btn.setAttribute('aria-expanded', 'true');
        btn.innerHTML = '<span class="icon" aria-hidden="true">✕</span> Hide QR Code';
      }
    });
  });
}

// ===== FULLSCREEN QR MODAL (<dialog> + closedby fallback) =====
function initQRModal() {
  const dialog = document.getElementById('qr-modal');
  if (!dialog) return;

  const modalImg = document.getElementById('qr-modal-img');
  const modalTitle = document.getElementById('qr-modal-title');
  const modalSubtitle = document.getElementById('qr-modal-subtitle');
  const modalDownload = document.getElementById('qr-modal-download');
  const closeBtn = document.getElementById('qr-modal-close');
  const doneBtn = document.getElementById('qr-modal-done');

  document.querySelectorAll('[data-zoom-qr]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const src = btn.getAttribute('data-zoom-qr');
      const title = btn.getAttribute('data-zoom-title') || 'Payment QR Code';
      const subtitle = btn.getAttribute('data-zoom-subtitle') || '';

      modalImg.src = src;
      modalImg.alt = title;
      modalTitle.textContent = title;
      modalSubtitle.textContent = subtitle;
      modalDownload.href = src;
      modalDownload.setAttribute('download', src.split('/').pop() || 'yuanlab-qr.jpg');

      dialog.showModal();
    });
  });

  closeBtn?.addEventListener('click', () => dialog.close());
  doneBtn?.addEventListener('click', () => dialog.close());

  // Fallback for browsers without native closedby="any" support (e.g., Safari)
  if (!('closedBy' in HTMLDialogElement.prototype)) {
    dialog.addEventListener('click', (event) => {
      if (event.target !== dialog) return;
      const rect = dialog.getBoundingClientRect();
      const isDialogContent =
        rect.top <= event.clientY &&
        event.clientY <= rect.top + rect.height &&
        rect.left <= event.clientX &&
        event.clientX <= rect.left + rect.width;
      if (isDialogContent) return;
      dialog.close();
    });
  }
}

// ===== FOREIGN CARD 3% FEE CALCULATOR =====
const INDICATIVE_RATES = {
  USD: { symbol: '$', rate: 0.138, decimals: 2 },
  EUR: { symbol: '€', rate: 0.128, decimals: 2 },
  GBP: { symbol: '£', rate: 0.109, decimals: 2 },
  AUD: { symbol: 'A$', rate: 0.214, decimals: 2 },
  SGD: { symbol: 'S$', rate: 0.186, decimals: 2 },
  JPY: { symbol: '¥', rate: 21.2, decimals: 0 },
  KRW: { symbol: '₩', rate: 192, decimals: 0 },
  MYR: { symbol: 'RM', rate: 0.615, decimals: 2 }
};

function initFeeCalculator() {
  const cnyInput = document.getElementById('calc-cny');
  const currencySelect = document.getElementById('calc-currency');
  const baseEl = document.getElementById('calc-base');
  const feeEl = document.getElementById('calc-fee');
  const totalEl = document.getElementById('calc-total');
  const tipEl = document.getElementById('calc-tip');
  const presetBtns = document.querySelectorAll('[data-preset]');

  if (!cnyInput || !currencySelect) return;

  function formatMoney(amount, currencyCode) {
    const info = INDICATIVE_RATES[currencyCode] || INDICATIVE_RATES.USD;
    return info.symbol + amount.toLocaleString('en-US', {
      minimumFractionDigits: info.decimals,
      maximumFractionDigits: info.decimals
    });
  }

  function updateCalc() {
    const cny = Math.max(0, parseFloat(cnyInput.value) || 0);
    const code = currencySelect.value;
    const info = INDICATIVE_RATES[code] || INDICATIVE_RATES.USD;

    const baseConverted = cny * info.rate;
    const hasFee = cny > 200;
    const feeCny = hasFee ? cny * 0.03 : 0;
    const totalConverted = (cny + feeCny) * info.rate;

    baseEl.textContent = `¥${cny.toLocaleString('en-US', { maximumFractionDigits: 2 })} (~${formatMoney(baseConverted, code)})`;

    if (hasFee) {
      feeEl.textContent = `+¥${feeCny.toFixed(2)} (3% ≈ ${formatMoney(feeCny * info.rate, code)})`;
      feeEl.className = 'fee-applied';
      tipEl.textContent = `Above ¥200 — a 3% international card fee applies (+¥${feeCny.toFixed(2)}). For bills slightly above ¥200, ask the merchant if you can split into payments of ¥200 or less.`;
    } else {
      feeEl.textContent = '¥0 (0% Fee-Free)';
      feeEl.className = 'fee-free';
      tipEl.textContent = 'Up to ¥200 — no 3% Alipay/WeChat platform fee applies! (Your own bank’s FX rate may still apply.)';
    }

    totalEl.textContent = formatMoney(totalConverted, code);

    presetBtns.forEach((btn) => {
      btn.classList.toggle('active', Number(btn.dataset.preset) === cny);
    });
  }

  cnyInput.addEventListener('input', updateCalc);
  currencySelect.addEventListener('change', updateCalc);

  presetBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      cnyInput.value = btn.dataset.preset;
      updateCalc();
    });
  });

  updateCalc();
}

// ===== PRE-TRIP READINESS CHECKLIST =====
const CHECKLIST_KEY = 'yuanlab_checklist_v1';

function initChecklist() {
  const checkboxes = document.querySelectorAll('#checklist-items input[type="checkbox"]');
  const progress = document.getElementById('checklist-progress');
  const countBadge = document.getElementById('checklist-count');
  const doneBanner = document.getElementById('checklist-done');
  const resetBtn = document.getElementById('reset-checklist');

  if (!checkboxes.length) return;

  function loadState() {
    try {
      return JSON.parse(localStorage.getItem(CHECKLIST_KEY) || '{}');
    } catch {
      return {};
    }
  }

  function saveState() {
    const state = {};
    checkboxes.forEach((cb) => {
      state[cb.dataset.check] = cb.checked;
    });
    try {
      localStorage.setItem(CHECKLIST_KEY, JSON.stringify(state));
    } catch {
      // Ignore storage quota / privacy mode errors
    }
  }

  function syncUI() {
    const total = checkboxes.length;
    const checked = Array.from(checkboxes).filter((cb) => cb.checked).length;
    if (progress) {
      progress.max = total;
      progress.value = checked;
      progress.textContent = `${Math.round((checked / total) * 100)}%`;
    }
    if (countBadge) {
      countBadge.textContent = `${checked} / ${total} Ready`;
    }
    if (doneBanner) {
      doneBanner.hidden = checked < total;
    }
  }

  const saved = loadState();
  checkboxes.forEach((cb) => {
    if (saved[cb.dataset.check]) cb.checked = true;
    cb.addEventListener('change', () => {
      saveState();
      syncUI();
    });
  });

  resetBtn?.addEventListener('click', () => {
    checkboxes.forEach((cb) => {
      cb.checked = false;
    });
    saveState();
    syncUI();
  });

  syncUI();
}

// ===== SCROLL ANIMATIONS =====
function handleScrollAnimations() {
  const elements = document.querySelectorAll('.fade-in');
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches || !('IntersectionObserver' in window)) {
    elements.forEach((el) => el.classList.add('visible'));
    return;
  }

  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.08, rootMargin: '0px 0px -30px 0px' });

  elements.forEach((el) => observer.observe(el));
}

// ===== NAV SCROLL EFFECT =====
function handleNavScroll() {
  const nav = document.querySelector('.nav');
  if (!nav) return;
  window.addEventListener('scroll', () => {
    nav.classList.toggle('scrolled', window.scrollY > 50);
  }, { passive: true });
}

// ===== MOBILE MENU =====
function initMobileMenu() {
  const btn = document.querySelector('.mobile-menu-btn');
  const links = document.querySelector('.nav-links');
  if (!btn || !links) return;

  btn.addEventListener('click', () => {
    const isOpen = links.classList.toggle('open');
    btn.setAttribute('aria-expanded', String(isOpen));
    btn.textContent = isOpen ? '✕' : '☰';
  });
}

// ===== MESSAGE BOARD (Local Storage) =====
const MESSAGES_KEY = 'chinapay_messages';

function getMessages() {
  try {
    return JSON.parse(localStorage.getItem(MESSAGES_KEY) || '[]');
  } catch {
    return [];
  }
}

function saveMessage(name, country, text) {
  const messages = getMessages();
  messages.unshift({
    id: Date.now(),
    name: name || 'Anonymous Traveler',
    country: country && country !== 'OTHER' ? country : '🌍',
    text,
    time: new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })
  });
  if (messages.length > 50) messages.length = 50;
  try {
    localStorage.setItem(MESSAGES_KEY, JSON.stringify(messages));
  } catch {
    // Ignore storage errors
  }
  return messages;
}

function renderMessages() {
  const list = document.getElementById('messages-list');
  if (!list) return;
  const messages = getMessages();

  const displayMessages = messages.length > 0 ? messages : [
    { name: 'Sarah M.', country: 'US', text: 'Saved me so much stress before Beijing! My Alipay personal QR failed with my credit card, but the Business QR worked immediately. Knowing about the ¥200 fee-free rule helped a ton too.', time: 'Dec 18, 2026' },
    { name: 'James T.', country: 'GB', text: 'Tested on my phone using Save QR -> Alipay Scan -> Album. Smooth experience and ready for Shanghai next week.', time: 'Dec 12, 2026' },
    { name: 'Yuki S.', country: 'JP', text: 'WeChat Pay worked on the first try and Alipay Business worked right after approving my bank’s 3DS notification. Glad I tested at home!', time: 'Nov 29, 2026' },
    { name: 'Hans W.', country: 'DE', text: 'Tip: Amap English mode + DiDi inside Alipay Mini Programs meant I barely had to install anything else for Guangzhou.', time: 'Nov 15, 2026' }
  ];

  list.innerHTML = displayMessages.map((msg) => {
    const avatar = escapeHtml(msg.country || msg.name.charAt(0).toUpperCase());
    return `
      <div class="message-item">
        <div class="message-meta">
          <div class="message-avatar">${avatar}</div>
          <span class="message-name">${escapeHtml(msg.name)}</span>
          <span class="message-time">${escapeHtml(msg.time)}</span>
        </div>
        <div class="message-text">${escapeHtml(msg.text)}</div>
      </div>
    `;
  }).join('');
}

function escapeHtml(str) {
  const div = document.createElement('div');
  div.textContent = String(str);
  return div.innerHTML;
}

function handleMessageSubmit(e) {
  e.preventDefault();
  const name = document.getElementById('msg-name').value.trim();
  const country = document.getElementById('msg-country').value.trim();
  const text = document.getElementById('msg-text').value.trim();

  if (!text) return;

  saveMessage(name, country, text);
  renderMessages();

  e.target.reset();

  const btn = e.target.querySelector('.submit-btn');
  const original = btn.textContent;
  btn.textContent = '✓ Posted!';
  btn.style.background = 'linear-gradient(135deg, #07c160, #2dd573)';
  setTimeout(() => {
    btn.textContent = original;
    btn.style.background = '';
  }, 2000);
}

// ===== SMOOTH SCROLL FOR NAV LINKS =====
function initSmoothScroll() {
  document.querySelectorAll('a[href^="#"]').forEach((anchor) => {
    anchor.addEventListener('click', function (e) {
      const href = this.getAttribute('href');
      if (!href || href === '#') return;
      const target = document.querySelector(href);
      if (target) {
        e.preventDefault();
        target.scrollIntoView({ behavior: 'smooth', block: 'start' });
        const navLinks = document.querySelector('.nav-links');
        const menuBtn = document.querySelector('.mobile-menu-btn');
        if (navLinks?.classList.contains('open')) {
          navLinks.classList.remove('open');
          if (menuBtn) {
            menuBtn.setAttribute('aria-expanded', 'false');
            menuBtn.textContent = '☰';
          }
        }
      }
    });
  });
}

// ===== INIT =====
document.addEventListener('DOMContentLoaded', () => {
  const yearEl = document.getElementById('footer-year');
  if (yearEl) {
    const year = new Date().getFullYear();
    yearEl.textContent = year > 2026 ? `2026–${year}` : '2026';
  }

  document.querySelectorAll('[data-count]').forEach((el) => {
    const target = parseInt(el.dataset.count, 10);
    const suffix = el.dataset.suffix ?? '';
    animateCounter(el, target, suffix);
  });

  initQRReveals();
  initQRModal();
  initFeeCalculator();
  initChecklist();
  handleScrollAnimations();
  handleNavScroll();
  initMobileMenu();
  initSmoothScroll();
  renderMessages();

  const form = document.getElementById('message-form');
  if (form) form.addEventListener('submit', handleMessageSubmit);
});

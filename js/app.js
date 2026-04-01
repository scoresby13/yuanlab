// ===== ANIMATED COUNTER =====
function animateCounter(element, target, duration = 2000) {
  let start = 0;
  const startTime = performance.now();

  function update(currentTime) {
    const elapsed = currentTime - startTime;
    const progress = Math.min(elapsed / duration, 1);
    // Ease-out cubic
    const eased = 1 - Math.pow(1 - progress, 3);
    const current = Math.round(start + (target - start) * eased);
    element.textContent = current.toLocaleString() + '+';
    if (progress < 1) requestAnimationFrame(update);
  }

  requestAnimationFrame(update);
}

// ===== QR CODE REVEAL =====
function toggleQR(cardId) {
  const card = document.getElementById(cardId);
  const qrSection = card.querySelector('.qr-section');
  const btn = card.querySelector('.reveal-btn');

  if (qrSection.classList.contains('visible')) {
    qrSection.classList.remove('visible');
    btn.innerHTML = '<span class="icon">🔍</span> Click to Reveal QR Code';
  } else {
    qrSection.classList.add('visible');
    btn.innerHTML = '<span class="icon">✕</span> Hide QR Code';
  }
}

// ===== ACCORDION =====
function toggleAccordion(btn) {
  const content = btn.nextElementSibling;
  const isOpen = btn.classList.contains('active');

  // Close all accordions in this card
  const card = btn.closest('.test-card');
  card.querySelectorAll('.accordion-btn.active').forEach(activeBtn => {
    activeBtn.classList.remove('active');
    activeBtn.nextElementSibling.style.maxHeight = null;
  });

  if (!isOpen) {
    btn.classList.add('active');
    content.style.maxHeight = content.scrollHeight + 'px';
  }
}

// ===== SCROLL ANIMATIONS =====
function handleScrollAnimations() {
  const elements = document.querySelectorAll('.fade-in');
  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.1, rootMargin: '0px 0px -40px 0px' });

  elements.forEach(el => observer.observe(el));
}

// ===== NAV SCROLL EFFECT =====
function handleNavScroll() {
  const nav = document.querySelector('.nav');
  window.addEventListener('scroll', () => {
    if (window.scrollY > 50) {
      nav.classList.add('scrolled');
    } else {
      nav.classList.remove('scrolled');
    }
  });
}

// ===== MOBILE MENU =====
function initMobileMenu() {
  const btn = document.querySelector('.mobile-menu-btn');
  const links = document.querySelector('.nav-links');
  if (btn) {
    btn.addEventListener('click', () => {
      links.classList.toggle('open');
      btn.textContent = links.classList.contains('open') ? '✕' : '☰';
    });
  }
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
    name: name || 'Anonymous',
    country: country || '🌍',
    text,
    time: new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })
  });
  // Keep last 50
  if (messages.length > 50) messages.length = 50;
  localStorage.setItem(MESSAGES_KEY, JSON.stringify(messages));
  return messages;
}

function renderMessages() {
  const list = document.getElementById('messages-list');
  const messages = getMessages();

  // Add some defaults if empty
  const displayMessages = messages.length > 0 ? messages : [
    { name: 'Sarah M.', country: '🇺🇸', text: 'This saved me so much stress before my Beijing trip! My Alipay individual QR failed but business worked perfectly. Ended up linking a debit card and everything was smooth.', time: 'Mar 20, 2026' },
    { name: 'James T.', country: '🇬🇧', text: 'Great service! Tested both apps and now I feel confident about my Shanghai trip next week. The troubleshooting tips were really helpful.', time: 'Mar 18, 2026' },
    { name: 'Yuki S.', country: '🇯🇵', text: 'WeChat Pay worked on the first try but Alipay needed some extra setup. Glad I tested before flying!', time: 'Mar 15, 2026' },
    { name: 'Hans W.', country: '🇩🇪', text: 'Excellent idea for a website. Tested everything and ready for my Guangzhou business trip.', time: 'Mar 12, 2026' },
    { name: 'Maria L.', country: '🇧🇷', text: 'My credit card didn\'t work for individual QR codes but business ones were fine. The tips about carrying some cash were super helpful!', time: 'Mar 10, 2026' }
  ];

  list.innerHTML = displayMessages.map(msg => `
    <div class="message-item">
      <div class="message-meta">
        <div class="message-avatar">${msg.country || msg.name.charAt(0)}</div>
        <span class="message-name">${escapeHtml(msg.name)}</span>
        <span class="message-time">${msg.time}</span>
      </div>
      <div class="message-text">${escapeHtml(msg.text)}</div>
    </div>
  `).join('');
}

function escapeHtml(str) {
  const div = document.createElement('div');
  div.textContent = str;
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

  // Reset form
  e.target.reset();

  // Show success feedback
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
  document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function(e) {
      e.preventDefault();
      const target = document.querySelector(this.getAttribute('href'));
      if (target) {
        target.scrollIntoView({ behavior: 'smooth', block: 'start' });
        // Close mobile menu
        document.querySelector('.nav-links')?.classList.remove('open');
      }
    });
  });
}

// ===== INIT =====
document.addEventListener('DOMContentLoaded', () => {
  // Animate counters
  document.querySelectorAll('[data-count]').forEach(el => {
    const target = parseInt(el.dataset.count);
    animateCounter(el, target);
  });

  // Init features
  handleScrollAnimations();
  handleNavScroll();
  initMobileMenu();
  initSmoothScroll();
  renderMessages();

  // Message form
  const form = document.getElementById('message-form');
  if (form) form.addEventListener('submit', handleMessageSubmit);
});

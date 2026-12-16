const header = document.querySelector('[data-header]');
const menuButton = document.querySelector('[data-menu-button]');
const mobileMenu = document.querySelector('[data-mobile-menu]');
const demoModal = document.querySelector('#demo-modal');
const demoForm = document.querySelector('[data-demo-form]');
const demoSuccess = document.querySelector('[data-form-success]');
const demoStatus = document.querySelector('[data-form-status]');
const demoResultTitle = document.querySelector('[data-result-title]');
const demoResultBody = document.querySelector('[data-result-body]');
const submitButton = demoForm.querySelector('[type="submit"]');
const localPreview = location.protocol === 'file:' ||
  ['localhost', '127.0.0.1', '[::1]'].includes(location.hostname);
let submitting = false;
const heroDemoCta = document.querySelector('[data-hero-demo-cta]');

// Place your Google Apps Script Web App URL here (ends with /exec)
const APPS_SCRIPT_URL = 'https://script.google.com/macros/s/AKfycbycEFlRmunVb5N-lv3T85v4hFmq-4szdtgchzFDQWOM1szgiHApBcNhuQekI7PfuAo8-A/exec';

document.documentElement.classList.add('js');
document.querySelector('[data-year]').textContent = new Date().getFullYear();

function syncHeaderState() {
  header.classList.toggle('scrolled', window.scrollY > 20);

  if (!heroDemoCta) return;

  const heroDemoBottom = heroDemoCta.getBoundingClientRect().bottom;
  const revealOffset = header.offsetHeight + 12;
  header.classList.toggle('demo-cta-visible', heroDemoBottom <= revealOffset);
}

syncHeaderState();

window.addEventListener('scroll', syncHeaderState, { passive: true });
window.addEventListener('resize', syncHeaderState);

function closeMenu() {
  menuButton.setAttribute('aria-expanded', 'false');
  menuButton.setAttribute('aria-label', 'Open menu');
  mobileMenu.classList.remove('open');
}

menuButton.addEventListener('click', () => {
  const isOpen = menuButton.getAttribute('aria-expanded') === 'true';
  menuButton.setAttribute('aria-expanded', String(!isOpen));
  menuButton.setAttribute('aria-label', isOpen ? 'Open menu' : 'Close menu');
  mobileMenu.classList.toggle('open', !isOpen);
});

mobileMenu.querySelectorAll('a').forEach((link) => link.addEventListener('click', closeMenu));

function openDemoForm(event) {
  event.preventDefault();
  closeMenu();

  if (typeof demoModal.showModal === 'function') {
    demoModal.showModal();
    document.body.classList.add('modal-open');
    (demoForm.hidden ? demoResultTitle : demoForm.querySelector('input')).focus();
  } else {
    window.location.href = 'https://docs.google.com/forms/d/e/1FAIpQLSdk1GZJv_VOZ3ka8zGyh6AkQs2Nb2j9AURSbiq2v8atG0_xgQ/viewform?usp=dialog';
  }
}

function closeDemoForm() {
  demoModal.close();
  document.body.classList.remove('modal-open');
}

document.querySelectorAll('[data-demo-open]').forEach((trigger) => {
  trigger.addEventListener('click', openDemoForm);
});

document.querySelectorAll('[data-demo-close]').forEach((trigger) => {
  trigger.addEventListener('click', closeDemoForm);
});

demoModal.addEventListener('close', () => {
  document.body.classList.remove('modal-open');
});

demoModal.addEventListener('click', (event) => {
  if (event.target === demoModal) closeDemoForm();
});

function showDemoResult(title, message) {
  demoResultTitle.textContent = title;
  demoResultBody.textContent = message;
  demoStatus.textContent = '';
  demoForm.hidden = true;
  demoSuccess.hidden = false;
  demoForm.reset();
  if (demoModal.open) demoResultTitle.focus();
}

demoForm.addEventListener('submit', async (event) => {
  event.preventDefault();
  if (submitting || demoForm.hidden) return;
  if (!demoForm.reportValidity()) return;

  if (localPreview) {
    showDemoResult('Local preview complete', 'No request was sent or saved.');
    return;
  }

  if (APPS_SCRIPT_URL === 'YOUR_GOOGLE_APPS_SCRIPT_WEB_APP_URL') {
    demoStatus.textContent = 'The demo form is not configured. No request was sent.';
    return;
  }

  const params = new URLSearchParams();
  const missedCalls = [];
  for (const [key, value] of new FormData(demoForm)) {
    if (key === 'missed_calls') missedCalls.push(value);
    else params.append(key, value);
  }
  params.set('missed_calls', missedCalls.join(', '));

  submitting = true;
  submitButton.disabled = true;
  demoStatus.textContent = 'Sending your demo request…';
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 15000);
  try {
    const response = await fetch(APPS_SCRIPT_URL, {
      method: 'POST',
      body: params,
      mode: 'no-cors',
      signal: controller.signal
    });
    if (response.type !== 'opaque' && !response.ok) throw new Error('Request failed');
    showDemoResult(
      'Delivery not confirmed',
      'The browser finished sending the request, but this form cannot verify that it reached the clinic demo team.'
    );
  } catch {
    demoStatus.textContent = 'Could not confirm delivery. Your details are still here. Retrying may send a duplicate if the first request reached the team.';
  } finally {
    clearTimeout(timeout);
    submitting = false;
    submitButton.disabled = false;
  }
});

document.querySelectorAll('.accordion-item button').forEach((button) => {
  button.addEventListener('click', () => {
    const willOpen = button.getAttribute('aria-expanded') !== 'true';
    document.querySelectorAll('.accordion-item button').forEach((other) => {
      other.setAttribute('aria-expanded', 'false');
      other.closest('.accordion-item').querySelector('.accordion-panel').hidden = true;
    });
    if (willOpen) {
      button.setAttribute('aria-expanded', 'true');
      button.closest('.accordion-item').querySelector('.accordion-panel').hidden = false;
    }
  });
});

const revealElements = document.querySelectorAll('.reveal');

if ('IntersectionObserver' in window) {
  const revealObserver = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        revealObserver.unobserve(entry.target);
      }
    });
  }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });

  revealElements.forEach((element) => revealObserver.observe(element));
} else {
  revealElements.forEach((element) => element.classList.add('visible'));
}

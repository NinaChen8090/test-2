const menuToggle = document.querySelector('.menu-toggle');
const mobileMenu = document.querySelector('#mobile-menu');
if (menuToggle && typeof mobileMenu?.showModal === 'function') {
  const mobileViewport = matchMedia('(max-width: 767px)');
  menuToggle.closest('.site-header').classList.add('has-mobile-menu');
  menuToggle.hidden = false;
  menuToggle.addEventListener('click', () => {
    if (!mobileViewport.matches || mobileMenu.open) return;
    mobileMenu.showModal();
    menuToggle.setAttribute('aria-expanded', 'true');
  });
  mobileMenu.querySelector('.menu-close').addEventListener('click', () => mobileMenu.close());
  mobileMenu.addEventListener('close', () => {
    if (!mobileMenu.open) menuToggle.setAttribute('aria-expanded', 'false');
  });
  mobileMenu.addEventListener('click', event => {
    if (event.target.closest('a') && !event.ctrlKey && !event.metaKey && !event.shiftKey && !event.altKey) {
      mobileMenu.close();
    }
  });
  mobileViewport.addEventListener('change', event => {
    if (!event.matches && mobileMenu.open) mobileMenu.close();
  });
}

const projectDropdowns = document.querySelectorAll('.project-dropdown');
if (projectDropdowns.length) {
  document.addEventListener('click', event => {
    for (const dropdown of projectDropdowns) {
      if (!dropdown.contains(event.target) || event.target.closest('a')) dropdown.open = false;
    }
  });
  document.addEventListener('keydown', event => {
    if (event.key !== 'Escape') return;
    const dropdown = event.target.closest('.project-dropdown[open]');
    if (!dropdown) return;
    event.preventDefault();
    dropdown.open = false;
    dropdown.querySelector('summary').focus();
  });
}

const backToTop = document.querySelector('.back-to-top');
if (backToTop) {
  const mobileViewport = matchMedia('(max-width: 767px)');
  const updateVisibility = () => {
    backToTop.hidden = !mobileViewport.matches || window.scrollY < 300;
  };
  window.addEventListener('scroll', updateVisibility, { passive: true });
  window.addEventListener('pageshow', updateVisibility);
  mobileViewport.addEventListener('change', updateVisibility);
  backToTop.addEventListener('click', () => {
    document.querySelector('.site-header .wordmark').focus({ preventScroll: true });
    window.scrollTo({
      top: 0,
      behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth',
    });
  });
  updateVisibility();
}

const copyButton = document.querySelector('#copy-inquiry');
if (copyButton) {
  const sample = document.querySelector('[data-inquiry]');
  const status = document.querySelector('#copy-status');
  const projects = JSON.parse(document.querySelector('#project-titles').textContent);
  const slug = new URLSearchParams(location.search).get('project');
  if (Object.hasOwn(projects, slug)) {
    const project = projects[slug];
    const reference = document.querySelector('#project-reference');
    const link = reference.querySelector('a');
    link.href = project.url;
    link.textContent = project.title;
    reference.hidden = false;
    sample.textContent += `我參考了〈${project.title}〉。`;
  }

  copyButton.hidden = false;
  copyButton.addEventListener('click', () => {
    copyText(sample.textContent, status, '已複製詢問範例', () => {
      const selection = window.getSelection();
      if (!selection) return;
      const range = document.createRange();
      range.selectNodeContents(sample);
      selection.removeAllRanges();
      selection.addRange(range);
    });
  });
}

async function copyText(text, status, success, selectText) {
  try {
    await navigator.clipboard.writeText(text);
    status.textContent = success;
  } catch {
    selectText();
    status.textContent = '可以選取上方文字自行複製';
  }
}

const builder = document.querySelector('form#cooperation-builder');
if (builder) {
  const name = builder.querySelector('#cooperation-name');
  const topic = builder.querySelector('#cooperation-topic');
  const details = builder.querySelector('#cooperation-details');
  const status = builder.querySelector('#cooperation-status');
  const submit = builder.querySelector('button[type="submit"]');
  const disallowedContactCharacters = /[^\x21-\x7e]/g;

  builder.addEventListener('input', event => {
    const field = event.target;
    if (field.id === 'cooperation-phone') {
      field.value = field.value.replace(/[^0-9]/g, '').slice(0, 10);
    } else if (field.id === 'cooperation-line' || field.id === 'cooperation-email') {
      field.value = field.value.replace(disallowedContactCharacters, '');
    }
    field.setCustomValidity('');
    if (!submit.disabled) status.textContent = '';
  });
  builder.addEventListener('submit', async event => {
    event.preventDefault();
    if (submit.disabled) return;

    name.value = name.value.trim();
    name.setCustomValidity(name.value ? '' : '請先填寫如何稱呼。');
    topic.setCustomValidity(topic.value ? '' : '請先選擇屋況或改造需求。');
    const invalid = builder.querySelector(':is(input, select, textarea):invalid');
    if (invalid) {
      status.textContent = invalid.dataset.invalidMessage || invalid.validationMessage;
      invalid.focus();
      return;
    }

    const body = new URLSearchParams(new FormData(builder));
    for (const field of builder.querySelectorAll('.cooperation-contact-fields input')) {
      body.set(field.name, field.value.trim());
    }
    body.set(details.name, details.value.trim());
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 15000);
    submit.disabled = true;
    status.textContent = '正在送出表單…';
    try {
      const response = await fetch(builder.action, {
        method: 'POST',
        mode: 'no-cors',
        credentials: 'omit',
        body,
        signal: controller.signal,
      });
      if (response.type === 'opaque') {
        status.textContent = '已傳送表單，暫無法確認收件。';
      } else if (response.ok) {
        status.textContent = '表單已送出。';
      } else {
        status.textContent = '無法確認送出，請稍後再試或改用上方聯絡方式。';
      }
    } catch {
      status.textContent = '無法確認送出，請稍後再試或改用上方聯絡方式。';
    } finally {
      clearTimeout(timeout);
      submit.disabled = false;
    }
  });
  builder.hidden = false;
}

function openLinkedAnswer() {
  let id;
  try {
    id = decodeURIComponent(location.hash.slice(1));
  } catch {
    return;
  }
  const answer = document.getElementById(id);
  if (answer?.matches('.faq-list details')) answer.open = true;
}
window.addEventListener('hashchange', openLinkedAnswer);
openLinkedAnswer();

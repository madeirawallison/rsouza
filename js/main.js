const header = document.querySelector('.site-header');
const menuToggle = document.querySelector('.menu-toggle');
const nav = document.querySelector('.main-nav');
const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

function updateHeader() {
  header.classList.toggle('scrolled', window.scrollY > 30);
}
updateHeader();
window.addEventListener('scroll', updateHeader, { passive: true });

menuToggle?.addEventListener('click', () => {
  const open = nav.classList.toggle('open');
  menuToggle.setAttribute('aria-expanded', open);
});

document.querySelectorAll('.main-nav a').forEach(link => {
  link.addEventListener('click', () => {
    nav.classList.remove('open');
    menuToggle?.setAttribute('aria-expanded', 'false');
  });
});

// Reveal on scroll (o CSS só esconde .reveal quando <html> tem a classe "js")
const revealEls = document.querySelectorAll('.reveal');
if (reduceMotion || !('IntersectionObserver' in window)) {
  revealEls.forEach(el => el.classList.add('visible'));
} else {
  const revealObserver = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        revealObserver.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12 });

  revealEls.forEach(el => revealObserver.observe(el));
}

// Counter animation: o HTML já traz o número final; a animação só roda com JS e sem movimento reduzido
const counters = document.querySelectorAll('[data-counter]');
if (!reduceMotion && 'IntersectionObserver' in window) {
  const counterObserver = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      const el = entry.target;
      const target = Number(el.dataset.counter || 0);
      const duration = 850;
      const start = performance.now();

      function frame(now) {
        const progress = Math.min((now - start) / duration, 1);
        el.textContent = Math.floor(target * (1 - Math.pow(1 - progress, 3)));
        if (progress < 1) requestAnimationFrame(frame);
        else el.textContent = target;
      }

      requestAnimationFrame(frame);
      counterObserver.unobserve(el);
    });
  }, { threshold: .2 });

  counters.forEach(el => counterObserver.observe(el));
}

// Resource center tabs (padrão ARIA: clique, setas, Home e End)
const tabs = Array.from(document.querySelectorAll('.tab'));
const panels = document.querySelectorAll('.tab-panel');

function selectTab(tab, focus) {
  tabs.forEach(t => {
    t.classList.remove('active');
    t.setAttribute('aria-selected', 'false');
    t.setAttribute('tabindex', '-1');
  });
  panels.forEach(p => {
    p.classList.remove('active');
    p.hidden = true;
  });

  tab.classList.add('active');
  tab.setAttribute('aria-selected', 'true');
  tab.setAttribute('tabindex', '0');
  if (focus) tab.focus();

  const panel = document.getElementById(tab.dataset.tab);
  if (panel) {
    panel.hidden = false;
    panel.classList.add('active');
  }
}

tabs.forEach((tab, index) => {
  tab.addEventListener('click', () => selectTab(tab, false));
  tab.addEventListener('keydown', event => {
    let next = null;
    if (event.key === 'ArrowRight') next = tabs[(index + 1) % tabs.length];
    if (event.key === 'ArrowLeft') next = tabs[(index - 1 + tabs.length) % tabs.length];
    if (event.key === 'Home') next = tabs[0];
    if (event.key === 'End') next = tabs[tabs.length - 1];
    if (next) {
      event.preventDefault();
      selectTab(next, true);
    }
  });
});

// IMPORTANT:
// Configure official links here once you decide which portals should open.
// Until then, the site prevents dead "#" navigation and shows a friendly notice.
const resourceLinks = {
  // "comprovante-inscricao": "https://...",
  // "cnae": "https://...",
  // "simples": "https://...",
  // "situacao-cadastral": "https://...",
  // "irpf-restituicao": "https://...",
  // "cpf": "https://...",
  // "cnd-pf": "https://...",
  // "carne-leao": "https://...",
  // "cnd-federal": "https://...",
  // "cnd-estadual": "https://...",
  // "cnd-municipal": "https://...",
  // "cnd-trabalhista": "https://...",
  // "fgts": "https://...",
  // "e-cac": "https://...",
  // "sefaz-mg": "https://..."
};

document.querySelectorAll('[data-resource]').forEach(link => {
  const key = link.dataset.resource;
  if (resourceLinks[key]) {
    link.href = resourceLinks[key];
    link.target = '_blank';
    link.rel = 'noopener';
  } else {
    link.addEventListener('click', event => {
      event.preventDefault();
      alert('Este atalho está pronto no layout, mas o endereço oficial ainda precisa ser configurado no arquivo js/main.js.');
    });
  }
});

// FAQ accordion: respostas fechadas ficam "hidden" para não serem lidas pelo leitor de tela
document.querySelectorAll('.faq-item button').forEach(button => {
  const item = button.closest('.faq-item');
  const answer = item.querySelector('.faq-answer');
  answer.hidden = !item.classList.contains('open');

  button.addEventListener('click', () => {
    const open = item.classList.toggle('open');
    button.setAttribute('aria-expanded', open);

    if (open) {
      answer.hidden = false;
      void answer.offsetHeight; // força o reflow para a transição partir de 0
      answer.style.maxHeight = answer.scrollHeight + 'px';
    } else {
      answer.style.maxHeight = '0px';
      setTimeout(() => {
        if (!item.classList.contains('open')) answer.hidden = true;
      }, reduceMotion ? 0 : 320);
    }
  });
});

// Footer year
const yearEl = document.getElementById('year');
if (yearEl) yearEl.textContent = new Date().getFullYear();

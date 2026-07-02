// ==========================================================
// Prince College of Engineering — shared interactivity
// ==========================================================

document.addEventListener('DOMContentLoaded', () => {

  /* ---------- mobile nav toggle ---------- */
  const toggle = document.querySelector('.nav-toggle');
  const links = document.querySelector('.nav-links');
  if (toggle && links) {
    toggle.addEventListener('click', () => {
      const open = links.classList.toggle('open');
      toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
    });
    links.querySelectorAll('a').forEach(a => a.addEventListener('click', () => links.classList.remove('open')));
  }

  /* ---------- active nav link based on current file ---------- */
  const current = (location.pathname.split('/').pop() || 'home.html').toLowerCase();
  document.querySelectorAll('.nav-links a').forEach(a => {
    const href = a.getAttribute('href').toLowerCase();
    if (href === current || (current === '' && href === 'home.html')) {
      a.classList.add('active');
    }
  });

  /* ---------- scroll reveal ---------- */
  const revealEls = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window && revealEls.length) {
    const io = new IntersectionObserver((entries) => {
      entries.forEach(e => {
        if (e.isIntersecting) {
          e.target.classList.add('in-view');
          io.unobserve(e.target);
        }
      });
    }, { threshold: 0.15 });
    revealEls.forEach(el => io.observe(el));
  } else {
    revealEls.forEach(el => el.classList.add('in-view'));
  }

  /* ---------- animated counters ---------- */
  const counters = document.querySelectorAll('[data-count]');
  if (counters.length) {
    const animate = (el) => {
      const target = parseInt(el.getAttribute('data-count'), 10);
      const suffix = el.getAttribute('data-suffix') || '';
      const duration = 1200;
      const start = performance.now();
      const step = (now) => {
        const progress = Math.min((now - start) / duration, 1);
        const eased = 1 - Math.pow(1 - progress, 3);
        el.textContent = Math.round(eased * target) + suffix;
        if (progress < 1) requestAnimationFrame(step);
      };
      requestAnimationFrame(step);
    };
    if ('IntersectionObserver' in window) {
      const cio = new IntersectionObserver((entries, obs) => {
        entries.forEach(e => {
          if (e.isIntersecting) { animate(e.target); obs.unobserve(e.target); }
        });
      }, { threshold: 0.4 });
      counters.forEach(c => cio.observe(c));
    } else {
      counters.forEach(animate);
    }
  }

  /* ---------- generic form validation ---------- */
  const forms = document.querySelectorAll('form[data-validate]');
  forms.forEach(form => {
    const successPanel = form.parentElement.querySelector('.success-panel');

    const showError = (field, msg) => {
      const wrap = field.closest('.field');
      if (!wrap) return;
      wrap.classList.add('has-error');
      field.classList.add('invalid');
      const em = wrap.querySelector('.error-msg');
      if (em) em.textContent = msg;
    };
    const clearError = (field) => {
      const wrap = field.closest('.field');
      if (!wrap) return;
      wrap.classList.remove('has-error');
      field.classList.remove('invalid');
    };

    const validators = {
      name: (v) => v.trim().length >= 2 ? '' : 'Please enter your full name.',
      email: (v) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.trim()) ? '' : 'Please enter a valid email address.',
      number: (v) => /^[0-9]{10}$/.test(v.trim()) ? '' : 'Please enter a valid 10-digit phone number.',
      depart: (v) => v.trim().length ? '' : 'Please enter your department.',
      dob: (v) => {
        if (!v) return 'Please select your date of birth.';
        return new Date(v) < new Date() ? '' : 'Date of birth cannot be in the future.';
      },
      address: (v) => v.trim().length >= 5 ? '' : 'Please enter your address.',
      message: (v) => v.trim().length >= 5 ? '' : 'Please enter a message of at least 5 characters.',
    };

    form.querySelectorAll('input, textarea').forEach(field => {
      field.addEventListener('blur', () => {
        const rule = validators[field.name];
        if (!rule) return;
        const msg = rule(field.value);
        msg ? showError(field, msg) : clearError(field);
      });
    });

    form.addEventListener('submit', (e) => {
      e.preventDefault();
      let valid = true;
      form.querySelectorAll('input[name], textarea[name]').forEach(field => {
        const rule = validators[field.name];
        if (!rule) return;
        const msg = rule(field.value);
        if (msg) { showError(field, msg); valid = false; }
        else clearError(field);
      });

      const genderGroup = form.querySelector('input[name="gender"]');
      if (genderGroup) {
        const checked = form.querySelector('input[name="gender"]:checked');
        const groupWrap = genderGroup.closest('.field');
        if (!checked) {
          valid = false;
          if (groupWrap) {
            groupWrap.classList.add('has-error');
            const em = groupWrap.querySelector('.error-msg');
            if (em) em.textContent = 'Please select a gender.';
          }
        } else if (groupWrap) {
          groupWrap.classList.remove('has-error');
        }
      }

      if (valid) {
        form.reset();
        form.querySelectorAll('.has-error').forEach(w => w.classList.remove('has-error'));
        if (successPanel) {
          successPanel.classList.add('show');
          successPanel.scrollIntoView({ behavior: 'smooth', block: 'center' });
          setTimeout(() => successPanel.classList.remove('show'), 6000);
        }
      } else {
        const firstError = form.querySelector('.has-error');
        if (firstError) firstError.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }
    });

    form.querySelectorAll('button[type="reset"], .btn-reset').forEach(btn => {
      btn.addEventListener('click', () => {
        setTimeout(() => form.querySelectorAll('.has-error').forEach(w => w.classList.remove('has-error')), 0);
      });
    });
  });

  /* ---------- gallery lightbox ---------- */
  const galleryCards = document.querySelectorAll('.gallery-card');
  const lightbox = document.querySelector('.lightbox');
  if (galleryCards.length && lightbox) {
    const lbImg = lightbox.querySelector('img');
    const lbCap = lightbox.querySelector('figcaption');
    const items = Array.from(galleryCards);
    let idx = 0;

    const open = (i) => {
      idx = (i + items.length) % items.length;
      const card = items[idx];
      lbImg.src = card.querySelector('img').src;
      lbImg.alt = card.querySelector('img').alt;
      lbCap.textContent = card.querySelector('h3').textContent;
      lightbox.classList.add('open');
    };
    const close = () => lightbox.classList.remove('open');

    items.forEach((card, i) => card.addEventListener('click', () => open(i)));
    lightbox.querySelector('.lightbox-close').addEventListener('click', close);
    lightbox.querySelector('.lightbox-prev').addEventListener('click', () => open(idx - 1));
    lightbox.querySelector('.lightbox-next').addEventListener('click', () => open(idx + 1));
    lightbox.addEventListener('click', (e) => { if (e.target === lightbox) close(); });
    document.addEventListener('keydown', (e) => {
      if (!lightbox.classList.contains('open')) return;
      if (e.key === 'Escape') close();
      if (e.key === 'ArrowRight') open(idx + 1);
      if (e.key === 'ArrowLeft') open(idx - 1);
    });
  }

});

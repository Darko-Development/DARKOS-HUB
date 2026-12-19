(() => {
  'use strict';

  const $ = (selector, root = document) => root.querySelector(selector);
  const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];
  const projectList = $('#projectList');
  const dialog = $('#previewDialog');
  const dialogStage = $('#previewDialogStage');
  const dialogTitle = $('#previewDialogTitle');
  const closeButton = $('#closePreview');
  const originalParents = new WeakMap();
  const darkcordFocus = {
    width: 501,
    height: 322.484375,
    x: 547,
    y: 87.796875
  };
  let activeStage = null;
  let activeExpandButton = null;
  let previousFocus = null;
  let previewObserver = null;

  function escapeHTML(value) {
    return String(value ?? '').replace(/[&<>"']/g, char => ({
      '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
    })[char]);
  }

  function projectMarkup(project, index) {
    const reverseClass = index % 2 ? ' project-card--reverse' : '';
    const monogram = escapeHTML(project.monogram || String(project.shortName || 'PR').slice(0, 2).toUpperCase());
    const brand = project.brandKind === 'slime'
      ? '<span class="project-brand-slime exact-slime" data-exact-slime data-slime-size="31" aria-hidden="true"></span>'
      : `<span class="project-brand-monogram" aria-hidden="true">${monogram}</span>`;
    const tags = (project.features || []).map(feature => `<span class="feature-tag">${escapeHTML(feature)}</span>`).join('');
    return `
      <article class="project-card${reverseClass}" id="project-${escapeHTML(project.id)}" data-project-id="${escapeHTML(project.id)}" aria-label="${escapeHTML(project.title || project.shortName)} project">
        <div class="project-copy">
          <div class="project-kicker"><span>${escapeHTML(project.number)}</span><i aria-hidden="true"></i>${escapeHTML(project.category)}</div>
          <div class="project-brand-row">${brand}<span class="project-shortname">${escapeHTML(project.shortName)}</span></div>
          <h3>${escapeHTML(project.descriptor)}</h3>
          <p class="project-description">${escapeHTML(project.description)}</p>
          <p class="project-details">${escapeHTML(project.details)}</p>
          <div class="feature-tags">${tags}</div>
          <div class="project-actions">
            <a class="button button-primary" href="${escapeHTML(project.exploreUrl)}" target="_blank" rel="noopener noreferrer">Explore ${escapeHTML(project.shortName)} <span aria-hidden="true">↗</span></a>
            <a class="text-link" href="${escapeHTML(project.sourceUrl)}" target="_blank" rel="noopener noreferrer">View source <span aria-hidden="true">↗</span></a>
          </div>
        </div>
        <div class="project-preview" data-preview-project="${escapeHTML(project.id)}" data-preview-kind="${escapeHTML(project.previewKind)}">
          <div class="preview-topbar">
            <div class="preview-topbar-title"><span class="preview-square" aria-hidden="true"></span><span>LIVE INTERACTIVE PREVIEW</span></div>
            <button class="preview-expand" type="button" data-expand-preview="${escapeHTML(project.id)}" aria-label="Expand ${escapeHTML(project.shortName)} preview">Expand <span aria-hidden="true">↗</span></button>
          </div>
          <div class="preview-stage" data-preview-stage="${escapeHTML(project.id)}" data-preview-kind="${escapeHTML(project.previewKind)}">
            <div class="preview-loading"><span class="loading-line"></span><span>Loading official preview…</span></div>
            <iframe src="${escapeHTML(project.previewUrl)}" title="${escapeHTML(project.previewTitle)}" loading="lazy" scrolling="no" referrerpolicy="no-referrer" allow="clipboard-read; clipboard-write"></iframe>
          </div>
          <div class="preview-note"><span>${escapeHTML(project.previewKind === 'dwut' ? 'SAFE BROWSER DEMO' : 'BROWSER-ONLY SIMULATION')}</span><p>${escapeHTML(project.previewNote)}</p></div>
        </div>
      </article>`;
  }

  function renderProjects() {
    const projects = Array.isArray(window.DARKO_PROJECTS) ? window.DARKO_PROJECTS : [];
    if (!projects.length) {
      projectList.innerHTML = '<p class="project-loading">No projects have been added yet.</p>';
      return;
    }
    projectList.innerHTML = projects.map(projectMarkup).join('');
    mountExactSlimes();
    attachPreviewLoadStates();
    fitAllPreviews();
    bindExpandButtons();
    observePreviews();
  }

  function mountExactSlimes() {
    if (!window.Slime || typeof window.Slime.create !== 'function') return;
    $$('[data-exact-slime]').forEach(host => {
      if (host.dataset.mounted === '1') return;
      const size = Number(host.dataset.slimeSize || 36);
      const slime = window.Slime.create({ size });
      host.replaceChildren(slime.el);
      host.dataset.mounted = '1';
      host.addEventListener('pointermove', event => {
        const rect = host.getBoundingClientRect();
        slime.look(
          (event.clientX - rect.left - rect.width / 2) / Math.max(1, rect.width / 2),
          (event.clientY - rect.top - rect.height / 2) / Math.max(1, rect.height / 2)
        );
      });
      host.addEventListener('pointerleave', () => slime.look(0, 0));
      host.addEventListener('click', () => slime.jiggle());
    });
    const icon = $('link[rel="icon"]');
    if (icon && window.Slime.sprite) {
      const match = window.Slime.sprite.match(/^url\(["']?(.*?)["']?\)$/);
      if (match) icon.href = match[1];
    }
  }

  function attachPreviewLoadStates() {
    $$('iframe[src]', projectList).forEach(frame => {
      frame.addEventListener('load', () => {
        const loading = frame.closest('.preview-stage')?.querySelector('.preview-loading');
        if (loading) loading.classList.add('is-loaded');
      }, { once: true });
    });
  }

  function fitPreview(stage) {
    if (!stage || stage.classList.contains('is-expanded')) return;
    const frame = $('iframe', stage);
    if (!frame) return;
    if (stage.dataset.previewKind === 'darkcord') {
      const scale = stage.clientWidth / darkcordFocus.width;
      const targetWidth = darkcordFocus.width * scale;
      stage.style.height = `${darkcordFocus.height * scale}px`;
      frame.style.width = '1080px';
      frame.style.height = '760px';
      frame.style.left = `${(stage.clientWidth - targetWidth) / 2}px`;
      frame.style.top = '0';
      frame.style.transform = `scale(${scale}) translate(-${darkcordFocus.x}px, -${darkcordFocus.y}px)`;
      return;
    }
    const scale = Math.min(stage.clientWidth / 1080, 0.76);
    const safeScale = Math.max(0.26, scale);
    stage.style.height = `${760 * safeScale}px`;
    frame.style.width = '1080px';
    frame.style.height = '760px';
    frame.style.transform = `scale(${safeScale})`;
  }

  function fitAllPreviews() {
    $$('[data-preview-stage]', projectList).forEach(fitPreview);
  }

  function fitExpandedPreview(stage) {
    const frame = $('iframe', stage);
    if (!frame || stage.dataset.previewKind !== 'darkcord') return;
    const scale = Math.min(
      stage.clientWidth / darkcordFocus.width,
      stage.clientHeight / darkcordFocus.height
    );
    const targetWidth = darkcordFocus.width * scale;
    frame.style.setProperty('width', '1080px', 'important');
    frame.style.setProperty('height', '760px', 'important');
    frame.style.setProperty('left', `${(stage.clientWidth - targetWidth) / 2}px`, 'important');
    frame.style.setProperty('top', '0', 'important');
    frame.style.setProperty(
      'transform',
      `scale(${scale}) translate(-${darkcordFocus.x}px, -${darkcordFocus.y}px)`,
      'important'
    );
  }

  function observePreviews() {
    if ('ResizeObserver' in window) {
      if (previewObserver) previewObserver.disconnect();
      previewObserver = new ResizeObserver(entries => entries.forEach(entry => fitPreview(entry.target)));
      $$('[data-preview-stage]', projectList).forEach(stage => previewObserver.observe(stage));
    }
  }

  function bindExpandButtons() {
    $$('[data-expand-preview]', projectList).forEach(button => {
      button.addEventListener('click', () => openPreview(button.dataset.expandPreview, button));
    });
  }

  function openPreview(projectId, trigger) {
    const project = (window.DARKO_PROJECTS || []).find(item => item.id === projectId);
    const stage = $(`[data-preview-stage="${CSS.escape(projectId)}"]`, projectList);
    if (!project || !stage) return;
    activeStage = stage;
    activeExpandButton = trigger;
    previousFocus = document.activeElement;
    originalParents.set(stage, { parent: stage.parentElement, nextSibling: stage.nextSibling });
    dialogTitle.textContent = `${project.shortName} — interactive preview`;
    dialogStage.append(stage);
    stage.classList.add('is-expanded');
    if (stage.dataset.previewKind === 'darkcord') stage.classList.add('is-preview-focus');
    stage.style.height = 'min(76vh, 850px)';
    const frame = $('iframe', stage);
    if (frame && stage.dataset.previewKind !== 'darkcord') {
      frame.style.width = '100%';
      frame.style.height = '100%';
      frame.style.transform = 'none';
    }
    dialog.hidden = false;
    document.body.classList.add('dialog-open');
    closeButton.focus();
    requestAnimationFrame(() => fitExpandedPreview(stage));
  }

  function closePreview() {
    if (dialog.hidden) return;
    if (activeStage) {
      const restore = originalParents.get(activeStage);
      if (restore?.parent) restore.parent.insertBefore(activeStage, restore.nextSibling);
      activeStage.classList.remove('is-expanded');
      activeStage.classList.remove('is-preview-focus');
      activeStage.style.height = '';
      const frame = $('iframe', activeStage);
      if (frame && activeStage.dataset.previewKind === 'darkcord') {
        frame.style.removeProperty('left');
        frame.style.removeProperty('top');
        frame.style.removeProperty('width');
        frame.style.removeProperty('height');
        frame.style.removeProperty('transform');
      }
      fitPreview(activeStage);
    }
    dialog.hidden = true;
    document.body.classList.remove('dialog-open');
    if (activeExpandButton) activeExpandButton.focus();
    else if (previousFocus && previousFocus.focus) previousFocus.focus();
    activeStage = null;
    activeExpandButton = null;
  }

  function setupNavigation() {
    const toggle = $('#menuToggle');
    const nav = $('#mainNav');
    if (!toggle || !nav) return;
    toggle.addEventListener('click', () => {
      const open = toggle.getAttribute('aria-expanded') !== 'true';
      toggle.setAttribute('aria-expanded', String(open));
      toggle.setAttribute('aria-label', open ? 'Close navigation' : 'Open navigation');
      nav.classList.toggle('is-open', open);
    });
    $$('a', nav).forEach(link => link.addEventListener('click', () => {
      nav.classList.remove('is-open');
      toggle.setAttribute('aria-expanded', 'false');
      toggle.setAttribute('aria-label', 'Open navigation');
    }));
  }

  function setupHeroCarousel() {
    const slides = $$('.hero-slide-card');
    const index = $('[data-hero-index]');
    const target = $('.hero-window-images');
    if (slides.length < 2 || !index || !target) return;
    let activeIndex = slides.findIndex(slide => slide.classList.contains('is-active'));
    if (activeIndex < 0) activeIndex = 0;
    let autoShuffle = null;
    let isShuffling = false;
    const shuffle = () => {
      if (isShuffling) return;
      isShuffling = true;
      const outgoing = slides[activeIndex];
      outgoing.classList.remove('is-active');
      outgoing.classList.add('is-shuffling');
      activeIndex = (activeIndex + 1) % slides.length;
      const incoming = slides[activeIndex];
      incoming.classList.remove('is-shuffling');
      incoming.classList.add('is-active', 'is-entering');
      window.setTimeout(() => {
        outgoing.classList.remove('is-shuffling');
        incoming.classList.remove('is-entering');
        isShuffling = false;
      }, 1350);
      index.textContent = `${String(activeIndex + 1).padStart(2, '0')} / ${String(slides.length).padStart(2, '0')}`;
    };
    const startAutoShuffle = () => {
      if (autoShuffle) window.clearInterval(autoShuffle);
      autoShuffle = window.setInterval(shuffle, 4000);
    };
    target.addEventListener('click', () => {
      shuffle();
      startAutoShuffle();
    });
    startAutoShuffle();
  }

  function setupMotion() {
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const revealTargets = $$('.hero-copy, .hero-visual, .intro-strip, .section-heading, .project-card, .closing');
    if (reducedMotion || !('IntersectionObserver' in window)) {
      revealTargets.forEach(el => el.classList.add('is-visible'));
      return;
    }

    const observer = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12 });
    revealTargets.forEach(el => {
      el.classList.add('reveal-on-scroll');
      observer.observe(el);
    });
  }

  function setupDialog() {
    closeButton.addEventListener('click', closePreview);
    $$('[data-close-preview]', dialog).forEach(el => el.addEventListener('click', closePreview));
    document.addEventListener('keydown', event => {
      if (event.key === 'Escape' && !dialog.hidden) closePreview();
      if (event.key === 'Tab' && !dialog.hidden) {
        const focusable = $$('button, a[href], iframe', dialog).filter(el => !el.hasAttribute('disabled'));
        if (!focusable.length) return;
        const first = focusable[0];
        const last = focusable[focusable.length - 1];
        if (event.shiftKey && document.activeElement === first) {
          event.preventDefault(); last.focus();
        } else if (!event.shiftKey && document.activeElement === last) {
          event.preventDefault(); first.focus();
        }
      }
    });
  }

  function init() {
    if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
    window.scrollTo(0, 0);
    window.addEventListener('pageshow', () => {
      requestAnimationFrame(() => window.scrollTo(0, 0));
    }, { once: true });
    $('#currentYear').textContent = String(new Date().getFullYear());
    setupNavigation();
    setupDialog();
    renderProjects();
    setupHeroCarousel();
    setupMotion();
    window.addEventListener('resize', () => {
      fitAllPreviews();
      if (activeStage) fitExpandedPreview(activeStage);
    }, { passive: true });
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init, { once: true });
  else init();
})();

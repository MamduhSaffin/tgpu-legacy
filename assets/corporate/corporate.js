document.documentElement.classList.add('js-ready');

(() => {
  // 0. Global Theme Initialization & Switcher
  const savedTheme = localStorage.getItem('tgpu_theme') || 'system';
  const systemDarkQuery = window.matchMedia('(prefers-color-scheme: dark)');

  function applyTheme(mode) {
    let activeMode = mode;
    if (mode === 'system') {
      activeMode = systemDarkQuery.matches ? 'dark' : 'light';
    }
    document.documentElement.setAttribute('data-theme', activeMode);
    document.documentElement.setAttribute('data-theme-pref', mode);
  }

  applyTheme(savedTheme);

  systemDarkQuery.addEventListener('change', () => {
    if ((localStorage.getItem('tgpu_theme') || 'system') === 'system') {
      applyTheme('system');
    }
  });

  // 1. Legacy bookmark redirect compatibility
  const classSectionBookmarks = new Set(['#register', '#pricing', '#faq', '#international', '#ssm']);
  function openClassSection() {
    const classesTarget = document.body.dataset.classes;
    if (classesTarget && classSectionBookmarks.has(location.hash)) {
      location.replace(classesTarget + location.hash);
    }
  }
  openClassSection();
  window.addEventListener('hashchange', openClassSection);

  // 2. Scroll progress bar
  const progressBar = document.getElementById('scroll-progress');
  let ticking = false;
  function updateProgress() {
    ticking = false;
    if (!progressBar) return;
    const scrollTop = window.scrollY || document.documentElement.scrollTop;
    const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
    const ratio = maxScroll > 0 ? Math.min(1, Math.max(0, scrollTop / maxScroll)) : 0;
    progressBar.style.transform = `scaleX(${ratio})`;
  }
  window.addEventListener(
    'scroll',
    () => {
      if (!ticking) {
        ticking = true;
        window.requestAnimationFrame(updateProgress);
      }
    },
    { passive: true }
  );
  updateProgress();

  // 3. Scroll-triggered reveals
  const revealItems = document.querySelectorAll('.reveal');
  const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (prefersReduced || !('IntersectionObserver' in window)) {
    revealItems.forEach((el) => el.classList.add('is-visible'));
  } else {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: '0px 0px -40px 0px' }
    );
    revealItems.forEach((el) => observer.observe(el));
  }

  // 4. Active navigation scroll spy
  const navLinks = Array.from(document.querySelectorAll('.primary-nav a[href^="#"]'));
  const observedSections = navLinks
    .map((a) => document.querySelector(a.getAttribute('href')))
    .filter(Boolean);

  if (observedSections.length && 'IntersectionObserver' in window) {
    const spyObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const id = `#${entry.target.id}`;
            navLinks.forEach((link) => {
              link.setAttribute('aria-current', link.getAttribute('href') === id ? 'true' : 'false');
            });
          }
        });
      },
      { rootMargin: '-35% 0px -55% 0px' }
    );
    observedSections.forEach((sec) => spyObserver.observe(sec));
  }

  // 5. Accessible Mobile Drawer
  const menuBtn = document.getElementById('mobile-menu-btn');
  const drawer = document.getElementById('mobile-drawer');
  const drawerClose = document.getElementById('drawer-close');

  function setDrawer(open) {
    if (!drawer || !menuBtn) return;
    drawer.setAttribute('data-open', open ? 'true' : 'false');
    drawer.setAttribute('aria-hidden', open ? 'false' : 'true');
    menuBtn.setAttribute('aria-expanded', open ? 'true' : 'false');
    document.body.style.overflow = open ? 'hidden' : '';
    if (open && drawerClose) {
      drawerClose.focus();
    } else if (!open) {
      menuBtn.focus();
    }
  }

  if (menuBtn && drawer) {
    menuBtn.addEventListener('click', () => setDrawer(true));
    if (drawerClose) drawerClose.addEventListener('click', () => setDrawer(false));
    drawer.addEventListener('click', (e) => {
      if (e.target === drawer) setDrawer(false);
    });
    drawer.querySelectorAll('a[href^="#"]').forEach((link) => {
      link.addEventListener('click', () => setDrawer(false));
    });
  }

  // 6. Portfolio Category Filter
  const filterBtns = document.querySelectorAll('.filter-btn');
  const productCards = document.querySelectorAll('.product-card');
  const countEl = document.getElementById('portfolio-count');

  filterBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const cat = btn.dataset.filter;
      filterBtns.forEach((b) => b.setAttribute('aria-pressed', b === btn ? 'true' : 'false'));
      let visible = 0;
      productCards.forEach((card) => {
        const match = cat === 'all' || card.dataset.category === cat;
        card.hidden = !match;
        if (match) visible += 1;
      });
      if (countEl) {
        countEl.textContent = String(visible);
      }
    });
  });

  // 7. Interactive Product Detail Modal
  const modal = document.getElementById('product-modal');
  const modalImg = document.getElementById('modal-img');
  const modalMeta = document.getElementById('modal-meta');
  const modalTitle = document.getElementById('modal-title');
  const modalDesc = document.getElementById('modal-desc');
  const modalDomain = document.getElementById('modal-domain');
  const modalLink = document.getElementById('modal-visit');
  const modalClose = document.getElementById('modal-close');
  let lastTrigger = null;

  function openProductModal(trigger) {
    if (!modal) return;
    lastTrigger = trigger;
    const card = trigger.closest('.product-card');
    if (!card) return;
    const img = card.querySelector('.product-thumb img');
    if (modalImg && img) {
      modalImg.src = img.src;
      modalImg.alt = img.alt;
    }
    if (modalMeta) modalMeta.textContent = card.dataset.meta || '';
    if (modalTitle) modalTitle.textContent = card.dataset.title || '';
    if (modalDesc) modalDesc.textContent = card.dataset.details || '';
    if (modalDomain) modalDomain.textContent = card.dataset.domain || '';
    if (modalLink) modalLink.href = card.dataset.url || '#';
    modal.hidden = false;
    document.body.style.overflow = 'hidden';
    if (modalClose) modalClose.focus();
  }

  function closeProductModal() {
    if (!modal || modal.hidden) return;
    modal.hidden = true;
    document.body.style.overflow = '';
    if (lastTrigger) lastTrigger.focus();
  }

  document.querySelectorAll('.product-detail-btn').forEach((btn) => {
    btn.addEventListener('click', () => openProductModal(btn));
  });

  if (modalClose) modalClose.addEventListener('click', closeProductModal);
  if (modal) {
    modal.addEventListener('click', (e) => {
      if (e.target === modal) closeProductModal();
    });
  }

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      closeProductModal();
      if (drawer && drawer.getAttribute('data-open') === 'true') {
        setDrawer(false);
      }
    }
  });

  // 8. Corporate Enquiry Form Validation & Submission
  const form = document.getElementById('corporate-enquiry-form');
  if (form) {
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const nameInput = form.querySelector('#enquiry-name');
      const emailInput = form.querySelector('#enquiry-email');
      const topicInput = form.querySelector('#enquiry-topic');
      const msgInput = form.querySelector('#enquiry-message');
      const feedback = document.getElementById('form-feedback');

      let valid = true;
      form.querySelectorAll('.field-error').forEach((el) => (el.textContent = ''));

      if (!nameInput.value.trim()) {
        valid = false;
        form.querySelector('[data-error-for="enquiry-name"]').textContent = nameInput.dataset.errMsg || 'Required';
      }
      const emailVal = emailInput.value.trim();
      if (!emailVal || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(emailVal)) {
        valid = false;
        form.querySelector('[data-error-for="enquiry-email"]').textContent = emailInput.dataset.errMsg || 'Invalid email';
      }
      if (!msgInput.value.trim() || msgInput.value.trim().length < 10) {
        valid = false;
        form.querySelector('[data-error-for="enquiry-message"]').textContent = msgInput.dataset.errMsg || 'Please share brief context';
      }

      if (!valid) return;

      const subject = encodeURIComponent(`[TGPU Legacy] ${topicInput.value} — ${nameInput.value.trim()}`);
      const body = encodeURIComponent(
        `Name: ${nameInput.value.trim()}\nOrganization: ${form.querySelector('#enquiry-org').value.trim() || '-'}\nEmail: ${emailVal}\nTopic: ${topicInput.value}\n\n${msgInput.value.trim()}`
      );
      const mailtoHref = `mailto:mamduh@tgpu.my?subject=${subject}&body=${body}`;
      const emailLaunch = document.getElementById('feedback-mailto');
      if (emailLaunch) emailLaunch.href = mailtoHref;
      if (feedback) {
        feedback.hidden = false;
        feedback.focus();
      }
    });
  }

  // 9. Reusable Global Contact Modal Component with Name, Email & Inquiry Type
  let contactModal = document.getElementById('global-contact-modal');
  if (!contactModal) {
    contactModal = document.createElement('div');
    contactModal.id = 'global-contact-modal';
    contactModal.className = 'modal-backdrop';
    contactModal.hidden = true;
    contactModal.innerHTML = `
      <div class="modal-card" role="dialog" aria-modal="true" aria-labelledby="global-modal-title" style="max-width:580px">
        <div class="modal-content" style="padding:32px">
          <div class="modal-head" style="margin-bottom:16px">
            <div>
              <p class="section-kicker" style="margin-bottom:4px">TGPU Legacy Partnership</p>
              <h3 id="global-modal-title" style="font-size:1.45rem">Partner With Us</h3>
            </div>
            <button type="button" id="global-modal-close" class="modal-close" aria-label="Close">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg>
            </button>
          </div>
          <p style="color:var(--ink-secondary);font-size:0.92rem;margin-bottom:20px">Submit your enquiry to connect with executive leadership for Malaysia–GCC advisory, technical collaboration, or strategic partnership.</p>
          <form id="global-contact-form" style="display:grid;gap:16px">
            <div class="field">
              <label for="global-name" style="font-size:0.88rem;font-weight:600;display:block;margin-bottom:6px">Full Name</label>
              <input id="global-name" type="text" required placeholder="Your full name" style="width:100%;padding:10px 14px;border:1px solid var(--border-hairline);border-radius:8px;background:var(--bg-canvas)">
            </div>
            <div class="field">
              <label for="global-email" style="font-size:0.88rem;font-weight:600;display:block;margin-bottom:6px">Work Email</label>
              <input id="global-email" type="email" required placeholder="you@organization.com" style="width:100%;padding:10px 14px;border:1px solid var(--border-hairline);border-radius:8px;background:var(--bg-canvas)">
            </div>
            <div class="field">
              <label for="global-inquiry-type" style="font-size:0.88rem;font-weight:600;display:block;margin-bottom:6px">Inquiry Type</label>
              <select id="global-inquiry-type" style="width:100%;padding:10px 14px;border:1px solid var(--border-hairline);border-radius:8px;background:var(--bg-canvas)">
                <option value="Malaysia ↔ GCC Market Entry & Advisory">Malaysia ↔ GCC Market Entry & Advisory</option>
                <option value="Digital Product & Technology Partnership">Digital Product & Technology Partnership</option>
                <option value="Investor Relations & Corporate Briefing">Investor Relations & Corporate Briefing</option>
                <option value="Education & Academy Collaboration">Education & Academy Collaboration</option>
                <option value="General Corporate Partnership">General Corporate Partnership</option>
              </select>
            </div>
            <div class="field">
              <label for="global-msg" style="font-size:0.88rem;font-weight:600;display:block;margin-bottom:6px">Message or Context</label>
              <textarea id="global-msg" rows="3" required placeholder="Briefly describe your objective or timeline..." style="width:100%;padding:10px 14px;border:1px solid var(--border-hairline);border-radius:8px;background:var(--bg-canvas)"></textarea>
            </div>
            <div style="display:flex;gap:12px;margin-top:8px">
              <button type="submit" class="btn btn-primary" style="flex:1;justify-content:center">Send via Email ↗</button>
              <a id="global-whatsapp-btn" class="btn btn-outline" href="https://wa.me/60126413812" target="_blank" rel="noopener noreferrer" style="flex:1;justify-content:center">WhatsApp Direct ↗</a>
            </div>
          </form>
        </div>
      </div>
    `;
    document.body.appendChild(contactModal);
  }

  const globalCloseBtn = document.getElementById('global-modal-close');
  const globalContactForm = document.getElementById('global-contact-form');

  function openGlobalContact() {
    if (!contactModal) return;
    contactModal.hidden = false;
    document.body.style.overflow = 'hidden';
    if (globalCloseBtn) globalCloseBtn.focus();
  }

  function closeGlobalContact() {
    if (!contactModal || contactModal.hidden) return;
    contactModal.hidden = true;
    document.body.style.overflow = '';
  }

  document.querySelectorAll('.open-contact-modal, [data-open-contact], .header-cta').forEach((el) => {
    el.addEventListener('click', (e) => {
      e.preventDefault();
      openGlobalContact();
    });
  });

  if (globalCloseBtn) globalCloseBtn.addEventListener('click', closeGlobalContact);
  contactModal.addEventListener('click', (e) => {
    if (e.target === contactModal) closeGlobalContact();
  });

  if (globalContactForm) {
    globalContactForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const name = globalContactForm.querySelector('#global-name').value.trim();
      const email = globalContactForm.querySelector('#global-email').value.trim();
      const type = globalContactForm.querySelector('#global-inquiry-type').value;
      const msg = globalContactForm.querySelector('#global-msg').value.trim();
      if (!name || !email || !msg) return;
      const subject = encodeURIComponent(`[TGPU Partnership] ${type} — ${name}`);
      const body = encodeURIComponent(`Name: ${name}\nEmail: ${email}\nInquiry Type: ${type}\n\n${msg}`);
      location.href = `mailto:mamduh@tgpu.my?subject=${subject}&body=${body}`;
    });
  }

  // 10. Global Search Index Modal Component
  let searchModal = document.getElementById('global-search-modal');
  if (!searchModal) {
    searchModal = document.createElement('div');
    searchModal.id = 'global-search-modal';
    searchModal.className = 'modal-backdrop';
    searchModal.hidden = true;
    searchModal.innerHTML = `
      <div class="modal-card" role="dialog" aria-modal="true" aria-labelledby="global-search-title" style="max-width:640px">
        <div class="modal-content" style="padding:28px">
          <div class="modal-head" style="margin-bottom:16px">
            <h3 id="global-search-title" style="font-size:1.35rem">TGPU Global Resource Index</h3>
            <button type="button" id="search-modal-close" class="modal-close" aria-label="Close">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg>
            </button>
          </div>
          <div class="portfolio-search-box" style="margin-bottom:20px;width:100%">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><circle cx="11" cy="11" r="8"/><path d="m21 21-4.35-4.35"/></svg>
            <input type="search" id="global-search-input" placeholder="Search across headquarters, academy, quran, hub & products..." aria-label="Global search index" style="font-size:1rem">
          </div>
          <div id="global-search-results" style="max-height:360px;overflow-y:auto;display:grid;gap:10px">
            <!-- Results injected dynamically -->
          </div>
        </div>
      </div>
    `;
    document.body.appendChild(searchModal);
  }

  const searchIndexResources = [
    { title: "TGPU Legacy Headquarters", category: "Corporate HQ", url: "index.html", desc: "Parent corporate headquarters connecting Southeast Asia and the GCC." },
    { title: "Bahasa Melayu Portal", category: "Language Edition", url: "ms.html", desc: "Malaysian language corporate portal and resource center." },
    { title: "Arabic RTL Portal", category: "Language Edition", url: "ar.html", desc: "Arabic language edition with full right-to-left layout and Noto Kufi Arabic." },
    { title: "TGPU Academy", category: "Education & Learning", url: "academy/index.html", desc: "Multilingual Islamic and academic learning platform." },
    { title: "Quran Learning Portal", category: "Education & Learning", url: "academy/quran/index.html", desc: "Structured Quran recitation and digital reading interface." },
    { title: "Learning Hub & Resources", category: "Knowledge Hub", url: "academy/learning-hub/index.html", desc: "Comprehensive guides on Malaysian heritage, fatwas, scholarship planners, and school calendars." },
    { title: "Arabic Literacy Portal", category: "Education & Learning", url: "academy/arabic/index.html", desc: "Interactive Arabic vocabulary and grammar learning resources." },
    { title: "Islamic Learning Modules", category: "Education & Learning", url: "academy/islamic-learning/index.html", desc: "Core curriculum and structured pedagogical resources." },
    { title: "GCC Connect", category: "GCC & Enterprise", url: "https://connect.tgpugulf.com", desc: "Managed business-intake and partner qualification corridor for Malaysia and the GCC." },
    { title: "MatchOS / GCC Match", category: "Business Matching", url: "https://match.tgpugulf.com", desc: "Structured commercial opportunity matching for distributor, buyer, and OEM/ODM needs." },
    { title: "TEMAN Haramain", category: "Pilgrimage Safety", url: "https://teman.tgpu.my", desc: "Offline-ready senior Hajj and Umrah companion offering essential travel guidance." },
    { title: "NIAGA Smart Retail", category: "Commerce & Ops", url: "https://niaga.tgpu.my", desc: "Practical smart-retail workspace for inventory, counter sales, and direct bank transfers." },
    { title: "TGPU Optic", category: "Optical Retail", url: "https://optic.tgpu.my", desc: "Multilingual optical retail software demonstration and appointment scheduler." },
    { title: "TGPU BAKES", category: "Bakery Operations", url: "https://bakes.tgpu.my", desc: "Interactive bakery storefront and custom-cake enquiry demo." },
    { title: "Smart Community", category: "Neighbourhood Ops", url: "https://community.tgpu.my", desc: "Residential neighbourhood management demo for notices and resident engagement." },
    { title: "TGPU Healthcare", category: "Clinical Operations", url: "https://healthcare.tgpu.tech", desc: "Compliance-conscious healthcare operations preview and clinic reception workflow." },
    { title: "SATU by TGPU", category: "Micro-Seller Suite", url: "https://satu.tgpu.my", desc: "Local-first business utility suite for pricing, invoicing, and micro-sellers." },
    { title: "GCC Market Entry", category: "Public Knowledge Hub", url: "https://gccmarketentry.me", desc: "Free educational hub helping Malaysian businesses research Saudi Arabia and GCC readiness." },
    { title: "TGPU Gulf Advisory", category: "Cross-Border Advisory", url: "https://tgpugulf.com", desc: "Independent Malaysia–GCC strategic advisory for Gulf market entry." },
    { title: "TGPU Innovator Labs", category: "Technology & Directory", url: "https://tgpu.tech", desc: "Engineering division and public software application directory." },
    { title: "Privacy Policy & Legal", category: "Governance", url: "privacy.html", desc: "Data handling standards, PDPA compliance, and corporate registration details." }
  ];

  const searchInputGlobal = document.getElementById('global-search-input');
  const searchResultsContainer = document.getElementById('global-search-results');
  const searchModalClose = document.getElementById('search-modal-close');

  function renderSearchResults(query) {
    if (!searchResultsContainer) return;
    const q = query.trim().toLowerCase();
    const filtered = searchIndexResources.filter(r => 
      !q || r.title.toLowerCase().includes(q) || r.desc.toLowerCase().includes(q) || r.category.toLowerCase().includes(q)
    );
    if (filtered.length === 0) {
      searchResultsContainer.innerHTML = `<p style="padding:16px;text-align:center;color:var(--ink-muted)">No matching resources found for "${query}".</p>`;
      return;
    }
    searchResultsContainer.innerHTML = filtered.map(item => `
      <a href="${item.url}" class="search-result-item" style="display:block;padding:12px 16px;background:var(--bg-canvas);border:1px solid var(--border-hairline);border-radius:8px;transition:all 0.2s">
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:4px">
          <strong style="font-size:0.98rem;color:var(--ink-primary)">${item.title}</strong>
          <span style="font-size:0.75rem;padding:2px 8px;background:var(--bg-stone);border-radius:4px;color:var(--emerald);font-weight:600">${item.category}</span>
        </div>
        <p style="font-size:0.85rem;color:var(--ink-secondary);margin:0">${item.desc}</p>
        <span style="font-size:0.78rem;color:var(--gold);font-weight:600;margin-top:4px;display:inline-block">${item.url} ↗</span>
      </a>
    `).join('');
  }

  function openGlobalSearch() {
    if (!searchModal) return;
    searchModal.hidden = false;
    document.body.style.overflow = 'hidden';
    renderSearchResults('');
    if (searchInputGlobal) searchInputGlobal.focus();
  }

  function closeGlobalSearch() {
    if (!searchModal || searchModal.hidden) return;
    searchModal.hidden = true;
    document.body.style.overflow = '';
  }

  // Inject search trigger button in header actions if not present
  const langSwitcher = document.querySelector('.lang-switcher');
  if (langSwitcher && !document.getElementById('global-search-trigger')) {
    const searchTrigger = document.createElement('button');
    searchTrigger.type = 'button';
    searchTrigger.id = 'global-search-trigger';
    searchTrigger.className = 'btn btn-outline';
    searchTrigger.style.padding = '6px 10px';
    searchTrigger.style.fontSize = '0.85rem';
    searchTrigger.setAttribute('aria-label', 'Open global search');
    searchTrigger.innerHTML = `
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><circle cx="11" cy="11" r="8"/><path d="m21 21-4.35-4.35"/></svg>
      <span style="display:none; @media(min-width:768px){display:inline}">Search</span>
    `;
    searchTrigger.addEventListener('click', openGlobalSearch);
    langSwitcher.after(searchTrigger);
  }

  // Inject Theme Switcher widget in header actions
  const headerActions = document.querySelector('.header-actions');
  if (headerActions && !document.getElementById('theme-switcher-widget')) {
    const themeWidget = document.createElement('div');
    themeWidget.id = 'theme-switcher-widget';
    themeWidget.className = 'theme-switcher';
    themeWidget.innerHTML = `
      <button type="button" id="theme-toggle-btn" class="theme-switcher-btn" aria-expanded="false" aria-label="Toggle theme appearance">
        <svg class="theme-icon-sun" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><circle cx="12" cy="12" r="5"/><path d="M12 1v2m0 18v2M4.22 4.22l1.42 1.42m12.72 12.72 1.42 1.42M1 12h2m18 0h2m-4.22-7.78-1.42 1.42m-12.72 12.72-1.42 1.42"/></svg>
        <svg class="theme-icon-moon" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true" style="display:none"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/></svg>
        <svg class="theme-icon-device" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true" style="display:none"><rect x="2" y="3" width="20" height="14" rx="2" ry="2"/><line x1="8" y1="21" x2="16" y2="21"/><line x1="12" y1="17" x2="12" y2="21"/></svg>
      </button>
      <div id="theme-menu" class="theme-menu" hidden>
        <button type="button" class="theme-option" data-theme-val="light" aria-selected="false">
          <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="5"/><path d="M12 1v2m0 18v2M4.22 4.22l1.42 1.42m12.72 12.72 1.42 1.42M1 12h2m18 0h2m-4.22-7.78-1.42 1.42m-12.72 12.72-1.42 1.42"/></svg>
          Light Mode
        </button>
        <button type="button" class="theme-option" data-theme-val="dark" aria-selected="false">
          <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/></svg>
          Dark Mode
        </button>
        <button type="button" class="theme-option" data-theme-val="system" aria-selected="false">
          <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="2" y="3" width="20" height="14" rx="2" ry="2"/><line x1="8" y1="21" x2="16" y2="21"/><line x1="12" y1="17" x2="12" y2="21"/></svg>
          System Default
        </button>
      </div>
    `;
    headerActions.insertBefore(themeWidget, headerActions.firstChild);

    const toggleBtn = document.getElementById('theme-toggle-btn');
    const themeMenu = document.getElementById('theme-menu');
    const themeOptions = themeMenu.querySelectorAll('.theme-option');

    function updateThemeUI(pref) {
      themeOptions.forEach((opt) => {
        const val = opt.getAttribute('data-theme-val');
        opt.setAttribute('aria-selected', val === pref ? 'true' : 'false');
      });
      const sunIcon = toggleBtn.querySelector('.theme-icon-sun');
      const moonIcon = toggleBtn.querySelector('.theme-icon-moon');
      const deviceIcon = toggleBtn.querySelector('.theme-icon-device');
      sunIcon.style.display = pref === 'light' ? 'block' : 'none';
      moonIcon.style.display = pref === 'dark' ? 'block' : 'none';
      deviceIcon.style.display = pref === 'system' ? 'block' : 'none';
    }

    updateThemeUI(savedTheme);

    toggleBtn.addEventListener('click', () => {
      const isHidden = themeMenu.hidden;
      themeMenu.hidden = !isHidden;
      toggleBtn.setAttribute('aria-expanded', isHidden ? 'true' : 'false');
    });

    themeOptions.forEach((opt) => {
      opt.addEventListener('click', () => {
        const val = opt.getAttribute('data-theme-val');
        localStorage.setItem('tgpu_theme', val);
        applyTheme(val);
        updateThemeUI(val);
        themeMenu.hidden = true;
        toggleBtn.setAttribute('aria-expanded', 'false');
      });
    });

    document.addEventListener('click', (e) => {
      if (!themeWidget.contains(e.target)) {
        themeMenu.hidden = true;
        toggleBtn.setAttribute('aria-expanded', 'false');
      }
    });
  }

  if (searchInputGlobal) {
    searchInputGlobal.addEventListener('input', (e) => {
      renderSearchResults(e.target.value);
    });
  }

  if (searchModalClose) searchModalClose.addEventListener('click', closeGlobalSearch);
  if (searchModal) {
    searchModal.addEventListener('click', (e) => {
      if (e.target === searchModal) closeGlobalSearch();
    });
  }

  document.addEventListener('keydown', (e) => {
    if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
      e.preventDefault();
      openGlobalSearch();
    }
    if (e.key === 'Escape') {
      closeGlobalSearch();
      closeGlobalContact();
    }
  });
})();

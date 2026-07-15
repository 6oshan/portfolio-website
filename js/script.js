document.addEventListener('DOMContentLoaded', () => {

  const $ = (sel, ctx = document) => ctx.querySelector(sel);
  const $$ = (sel, ctx = document) => Array.from(ctx.querySelectorAll(sel));

  /* ---------- Preloader ---------- */
  const preloader = document.getElementById('preloader');
  if (preloader) {
    window.addEventListener('load', () => setTimeout(() => preloader.classList.add('done'), 900));
    setTimeout(() => preloader.classList.add('done'), 2200);
  }

  /* ---------- Theme toggle ---------- */
  const themeToggle = document.getElementById('themeToggle');
  if (themeToggle) {
    themeToggle.addEventListener('click', () => {
      const isLight = document.documentElement.getAttribute('data-theme') === 'light';
      const next = isLight ? 'dark' : 'light';
      document.documentElement.setAttribute('data-theme', next);
      try { localStorage.setItem('theme', next); } catch (e) {}
    });
  }

  /* ---------- Year ---------- */
  const yearEl = document.getElementById('year');
  if (yearEl) yearEl.textContent = new Date().getFullYear();

  /* ---------- Navbar scroll state ---------- */
  const navbar = document.getElementById('navbar');
  if (navbar) {
    const onScroll = () => navbar.classList.toggle('scrolled', window.scrollY > 30);
    document.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
  }

  /* ---------- Mobile nav toggle ---------- */
  const navToggle = document.getElementById('navToggle');
  const navLinks = document.getElementById('navLinks');
  if (navToggle && navLinks) {
    navToggle.addEventListener('click', () => navLinks.classList.toggle('open'));
    $$('a', navLinks).forEach(a => a.addEventListener('click', () => navLinks.classList.remove('open')));
  }

  /* ---------- Active nav link on scroll (in-page anchors only) ---------- */
  const navA = $$('.nav-link');
  const sectionIds = ['home','about','dev-hero','techstack','experience','projects','certificates','contact'];
  const sections = sectionIds.map(id => document.getElementById(id)).filter(Boolean);
  if (sections.length) {
    const spy = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          const match = document.querySelector(`.nav-link[href="#${entry.target.id}"]`);
          if (match) {
            navA.forEach(a => a.classList.remove('active'));
            match.classList.add('active');
          }
        }
      });
    }, { rootMargin: '-45% 0px -50% 0px' });
    sections.forEach(s => spy.observe(s));
  }

  /* ---------- Smooth "goto" buttons (in-page anchors) ---------- */
  $$('[data-goto]').forEach(btn => {
    btn.addEventListener('click', () => {
      const target = document.getElementById(btn.dataset.goto);
      if (target) target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
  });
  $$('[data-goto-el]').forEach(btn => {
    btn.addEventListener('click', (e) => {
      const target = document.querySelector(btn.dataset.gotoEl);
      if (target) {
        e.preventDefault();
        target.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    });
  });

  /* ---------- Hire Me: scroll to on-page contact, else go to contact page ---------- */
  const hireBtn = document.getElementById('hireBtn');
  if (hireBtn) {
    hireBtn.addEventListener('click', () => {
      const contact = document.getElementById('contact');
      if (contact) contact.scrollIntoView({ behavior: 'smooth' });
      else window.location.href = 'contact.html';
    });
  }

  const toTop = document.getElementById('toTop');
  if (toTop) toTop.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));

  /* ---------- Resume download (stub) ---------- */
  ['resumeBtn', 'resumeBtn2'].forEach(id => {
    const btn = document.getElementById(id);
    if (btn) btn.addEventListener('click', () => {
      alert('Resume download would start here — plug in your actual resume file link.');
    });
  });

  /* ---------- Cursor glow ---------- */
  const glow = document.getElementById('cursorGlow');
  if (glow && window.matchMedia('(pointer:fine)').matches) {
    document.addEventListener('mousemove', (e) => {
      glow.style.transform = `translate(${e.clientX}px, ${e.clientY}px) translate(-50%,-50%)`;
    });
  }

  /* ---------- Animated counters ---------- */
  const counters = $$('[data-count]');
  if (counters.length) {
    const animateCount = (el) => {
      const target = parseInt(el.dataset.count, 10);
      if (Number.isNaN(target)) return;
      const dur = 1400;
      const start = performance.now();
      const step = (now) => {
        const progress = Math.min((now - start) / dur, 1);
        const eased = 1 - Math.pow(1 - progress, 3);
        el.textContent = Math.round(eased * target);
        if (progress < 1) requestAnimationFrame(step);
      };
      requestAnimationFrame(step);
    };
    const counterObs = new IntersectionObserver((entries, obs) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) { animateCount(entry.target); obs.unobserve(entry.target); }
      });
    }, { threshold: 0.5 });
    counters.forEach(c => counterObs.observe(c));
  }

  /* ---------- Skill bar fill on view ---------- */
  const bars = $$('.bar i');
  if (bars.length) {
    const barObs = new IntersectionObserver((entries, obs) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) { entry.target.style.transform = 'scaleX(1)'; obs.unobserve(entry.target); }
      });
    }, { threshold: 0.3 });
    bars.forEach(b => barObs.observe(b));
  }

  /* ---------- Generic scroll reveal ---------- */
  const revealTargets = $$(
    '.about-card, .kpi, .panel, .tl-item, .proj-card, .contact-item, .detail-info, .stack-tile, .cert-card, .focus-card'
  );
  if (revealTargets.length) {
    revealTargets.forEach(el => el.classList.add('reveal'));
    const revealObs = new IntersectionObserver((entries, obs) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) { entry.target.classList.add('in'); obs.unobserve(entry.target); }
      });
    }, { threshold: 0.15 });
    revealTargets.forEach(el => revealObs.observe(el));
  }

  /* ---------- Projects filter + search ---------- */
  const filterChips = $$('.filter-chip');
  const projCards = $$('.proj-card');
  const projSearch = document.getElementById('projSearch');
  const projEmpty = document.getElementById('projEmpty');

  if (projCards.length) {
    let activeFilter = 'all';

    const applyProjectFilters = () => {
      const term = (projSearch && projSearch.value ? projSearch.value : '').trim().toLowerCase();
      let visibleCount = 0;
      projCards.forEach(card => {
        const cats = (card.dataset.cat || '').split(' ');
        const matchesFilter = activeFilter === 'all' || cats.includes(activeFilter);
        const text = card.textContent.toLowerCase();
        const matchesSearch = !term || text.includes(term);
        const show = matchesFilter && matchesSearch;
        card.classList.toggle('hide', !show);
        if (show) visibleCount++;
      });
      if (projEmpty) projEmpty.classList.toggle('show', visibleCount === 0);
    };

    if (filterChips.length) {
      filterChips.forEach(chip => {
        chip.addEventListener('click', () => {
          filterChips.forEach(c => c.classList.remove('active'));
          chip.classList.add('active');
          activeFilter = chip.dataset.filter;
          applyProjectFilters();
        });
      });
    }

    if (projSearch) {
      projSearch.addEventListener('input', applyProjectFilters);
    }
  }

  /* ---------- Project detail data ---------- */
  const PROJECTS = {
    auctionx: {
      title: 'Auction X', category: 'Full Stack Web App', duration: '3 Months', team: '1', role: 'Full Stack Developer',
      desc: 'A real-time auction platform for cricket lovers. Players can be listed, bid live and teams can manage their squads.',
      stack: ['React','Node.js','MongoDB','Socket.IO','Express'],
      features: ['Real-time live auction','Player management','Budget management','Team management','Bid history & analytics']
    },
    weather: {
      title: 'Weather App', category: 'Web App', duration: '2 Weeks', team: '1', role: 'Frontend Developer',
      desc: 'A clean, fast weather forecasting app with live conditions, hourly and 7-day outlooks for any city in the world.',
      stack: ['JavaScript','OpenWeather API','CSS3'],
      features: ['Live current conditions','7-day forecast','Geolocation search','Unit toggle (°C/°F)']
    },
    taskmanager: {
      title: 'Task Manager', category: 'Full Stack Web App', duration: '1 Month', team: '1', role: 'Full Stack Developer',
      desc: 'A task management app with boards, due dates and real-time sync so teams stay aligned on priorities.',
      stack: ['React','Firebase','Tailwind CSS'],
      features: ['Drag-and-drop boards','Real-time sync','Due date reminders','Team assignment']
    },
    ecommerce: {
      title: 'E-Commerce', category: 'Full Stack Web App', duration: '2 Months', team: '2', role: 'Full Stack Developer',
      desc: 'An online store with product catalog, cart, and secure checkout built for small businesses to sell globally.',
      stack: ['Next.js','Stripe','MongoDB'],
      features: ['Secure checkout','Inventory sync','Order tracking','Admin dashboard']
    },
    chatapp: {
      title: 'Chat App', category: 'Full Stack Web App', duration: '3 Weeks', team: '1', role: 'Full Stack Developer',
      desc: 'A real-time chat application with rooms, typing indicators and message history.',
      stack: ['Socket.IO','Express','JavaScript'],
      features: ['Real-time messaging','Typing indicators','Chat rooms','Message history']
    },
    portfolio: {
      title: 'Portfolio Website', category: 'UI / UX', duration: '2 Weeks', team: '1', role: 'Designer & Developer',
      desc: 'A personal portfolio designed to present dual career identity — developer and logistics professional — with a cinematic feel.',
      stack: ['HTML','CSS','JavaScript'],
      features: ['Dual-world navigation','Animated timeline','Responsive design','AI assistant widget']
    },
    axiora: {
      title: 'Axiora AI', category: 'AI Prototype', duration: 'Ongoing', team: '1', role: 'Founder & Developer',
      desc: 'An early-stage startup idea blending AI with real-world logistics operations — see the Startup page for the full vision.',
      stack: ['React','Node.js','OpenAI API','MongoDB'],
      features: ['AI-assisted shipment planning','Natural language operations queries','Prototype dashboard','Roadmap toward automation']
    },
    odooinventory: {
      title: 'Odoo Inventory Automation', category: 'ERP Customization', duration: '1 Month', team: '1', role: 'Odoo Developer',
      desc: 'Custom Odoo module that automated reorder alerts and synced warehouse stock across multiple locations.',
      stack: ['Odoo', 'Python', 'PostgreSQL'],
      features: ['Automated reorder alerts','Multi-warehouse stock sync','Custom reporting dashboard','Reduced manual stock errors']
    }
  };

  const projectDetail = document.getElementById('projectDetail');
  const projectsSection = document.getElementById('projects');

  function openProjectDetail(key) {
    if (!projectDetail || !projectsSection) return;
    const p = PROJECTS[key];
    if (!p) return;
    const set = (id, val) => { const el = document.getElementById(id); if (el) el.textContent = val; };
    set('detailTitle', p.title);
    set('detailDesc', p.desc);
    set('dCategory', p.category);
    set('dDuration', p.duration);
    set('dTeam', p.team);
    set('dRole', p.role);

    const stackEl = document.getElementById('detailStack');
    if (stackEl) stackEl.innerHTML = p.stack.map(s => `<span>${s}</span>`).join('');

    const featEl = document.getElementById('dFeatures');
    if (featEl) featEl.innerHTML = p.features.map(f => `<li>${f}</li>`).join('');

    projectsSection.style.display = 'none';
    projectDetail.classList.add('active');
    $$('.reveal', projectDetail).forEach(el => el.classList.add('in'));
    window.scrollTo({ top: projectDetail.offsetTop - 90, behavior: 'smooth' });
  }

  $$('[data-project]').forEach(trigger => {
    trigger.addEventListener('click', () => openProjectDetail(trigger.dataset.project));
  });

  const backToProjects = document.getElementById('backToProjects');
  if (backToProjects && projectDetail && projectsSection) {
    backToProjects.addEventListener('click', () => {
      projectDetail.classList.remove('active');
      projectsSection.style.display = '';
      projectsSection.scrollIntoView({ behavior: 'smooth' });
    });
  }

  /* ---------- Skills tabs ---------- */
  const skillTabs = $$('.skill-tab');
  const skillPanels = $$('.skill-tab-panel');
  if (skillTabs.length) {
    skillTabs.forEach(tab => {
      tab.addEventListener('click', () => {
        skillTabs.forEach(t => t.classList.remove('active'));
        skillPanels.forEach(p => p.classList.remove('active'));
        tab.classList.add('active');
        const panel = document.querySelector(`.skill-tab-panel[data-panel="${tab.dataset.tab}"]`);
        if (panel) {
          panel.classList.add('active');
          $$('.bar i', panel).forEach(i => { i.style.transform = 'scaleX(0)'; requestAnimationFrame(() => requestAnimationFrame(() => i.style.transform = 'scaleX(1)')); });
        }
      });
    });
  }

  /* ---------- Contact form ---------- */
  const contactForm = document.getElementById('contactForm');
  const formNote = document.getElementById('formNote');
  if (contactForm && formNote) {
    contactForm.addEventListener('submit', (e) => {
      e.preventDefault();
      formNote.textContent = "Thanks — your message has been noted. I'll get back to you soon!";
      contactForm.reset();
      setTimeout(() => formNote.textContent = '', 5000);
    });
  }

  /* ---------- AI Assistant ---------- */
  const aiFab = document.getElementById('aiFab');
  const aiPanel = document.getElementById('aiPanel');
  const aiClose = document.getElementById('aiClose');
  const aiBody = document.getElementById('aiBody');
  const aiForm = document.getElementById('aiForm');
  const aiInput = document.getElementById('aiInput');
  const aiSuggestions = document.getElementById('aiSuggestions');

  if (aiFab && aiPanel) {
    aiFab.addEventListener('click', () => aiPanel.classList.toggle('open'));
    if (aiClose) aiClose.addEventListener('click', () => aiPanel.classList.remove('open'));

    const AI_RESPONSES = [
      { keys: ['about', 'who', 'roshan'], reply: "Roshan is a Full Stack Developer and Logistics Professional based in Kerala, India. He builds web apps and optimizes supply chain operations — a rare dual skill set." },
      { keys: ['project', 'built', 'work'], reply: "He's built Auction X (a live auction platform), a Weather App, a Task Manager, an E-Commerce store, a Chat App and this Portfolio. Check the Projects page for details!" },
      { keys: ['skill', 'tech', 'stack'], reply: "His core stack: JavaScript, React, Node.js, Python, MongoDB, plus supply chain & inventory management skills from the logistics side." },
      { keys: ['resume', 'cv'], reply: "You can download his resume from the Developer World page — look for the 'Download Resume' button." },
      { keys: ['contact', 'email', 'reach', 'hire'], reply: "You can reach Roshan at roshan@example.com or through the Contact page. He's open to work worldwide." },
      { keys: ['experience', 'year'], reply: "Roshan has 3+ years of experience across development and logistics roles, having started his tech journey in 2020 with no formal IT background." },
      { keys: ['logistics', 'supply', 'warehouse'], reply: "On the logistics side, Roshan manages 120+ shipments across 35+ countries with a 98% on-time delivery rate. Check the Logistics World page!" },
    ];

    function getAIReply(text) {
      const lower = text.toLowerCase();
      const found = AI_RESPONSES.find(r => r.keys.some(k => lower.includes(k)));
      return found ? found.reply : "That's a great question! For specifics, try the Projects, Developer or Contact pages — or ask me about his projects, skills, or experience.";
    }

    function addAIMessage(text, who) {
      const div = document.createElement('div');
      div.className = `ai-msg ai-msg-${who}`;
      div.textContent = text;
      aiBody.appendChild(div);
      aiBody.scrollTop = aiBody.scrollHeight;
    }

    function handleAIQuery(text) {
      if (!text.trim()) return;
      addAIMessage(text, 'user');
      setTimeout(() => addAIMessage(getAIReply(text), 'bot'), 420);
    }

    if (aiForm && aiInput) {
      aiForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const val = aiInput.value;
        aiInput.value = '';
        handleAIQuery(val);
      });
    }

    if (aiSuggestions) {
      $$('button', aiSuggestions).forEach(btn => {
        btn.addEventListener('click', () => handleAIQuery(btn.dataset.q));
      });
    }
  }

});

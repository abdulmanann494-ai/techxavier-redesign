(() => {
  'use strict';

  const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const hasGSAP = typeof window.gsap !== 'undefined';
  const hasScrollTrigger = typeof window.ScrollTrigger !== 'undefined';
  const hasLenis = typeof window.Lenis !== 'undefined';

  /* 1. Webflow-Grade Lenis Smooth Inertial Scroll + GSAP Ticker Sync */
  let lenis = null;
  if (hasLenis && !prefersReduced) {
    lenis = new window.Lenis({
      duration: 1.15,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
      touchMultiplier: 1.5
    });

    if (hasGSAP && hasScrollTrigger) {
      window.gsap.registerPlugin(window.ScrollTrigger);
      lenis.on('scroll', window.ScrollTrigger.update);
      window.gsap.ticker.add((time) => {
        lenis.raf(time * 1000);
      });
      window.gsap.ticker.lagSmoothing(0);
    } else {
      const raf = (t) => { lenis.raf(t); requestAnimationFrame(raf); };
      requestAnimationFrame(raf);
    }
  } else if (hasGSAP && hasScrollTrigger) {
    window.gsap.registerPlugin(window.ScrollTrigger);
  }

  // Smooth anchor scrolling via Lenis when active
  document.querySelectorAll('a[href^="#"]').forEach((anchor) => {
    anchor.addEventListener('click', (e) => {
      const targetId = anchor.getAttribute('href');
      if (!targetId || targetId === '#') return;
      const targetEl = document.querySelector(targetId);
      if (targetEl) {
        e.preventDefault();
        closeMobileMenu();
        if (lenis) {
          lenis.scrollTo(targetEl, { offset: -86 });
        } else {
          targetEl.scrollIntoView({ behavior: 'smooth' });
        }
      }
    });
  });

  /* 2. Sticky Navbar Scroll Frost State */
  const navbar = document.getElementById('navbar');
  function syncNav() {
    navbar.classList.toggle('is-scrolled', window.scrollY > 18);
  }
  window.addEventListener('scroll', syncNav, { passive: true });
  syncNav();

  /* 3. GSAP Hover & Click Mega-Menus (The Small Square Interaction) */
  const dropdowns = Array.from(document.querySelectorAll('.nav-dropdown'));
  dropdowns.forEach((dd) => {
    const btn = dd.querySelector('.nav-drop-btn');
    const menu = dd.querySelector('.mega-menu');
    const items = menu.querySelectorAll('.mega-item');
    let leaveTimer = null;

    function openDD() {
      clearTimeout(leaveTimer);
      dropdowns.forEach((other) => {
        if (other !== dd) closeDD(other);
      });
      if (dd.classList.contains('is-open')) return;
      dd.classList.add('is-open');
      btn.setAttribute('aria-expanded', 'true');

      if (hasGSAP && !prefersReduced) {
        window.gsap.killTweensOf([menu, items]);
        window.gsap.fromTo(menu,
          { opacity: 0, y: -10 },
          { opacity: 1, y: 0, duration: 0.28, ease: 'power3.out' }
        );
        window.gsap.fromTo(items,
          { opacity: 0, y: 6 },
          { opacity: 1, y: 0, duration: 0.28, stagger: 0.035, ease: 'power2.out' }
        );
      } else {
        menu.style.opacity = '1';
      }
    }

    function closeDD(target = dd) {
      const m = target.querySelector('.mega-menu');
      const b = target.querySelector('.nav-drop-btn');
      target.classList.remove('is-open');
      b.setAttribute('aria-expanded', 'false');
      if (hasGSAP && !prefersReduced) {
        window.gsap.to(m, { opacity: 0, y: -6, duration: 0.16, ease: 'power2.in' });
      } else {
        m.style.opacity = '0';
      }
    }

    let lastHoverOpen = 0;

    dd.addEventListener('mouseenter', () => {
      if (!dd.classList.contains('is-open')) {
        lastHoverOpen = Date.now();
        openDD();
      } else {
        clearTimeout(leaveTimer);
      }
    });
    dd.addEventListener('mouseleave', () => {
      leaveTimer = setTimeout(() => closeDD(dd), 160);
    });
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      if (dd.classList.contains('is-open') && Date.now() - lastHoverOpen > 350) {
        closeDD(dd);
      } else {
        openDD();
      }
    });
  });

  document.addEventListener('click', (e) => {
    dropdowns.forEach((dd) => {
      if (!dd.contains(e.target)) {
        dd.classList.remove('is-open');
        dd.querySelector('.nav-drop-btn').setAttribute('aria-expanded', 'false');
      }
    });
  });

  /* 4. Mobile Menu */
  const hamburger = document.getElementById('hamburger');
  const mobileMenu = document.getElementById('mobile-menu');
  function closeMobileMenu() {
    hamburger.classList.remove('is-open');
    hamburger.setAttribute('aria-expanded', 'false');
    mobileMenu.classList.remove('is-open');
    mobileMenu.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
  }
  hamburger.addEventListener('click', () => {
    const open = !mobileMenu.classList.contains('is-open');
    hamburger.classList.toggle('is-open', open);
    hamburger.setAttribute('aria-expanded', String(open));
    mobileMenu.classList.toggle('is-open', open);
    mobileMenu.setAttribute('aria-hidden', String(!open));
    document.body.style.overflow = open ? 'hidden' : '';
  });

  /* 5. GSAP + ScrollTrigger Motion Choreography (Hero, Perspective Reel, Reveals & Parallax) */
  if (hasGSAP && !prefersReduced) {
    window.gsap.from('.gs-hero', {
      y: 26,
      opacity: 0,
      duration: 0.9,
      stagger: 0.12,
      ease: 'power3.out',
      clearProps: 'transform,opacity'
    });

    if (hasScrollTrigger) {
      const heroReel = document.getElementById('hero-reel');
      if (heroReel) {
        window.gsap.fromTo(heroReel,
          { rotateX: 5, scale: 0.975 },
          {
            rotateX: 0,
            scale: 1,
            ease: 'none',
            scrollTrigger: {
              trigger: heroReel,
              start: 'top 90%',
              end: 'top 25%',
              scrub: 0.6
            }
          }
        );
      }

      window.gsap.utils.toArray('.gs-reveal').forEach((el) => {
        window.gsap.from(el, {
          y: 34,
          opacity: 0,
          duration: 0.85,
          ease: 'power3.out',
          clearProps: 'transform,opacity',
          scrollTrigger: {
            trigger: el,
            start: 'top 86%',
            once: true
          }
        });
      });

      window.gsap.utils.toArray('.parallax-img').forEach((img) => {
        window.gsap.fromTo(img,
          { scale: 1.07 },
          {
            scale: 1.0,
            ease: 'none',
            scrollTrigger: {
              trigger: img.parentElement,
              start: 'top bottom',
              end: 'bottom top',
              scrub: 0.6
            }
          }
        );
      });
    }
  }

  /* 5B. Interactive Hero Showreel (Auto-Cycle + Click Pills + Specular Cursor Sheen) */
  const reelStage = document.getElementById('hero-reel');
  const reelImgs = Array.from(document.querySelectorAll('.reel-img'));
  const reelPills = Array.from(document.querySelectorAll('.reel-pill'));
  const reelMetric = document.getElementById('reel-metric');
  const REEL_METRICS = [
    '0.4s Median LCP · 100% Client IP',
    '94% Automated Workflows · <2s AI Latency',
    '12.4M Events/Wk · 99.2% Success Rate'
  ];
  let reelIdx = 0;
  let reelTimer = null;

  function setReelSlide(idx) {
    reelIdx = idx % reelImgs.length;
    reelImgs.forEach((img, i) => img.classList.toggle('is-active', i === reelIdx));
    reelPills.forEach((pill, i) => {
      const on = i === reelIdx;
      pill.classList.remove('is-active');
      void pill.offsetWidth;
      pill.classList.toggle('is-active', on);
      pill.setAttribute('aria-selected', String(on));
    });
    if (reelMetric) reelMetric.textContent = REEL_METRICS[reelIdx];
  }

  function startReelCycle() {
    clearInterval(reelTimer);
    if (!prefersReduced) {
      reelTimer = setInterval(() => setReelSlide(reelIdx + 1), 5400);
    }
  }

  if (reelStage && reelImgs.length) {
    reelPills.forEach((pill) => {
      pill.addEventListener('click', () => {
        setReelSlide(Number(pill.dataset.reelIdx));
        startReelCycle();
      });
    });

    reelStage.addEventListener('mousemove', (e) => {
      const r = reelStage.getBoundingClientRect();
      reelStage.style.setProperty('--mx', `${e.clientX - r.left}px`);
      reelStage.style.setProperty('--my', `${e.clientY - r.top}px`);
    });

    startReelCycle();
  }

  /* 6. Pinned Horizontal Scroll 10-Project Showcase + "Show All 32 Projects" Archive */
  const hworkSection = document.getElementById('work');
  const hworkViewport = document.getElementById('hwork-viewport');
  const hworkTrack = document.getElementById('hwork-track');
  const hworkCounter = document.getElementById('hwork-counter');
  const hworkFill = document.getElementById('hwork-progress-fill');
  const hwPrev = document.getElementById('hw-prev');
  const hwNext = document.getElementById('hw-next');
  const hwCards = Array.from(document.querySelectorAll('.hw-card'));
  let hwST = null;

  function updateHwProgress(prog) {
    const clamped = Math.max(0, Math.min(1, prog));
    const idx = Math.min(10, Math.round(clamped * 10) + 1);
    if (hworkCounter) {
      hworkCounter.textContent = idx <= 10 ? `${String(idx).padStart(2, '0')} / 10` : 'ALL 32+';
    }
    if (hworkFill) {
      hworkFill.style.width = `${Math.max(8, clamped * 100)}%`;
    }
  }

  function setupHorizontalWork() {
    if (hwST) { hwST.kill(); hwST = null; }
    if (!hworkSection || !hworkTrack || !hworkViewport) return;

    const isDesktop = window.innerWidth >= 1024;
    if (isDesktop && hasGSAP && hasScrollTrigger && !prefersReduced) {
      window.gsap.set(hworkTrack, { x: 0 });
      const getDistance = () => Math.max(0, hworkTrack.scrollWidth - window.innerWidth + 48);

      const tween = window.gsap.to(hworkTrack, {
        x: () => -getDistance(),
        ease: 'none',
        scrollTrigger: {
          trigger: hworkSection,
          start: 'top 90px',
          end: () => `+=${Math.max(900, getDistance())}`,
          pin: true,
          scrub: 0.7,
          invalidateOnRefresh: true,
          onUpdate: (self) => updateHwProgress(self.progress)
        }
      });
      hwST = tween.scrollTrigger;
    } else {
      window.gsap && window.gsap.set(hworkTrack, { clearProps: 'transform' });
    }
  }

  if (hworkViewport) {
    hworkViewport.addEventListener('scroll', () => {
      if (window.innerWidth < 1024) {
        const max = Math.max(1, hworkViewport.scrollWidth - hworkViewport.clientWidth);
        updateHwProgress(hworkViewport.scrollLeft / max);
      }
    }, { passive: true });
  }

  function stepHorizontal(dir) {
    if (window.innerWidth < 1024 && hworkViewport) {
      hworkViewport.scrollBy({ left: dir * 340, behavior: 'smooth' });
      return;
    }
    if (hwST) {
      const span = hwST.end - hwST.start;
      const stepPx = span / 10;
      const nextY = Math.max(hwST.start, Math.min(hwST.end, window.scrollY + dir * stepPx));
      if (lenis) lenis.scrollTo(nextY);
      else window.scrollTo({ top: nextY, behavior: 'smooth' });
    }
  }

  if (hwPrev) hwPrev.addEventListener('click', () => stepHorizontal(-1));
  if (hwNext) hwNext.addEventListener('click', () => stepHorizontal(1));

  window.addEventListener('load', setupHorizontalWork);
  window.addEventListener('resize', () => {
    clearTimeout(window.__hwResizeT);
    window.__hwResizeT = setTimeout(setupHorizontalWork, 180);
  });
  setupHorizontalWork();

  /* 6B. 32-Project Studio Archive & Quick-Inspect Lightbox Data */
  const PROJECTS_32 = [
    { id: 'kestrel', name: 'Kestrel', cat: 'SaaS & Web Apps', img: './assets/portfolio/p01-kestrel.webp', metric: '94% Win Velocity · $1.42M Pipeline', stack: 'Next.js · TypeScript · Tailwind · HubSpot API', summary: 'Dark-obsidian B2B revenue operations hero and live pipeline telemetry interface built for enterprise sales speed.', kpis: [['94%', 'Win velocity score'], ['$1.42M', 'Pipeline visibility'], ['0.4s', 'Global edge LCP']] },
    { id: 'velora', name: 'Velora', cat: 'AI & Automation', img: './assets/portfolio/p02-velora.webp', metric: '4.8 ★ Rating · Zero-fail workflows', stack: 'React · Node.js · Webhooks · Stripe Billing', summary: 'Depth-masked twilight editorial landing experience wrapping a node-based autonomous webhook and billing sync engine.', kpis: [['99.9%', 'Workflow reliability'], ['2,600+', 'Customer reviews'], ['<2s', 'AI triage speed']] },
    { id: 'aetherflow', name: 'AetherFlow', cat: 'SaaS & Web Apps', img: './assets/portfolio/p03-aetherflow.webp', metric: '<1.5s Dispatch · Multi-team OS', stack: 'Next.js · GraphQL · PostgreSQL · Redis', summary: 'Cross-department orchestration platform connecting inbound lead forms, AI qualification, and instant queue dispatch.', kpis: [['<1.5s', 'Lead dispatch time'], ['3×', 'Faster handoffs'], ['100%', 'Audit coverage']] },
    { id: 'aurelia', name: 'Aurelia', cat: 'FinTech', img: './assets/portfolio/p04-aurelia.webp', metric: '+$24M TVL · Global treasury UI', stack: 'Next.js · Stripe Treasury · Plaid · SOC2', summary: 'Editorial luxury fintech experience pairing Greco-Roman sculpture art direction with multi-currency treasury controls.', kpis: [['+$24M', 'Managed volume'], ['42', 'Global currencies'], ['0.5s', 'Card portal speed']] },
    { id: 'pulsegrid', name: 'PulseGrid', cat: 'SaaS & Web Apps', img: './assets/portfolio/p05-pulsegrid.webp', metric: '+18.4% NRR · 153K+ users tracked', stack: 'React 19 · ClickHouse · TypeScript · Tailwind', summary: 'High-clarity product analytics and cohort attribution platform replacing cluttered spreadsheets with live growth telemetry.', kpis: [['+18.4%', 'Revenue expansion'], ['153K+', 'Monthly users'], ['92%', 'Feature adoption']] },
    { id: 'cadence', name: 'Cadence', cat: 'AI & Automation', img: './assets/portfolio/p06-cadence.webp', metric: '92% Follow-up · Call Intelligence', stack: 'Python AI · WebRTC · Next.js · Linear API', summary: 'Voice and meeting intelligence suite capturing action items, sentiment, and CRM updates automatically after every call.', kpis: [['92%', 'Action follow-through'], ['+41%', 'Team velocity'], ['20K+', 'Active teams']] },
    { id: 'strata', name: 'Strata', cat: 'UI/UX Systems', img: './assets/portfolio/p07-strata.webp', metric: '0.4s Triage · Executive inbox UI', stack: 'Next.js · Electron · Keyboard-First UI', summary: 'Atmospheric alpine-to-obsidian brand flagship and keyboard-driven executive communications workspace.', kpis: [['0.4s', 'Search latency'], ['65%', 'Fewer manual replies'], ['99.9%', 'Uptime SLA']] },
    { id: 'vanta', name: 'Vanta Ledger', cat: 'FinTech', img: './assets/portfolio/p08-vanta.webp', metric: '$24.8K/mo Saved · Spend control', stack: 'React · Node.js · Hardware Auth · PostgreSQL', summary: 'Real-time corporate spend rule engine uniting editorial studio photography with dark espresso telemetry cards.', kpis: [['$24.8K', 'Avg. monthly savings'], ['72%', 'Auto-approved ops'], ['+18.4%', 'Audit efficiency']] },
    { id: 'veritas', name: 'Veritas', cat: 'AI & Automation', img: './assets/portfolio/p09-veritas.webp', metric: '100% SOC2 Ready · Policy engine', stack: 'Next.js · Python · Automated Policy Graphs', summary: 'Enterprise compliance automation website and policy-review node canvas with bold cobalt architectural depth.', kpis: [['100%', 'Compliance aligned'], ['85%', 'Less manual review'], ['0', 'Audit bottlenecks']] },
    { id: 'kova', name: 'Kova Pay', cat: 'FinTech', img: './assets/portfolio/p10-kova.webp', metric: '42 Currencies · Frictionless FX', stack: 'React · Wise/Stripe Rails · Mobile Web', summary: 'Crisp gallery-white cross-border payments platform engineered for instant contractor and founder transfers.', kpis: [['42', 'Supported currencies'], ['<30s', 'Transfer scheduling'], ['99.4%', 'Settlement rate']] },
    { id: 'meridian', name: 'Meridian CRM', cat: 'SaaS & Web Apps', img: './assets/portfolio/p11-meridian.webp', metric: '1,000+ Sales Teams · +210% Demo Rate', stack: 'Next.js · TypeScript · HubSpot Sync · Tailwind', summary: 'Surrealist editorial revenue CRM flagship built to turn cold B2B visitors into qualified enterprise pipeline.', kpis: [['+210%', 'Demo conversion'], ['1,000+', 'Sales teams'], ['0.4s', 'Hero LCP']] },
    { id: 'solvex', name: 'Solvex Capital', cat: 'FinTech', img: './assets/portfolio/p12-solvex.webp', metric: '38,192 Active Accounts · 72% Deployed', stack: 'React 19 · Stripe Treasury · Node.js · PostgreSQL', summary: 'Tactile editorial treasury experience pairing warm metallic card art direction with live capital allocation telemetry.', kpis: [['38,192', 'Active accounts'], ['72%', 'Capital deployed'], ['<0.5s', 'Widget latency']] },
    { id: 'nordic', name: 'Nordic Banking', cat: 'FinTech', img: './assets/portfolio/p13-nordic.webp', metric: '99.99% Uptime · 4.8 ★ Consumer App', stack: 'Next.js · Swift & Kotlin · Plaid · Design System', summary: 'Gallery-white mobile banking flagship uniting orbital balance visualization with zero-friction multi-card controls.', kpis: [['99.99%', 'Core uptime'], ['4.8 ★', 'App store score'], ['+$3.5K', 'Avg. monthly flow']] },
    { id: 'cortex', name: 'Cortex Enterprise AI', cat: 'AI & Automation', img: './assets/portfolio/p14-cortex.webp', metric: '1.24M Monthly Runs · 84% Automated', stack: 'Python Agents · Next.js · ClickHouse · Webhooks', summary: 'Split-screen enterprise AI integration layer connecting internal workflows, audit logs, and live execution analytics.', kpis: [['1.24M', 'Workflow runs'], ['84%', 'Automation rate'], ['99.9%', 'Integration health']] },
    { id: 'helios', name: 'Helios Energy', cat: 'UI/UX Systems', img: './assets/portfolio/p15-helios.webp', metric: 'Clean Grid Layer · 5 Enterprise Pilots', stack: 'Next.js · Real-Time Telemetry · Design System', summary: 'High-contrast painterly brand flagship and grid orchestration web architecture engineered for clean-energy infrastructure.', kpis: [['+165%', 'Pilot inquiries'], ['0.5s', 'Edge render'], ['100%', 'Lighthouse SEO']] },
    { id: 'lumina', name: 'Lumina Telemetry', cat: 'SaaS & Web Apps', img: './assets/portfolio/p16-lumina.webp', metric: '12.4M Events/Wk · 99.2% Success Rate', stack: 'React · TypeScript · Kafka · Time-Series UI', summary: 'Frosted dark-glass observability workspace engineered to monitor 1,800+ concurrent AI agents in real time.', kpis: [['12.4M', 'Weekly events'], ['99.2%', 'Success rate'], ['1,836', 'Active agents']] },
    { id: 'tx-ops-suite', name: 'TechXavier AI Voice OS', cat: 'AI & Automation', img: './assets/v2/hero-flagship-reel-tx.webp', metric: '96% Automated · $482K Tracked', stack: 'Twilio Voice · OpenAI · Next.js App', summary: 'Flagship multi-screen AI voice receptionist, live transcript analyzer, and service call dispatch system.' },
    { id: 'educore', name: 'EduCore Offline LMS', cat: 'SaaS & Web Apps', img: '', metric: 'Offline-First · Multi-Campus ERP', stack: 'Next.js · IndexedDB · Node.js', summary: 'Complete school management and learning platform resilient across low-connectivity regions.' },
    { id: 'globex', name: 'Globex Enterprise ERP', cat: 'SaaS & Web Apps', img: '', metric: 'Supply Chain + Inventory Sync', stack: 'React · PostgreSQL · Microservices', summary: 'Custom warehouse, procurement, and supply-chain operations platform built for zero spreadsheet drift.' },
    { id: 'bistroflow', name: 'BistroFlow Cloud POS', cat: 'SaaS & Web Apps', img: '', metric: 'Offline POS + Kitchen Display', stack: 'Electron · React · WebSockets', summary: 'Real-time multi-table restaurant POS and kitchen order routing system with offline resilience.' },
    { id: 'carepulse', name: 'CarePulse Medical Portal', cat: 'SaaS & Web Apps', img: '', metric: '100% HIPAA & SOC2 Compliance', stack: 'TypeScript · Encrypted PostgreSQL', summary: 'Multi-clinic patient intake, telehealth scheduling, and encrypted medical records platform.' },
    { id: 'justlaw', name: 'JustLaw Legal Engine', cat: 'UI/UX Systems', img: '', metric: 'High-Converting Practice Web', stack: 'Next.js · Technical SEO · Schema', summary: 'Conversion-focused law firm web platform engineered for local search capture and intake.' },
    { id: 'mockupidea', name: 'Mockupidea Studio', cat: 'UI/UX Systems', img: '', metric: 'In-Browser Canvas Generator', stack: 'React · HTML5 Canvas · WebGL', summary: 'Online interactive mockup generator and digital asset platform for product designers.' },
    { id: 'biotech-ai', name: 'Helix AI Biotech Portal', cat: 'UI/UX Systems', img: '', metric: 'SaaS Marketing + App UI System', stack: 'Figma Systems · Next.js · GSAP', summary: 'Modern biotech research SaaS website paired with a clean wet-lab data dashboard.' },
    { id: 'roofly', name: 'Roofly Local SEO Engine', cat: 'SaaS & Web Apps', img: '', metric: '#1 Map Pack in 14 Regions', stack: 'Next.js · Programmatic Local SEO', summary: 'Hyperlocal roofing platform ranking #1 across 14 service markets with instant estimate capture.' },
    { id: 'pestiva', name: 'Pestiva Dispatch SaaS', cat: 'AI & Automation', img: '', metric: '15,000+ Monthly Work Orders', stack: 'Node.js · Automated Dispatch · Billing', summary: 'Automated route scheduling, technician mobile sync, and recurring subscription billing SaaS.' },
    { id: 'aquapipe', name: 'AquaPipe Booking Portal', cat: 'SaaS & Web Apps', img: '', metric: '24/7 Emergency SMS Intake', stack: 'Next.js · Twilio · Calendar Sync', summary: 'Sub-second emergency plumbing service booking engine with instant SMS technician alert.' },
    { id: 'bugfix', name: 'BugFix Service Suite', cat: 'AI & Automation', img: '', metric: 'Auto-Review Velocity Engine', stack: 'Twilio · Webhooks · Local SEO', summary: 'Automated post-service review generator and CRM booking portal for field teams.' },
    { id: 'sparkpro', name: 'SparkPro Smart Quoting', cat: 'AI & Automation', img: '', metric: 'Instant Panel Deposit Flow', stack: 'React Calculator · Stripe Deposits', summary: 'Interactive parameter-based electrical quoting engine collecting upfront deposits online.' },
    { id: 'ethnic-shop', name: 'Ayla Ethnic Commerce', cat: 'E-Commerce', img: '', metric: '+65% Mobile Sales Lift', stack: 'Headless Storefront · Stripe · CDN', summary: 'Editorial bespoke fashion storefront with size filtering and 1-page mobile checkout.' },
    { id: 'swiftbite', name: 'SwiftBite Delivery UX', cat: 'E-Commerce', img: '', metric: '4.9 App Store UX Rating', stack: 'React Native · Live Order Tracking', summary: 'Fast-food delivery mobile experience focused on 3-tap reorder speed and courier radar.' },
    { id: 'growth-lp', name: 'Northstar Growth Engine', cat: 'UI/UX Systems', img: '', metric: '200% Inbound Demo Lift', stack: 'Next.js · CRO Funnels · Analytics', summary: 'High-velocity B2B growth agency site engineered for qualified strategy call conversion.' }
  ];

  const archiveGrid = document.getElementById('archive-grid');
  const archiveFilters = Array.from(document.querySelectorAll('.arc-filter'));

  function renderArchive(cat = 'All') {
    if (!archiveGrid) return;
    const list = cat === 'All' ? PROJECTS_32 : PROJECTS_32.filter((p) => p.cat === cat);
    archiveGrid.innerHTML = list.map((p) => `
      <button type="button" class="arc-item" data-open-project="${p.id}">
        ${p.img
          ? `<div class="arc-thumb"><img src="${p.img}" alt="${p.name}" loading="lazy" /></div>`
          : `<div class="arc-thumb-mono"><span>${p.cat.toUpperCase()}</span><strong>${p.name}</strong></div>`
        }
        <div class="arc-body">
          <div class="arc-top"><strong>${p.name}</strong><span>${p.cat}</span></div>
          <div class="arc-metric">${p.metric}</div>
        </div>
      </button>
    `).join('');
  }
  renderArchive('All');

  archiveFilters.forEach((btn) => {
    btn.addEventListener('click', () => {
      archiveFilters.forEach((b) => b.classList.remove('is-on'));
      btn.classList.add('is-on');
      renderArchive(btn.dataset.cat);
    });
  });

  document.querySelectorAll('[data-open-archive]').forEach((btn) => {
    btn.addEventListener('click', () => openModal('archive-modal'));
  });

  document.addEventListener('click', (e) => {
    const trigger = e.target.closest('[data-open-project]');
    if (!trigger) return;
    const p = PROJECTS_32.find((x) => x.id === trigger.dataset.openProject);
    if (!p) return;
    document.getElementById('proj-cat').textContent = `${p.cat.toUpperCase()} · ${p.stack}`;
    document.getElementById('proj-title').textContent = p.name;
    const kpiHtml = p.kpis
      ? `<div class="proj-kpis">${p.kpis.map((k) => `<div class="proj-kpi"><strong class="tabular">${k[0]}</strong><span>${k[1]}</span></div>`).join('')}</div>`
      : '';
    document.getElementById('proj-preview-wrap').innerHTML = `
      ${p.img ? `<div class="proj-hero-img"><img src="${p.img}" alt="${p.name}" /></div>` : ''}
      <p class="proj-summary">${p.summary}</p>
      ${kpiHtml}
      <div class="hero-actions">
        <button type="button" class="cta-pill" id="proj-book-btn"><span>Build Something Similar</span><span class="arrow">&rarr;</span></button>
        <button type="button" class="cta-pill cta-pill-white" id="proj-back-arc">All 32 Projects</button>
      </div>
    `;
    document.getElementById('proj-book-btn').addEventListener('click', () => openModal('scheduler-modal'));
    document.getElementById('proj-back-arc').addEventListener('click', () => openModal('archive-modal'));
    openModal('project-modal');
  });

  /* 6C. Vertical Logo Slot Swapper (Proper Monochrome Vector Brand Marks + ±48px Transition) */
  const LOGO_SETS = [
    [
      { name: 'Stripe', svg: '<svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor" aria-hidden="true"><path d="M13.98 10.6c0-.83-.72-1.15-1.88-1.15-1.66 0-3.75.5-5.41 1.4V6.88c1.81-.72 3.6-1.01 5.41-1.01 4.43 0 7.42 2.18 7.42 5.91 0 5.48-7.55 4.5-7.55 6.89 0 .97.85 1.29 2.04 1.29 1.76 0 4.02-.72 5.8-1.71v4.01c-1.97.85-3.96 1.21-5.8 1.21-4.53 0-7.65-2.12-7.65-5.95 0-5.87 7.62-4.81 7.62-6.92Z"/></svg>' },
      { name: 'Next.js', svg: '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" aria-hidden="true"><circle cx="12" cy="12" r="9.5" stroke="currentColor" stroke-width="1.8"/><path d="M8.5 16.5V7.8l9.2 11.4M15.5 7.5v5.8" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>' },
      { name: 'Vercel', svg: '<svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor" aria-hidden="true"><path d="M12 3.5 21.5 20h-19L12 3.5Z"/></svg>' },
      { name: 'OpenAI', svg: '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" aria-hidden="true"><path d="M12 2.8a4.4 4.4 0 0 1 4 2.5 4.4 4.4 0 0 1 4.8 4.4 4.4 4.4 0 0 1-1.7 3.5 4.4 4.4 0 0 1-1.9 5.3 4.4 4.4 0 0 1-4.4-.2 4.4 4.4 0 0 1-4.8-4.4 4.4 4.4 0 0 1 1.7-3.5 4.4 4.4 0 0 1 2.3-7.6Z" stroke="currentColor" stroke-width="1.7"/><circle cx="12" cy="12" r="2.7" stroke="currentColor" stroke-width="1.6"/></svg>' },
      { name: 'Figma', svg: '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" aria-hidden="true"><rect x="6.5" y="3" width="5.5" height="5.5" rx="2.75" stroke="currentColor" stroke-width="1.8"/><rect x="12" y="3" width="5.5" height="5.5" rx="2.75" stroke="currentColor" stroke-width="1.8"/><rect x="6.5" y="8.75" width="5.5" height="5.5" rx="2.75" stroke="currentColor" stroke-width="1.8"/><circle cx="14.75" cy="11.5" r="2.75" stroke="currentColor" stroke-width="1.8"/><path d="M6.5 17.25a2.75 2.75 0 0 1 2.75-2.75H12v2.75a2.75 2.75 0 1 1-5.5 0Z" stroke="currentColor" stroke-width="1.8"/></svg>' },
      { name: 'Linear', svg: '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" aria-hidden="true"><circle cx="12" cy="12" r="9" stroke="currentColor" stroke-width="1.8"/><path d="M4.2 14.5 9.5 19.8M5.8 10.6l7.6 7.6M8.8 7.5l7.7 7.7" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"/></svg>' }
    ],
    [
      { name: 'Kestrel', svg: '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" aria-hidden="true"><path d="M4 17 11 4l3 7 6-4-7 13-3-7-6 4Z" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/></svg>' },
      { name: 'Velora', svg: '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" aria-hidden="true"><path d="M4.5 6.5 12 19l7.5-12.5" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/><circle cx="12" cy="7.5" r="2" fill="currentColor"/></svg>' },
      { name: 'Aurelia', svg: '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" aria-hidden="true"><circle cx="12" cy="12" r="8.5" stroke="currentColor" stroke-width="1.8"/><path d="M12 3.5v17M3.5 12h17" stroke="currentColor" stroke-width="1.5"/></svg>' },
      { name: 'Cortex', svg: '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" aria-hidden="true"><polygon points="12,3 20,7.5 20,16.5 12,21 4,16.5 4,7.5" stroke="currentColor" stroke-width="1.8"/><circle cx="12" cy="12" r="2.8" fill="currentColor"/></svg>' },
      { name: 'Solvex', svg: '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" aria-hidden="true"><path d="M7 8.5h10l-3-3.5M17 15.5H7l3 3.5" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"/></svg>' },
      { name: 'Lumina', svg: '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" aria-hidden="true"><circle cx="12" cy="12" r="4.2" fill="currentColor"/><path d="M12 2.5v3M12 18.5v3M2.5 12h3M18.5 12h3M5.3 5.3l2.1 2.1M16.6 16.6l2.1 2.1M18.7 5.3l-2.1 2.1M7.4 16.6l-2.1 2.1" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>' }
    ],
    [
      { name: 'AWS', svg: '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" aria-hidden="true"><path d="M4.5 14.5c4.5 3.6 10.5 3.6 15 0" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"/><path d="m17.5 12.8 2.5 1.7-1.6 2.5M6.5 10.5 9 5l2.5 5.5M7.3 9h3.4M13.5 5l1.3 5.5L16.3 6l1.5 4.5L19 5" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg>' },
      { name: 'Twilio', svg: '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" aria-hidden="true"><circle cx="12" cy="12" r="9" stroke="currentColor" stroke-width="1.8"/><circle cx="9.2" cy="9.2" r="1.5" fill="currentColor"/><circle cx="14.8" cy="9.2" r="1.5" fill="currentColor"/><circle cx="9.2" cy="14.8" r="1.5" fill="currentColor"/><circle cx="14.8" cy="14.8" r="1.5" fill="currentColor"/></svg>' },
      { name: 'Supabase', svg: '<svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor" aria-hidden="true"><path d="M13.3 20.6c-.5.6-1.5.2-1.5-.6v-6.5h6.7c1.1 0 1.7 1.3.9 2.1l-6.1 5Zm-2.6-17.2c.5-.6 1.5-.2 1.5.6v6.5H5.5c-1.1 0-1.7-1.3-.9-2.1l6.1-5Z"/></svg>' },
      { name: 'React', svg: '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" aria-hidden="true"><circle cx="12" cy="12" r="2" fill="currentColor"/><ellipse cx="12" cy="12" rx="9" ry="3.5" stroke="currentColor" stroke-width="1.6"/><ellipse cx="12" cy="12" rx="9" ry="3.5" transform="rotate(60 12 12)" stroke="currentColor" stroke-width="1.6"/><ellipse cx="12" cy="12" rx="9" ry="3.5" transform="rotate(120 12 12)" stroke="currentColor" stroke-width="1.6"/></svg>' },
      { name: 'PostgreSQL', svg: '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" aria-hidden="true"><ellipse cx="12" cy="7" rx="6.5" ry="2.8" stroke="currentColor" stroke-width="1.8"/><path d="M5.5 7v10c0 1.5 2.9 2.8 6.5 2.8s6.5-1.3 6.5-2.8V7M5.5 12c0 1.5 2.9 2.8 6.5 2.8s6.5-1.3 6.5-2.8" stroke="currentColor" stroke-width="1.8"/></svg>' },
      { name: 'Framer', svg: '<svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor" aria-hidden="true"><path d="M5.5 3.5h13v6h-6.5l6.5 6h-6.5V21l-6.5-5.5v-6h6.5l-6.5-6Z"/></svg>' }
    ]
  ];
  let logoSetIdx = 0;
  const logoNodes = Array.from(document.querySelectorAll('#tss-logos .tss-logo-word'));

  if (!prefersReduced && logoNodes.length) {
    setInterval(() => {
      logoSetIdx = (logoSetIdx + 1) % LOGO_SETS.length;
      const next = LOGO_SETS[logoSetIdx];
      logoNodes.forEach((node, i) => {
        setTimeout(() => {
          node.classList.add('is-out');
          setTimeout(() => {
            const item = next[i];
            if (item) {
              node.innerHTML = `${item.svg}<span>${item.name}</span>`;
            }
            node.classList.remove('is-out');
            node.classList.add('is-in');
            void node.offsetWidth;
            node.classList.remove('is-in');
          }, 340);
        }, i * 70);
      });
    }, 3400);
  }

  /* 7. Draggable Testimonials Carousel (Embla-Style Drag + Buttons) */
  const viewport = document.getElementById('carousel-viewport');
  const prevBtn = document.getElementById('car-prev');
  const nextBtn = document.getElementById('car-next');
  let isDown = false, startX = 0, scrollStart = 0;

  viewport.addEventListener('mousedown', (e) => {
    isDown = true;
    viewport.classList.add('is-dragging');
    startX = e.pageX - viewport.offsetLeft;
    scrollStart = viewport.scrollLeft;
  });
  window.addEventListener('mouseup', () => {
    isDown = false;
    viewport.classList.remove('is-dragging');
  });
  viewport.addEventListener('mousemove', (e) => {
    if (!isDown) return;
    e.preventDefault();
    const x = e.pageX - viewport.offsetLeft;
    viewport.scrollLeft = scrollStart - (x - startX) * 1.25;
  });

  prevBtn.addEventListener('click', () => viewport.scrollBy({ left: -384, behavior: 'smooth' }));
  nextBtn.addEventListener('click', () => viewport.scrollBy({ left: 384, behavior: 'smooth' }));

  /* 8. Live Animated Bottom Rim Shader Canvas on Lone Obsidian FAQ Card (.tss-glow) */
  const glowCanvas = document.getElementById('tss-glow');
  if (glowCanvas && glowCanvas.getContext) {
    const ctx = glowCanvas.getContext('2d');
    let phase = 0;

    function resizeGlow() {
      const r = glowCanvas.getBoundingClientRect();
      glowCanvas.width = Math.max(1, Math.floor(r.width));
      glowCanvas.height = Math.max(1, Math.floor(r.height));
    }
    resizeGlow();
    window.addEventListener('resize', resizeGlow, { passive: true });

    function renderGlow() {
      const w = glowCanvas.width;
      const h = glowCanvas.height;
      ctx.clearRect(0, 0, w, h);

      const x1 = w * (0.35 + Math.sin(phase) * 0.22);
      const x2 = w * (0.68 + Math.cos(phase * 0.8) * 0.20);

      const g1 = ctx.createRadialGradient(x1, h * 1.06, 8, x1, h * 1.06, w * 0.58);
      g1.addColorStop(0, 'rgba(233, 69, 36, 0.54)');
      g1.addColorStop(0.55, 'rgba(236, 116, 35, 0.16)');
      g1.addColorStop(1, 'rgba(7, 8, 13, 0)');
      ctx.fillStyle = g1;
      ctx.fillRect(0, 0, w, h);

      const g2 = ctx.createRadialGradient(x2, h * 1.08, 6, x2, h * 1.08, w * 0.46);
      g2.addColorStop(0, 'rgba(243, 179, 27, 0.42)');
      g2.addColorStop(0.55, 'rgba(242, 138, 19, 0.10)');
      g2.addColorStop(1, 'rgba(7, 8, 13, 0)');
      ctx.fillStyle = g2;
      ctx.fillRect(0, 0, w, h);

      if (!prefersReduced) {
        phase += 0.014;
        requestAnimationFrame(renderGlow);
      }
    }
    renderGlow();
  }

  /* 9. Modals (Strategy Call Scheduler + Free Calculators) */
  const modals = Array.from(document.querySelectorAll('.modal'));
  modals.forEach((m) => { m.inert = true; });

  function openModal(id) {
    closeMobileMenu();
    dropdowns.forEach((d) => d.classList.remove('is-open'));
    modals.forEach((m) => {
      const on = m.id === id;
      m.classList.toggle('is-open', on);
      m.setAttribute('aria-hidden', String(!on));
      m.inert = !on;
    });
    if (lenis) lenis.stop();
    document.body.style.overflow = 'hidden';
  }

  function closeModals() {
    modals.forEach((m) => {
      m.classList.remove('is-open');
      m.setAttribute('aria-hidden', 'true');
      m.inert = true;
    });
    if (lenis) lenis.start();
    document.body.style.overflow = '';
  }

  document.querySelectorAll('[data-close-modal]').forEach((b) => b.addEventListener('click', closeModals));
  modals.forEach((m) => m.addEventListener('click', (e) => { if (e.target === m) closeModals(); }));
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape') { closeModals(); closeMobileMenu(); } });

  // Scheduler Logic
  const schedTrack = document.getElementById('scheduler-track');
  const schedForm = document.getElementById('scheduler-form');
  const schedConfirm = document.getElementById('sched-confirm');
  const tzSync = document.getElementById('tz-sync');
  let dur = '30m';

  try {
    tzSync.textContent = `Synced: ${Intl.DateTimeFormat().resolvedOptions().timeZone}`;
  } catch {
    tzSync.textContent = 'Synced to PKT HQ';
  }

  document.querySelectorAll('[data-open-scheduler]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const val = btn.dataset.openScheduler;
      for (const opt of schedTrack.options) {
        if (opt.textContent.toLowerCase().includes(val.toLowerCase().slice(0, 12))) {
          schedTrack.value = opt.value;
          break;
        }
      }
      schedConfirm.hidden = true;
      openModal('scheduler-modal');
    });
  });

  document.querySelectorAll('.dur-pill').forEach((p) => {
    p.addEventListener('click', () => {
      document.querySelectorAll('.dur-pill').forEach((x) => x.classList.remove('is-on'));
      p.classList.add('is-on');
      dur = p.dataset.dur;
    });
  });

  schedForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const fd = new FormData(schedForm);
    schedConfirm.hidden = false;
    schedConfirm.innerHTML = `<strong>Confirmed for ${fd.get('name')}.</strong> Your ${dur} invite for <em>${fd.get('track')}</em> will arrive at <strong>${fd.get('email')}</strong> from contact@techxavier.com.`;
    showToast('Strategy call request sent');
  });

  // Free Calculators Logic
  const toolTabs = Array.from(document.querySelectorAll('.t-tab'));
  function setToolTab(key) {
    toolTabs.forEach((t) => t.classList.toggle('is-on', t.dataset.toolTab === key));
    document.getElementById('pane-ai-roi').hidden = key !== 'ai-roi';
    document.getElementById('pane-speed-roi').hidden = key !== 'speed-roi';
  }
  toolTabs.forEach((t) => t.addEventListener('click', () => setToolTab(t.dataset.toolTab)));
  document.querySelectorAll('[data-open-tool]').forEach((b) => {
    b.addEventListener('click', () => {
      setToolTab(b.dataset.openTool);
      openModal('tools-modal');
    });
  });

  function calcAi() {
    const m = Number(document.getElementById('in-missed').value);
    const d = Number(document.getElementById('in-deal').value);
    const c = Number(document.getElementById('in-close').value);
    const mo = Math.round(m * (c / 100) * d);
    const days = Math.max(1, Math.round((1499 / Math.max(1, mo)) * 30));
    document.getElementById('val-missed').textContent = m;
    document.getElementById('val-deal').textContent = `$${d.toLocaleString()}`;
    document.getElementById('val-close').textContent = `${c}%`;
    document.getElementById('out-ai-monthly').innerHTML = `$${mo.toLocaleString()}<span>/mo</span>`;
    document.getElementById('out-ai-annual').textContent = `$${(mo * 12).toLocaleString()}`;
    document.getElementById('out-ai-payback').textContent = days === 1 ? '1 day' : (days <= 30 ? `${days} days` : `${(days / 30).toFixed(1)} mos`);
  }

  function calcSpeed() {
    const v = Number(document.getElementById('in-visits').value);
    const l = Number(document.getElementById('in-lcp').value);
    const r = Number(document.getElementById('in-cvr').value);
    const delta = Math.max(0.1, l - 0.4);
    const newCvr = r * (1 + Math.min(0.65, delta * 0.082));
    const leads = Math.max(1, Math.round(v * ((newCvr - r) / 100)));
    document.getElementById('val-visits').textContent = v.toLocaleString();
    document.getElementById('val-lcp').textContent = `${l.toFixed(1)}s`;
    document.getElementById('val-cvr').textContent = `${r.toFixed(1)}%`;
    document.getElementById('out-speed-leads').innerHTML = `+${leads.toLocaleString()}<span> leads/mo</span>`;
    document.getElementById('out-speed-delta').textContent = `${delta.toFixed(1)}s faster`;
    document.getElementById('out-speed-cvr').textContent = `${newCvr.toFixed(2)}%`;
  }

  ['in-missed', 'in-deal', 'in-close'].forEach((id) => document.getElementById(id).addEventListener('input', calcAi));
  ['in-visits', 'in-lcp', 'in-cvr'].forEach((id) => document.getElementById(id).addEventListener('input', calcSpeed));
  calcAi();
  calcSpeed();

  /* 10. Copy Email + Toast */
  document.querySelectorAll('[data-copy-email]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const email = btn.dataset.copyEmail;
      if (navigator.clipboard) navigator.clipboard.writeText(email).catch(() => {});
      const hint = btn.querySelector('.copy-hint');
      if (hint) {
        hint.textContent = 'Copied!';
        setTimeout(() => { hint.textContent = 'Copy'; }, 1800);
      }
      showToast('Copied contact@techxavier.com');
    });
  });

  let toastT = null;
  function showToast(msg) {
    const t = document.getElementById('toast');
    t.textContent = msg;
    t.classList.add('is-on');
    clearTimeout(toastT);
    toastT = setTimeout(() => t.classList.remove('is-on'), 2400);
  }
})();

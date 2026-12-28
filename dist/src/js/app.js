/* Design philosophy: reference-matched analog broadcast artifact. Build depth through layered materials, occlusion, and restrained phosphor atmosphere. */

/**
 * SIGNAL - Master Application Controller
 * Developer Portfolio for Francis Vincent J. Panganiban (Intelligent Systems & Applied AI)
 * Connects edge-to-edge cream CRT workstation chassis, section tablist, sub-pagination,
 * interactive project image lightboxes, Web Audio synthesizer, and physical knobs.
 */

document.addEventListener('DOMContentLoaded', () => {
  // Initialize Audio
  const audio = new RetroAudioEngine();
  window.retroAudio = audio;

  // DOM Elements
  const crtScreen = document.getElementById('crt-screen');
  const powerBtn = document.getElementById('btn-power');
  const powerLed = document.getElementById('power-led');
  const powerOverlay = document.getElementById('power-overlay');

  // OSD & OLED Elements
  const crtOsdTitle = document.getElementById('crt-osd-title');
  const slotPlateSection = document.getElementById('slot-plate-section');
  const slotPlateStatus = document.getElementById('slot-plate-status');

  // Tab & Panel Elements
  const tabs = Array.from(document.querySelectorAll('[role="tab"]'));
  const panels = {
    projects: document.getElementById('panel-projects'),
    about: document.getElementById('panel-about'),
    skills: document.getElementById('panel-skills'),
    contact: document.getElementById('panel-contact')
  };

  // VCR Transport Controls
  const transportContainer = document.getElementById('transport-container');
  const btnTransportPrev = document.getElementById('btn-transport-prev');
  const btnTransportNext = document.getElementById('btn-transport-next');
  const transportCounter = document.getElementById('transport-counter');

  // Project Slides & Galleries
  const projectSlides = Array.from(document.querySelectorAll('.project-slide'));
  const aboutSlides = Array.from(document.querySelectorAll('.about-slide'));

  // Modals
  const helpModal = document.getElementById('help-modal');
  const btnHelp = document.getElementById('btn-help');
  const btnCloseHelp = document.getElementById('btn-close-help');
  const btnDismissHelp = document.getElementById('btn-dismiss-help');

  const lightboxModal = document.getElementById('img-lightbox-modal');
  const lightboxImg = document.getElementById('lightbox-img');
  const lightboxCaption = document.getElementById('lightbox-caption');
  const btnCloseLightbox = document.getElementById('btn-close-lightbox');
  const btnDismissLightbox = document.getElementById('btn-dismiss-lightbox');

  // Utilities & Controls
  const btnFxToggle = document.getElementById('btn-fx-toggle');
  const fxTierLabel = document.getElementById('fx-tier-label');
  const speakerAssembly = document.getElementById('speaker-assembly');
  const speakerStatusLabel = document.getElementById('speaker-status-label');
  const btnDegaussTrigger = document.getElementById('btn-degauss-trigger');

  // CRT Fader Sliders
  const faderElements = {
    fx: {
      track: document.getElementById('slider-track-fx'),
      thumb: document.getElementById('fader-thumb-fx'),
      readout: document.getElementById('readout-fx'),
      val: 50
    },
    vol: {
      track: document.getElementById('slider-track-vol'),
      thumb: document.getElementById('fader-thumb-vol'),
      readout: document.getElementById('readout-vol'),
      val: 70
    },
    tone: {
      track: document.getElementById('slider-track-tone'),
      thumb: document.getElementById('fader-thumb-tone'),
      readout: document.getElementById('readout-tone'),
      val: 50
    }
  };

  const vintageToast = document.getElementById('vintage-toast');
  const toastTitle = document.getElementById('toast-title');
  const toastMsg = document.getElementById('toast-msg');

  // Application State
  let isPoweredOn = true;
  let activeSection = 'about'; // Default load section: About Me (CH 02)
  let currentAboutChapter = 0; // index into aboutNames
  let currentProjectSlide = 0; // 0: CineGrid, 1: QuantEdge
  let performanceTier = 1; // 1: Full, 2: Reduced, 3: Minimal
  let activeSlider = null;
  let toastTimer = null;

  // --- REALTIME OSD & SYSTEM CLOCK ---
  const topSysClock = document.getElementById('top-sys-clock');
  function updateOsdClock() {
    const now = new Date();
    const hrs = String(now.getHours()).padStart(2, '0');
    const mins = String(now.getMinutes()).padStart(2, '0');
    const secs = String(now.getSeconds()).padStart(2, '0');
    if (topSysClock) topSysClock.textContent = `${hrs}:${mins}:${secs}`;
  }
  setInterval(updateOsdClock, 1000);
  updateOsdClock();

  // --- TOAST NOTIFICATIONS ---
  function showToast(title, msg) {
    if (toastTimer) clearTimeout(toastTimer);
    if (toastTitle) toastTitle.textContent = title;
    if (toastMsg) toastMsg.textContent = msg;
    if (vintageToast) {
      vintageToast.hidden = false;
      toastTimer = setTimeout(() => {
        vintageToast.hidden = true;
      }, 2800);
    }
  }

  // --- SECTION DEFINITIONS & METADATA ---
  const sectionMeta = {
    about: { ch: '1', title: 'ABOUT ME' },
    projects: { ch: '2', title: 'PROJECTS' },
    skills: { ch: '3', title: 'SKILLS' },
    contact: { ch: '4', title: 'CONTACT' }
  };
  const aboutNames = ['Synopsis', 'What I build', 'Work and school'];
  const projectNames = ['CineGrid', 'CS2 Dashboard', 'StatMind'];

  // Second line of the "Now showing" display
  function nowShowing() {
    if (!isPoweredOn) return 'No signal';
    if (activeSection === 'about') return aboutNames[currentAboutChapter];
    if (activeSection === 'projects') return projectNames[currentProjectSlide];
    return activeSection === 'skills' ? 'Tools I work with' : 'Email, GitHub, LinkedIn';
  }

  // --- UPDATE VCR TRANSPORT DISPLAY ---
  function updateTransportState() {
    // New page, so start reading from the top
    panels[activeSection].scrollTop = 0;

    if (activeSection === 'about') {
      transportCounter.textContent = `PART ${currentAboutChapter + 1} OF ${aboutSlides.length}`;
      btnTransportPrev.disabled = (currentAboutChapter === 0);
      btnTransportNext.disabled = (currentAboutChapter === aboutSlides.length - 1);
    } else if (activeSection === 'projects') {
      transportCounter.textContent = `PROJECT ${currentProjectSlide + 1} OF ${projectSlides.length}`;
      btnTransportPrev.disabled = (currentProjectSlide === 0);
      btnTransportNext.disabled = (currentProjectSlide === 2);
    } else {
      transportCounter.textContent = 'PAGE 1 OF 1';
      btnTransportPrev.disabled = true;
      btnTransportNext.disabled = true;
    }
    slotPlateStatus.textContent = nowShowing();
  }

  // --- SWITCH PORTFOLIO SECTION ---
  function switchSection(sectionKey, playAudio = true) {
    if (!sectionMeta[sectionKey]) return;
    activeSection = sectionKey;

    // Automatically dismiss image lightbox when switching channels
    closeLightbox(true);

    if (playAudio) {
      audio.playKeyClick(true);
    }

    // Update Tab Buttons
    tabs.forEach(tab => {
      const isTarget = tab.dataset.section === sectionKey;
      tab.setAttribute('aria-selected', isTarget ? 'true' : 'false');
      tab.tabIndex = isTarget ? 0 : -1;
      if (isTarget) {
        tab.classList.add('active');
      } else {
        tab.classList.remove('active');
      }
    });

    // Update Tabpanels
    Object.keys(panels).forEach(key => {
      const panel = panels[key];
      if (panel) {
        if (key === sectionKey) {
          panel.hidden = false;
          panel.classList.add('active-panel');
          panel.tabIndex = 0;
        } else {
          panel.hidden = true;
          panel.classList.remove('active-panel');
          panel.tabIndex = -1;
        }
      }
    });

    // Update OSD Header & OLED Plate
    const meta = sectionMeta[sectionKey];
    crtOsdTitle.textContent = `CH ${meta.ch}  ${meta.title}`;
    slotPlateSection.textContent = meta.title;

    updateTransportState();
  }

  // --- SUB-PAGINATION HANDLERS (VCR TRANSPORT) ---
  function setAboutChapter(index) {
    closeLightbox(true);
    currentAboutChapter = Math.max(0, Math.min(aboutSlides.length - 1, index));
    aboutSlides.forEach((slide, i) => {
      slide.hidden = (i !== currentAboutChapter);
      if (i === currentAboutChapter) {
        slide.classList.add('active-slide');
      } else {
        slide.classList.remove('active-slide');
      }
    });
    updateTransportState();
    audio.playKeyClick(false);
  }

  function setProjectSlide(index) {
    closeLightbox(true);
    currentProjectSlide = Math.max(0, Math.min(projectSlides.length - 1, index));
    projectSlides.forEach((slide, i) => {
      slide.hidden = (i !== currentProjectSlide);
      if (i === currentProjectSlide) {
        slide.classList.add('active-slide');
      } else {
        slide.classList.remove('active-slide');
      }
    });
    updateTransportState();
    audio.playKeyClick(false);
  }

  btnTransportPrev.addEventListener('click', () => {
    if (activeSection === 'about' && currentAboutChapter > 0) {
      setAboutChapter(currentAboutChapter - 1);
    } else if (activeSection === 'projects' && currentProjectSlide > 0) {
      setProjectSlide(currentProjectSlide - 1);
    }
  });

  btnTransportNext.addEventListener('click', () => {
    if (activeSection === 'about' && currentAboutChapter < aboutSlides.length - 1) {
      setAboutChapter(currentAboutChapter + 1);
    } else if (activeSection === 'projects' && currentProjectSlide < projectSlides.length - 1) {
      setProjectSlide(currentProjectSlide + 1);
    }
  });

  // --- ROVING TABINDEX TABLIST KEYBOARD NAVIGATION (APG Spec) ---
  tabs.forEach((tab, index) => {
    tab.addEventListener('click', () => {
      switchSection(tab.dataset.section);
    });

    tab.addEventListener('keydown', (e) => {
      let targetIndex = null;
      if (e.key === 'ArrowDown' || e.key === 'ArrowRight') {
        e.preventDefault();
        targetIndex = (index + 1) % tabs.length;
      } else if (e.key === 'ArrowUp' || e.key === 'ArrowLeft') {
        e.preventDefault();
        targetIndex = (index - 1 + tabs.length) % tabs.length;
      } else if (e.key === 'Home') {
        e.preventDefault();
        targetIndex = 0;
      } else if (e.key === 'End') {
        e.preventDefault();
        targetIndex = tabs.length - 1;
      } else if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        switchSection(tab.dataset.section);
      }

      if (targetIndex !== null) {
        tabs[targetIndex].focus();
        audio.playKeyClick(false);
      }
    });
  });

  // --- PROJECT IMAGE GALLERY SELECTORS & LIGHTBOX ---
  document.querySelectorAll('.thumb-dot').forEach(dot => {
    dot.addEventListener('click', () => {
      const target = dot.dataset.target;
      const imgSrc = dot.dataset.img;
      const activeImg = document.getElementById(`${target}-img-active`);
      if (activeImg) {
        activeImg.src = imgSrc;
      }
      dot.closest('.screenshot-nav').querySelectorAll('.thumb-dot').forEach(d => d.classList.remove('active'));
      dot.classList.add('active');
      audio.playKeyClick(false);
    });
  });

  // Lightbox Trigger
  document.querySelectorAll('.project-preview-wrapper').forEach(wrap => {
    wrap.addEventListener('click', () => {
      const img = wrap.querySelector('.project-img-preview');
      if (img) {
        lightboxImg.src = img.src;
        lightboxCaption.textContent = img.alt;
        lightboxModal.hidden = false;
        // On phones the picture is wider than the screen: start in the middle
        const frame = lightboxImg.parentElement;
        frame.scrollLeft = (frame.scrollWidth - frame.clientWidth) / 2;
        audio.playKeyClick(true);
      }
    });
  });

  function closeLightbox(silent = false) {
    if (lightboxModal && !lightboxModal.hidden) {
      lightboxModal.hidden = true;
      if (!silent) audio.playKeyClick(false);
    }
  }
  btnCloseLightbox.addEventListener('click', () => closeLightbox(false));
  btnDismissLightbox.addEventListener('click', () => closeLightbox(false));

  // --- POWER TOGGLE ---

  function togglePower() {
    isPoweredOn = !isPoweredOn;
    audio.playPowerToggle(isPoweredOn);

    if (isPoweredOn) {
      powerLed.classList.add('active');
      powerOverlay.classList.remove('power-off');
      slotPlateStatus.textContent = nowShowing();
      if (topSysClock) topSysClock.classList.remove('dim');
    } else {
      powerLed.classList.remove('active');
      powerOverlay.classList.add('power-off');
      slotPlateStatus.textContent = nowShowing();
      if (topSysClock) topSysClock.classList.add('dim');
    }
  }
  powerBtn.addEventListener('click', togglePower);

  // --- DEGAUSS TRIGGER ---
  function triggerDegauss() {
    if (!isPoweredOn) return;
    audio.playDegaussThud();
    crtScreen.style.filter = "brightness(1.8) contrast(1.3)";
    setTimeout(() => {
      crtScreen.style.filter = "";
    }, 140);
  }
  btnDegaussTrigger.addEventListener('click', triggerDegauss);

  // --- SPEAKER & 80s PROCEDURAL SYNTHWAVE ---
  const speakerVuLeds = document.querySelectorAll('.vu-led');
  speakerAssembly.addEventListener('click', () => {
    audio.ensureContext();
    const isPlaying = audio.toggleMusic();
    if (isPlaying) {
      speakerStatusLabel.textContent = "Playing (press M)";
      speakerVuLeds.forEach(led => led.classList.add('active'));
    } else {
      speakerStatusLabel.textContent = "Off (press M)";
      speakerVuLeds.forEach(led => led.classList.remove('active'));
    }
  });

  // --- PERFORMANCE EFFECTS TIER TOGGLE ---

  btnFxToggle.addEventListener('click', () => {
    performanceTier = (performanceTier % 3) + 1;
    audio.playKeyClick(true);

    document.body.classList.remove('tier-1', 'tier-2', 'tier-3');
    crtScreen.classList.remove('tier-1', 'tier-2', 'tier-3');

    if (performanceTier === 1) {
      fxTierLabel.textContent = "Full";
      document.body.classList.add('tier-1');
      crtScreen.classList.add('tier-1');
      showToast("SCREEN EFFECTS: FULL", "Scanlines, grain and reflections on");
    } else if (performanceTier === 2) {
      fxTierLabel.textContent = "Reduced";
      document.body.classList.add('tier-2');
      crtScreen.classList.add('tier-2');
      showToast("SCREEN EFFECTS: REDUCED", "Less grain and movement");
    } else {
      fxTierLabel.textContent = "Off";
      document.body.classList.add('tier-3');
      crtScreen.classList.add('tier-3');
      showToast("SCREEN EFFECTS: OFF", "Plain text, no overlays");
    }
  });

  // --- HELP / SERVICE MANUAL MODAL ---
  function openHelp() {
    helpModal.hidden = false;
    audio.playKeyClick(true);
  }
  function closeHelp() {
    helpModal.hidden = true;
    audio.playKeyClick(false);
  }
  btnHelp.addEventListener('click', openHelp);
  btnCloseHelp.addEventListener('click', closeHelp);
  btnDismissHelp.addEventListener('click', closeHelp);

  // --- RECEIVER CALIBRATION FADERS & CRT TRACKING SYSTEM ---
  const osdTrackingStatus = document.querySelector('.osd-tracking-status');

  function triggerDegauss() {
    audio.playDegaussThud();
    crtScreen.classList.remove('degauss-active');
    void crtScreen.offsetWidth; // Force CSS reflow
    crtScreen.classList.add('degauss-active');
    showToast("DEGAUSS", "Screen demagnetised");
    setTimeout(() => {
      crtScreen.classList.remove('degauss-active');
    }, 700);
  }

  if (btnDegaussTrigger) {
    btnDegaussTrigger.addEventListener('click', () => {
      triggerDegauss();
    });
  }

  function updateSliderValue(type, val, playSound = false) {
    const fader = faderElements[type];
    if (!fader) return;
    const clamped = Math.max(0, Math.min(100, Math.round(val)));
    fader.val = clamped;
    if (fader.thumb) fader.thumb.style.bottom = `${clamped}%`;
    if (fader.readout) fader.readout.textContent = `${clamped}%`;
    if (fader.track) fader.track.setAttribute('aria-valuenow', clamped);

    const norm = clamped / 100;

    if (type === 'fx') {
      const deviation = (clamped - 50) / 50; // -1.0 (at 0%) to 0.0 (at 50%) to +1.0 (at 100%)
      const absDev = Math.abs(deviation);

      // 1. Dynamic CSS Variables for Live Shader Response
      const trackingOpacity = (0.04 + (norm * 0.38)).toFixed(3);
      const trackingSpeed = Math.max(2.5, 20 - (absDev * 16)).toFixed(1);
      const scanlineOpacity = (0.08 + (absDev * 0.16)).toFixed(2);
      const jitterPx = (absDev * 2.8).toFixed(1);

      document.documentElement.style.setProperty('--crt-tracking-opacity', trackingOpacity);
      document.documentElement.style.setProperty('--crt-tracking-speed', `${trackingSpeed}s`);
      document.documentElement.style.setProperty('--crt-scanline-opacity', scanlineOpacity);
      document.documentElement.style.setProperty('--crt-tracking-jitter', `${jitterPx}px`);

      // 2. Class on crtScreen for visual sync & color shift response
      if (crtScreen) {
        if (absDev < 0.2) {
          crtScreen.classList.remove('tracking-unstable', 'tracking-overdrive');
        } else if (deviation < -0.2) {
          crtScreen.classList.add('tracking-unstable');
          crtScreen.classList.remove('tracking-overdrive');
        } else {
          crtScreen.classList.add('tracking-overdrive');
          crtScreen.classList.remove('tracking-unstable');
        }
      }

      // 3. On-screen warning, shown only while tracking is off centre
      if (osdTrackingStatus) {
        osdTrackingStatus.textContent = absDev < 0.15 ? '' : (deviation < 0 ? 'TRACKING LOW' : 'TRACKING HIGH');
      }

      // 4. Extreme position trigger: momentary degauss/RF pulse
      if (clamped >= 99 || clamped <= 1) {
        if (!fader.lastTriggered || Date.now() - fader.lastTriggered > 1600) {
          fader.lastTriggered = Date.now();
          triggerDegauss();
        }
      }
    } else if (type === 'vol') {
      audio.setVolume(norm);
    } else if (type === 'tone') {
      audio.setTone(norm);
    }

    if (playSound) audio.playKnobClick();
  }

  function handleSliderMove(e) {
    if (!activeSlider) return;
    const fader = faderElements[activeSlider];
    if (!fader || !fader.track) return;
    const rect = fader.track.getBoundingClientRect();
    const clientY = e.clientY || e.touches?.[0]?.clientY || 0;
    const pct = ((rect.bottom - clientY) / rect.height) * 100;
    updateSliderValue(activeSlider, pct);
  }

  function handleSliderEnd() {
    activeSlider = null;
    window.removeEventListener('mousemove', handleSliderMove);
    window.removeEventListener('mouseup', handleSliderEnd);
    window.removeEventListener('touchmove', handleSliderMove);
    window.removeEventListener('touchend', handleSliderEnd);
  }

  Object.keys(faderElements).forEach((type) => {
    const fader = faderElements[type];
    if (!fader.track) return;

    const startDrag = (e) => {
      e.preventDefault();
      activeSlider = type;
      audio.ensureContext();
      handleSliderMove(e);
      window.addEventListener('mousemove', handleSliderMove);
      window.addEventListener('mouseup', handleSliderEnd);
      window.addEventListener('touchmove', handleSliderMove, { passive: false });
      window.addEventListener('touchend', handleSliderEnd);
    };

    fader.track.addEventListener('mousedown', startDrag);
    fader.track.addEventListener('touchstart', startDrag, { passive: false });

    // Double-click to reset fader to nominal default (50% or 70%)
    fader.track.addEventListener('dblclick', () => {
      const defaultVal = type === 'vol' ? 70 : 50;
      updateSliderValue(type, defaultVal, true);
    });

    // Keyboard Accessibility for sliders
    fader.track.addEventListener('keydown', (e) => {
      let delta = 0;
      if (e.key === 'ArrowUp' || e.key === 'ArrowRight') delta = 5;
      else if (e.key === 'ArrowDown' || e.key === 'ArrowLeft') delta = -5;
      else if (e.key === 'PageUp') delta = 20;
      else if (e.key === 'PageDown') delta = -20;
      else if (e.key === 'Home') delta = -100;
      else if (e.key === 'End') delta = 100;

      if (delta !== 0) {
        e.preventDefault();
        updateSliderValue(type, fader.val + delta, true);
      }
    });
  });

  // --- KEYBOARD SHORTCUTS ---
  window.addEventListener('keydown', (e) => {
    if (e.key === 'p' || e.key === 'P') {
      e.preventDefault();
      togglePower();
    } else if (e.key === 'h' || e.key === 'H') {
      e.preventDefault();
      if (helpModal.hidden) openHelp();
      else closeHelp();
    } else if (e.key === 'm' || e.key === 'M') {
      e.preventDefault();
      speakerAssembly.click();
    } else if (e.key === 'Escape') {
      helpModal.hidden = true;
      lightboxModal.hidden = true;
    } else if (e.key === '1') {
      switchSection('about');
    } else if (e.key === '2') {
      switchSection('projects');
    } else if (e.key === '3') {
      switchSection('skills');
    } else if (e.key === '4') {
      switchSection('contact');
    } else if (e.key === 'PageDown' || e.key === 'n' || e.key === 'N') {
      btnTransportNext.click();
    } else if (e.key === 'PageUp' || e.key === 'b' || e.key === 'B') {
      btnTransportPrev.click();
    }
  });

  // --- ENTRANCE BOOT SEQUENCE: "Cold Receiver -> Power-On Bloom -> Signal Lock -> Portfolio Online" ---
  const bootLayer = document.getElementById('crt-boot-layer');
  const bootSkipHint = document.getElementById('crt-boot-skip-hint');
  let isBootSequenceRunning = false;
  let bootTimers = [];

  function skipBootSequence() {
    if (!isBootSequenceRunning) return;
    isBootSequenceRunning = false;
    bootTimers.forEach(t => clearTimeout(t));
    bootTimers = [];

    document.body.classList.remove('crt-cold-boot', 'crt-booting', 'crt-ignite-line', 'crt-ignite-bloom', 'crt-tracking-pass', 'crt-boot-step-content', 'crt-boot-step-controls');
    document.body.classList.add('crt-booted');

    if (powerLed) powerLed.classList.add('active');
    if (bootLayer) bootLayer.style.display = 'none';
    if (bootSkipHint) bootSkipHint.style.display = 'none';
    sessionStorage.setItem('signal_crt_booted', '1');
  }

  function startBootSequence() {
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const hasBootedBefore = sessionStorage.getItem('signal_crt_booted') === '1';

    if (prefersReducedMotion || hasBootedBefore) {
      document.body.classList.add('crt-booted');
      if (powerLed) powerLed.classList.add('active');
      if (bootLayer) bootLayer.style.display = 'none';
      if (bootSkipHint) bootSkipHint.style.display = 'none';
      return;
    }

    isBootSequenceRunning = true;
    document.body.classList.add('crt-cold-boot');
    if (powerLed) powerLed.classList.remove('active');

    // Step 1: (120ms) Power Pilot LED Ignites
    bootTimers.push(setTimeout(() => {
      if (!isBootSequenceRunning) return;
      if (powerLed) powerLed.classList.add('active');
      document.body.classList.add('crt-booting');
      audio.playPowerUpRelay();
    }, 120));

    // Step 2: (260ms) Horizontal Electron Beam Ignites
    bootTimers.push(setTimeout(() => {
      if (!isBootSequenceRunning) return;
      document.body.classList.add('crt-ignite-line');
    }, 260));

    // Step 3: (460ms) Cathode Bloom & Vertical Raster Expansion
    bootTimers.push(setTimeout(() => {
      if (!isBootSequenceRunning) return;
      document.body.classList.add('crt-ignite-bloom');
    }, 460));

    // Step 4: (780ms) Scanlines, Texture & Tracking Pass
    bootTimers.push(setTimeout(() => {
      if (!isBootSequenceRunning) return;
      document.body.classList.add('crt-tracking-pass');
    }, 780));

    // Step 5: (960ms) Screen Content Resolves into Focus
    bootTimers.push(setTimeout(() => {
      if (!isBootSequenceRunning) return;
      document.body.classList.add('crt-boot-step-content');
      if (crtOsdTitle) crtOsdTitle.textContent = 'CH 1  ABOUT ME';
    }, 960));

    // Step 6: (1280ms) Keycaps & Utilities Illumination
    bootTimers.push(setTimeout(() => {
      if (!isBootSequenceRunning) return;
      document.body.classList.add('crt-boot-step-controls');
    }, 1280));

    // Step 7: (1850ms) Signal Lock Confirmation & Portfolio Online
    bootTimers.push(setTimeout(() => {
      if (!isBootSequenceRunning) return;
      skipBootSequence();
    }, 1850));
  }

  // Instant Skip Listeners on interaction
  window.addEventListener('keydown', (e) => {
    if (isBootSequenceRunning) {
      skipBootSequence();
    }
  }, { passive: true });

  window.addEventListener('pointerdown', (e) => {
    if (isBootSequenceRunning) {
      skipBootSequence();
    }
  }, { passive: true });

  // Initialize Default State: About Me (CH 01)
  switchSection('about', false);
  setAboutChapter(0);
  setProjectSlide(0);

  // Start Authentic CRT Entrance Sequence
  startBootSequence();

  console.log("SIGNAL Developer Portfolio — Francis Vincent Panganiban (Intelligent Systems) Initialized.");
});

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
  const soundwavesIndicator = document.getElementById('soundwaves-indicator');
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
  let currentAboutChapter = 0; // 0: My Story, 1: What I Do, 2: Connect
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
    if (topSysClock) topSysClock.textContent = `${hrs}:${mins}:${secs} UTC`;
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
    about: { ch: '01', title: 'ABOUT ME', oled: 'ABOUT ME', chStr: 'CH 01' },
    projects: { ch: '02', title: 'PROJECTS', oled: 'PROJECTS (3)', chStr: 'CH 02' },
    skills: { ch: '03', title: 'SKILLS', oled: 'SKILLS MATRIX', chStr: 'CH 03' },
    contact: { ch: '04', title: 'CONTACT', oled: 'COMMS DIRECTORY', chStr: 'CH 04' }
  };

  // --- UPDATE VCR TRANSPORT DISPLAY ---
  function updateTransportState() {
    if (activeSection === 'about') {
      transportCounter.textContent = `CHAPTER 0${currentAboutChapter + 1} / 02`;
      btnTransportPrev.disabled = (currentAboutChapter === 0);
      btnTransportNext.disabled = (currentAboutChapter === 1);
    } else if (activeSection === 'projects') {
      const projectNames = ['CINEGRID', 'CS2 DASHBOARD', 'STATMIND'];
      const activeProjectName = projectNames[currentProjectSlide] || 'PROJECT';
      transportCounter.textContent = `PROJ 0${currentProjectSlide + 1} / 03 [${activeProjectName}]`;
      btnTransportPrev.disabled = (currentProjectSlide === 0);
      btnTransportNext.disabled = (currentProjectSlide === 2);
    } else {
      transportCounter.textContent = `PAGE 01 / 01 [INDEX]`;
      btnTransportPrev.disabled = true;
      btnTransportNext.disabled = true;
    }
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
        tab.classList.add('active', 'key-green');
        tab.classList.remove('key-bone');
      } else {
        tab.classList.remove('active', 'key-green');
        tab.classList.add('key-bone');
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
    crtOsdTitle.textContent = `CH ${meta.ch} : ${meta.title}`;
    slotPlateSection.textContent = meta.oled;
    slotPlateStatus.textContent = isPoweredOn ? `${meta.chStr} LOCKED` : 'SIGNAL LOST';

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
        lightboxCaption.textContent = `/// EXPANDED TELEMETRY: ${img.alt.toUpperCase()}`;
        lightboxModal.hidden = false;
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
  const headerTelemetryRow = document.querySelector('.header-telemetry-row');
  const sigNominal = document.querySelector('.sig-nominal');
  const sigWeak = document.querySelector('.sig-weak');
  const standbyPilotLed = document.querySelector('.standby-pilot-led');

  function togglePower() {
    isPoweredOn = !isPoweredOn;
    audio.playPowerToggle(isPoweredOn);

    if (isPoweredOn) {
      powerLed.classList.add('active');
      powerOverlay.classList.remove('power-off');
      slotPlateStatus.textContent = `${sectionMeta[activeSection].chStr} LOCKED`;
      if (topSysClock) topSysClock.classList.remove('dim');
      if (headerTelemetryRow) {
        headerTelemetryRow.innerHTML = `
          <span class="conn-state"><span class="conn-dot"></span> RF SYNC: LOCKED</span>
          <span class="telemetry-sep">|</span>
          <span class="carrier-tag">142.85 MHz NOMINAL</span>
          <span class="telemetry-sep">|</span>
          <span class="band-tag">BAND: VHF/UHF 75Ω</span>
        `;
      }
      if (sigNominal) sigNominal.classList.add('active');
      if (sigWeak) sigWeak.classList.remove('active');
      if (standbyPilotLed) standbyPilotLed.classList.add('active');
    } else {
      powerLed.classList.remove('active');
      powerOverlay.classList.add('power-off');
      slotPlateStatus.textContent = 'SIGNAL LOST';
      if (topSysClock) topSysClock.classList.add('dim');
      if (headerTelemetryRow) {
        headerTelemetryRow.innerHTML = `
          <span class="conn-state" style="color: #6E685B;"><span class="conn-dot" style="background:#555;box-shadow:none;"></span> RF SYNC: STANDBY</span>
          <span class="telemetry-sep">|</span>
          <span class="carrier-tag" style="color: #6E685B;">000.00 MHz CARRIER</span>
          <span class="telemetry-sep">|</span>
          <span class="band-tag" style="color: #6E685B;">BAND: OFF</span>
        `;
      }
      if (sigNominal) sigNominal.classList.remove('active');
      if (sigWeak) sigWeak.classList.add('active');
      if (standbyPilotLed) standbyPilotLed.classList.remove('active');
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
      soundwavesIndicator.classList.add('playing');
      speakerStatusLabel.textContent = "BGM: 120BPM [M]";
      speakerVuLeds.forEach(led => led.classList.add('active'));
    } else {
      soundwavesIndicator.classList.remove('playing');
      speakerStatusLabel.textContent = "BGM: OFF [M]";
      speakerVuLeds.forEach((led, i) => {
        if (i > 0) led.classList.remove('active');
      });
    }
  });

  // --- PERFORMANCE EFFECTS TIER TOGGLE ---
  const inspectBuffer = document.querySelector('.inspect-cell:nth-child(1) .i-val');
  const inspectShader = document.querySelector('.inspect-cell:nth-child(2) .i-val');
  const inspectAudio = document.querySelector('.inspect-cell:nth-child(3) .i-val');

  btnFxToggle.addEventListener('click', () => {
    performanceTier = (performanceTier % 3) + 1;
    audio.playKeyClick(true);

    document.body.classList.remove('tier-1', 'tier-2', 'tier-3');
    crtScreen.classList.remove('tier-1', 'tier-2', 'tier-3');

    if (performanceTier === 1) {
      fxTierLabel.textContent = "TIER 1 (FULL)";
      document.body.classList.add('tier-1');
      crtScreen.classList.add('tier-1');
      if (inspectBuffer) inspectBuffer.textContent = "60 FPS";
      if (inspectShader) inspectShader.textContent = "GL-COMPAT";
      if (inspectAudio) inspectAudio.textContent = "WEBAUDIO";
      showToast("EFFECTS TIER: 1 (FULL)", "Full CRT Phosphor, Scanline & Reflection Shaders Active");
    } else if (performanceTier === 2) {
      fxTierLabel.textContent = "TIER 2 (REDUCED)";
      document.body.classList.add('tier-2');
      crtScreen.classList.add('tier-2');
      if (inspectBuffer) inspectBuffer.textContent = "30 FPS";
      if (inspectShader) inspectShader.textContent = "OPT-RASTER";
      if (inspectAudio) inspectAudio.textContent = "WEBAUDIO";
      showToast("EFFECTS TIER: 2 (REDUCED)", "Reduced Motion: Static Grain, Lower Scanline Intensity");
    } else {
      fxTierLabel.textContent = "TIER 3 (MINIMAL)";
      document.body.classList.add('tier-3');
      crtScreen.classList.add('tier-3');
      if (inspectBuffer) inspectBuffer.textContent = "0 FPS";
      if (inspectShader) inspectShader.textContent = "DIRECT-TXT";
      if (inspectAudio) inspectAudio.textContent = "STANDBY";
      showToast("EFFECTS TIER: 3 (MINIMAL)", "Minimal Mode: CRT Overlay Shaders Disabled for Pure Text");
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
  const bracketWeak = document.querySelector('.sig-bracket.sig-weak');
  const bracketNominal = document.querySelector('.sig-bracket.sig-nominal');
  const bracketHot = document.querySelector('.sig-bracket.sig-hot');

  function triggerDegauss() {
    audio.playDegaussThud();
    crtScreen.classList.remove('degauss-active');
    void crtScreen.offsetWidth; // Force CSS reflow
    crtScreen.classList.add('degauss-active');
    showToast("CRT DEGAUSS COIL", "Magnetic Field Discharged (75Ω Pulse)");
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

      // 3. Real-Time OSD Status Update with live meter brackets
      if (osdTrackingStatus) {
        if (absDev < 0.15) {
          const syncPercent = (99.0 + (1 - absDev) * 0.9).toFixed(1);
          osdTrackingStatus.innerHTML = `<span class="osd-wave">∿</span> TRK: LOCKED ${syncPercent}% <span class="osd-meter">[||||||||]</span>`;
        } else if (deviation < -0.15) {
          const syncPercent = Math.max(52.0, 99.4 - (absDev * 45)).toFixed(1);
          const meterBars = '|'.repeat(Math.max(2, Math.round(8 - absDev * 6))) + '.'.repeat(Math.min(6, Math.round(absDev * 6)));
          osdTrackingStatus.innerHTML = `<span class="osd-wave" style="color:var(--warning-amber);">∿</span> TRK: UNSTABLE ${syncPercent}% <span class="osd-meter">[${meterBars}]</span>`;
        } else {
          const syncPercent = (99.0 + (absDev * 0.9)).toFixed(1);
          osdTrackingStatus.innerHTML = `<span class="osd-wave" style="color:var(--crt-phosphor-bright);">∿</span> TRK: OVERDRIVE ${syncPercent}% <span class="osd-meter">[||||||||]</span>`;
        }
      }

      // 4. Footer Signal Monitor Bracket Update (WEAK / NOMINAL / HOT)
      if (bracketWeak && bracketNominal && bracketHot) {
        bracketWeak.classList.remove('active');
        bracketNominal.classList.remove('active');
        bracketHot.classList.remove('active');

        if (clamped < 35) {
          bracketWeak.classList.add('active');
        } else if (clamped > 68) {
          bracketHot.classList.add('active');
        } else {
          bracketNominal.classList.add('active');
        }
      }

      // 5. Extreme position trigger: momentary degauss/RF pulse
      if (clamped >= 99 || clamped <= 1) {
        if (!fader.lastTriggered || Date.now() - fader.lastTriggered > 1600) {
          fader.lastTriggered = Date.now();
          triggerDegauss();
          showToast('RF TRACKING ' + (clamped >= 99 ? 'OVERLOAD' : 'DESYNC'), 'CALIBRATION DRIFT EXTREME');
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
    if (slotPlateStatus) slotPlateStatus.textContent = `${sectionMeta[activeSection].chStr} LOCKED`;
    if (headerTelemetryRow) {
      headerTelemetryRow.innerHTML = `
        <span class="conn-state"><span class="conn-dot"></span> RF SYNC: LOCKED</span>
        <span class="telemetry-sep">|</span>
        <span class="carrier-tag">142.85 MHz NOMINAL</span>
        <span class="telemetry-sep">|</span>
        <span class="band-tag">BAND: VHF/UHF 75Ω</span>
      `;
    }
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

    // Telemetry during boot
    if (headerTelemetryRow) {
      headerTelemetryRow.innerHTML = `
        <span class="conn-state" style="color:#FFA834;"><span class="conn-dot" style="background:#FFA834;box-shadow:0 0 6px #FFA834;"></span> RF SYNC: ACQUIRING</span>
        <span class="telemetry-sep">|</span>
        <span class="carrier-tag" style="color:#FFA834;">142.85 MHz HUNTING</span>
        <span class="telemetry-sep">|</span>
        <span class="band-tag" style="color:#FFA834;">BAND: SEARCH</span>
      `;
    }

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
      if (crtOsdTitle) crtOsdTitle.textContent = `CH 01 : ABOUT ME`;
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

/**
 * GRAND LEISURE 2000™ - CRT Avatar & Vector Display Engine
 * Procedural retro vector & dithered pixel-art renderer for the phosphor CRT screen.
 * Formatted to use the uniform mint/teal phosphor color family from DESIGN.md.
 */

class AvatarEngine {
  constructor() {
    this.state = {
      leisurist: 0,
      hair: 0,
      attire: 0,
      eyewear: 0,
      earrings: 0,
      lips: 0,
      backdrop: 0,
      palette: 0,
      glitchAmount: 0
    };

    this.options = {
      leisurist: [
        { id: 0, name: "LEISURIST TRIO (ALPHA)", tag: "TYPE: SQUAD-01" },
        { id: 1, name: "PALM VOYAGER (SOLO)", tag: "TYPE: VOYAGER-88" },
        { id: 2, name: "CYBER SOCIALITE", tag: "TYPE: COUTURE-9X" },
        { id: 3, name: "NEO ARISTOCRAT", tag: "TYPE: EXECUTIVE" },
        { id: 4, name: "MATRIX NOMAD", tag: "TYPE: CYBER-77" }
      ],
      hair: [
        { id: 0, name: "SHARP BOB & BANGS" },
        { id: 1, name: "80s VOLUME BLOWOUT" },
        { id: 2, name: "GEOMETRIC HIGH-FADE" },
        { id: 3, name: "SLICKBACK POMPADOUR" },
        { id: 4, name: "CYBER BRAIDS & BUN" },
        { id: 5, name: "RETRO CASUAL WAVES" }
      ],
      attire: [
        { id: 0, name: "LEISURE SWEATER & SCARF" },
        { id: 1, name: "POWER BLAZER & TIE" },
        { id: 2, name: "TURTLENECK & TRENCH" },
        { id: 3, name: "CYBERNETIC HARNESS" },
        { id: 4, name: "80s VELOUR TRACKSUIT" }
      ],
      eyewear: [
        { id: 0, name: "DARK SHIELD AVIATORS" },
        { id: 1, name: "MONOLITH CYBER-VISOR" },
        { id: 2, name: "OCTAGONAL TITANIUM" },
        { id: 3, name: "RETRO CAT-EYE NOIR" },
        { id: 4, name: "WIREFRAME HUD SPECTACLES" },
        { id: 5, name: "NONE / NATURAL" }
      ],
      earrings: [
        { id: 0, name: "HEAVY GOLD HOOPS" },
        { id: 1, name: "NEON PYRAMID DROPS" },
        { id: 2, name: "CYBER TRANSMITTER STUDS" },
        { id: 3, name: "CASCADE CHAINS" },
        { id: 4, name: "NONE" }
      ],
      lips: [
        { id: 0, name: "GLOSSY CONTOUR" },
        { id: 1, name: "MATTE NOIR" },
        { id: 2, name: "PHOSPHOR ACCENT" },
        { id: 3, name: "WIREFRAME SPEC" }
      ],
      backdrop: [
        { id: 0, name: "PERSPECTIVE SYNTH GRID" },
        { id: 1, name: "NEON WIREFRAME SUNRISE" },
        { id: 2, name: "PALM HORIZON & DUSK" },
        { id: 3, name: "HEX DATA MATRIX" },
        { id: 4, name: "RADIAL SONAR ARRAY" }
      ],
      palette: [
        {
          name: "PHOSPHOR P31 JADE",
          bg: "#091E1D",
          dark: "#123C37",
          mid: "#31A592",
          bright: "#5EFECA",
          glow: "rgba(94, 254, 202, 0.45)",
          highlight: "#B4FFEA"
        }
      ]
    };
  }

  cycle(category, delta = 1) {
    const list = this.options[category];
    if (!list) return;
    const len = list.length;
    this.state[category] = (this.state[category] + delta + len) % len;
    return this.getCurrentInfo(category);
  }

  randomize() {
    this.state.leisurist = Math.floor(Math.random() * this.options.leisurist.length);
    this.state.hair = Math.floor(Math.random() * this.options.hair.length);
    this.state.attire = Math.floor(Math.random() * this.options.attire.length);
    this.state.eyewear = Math.floor(Math.random() * this.options.eyewear.length);
    this.state.earrings = Math.floor(Math.random() * this.options.earrings.length);
    this.state.lips = Math.floor(Math.random() * this.options.lips.length);
    this.state.backdrop = Math.floor(Math.random() * this.options.backdrop.length);
    this.triggerGlitch();
  }

  triggerGlitch() {
    this.state.glitchAmount = 1.0;
  }

  getCurrentInfo(category) {
    const idx = this.state[category];
    return this.options[category][idx];
  }

  getCurrentPalette() {
    return this.options.palette[0];
  }

  // --- DRAWING PIPELINE ON CRT CANVAS ---

  render(ctx, width, height, time = 0) {
    const pal = this.getCurrentPalette();
    
    // Decay glitch
    if (this.state.glitchAmount > 0) {
      this.state.glitchAmount = Math.max(0, this.state.glitchAmount - 0.04);
    }
    const isGlitching = this.state.glitchAmount > 0;
    const glitchOffset = isGlitching ? (Math.random() * 8 - 4) * this.state.glitchAmount : 0;

    // Clear background
    ctx.save();
    ctx.fillStyle = pal.bg;
    ctx.fillRect(0, 0, width, height);

    // Apply coordinate scaling relative to base 480x420
    ctx.save();
    ctx.scale(width / 480, height / 420);
    const baseW = 480;
    const baseH = 420;

    // 1. Draw Backdrop
    this.drawBackdrop(ctx, baseW, baseH, time, pal);

    // 2. Draw CRT Sub-header telemetry
    this.drawTelemetry(ctx, baseW, baseH, time, pal);

    // 3. Draw Main Characters
    ctx.save();
    if (isGlitching) {
      ctx.translate(glitchOffset, 0);
    }
    this.drawCharacters(ctx, baseW, baseH, time, pal);
    ctx.restore();

    // 4. Draw Perspective Synthwave Pedestal Grid at Bottom
    this.drawPedestal(ctx, baseW, baseH, time, pal);

    // 5. Draw Footer Prompt
    this.drawFooter(ctx, baseW, baseH, time, pal);

    ctx.restore(); // restore scaling

    // 6. Dither / Scanline Post-Process pass on full canvas resolution
    this.drawPhosphorRaster(ctx, width, height, time, pal);

    ctx.restore();
  }

  drawTelemetry(ctx, w, h, time, pal) {
    ctx.save();
    ctx.font = "8px 'VT323', monospace";
    ctx.fillStyle = pal.mid;
    ctx.textAlign = "center";

    // Top System ID
    ctx.fillText("01.00.00 LEISURIST SYSTEM  /  LEISURIST TECHNOLOGY PARTNERS LTD.", w / 2, 28);

    // Presenter
    ctx.font = "7px 'JetBrains Mono', monospace";
    ctx.fillStyle = pal.mid;
    ctx.letterSpacing = "2px";
    ctx.fillText("PROJECTS PRESENTS", w / 2, 52);

    // GRAND LEISURE LOGO (Bitmap Pixel Aesthetic)
    ctx.font = "bold 28px 'VT323', monospace";
    ctx.textAlign = "center";
    ctx.fillStyle = pal.bright;
    ctx.shadowColor = pal.bright;
    ctx.shadowBlur = 10;

    const flicker = Math.sin(time * 12) > 0.98 ? 0.7 : 1.0;
    ctx.globalAlpha = flicker;

    ctx.fillText("GRAND", w / 2, 80);
    ctx.fillText("LEISURE", w / 2, 106);

    ctx.restore();
  }

  drawBackdrop(ctx, w, h, time, pal) {
    ctx.save();
    const bd = this.state.backdrop;
    const cx = w / 2;
    const cy = h * 0.52;

    if (bd === 0) {
      // Perspective Synth Grid
      ctx.strokeStyle = pal.dark;
      ctx.lineWidth = 1;
      const horizonY = h * 0.48;

      // Vertical perspective lines
      for (let x = -w * 0.5; x <= w * 1.5; x += 32) {
        ctx.beginPath();
        ctx.moveTo(cx, horizonY - 20);
        ctx.lineTo(x, h);
        ctx.stroke();
      }

      // Horizontal moving grid lines
      const offset = (time * 24) % 24;
      for (let y = horizonY; y < h; y += 12 + (y - horizonY) * 0.3) {
        const drawY = y + offset * ((y - horizonY) / h);
        if (drawY > h) continue;
        ctx.beginPath();
        ctx.moveTo(0, drawY);
        ctx.lineTo(w, drawY);
        ctx.stroke();
      }
    } else if (bd === 1) {
      // Wireframe Sunrise
      ctx.strokeStyle = pal.mid;
      ctx.lineWidth = 1.2;
      const sunR = 70;
      const sunY = h * 0.45;

      for (let r = 20; r <= sunR; r += 12) {
        ctx.beginPath();
        ctx.arc(cx, sunY, r, Math.PI, 0, false);
        ctx.stroke();
      }
      for (let a = Math.PI; a <= Math.PI * 2; a += Math.PI / 8) {
        ctx.beginPath();
        ctx.moveTo(cx, sunY);
        ctx.lineTo(cx + Math.cos(a) * sunR, sunY + Math.sin(a) * sunR);
        ctx.stroke();
      }
    } else if (bd === 2) {
      // Miami Palm Silhouettes
      ctx.fillStyle = pal.dark;
      this.drawSimplePalm(ctx, 40, h * 0.65, 0.7, pal);
      this.drawSimplePalm(ctx, w - 45, h * 0.65, -0.7, pal);
    } else if (bd === 3) {
      // Hex Matrix
      ctx.strokeStyle = pal.dark;
      ctx.lineWidth = 1;
      const hexR = 18;
      for (let y = 30; y < h * 0.75; y += hexR * 1.5) {
        for (let x = 20; x < w; x += hexR * 1.732) {
          this.drawHex(ctx, x, y, hexR);
        }
      }
    } else if (bd === 4) {
      // Radar Circles
      ctx.strokeStyle = pal.dark;
      ctx.lineWidth = 1;
      for (let r = 30; r < 200; r += 35) {
        ctx.beginPath();
        ctx.arc(cx, cy - 30, r, 0, Math.PI * 2);
        ctx.stroke();
      }
      // Sweep line
      const sweepAngle = time * 2;
      ctx.strokeStyle = pal.mid;
      ctx.beginPath();
      ctx.moveTo(cx, cy - 30);
      ctx.lineTo(cx + Math.cos(sweepAngle) * 160, cy - 30 + Math.sin(sweepAngle) * 160);
      ctx.stroke();
    }

    ctx.restore();
  }

  drawSimplePalm(ctx, x, y, scale, pal) {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(scale, Math.abs(scale));
    ctx.strokeStyle = pal.dark;
    ctx.lineWidth = 3;
    // Trunk
    ctx.beginPath();
    ctx.moveTo(0, 40);
    ctx.quadraticCurveTo(15, 0, 10, -50);
    ctx.stroke();
    // Fronds
    ctx.lineWidth = 1.5;
    for (let i = 0; i < 6; i++) {
      const angle = -0.5 + (i / 5) * 2.2;
      ctx.beginPath();
      ctx.moveTo(10, -50);
      ctx.quadraticCurveTo(10 + Math.cos(angle) * 35, -50 + Math.sin(angle) * 30, 10 + Math.cos(angle) * 45, -50 + Math.sin(angle) * 40 + 10);
      ctx.stroke();
    }
    ctx.restore();
  }

  drawHex(ctx, x, y, r) {
    ctx.beginPath();
    for (let i = 0; i < 6; i++) {
      const a = (i * Math.PI) / 3;
      const hx = x + r * Math.cos(a);
      const hy = y + r * Math.sin(a);
      if (i === 0) ctx.moveTo(hx, hy);
      else ctx.lineTo(hx, hy);
    }
    ctx.closePath();
    ctx.stroke();
  }

  // --- CHARACTERS RENDERING (3 FIGURES) ---
  drawCharacters(ctx, w, h, time, pal) {
    const cx = w / 2;
    const cy = h * 0.62;

    if (this.state.leisurist === 0 || this.state.leisurist === 3) {
      this.drawCompanion(ctx, cx - 58, cy + 6, 0.85, pal, -1);
      this.drawCompanion(ctx, cx + 58, cy + 6, 0.85, pal, 1);
    }

    this.drawMainCharacter(ctx, cx, cy, 1.0, pal);
  }

  drawCompanion(ctx, x, y, scale, pal, side) {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(scale, scale);
    ctx.globalAlpha = 0.65;

    ctx.fillStyle = pal.dark;
    ctx.beginPath();
    ctx.ellipse(0, 48, 30, 22, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillRect(-6, 20, 12, 16);

    ctx.beginPath();
    ctx.ellipse(0, 12, 14, 18, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = pal.mid;
    if (side === -1) {
      ctx.beginPath();
      ctx.arc(0, 4, 16, Math.PI, 0);
      ctx.fill();
    } else {
      ctx.fillRect(-15, -2, 30, 18);
    }

    ctx.fillStyle = pal.bright;
    ctx.shadowColor = pal.bright;
    ctx.shadowBlur = 6;
    ctx.fillRect(-11, 10, 22, 5);

    ctx.restore();
  }

  drawMainCharacter(ctx, x, y, scale, pal) {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(scale, scale);

    this.drawAttire(ctx, pal);

    ctx.fillStyle = pal.mid;
    ctx.fillRect(-9, 14, 18, 22);
    ctx.fillStyle = pal.dark;
    ctx.fillRect(-2, 18, 4, 16);

    ctx.fillStyle = pal.bright;
    ctx.beginPath();
    ctx.moveTo(-18, 0);
    ctx.lineTo(-18, 12);
    ctx.lineTo(-8, 30);
    ctx.lineTo(8, 30);
    ctx.lineTo(18, 12);
    ctx.lineTo(18, 0);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = pal.mid;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(18, 0);
    ctx.lineTo(18, 12);
    ctx.lineTo(8, 30);
    ctx.lineTo(0, 30);
    ctx.closePath();
    ctx.fill();

    ctx.strokeStyle = pal.dark;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(0, 8);
    ctx.lineTo(0, 20);
    ctx.lineTo(4, 20);
    ctx.stroke();

    this.drawLips(ctx, pal);
    this.drawEyewear(ctx, pal);
    this.drawEarrings(ctx, pal);
    this.drawHairstyle(ctx, pal);

    ctx.restore();
  }

  drawAttire(ctx, pal) {
    const att = this.state.attire;
    ctx.save();

    ctx.fillStyle = pal.mid;
    ctx.beginPath();
    ctx.moveTo(-42, 60);
    ctx.lineTo(-32, 28);
    ctx.lineTo(-14, 30);
    ctx.lineTo(0, 46);
    ctx.lineTo(14, 30);
    ctx.lineTo(32, 28);
    ctx.lineTo(42, 60);
    ctx.closePath();
    ctx.fill();

    if (att === 0) {
      ctx.fillStyle = pal.highlight;
      ctx.beginPath();
      ctx.arc(0, 42, 7, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = pal.highlight;
      ctx.lineWidth = 8;
      ctx.beginPath();
      ctx.moveTo(-28, 32);
      ctx.quadraticCurveTo(-10, 46, 0, 42);
      ctx.quadraticCurveTo(10, 46, 28, 32);
      ctx.stroke();

      ctx.fillStyle = pal.bright;
      ctx.beginPath();
      ctx.ellipse(-14, 52, 6, 12, 0.2, 0, Math.PI * 2);
      ctx.ellipse(14, 52, 6, 12, -0.2, 0, Math.PI * 2);
      ctx.fill();
    } else if (att === 1) {
      ctx.fillStyle = pal.dark;
      ctx.beginPath();
      ctx.moveTo(-30, 28);
      ctx.lineTo(-14, 48);
      ctx.lineTo(-4, 32);
      ctx.closePath();
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(30, 28);
      ctx.lineTo(14, 48);
      ctx.lineTo(4, 32);
      ctx.closePath();
      ctx.fill();

      ctx.fillStyle = pal.bright;
      ctx.fillRect(-3, 34, 6, 26);
    } else if (att === 2) {
      ctx.fillStyle = pal.dark;
      ctx.fillRect(-12, 18, 24, 20);
      ctx.strokeStyle = pal.bright;
      ctx.lineWidth = 1;
      ctx.strokeRect(-12, 18, 24, 20);
    } else if (att === 3) {
      ctx.strokeStyle = pal.bright;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(-36, 36);
      ctx.lineTo(0, 52);
      ctx.lineTo(36, 36);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(0, 32);
      ctx.lineTo(0, 60);
      ctx.stroke();
    } else if (att === 4) {
      ctx.fillStyle = pal.bright;
      ctx.beginPath();
      ctx.moveTo(-36, 36);
      ctx.lineTo(0, 52);
      ctx.lineTo(36, 36);
      ctx.lineTo(36, 44);
      ctx.lineTo(0, 60);
      ctx.lineTo(-36, 44);
      ctx.closePath();
      ctx.fill();
    }

    ctx.restore();
  }

  drawLips(ctx, pal) {
    const lip = this.state.lips;
    ctx.save();
    ctx.translate(0, 24);

    if (lip === 0) {
      ctx.fillStyle = pal.dark;
      ctx.beginPath();
      ctx.ellipse(0, 0, 7, 3.5, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = pal.highlight;
      ctx.fillRect(-3, -1, 6, 1.5);
    } else if (lip === 1) {
      ctx.fillStyle = pal.bg;
      ctx.beginPath();
      ctx.ellipse(0, 0, 8, 4, 0, 0, Math.PI * 2);
      ctx.fill();
    } else if (lip === 2) {
      ctx.fillStyle = pal.bright;
      ctx.shadowColor = pal.bright;
      ctx.shadowBlur = 6;
      ctx.beginPath();
      ctx.ellipse(0, 0, 7, 3, 0, 0, Math.PI * 2);
      ctx.fill();
    } else if (lip === 3) {
      ctx.strokeStyle = pal.dark;
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(-7, 0);
      ctx.lineTo(7, 0);
      ctx.stroke();
    }
    ctx.restore();
  }

  drawEyewear(ctx, pal) {
    const eye = this.state.eyewear;
    ctx.save();
    ctx.translate(0, 10);

    if (eye === 0) {
      ctx.fillStyle = pal.dark;
      ctx.beginPath();
      ctx.roundRect(-20, -6, 40, 14, 4);
      ctx.fill();

      ctx.strokeStyle = pal.bright;
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(-20, -6);
      ctx.lineTo(20, -6);
      ctx.stroke();

      ctx.strokeStyle = pal.highlight;
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.moveTo(-14, 4);
      ctx.lineTo(-8, -4);
      ctx.moveTo(6, 4);
      ctx.lineTo(12, -4);
      ctx.stroke();
    } else if (eye === 1) {
      ctx.fillStyle = pal.bright;
      ctx.shadowColor = pal.bright;
      ctx.shadowBlur = 10;
      ctx.fillRect(-22, -4, 44, 9);
      ctx.fillStyle = pal.bg;
      ctx.fillRect(-20, -1, 40, 3);
    } else if (eye === 2) {
      ctx.strokeStyle = pal.bright;
      ctx.lineWidth = 2;
      ctx.fillStyle = pal.dark;
      ctx.beginPath();
      ctx.roundRect(-18, -5, 15, 12, 3);
      ctx.fill();
      ctx.stroke();
      ctx.beginPath();
      ctx.roundRect(3, -5, 15, 12, 3);
      ctx.fill();
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(-3, 0);
      ctx.lineTo(3, 0);
      ctx.stroke();
    } else if (eye === 3) {
      ctx.fillStyle = pal.dark;
      ctx.beginPath();
      ctx.moveTo(-22, -7);
      ctx.lineTo(-4, -2);
      ctx.lineTo(-8, 6);
      ctx.lineTo(-20, 2);
      ctx.closePath();
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(22, -7);
      ctx.lineTo(4, -2);
      ctx.lineTo(8, 6);
      ctx.lineTo(20, 2);
      ctx.closePath();
      ctx.fill();
    } else if (eye === 4) {
      ctx.strokeStyle = pal.bright;
      ctx.lineWidth = 1;
      ctx.strokeRect(-18, -4, 36, 9);
      ctx.fillStyle = pal.bright;
      ctx.fillRect(-14, 0, 3, 3);
      ctx.fillRect(11, 0, 3, 3);
    } else if (eye === 5) {
      ctx.fillStyle = pal.dark;
      ctx.beginPath();
      ctx.ellipse(-10, 0, 4, 2.5, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.ellipse(10, 0, 4, 2.5, 0, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.restore();
  }

  drawEarrings(ctx, pal) {
    const ear = this.state.earrings;
    if (ear === 4) return;

    ctx.save();
    ctx.fillStyle = pal.highlight;
    ctx.strokeStyle = pal.highlight;
    ctx.lineWidth = 2;

    if (ear === 0) {
      ctx.beginPath();
      ctx.arc(-19, 22, 5, 0, Math.PI * 2);
      ctx.arc(19, 22, 5, 0, Math.PI * 2);
      ctx.stroke();
    } else if (ear === 1) {
      ctx.beginPath();
      ctx.moveTo(-20, 20);
      ctx.lineTo(-16, 28);
      ctx.lineTo(-24, 28);
      ctx.closePath();
      ctx.fill();

      ctx.beginPath();
      ctx.moveTo(20, 20);
      ctx.lineTo(24, 28);
      ctx.lineTo(16, 28);
      ctx.closePath();
      ctx.fill();
    } else if (ear === 2) {
      ctx.fillRect(-21, 19, 4, 4);
      ctx.fillRect(17, 19, 4, 4);
    } else if (ear === 3) {
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(-19, 20);
      ctx.lineTo(-19, 32);
      ctx.moveTo(19, 20);
      ctx.lineTo(19, 32);
      ctx.stroke();
    }

    ctx.restore();
  }

  drawHairstyle(ctx, pal) {
    const hair = this.state.hair;
    ctx.save();

    ctx.fillStyle = pal.mid;
    ctx.strokeStyle = pal.bright;
    ctx.lineWidth = 1.5;

    if (hair === 0) {
      ctx.beginPath();
      ctx.moveTo(-24, 18);
      ctx.lineTo(-24, -10);
      ctx.quadraticCurveTo(-15, -24, 0, -24);
      ctx.quadraticCurveTo(15, -24, 24, -10);
      ctx.lineTo(24, 18);
      ctx.lineTo(16, 18);
      ctx.lineTo(16, 0);
      ctx.lineTo(-16, 0);
      ctx.lineTo(-16, 18);
      ctx.closePath();
      ctx.fill();

      ctx.fillStyle = pal.highlight;
      ctx.beginPath();
      ctx.ellipse(0, -16, 12, 3, 0, 0, Math.PI * 2);
      ctx.fill();
    } else if (hair === 1) {
      ctx.beginPath();
      ctx.arc(-14, -10, 16, 0, Math.PI * 2);
      ctx.arc(14, -10, 16, 0, Math.PI * 2);
      ctx.arc(0, -18, 18, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillRect(-18, -4, 36, 8);
    } else if (hair === 2) {
      ctx.fillRect(-16, -26, 32, 24);
      ctx.fillStyle = pal.dark;
      ctx.fillRect(-18, -2, 36, 4);
    } else if (hair === 3) {
      ctx.beginPath();
      ctx.moveTo(-18, 2);
      ctx.quadraticCurveTo(-22, -26, 0, -28);
      ctx.quadraticCurveTo(22, -26, 18, 2);
      ctx.closePath();
      ctx.fill();
    } else if (hair === 4) {
      ctx.beginPath();
      ctx.arc(0, -24, 12, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillRect(-22, -6, 4, 32);
      ctx.fillRect(18, -6, 4, 32);
    } else if (hair === 5) {
      ctx.beginPath();
      ctx.ellipse(-18, 4, 8, 22, -0.2, 0, Math.PI * 2);
      ctx.ellipse(18, 4, 8, 22, 0.2, 0, Math.PI * 2);
      ctx.arc(0, -14, 18, Math.PI, 0);
      ctx.fill();
    }

    ctx.restore();
  }

  // --- PEDESTAL / BASE GRID ---
  drawPedestal(ctx, w, h, time, pal) {
    ctx.save();
    const cx = w / 2;
    const baseY = h * 0.74;

    ctx.strokeStyle = pal.bright;
    ctx.shadowColor = pal.bright;
    ctx.shadowBlur = 8;
    ctx.lineWidth = 2;

    for (let i = 0; i < 4; i++) {
      const y = baseY + i * 5;
      const widthSpread = 160 + i * 20;
      ctx.beginPath();
      ctx.moveTo(cx - widthSpread / 2, y);
      ctx.lineTo(cx + widthSpread / 2, y);
      ctx.stroke();
    }

    ctx.restore();
  }

  // --- FOOTER PROMPT ---
  drawFooter(ctx, w, h, time, pal) {
    ctx.save();
    ctx.font = "8px 'VT323', monospace";
    ctx.textAlign = "center";

    const blink = Math.floor(time * 2) % 2 === 0;
    ctx.fillStyle = blink ? pal.bright : pal.mid;
    ctx.shadowColor = pal.bright;
    ctx.shadowBlur = blink ? 6 : 0;

    ctx.fillText("SIGNAL // LEISURIST 2000 ARCHITECTURE", w / 2, h * 0.88);
    ctx.fillStyle = pal.mid;
    ctx.shadowBlur = 0;
    ctx.fillText("PRESS X FOR SYSTEM SPECIFICATIONS", w / 2, h * 0.93);

    ctx.restore();
  }

  // --- PHOSPHOR SCANLINE & RASTER MASK PASS ---
  drawPhosphorRaster(ctx, w, h, time, pal) {
    ctx.save();
    ctx.fillStyle = "rgba(0, 0, 0, 0.22)";

    // Horizontal scanline pass
    for (let y = 0; y < h; y += 2) {
      ctx.fillRect(0, y, w, 1);
    }

    // Moving CRT cathode sweep beam
    const sweepY = (time * 120) % (h + 60) - 30;
    const grad = ctx.createLinearGradient(0, sweepY, 0, sweepY + 30);
    grad.addColorStop(0, "rgba(255, 255, 255, 0)");
    grad.addColorStop(0.5, "rgba(94, 254, 202, 0.06)");
    grad.addColorStop(1, "rgba(255, 255, 255, 0)");

    ctx.fillStyle = grad;
    ctx.fillRect(0, sweepY, w, 30);

    ctx.restore();
  }
}

// Global Avatar Engine instance
window.avatarEngine = new AvatarEngine();

(() => {
  const canvas = document.getElementById("gameCanvas");
  const ctx = canvas.getContext("2d");

  const WIDTH = 960;
  const HEIGHT = 640;

  // Screen elements
  const screens = {
    main: document.getElementById("mainMenu"),
    levels: document.getElementById("levelSelectScreen"),
    howTo: document.getElementById("howToPlayScreen"),
    briefing: document.getElementById("sectorReadyScreen"),
    pause: document.getElementById("pauseScreen"),
    win: document.getElementById("winScreen"),
    finalVictory: document.getElementById("finalVictoryScreen"),
    failure: document.getElementById("failureScreen")
  };

  // Controls
  const playBtn = document.getElementById("playBtn");
  const launchDiveBtn = document.getElementById("launchDiveBtn");
  const levelSelectBtn = document.getElementById("levelSelectBtn");
  const howToPlayBtn = document.getElementById("howToPlayBtn");
  const backFromLevelsBtn = document.getElementById("backFromLevelsBtn");
  const backFromHowToBtn = document.getElementById("backFromHowToBtn");
  const backToMenuBtn = document.getElementById("backToMenuBtn");
  const changeSectorBtn = document.getElementById("changeSectorBtn");
  const retrySectorBtn = document.getElementById("retrySectorBtn");
  const failBackToMenuBtn = document.getElementById("failBackToMenuBtn");
  const winNextLevelBtn = document.getElementById("winNextLevelBtn");
  const winRetryBtn = document.getElementById("winRetryBtn");
  const winBackToMenuBtn = document.getElementById("winBackToMenuBtn");
  const finalPlayAgainBtn = document.getElementById("finalPlayAgainBtn");
  const finalBackToMenuBtn = document.getElementById("finalBackToMenuBtn");
  const pauseResumeBtn = document.getElementById("pauseResumeBtn");
  const pauseRestartBtn = document.getElementById("pauseRestartBtn");
  const pauseMainMenuBtn = document.getElementById("pauseMainMenuBtn");
  const hudTimerItem = document.getElementById("hudTimerItem");
  const hudTimer = document.getElementById("hudTimer");
  const soundToggleBtn = document.getElementById("soundToggleBtn");
  const volumeSlider = document.getElementById("volumeSlider");

  // Web Audio API underwater soundscape (starts only after user interaction)
  let audioCtx = null;
  let masterGain = null;
  let soundEnabled = true;
  let soundVolume = 0.6;
  let prevUpperOk = false;
  let prevLowerOk = false;

  function initAudio() {
    if (audioCtx) return;
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;
    audioCtx = new AudioCtx();
    masterGain = audioCtx.createGain();
    masterGain.gain.value = soundEnabled ? soundVolume : 0;
    masterGain.connect(audioCtx.destination);

    // Underwater ambient drone
    const osc = audioCtx.createOscillator();
    const ambGain = audioCtx.createGain();
    osc.type = "sine";
    osc.frequency.value = 58;
    ambGain.gain.value = 0.12;
    osc.connect(ambGain);
    ambGain.connect(masterGain);
    osc.start();
  }

  function updateAudioGain() {
    if (masterGain && audioCtx) {
      masterGain.gain.setTargetAtTime(soundEnabled ? soundVolume : 0, audioCtx.currentTime, 0.03);
    }
  }

  function playTone(freq, duration, type = "sine", vol = 0.18, slideTo = null) {
    if (!audioCtx || !masterGain || !soundEnabled || isPaused) return;
    const now = audioCtx.currentTime;
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, now + duration);
    gain.gain.setValueAtTime(vol, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + duration);
    osc.connect(gain);
    gain.connect(masterGain);
    osc.start(now);
    osc.stop(now + duration);
  }

  function playVictorySound() {
    [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => {
      setTimeout(() => playTone(f, 0.25, "triangle", 0.16), i * 80);
    });
  }

  if (soundToggleBtn) {
    soundToggleBtn.addEventListener("click", () => {
      initAudio();
      soundEnabled = !soundEnabled;
      soundToggleBtn.textContent = soundEnabled ? "Sound: ON" : "Sound: OFF";
      updateAudioGain();
    });
  }
  if (volumeSlider) {
    volumeSlider.addEventListener("input", (e) => {
      initAudio();
      soundVolume = parseFloat(e.target.value);
      updateAudioGain();
    });
  }
  const failureReason = document.getElementById("failureReason");
  const tutorialHint = document.getElementById("tutorialHint");
  const tutorialText = document.getElementById("tutorialText");

  const levelsGrid = document.getElementById("levelsGrid");
  const selectedSectorNote = document.getElementById("selectedSectorNote");
  const briefingCode = document.getElementById("briefingCode");
  const briefingTitle = document.getElementById("briefingTitle");
  const briefingDepth = document.getElementById("briefingDepth");
  const briefingDesc = document.getElementById("briefingDesc");

  // HUD elements
  const hudLevel = document.getElementById("hudLevel");
  const hudBallast = document.getElementById("hudBallast");
  const hudTemp = document.getElementById("hudTemp");
  const hudPressure = document.getElementById("hudPressure");
  const hudMirror = document.getElementById("hudMirror");

  const levels = Array.isArray(window.NAUTILUS_LEVELS) ? window.NAUTILUS_LEVELS : [];
  let selectedLevel = levels[0] || {
    id: 1,
    code: "G1006-01",
    name: "Twilight Shelf",
    depthMeters: 250,
    description: "Basic sextant bearing calibration in shallow abyssal currents."
  };

  // Animated bioluminescent particles
  const particles = Array.from({ length: 42 }, () => ({
    x: Math.random() * WIDTH,
    y: Math.random() * HEIGHT,
    r: 1 + Math.random() * 2,
    speedY: 0.15 + Math.random() * 0.4,
    alpha: 0.15 + Math.random() * 0.45
  }));

  // Animated rising bubbles
  const bubbles = Array.from({ length: 28 }, () => ({
    x: Math.random() * WIDTH,
    y: Math.random() * HEIGHT,
    r: 3 + Math.random() * 7,
    speedY: 0.45 + Math.random() * 0.9,
    swayOffset: Math.random() * Math.PI * 2,
    swayAmp: 0.25 + Math.random() * 0.45
  }));

  // Glowing thermal vents along the trench floor
  const thermalVents = [
    { x: 155, y: HEIGHT - 58, width: 34, height: 64, phase: 0.2 },
    { x: 465, y: HEIGHT - 48, width: 44, height: 76, phase: 1.7 },
    { x: 785, y: HEIGHT - 62, width: 38, height: 68, phase: 3.1 }
  ];

  // Rising thermal plume embers
  const ventPlumes = Array.from({ length: 36 }, (_, idx) => {
    const vent = thermalVents[idx % thermalVents.length];
    return {
      vent,
      x: vent.x + (Math.random() - 0.5) * 18,
      y: vent.y - Math.random() * 140,
      r: 1.4 + Math.random() * 2.6,
      speedY: 0.55 + Math.random() * 0.85,
      alpha: 0.25 + Math.random() * 0.55
    };
  });

  // Moving shoals of bioluminescent fish
  const shoals = [
    { x: 120, y: 210, speedX: 0.45, count: 9, dir: 1, phase: 0 },
    { x: 780, y: 340, speedX: -0.38, count: 7, dir: -1, phase: 2.1 }
  ];

  // Two-node chamber-ballast sextant rig
  const rig = {
    x: WIDTH / 2,
    y: HEIGHT / 2 + 20,
    vx: 0,
    vy: 0,
    nodeOffset: 38,
    ballast: 50, // 0% = max buoyancy (rise), 100% = max weight (sink)
    hull: 100,
    invulnTimer: 0,
    warningFlash: 0,
    isFailed: false,
    upperMirrorDeg: 0,
    lowerMirrorDeg: 45
  };

  let level5Timer = 45.0;
  let isPaused = false;
  let simTime = 0;

  function resetRig() {
    rig.x = 120;
    rig.y = HEIGHT / 2 + 20;
    rig.vx = 0;
    rig.vy = 0;
    rig.ballast = 50;
    rig.hull = 100;
    rig.invulnTimer = 0;
    rig.warningFlash = 0;
    rig.isFailed = false;
    rig.isWon = false;
    rig.upperMirrorDeg = 0;
    rig.lowerMirrorDeg = 45;
    level5Timer = 45.0;
    isPaused = false;
  }

  let thermalPhase = 0; // > 0: Warm Expansion, < 0: Cold Contraction

  function getTargetBearings() {
    const id = selectedLevel ? selectedLevel.id : 1;
    return {
      upper: (id * 25) % 360,
      lower: (45 + id * 30) % 360
    };
  }

  function angleDiff(a, b) {
    const d = Math.abs(a - b) % 360;
    return d > 180 ? 360 - d : d;
  }

  function isMirrorAligned(deg, target) {
    const id = selectedLevel ? selectedLevel.id : 1;
    const tol = id >= 5 ? 3 : id >= 4 ? 4 : id >= 3 ? 5 : id >= 2 ? 6 : 8;
    return angleDiff(deg, target) <= tol;
  }

  const keys = new Set();
  window.addEventListener("keydown", (e) => {
    initAudio();
    if (e.key === "Escape") {
      const noOverlay = Object.values(screens).every((el) => !el || el.hidden);
      if (noOverlay && !rig.isFailed && !rig.isWon) {
        isPaused = true;
        if (audioCtx && audioCtx.state === "running") audioCtx.suspend();
        showScreen("pause");
      } else if (isPaused) {
        isPaused = false;
        if (audioCtx && audioCtx.state === "suspended") audioCtx.resume();
        showScreen("none");
      }
      return;
    }
    const k = e.key.toLowerCase();
    if (["arrowup", "arrowdown", "arrowleft", "arrowright", "w", "a", "s", "d", "1", "2", "q", "e", "z", "c", "r"].includes(k)) {
      keys.add(k);
    }
    if (k === "r") {
      resetRig();
      if (screens.failure && !screens.failure.hidden) showScreen("none");
    }
  });
  window.addEventListener("keyup", (e) => {
    keys.delete(e.key.toLowerCase());
  });

  function updateHud() {
    const num = String(selectedLevel.id).padStart(2, "0");
    const depthRatio = Math.max(0, Math.min(1, (rig.y - 92) / (HEIGHT - 188)));
    const pressureMPa = (selectedLevel.depthMeters * 0.01 + depthRatio * 1.2).toFixed(1);
    const baseTemp = Math.max(1.4, 5.2 - selectedLevel.depthMeters * 0.0008);
    const liveTemp = (baseTemp + thermalPhase * 2.4).toFixed(1);
    const cycleLabel = thermalPhase >= 0 ? "WARM" : "COLD";

    if (hudLevel) hudLevel.textContent = `${num} • ${selectedLevel.name}`;
    if (hudBallast) hudBallast.textContent = `${Math.round(rig.ballast)}%`;
    if (hudTemp) {
      hudTemp.textContent = `${liveTemp}°C (${cycleLabel})`;
      hudTemp.style.color = thermalPhase >= 0 ? "#ffb366" : "#4ef2d2";
    }
    if (hudPressure) {
      const inCrush = isCrushZoneActive() && rig.y + rig.nodeOffset > currentCrushDepthY;
      const nearCrush = isCrushZoneActive() && rig.y + rig.nodeOffset > currentCrushDepthY - 35;
      if (inCrush) {
        hudPressure.textContent = `${pressureMPa} MPa (CRUSH!)`;
        hudPressure.style.color = "#ff5c77";
      } else if (nearCrush) {
        hudPressure.textContent = `${pressureMPa} MPa (WARN)`;
        hudPressure.style.color = "#ffb366";
      } else {
        hudPressure.textContent = `${pressureMPa} MPa`;
        hudPressure.style.color = "#4ef2d2";
      }
    }
    if (hudMirror) {
      const targets = getTargetBearings();
      const upperOk = isMirrorAligned(rig.upperMirrorDeg, targets.upper);
      const lowerOk = isMirrorAligned(rig.lowerMirrorDeg, targets.lower);
      if (upperOk && lowerOk) {
        hudMirror.textContent = "ALIGNED • SAFE LANE";
        hudMirror.style.color = "#34f58c";
      } else {
        hudMirror.textContent = `${Math.round(rig.upperMirrorDeg)}°/${Math.round(rig.lowerMirrorDeg)}° (Goal ${targets.upper}°/${targets.lower}°)`;
        hudMirror.style.color = "#4ef2d2";
      }
    }
    if (hudTimerItem && hudTimer) {
      const showTimer = selectedLevel && selectedLevel.id >= 5;
      hudTimerItem.hidden = !showTimer;
      if (showTimer) {
        hudTimer.textContent = `${Math.max(0, level5Timer).toFixed(1)}s`;
        hudTimer.style.color = level5Timer <= 10 ? "#ff5c77" : "#ffb366";
      }
    }
  }

  function showScreen(targetKey) {
    Object.entries(screens).forEach(([key, el]) => {
      if (!el) return;
      el.hidden = key !== targetKey;
    });
  }

  function updateSelectedNote() {
    if (selectedSectorNote) {
      const num = String(selectedLevel.id).padStart(2, "0");
      selectedSectorNote.textContent = `Selected: Sector ${num} • ${selectedLevel.name}`;
    }
    // Level 1 tutorial hints & Safe Sea Lane win condition
    const targets = getTargetBearings();
    const bothAligned =
      isMirrorAligned(rig.upperMirrorDeg, targets.upper) &&
      isMirrorAligned(rig.lowerMirrorDeg, targets.lower);

    if (tutorialHint && tutorialText) {
      const isPlaying = Object.values(screens).every((el) => !el || el.hidden);
      tutorialHint.hidden = !(isPlaying && selectedLevel && selectedLevel.id === 1);
      if (!tutorialHint.hidden) {
        tutorialText.textContent = bothAligned
          ? "Step 2: Safe Sea Lane charted! Navigate to the green beacon on the right (WASD / 1-2)."
          : `Step 1: Align Upper Mirror (Q/E) to ${targets.upper}° and Lower Mirror (Z/C) to ${targets.lower}°.`;
      }
    }

    if (bothAligned && rig.x >= WIDTH - 90) {
      rig.isWon = true;
      playVictorySound();
      if (selectedLevel) markLevelCompleted(selectedLevel.id);
      showScreen(selectedLevel && selectedLevel.id >= 5 ? "finalVictory" : "win");
    }

    updateHud();
  }

  function openBriefing(level) {
    selectedLevel = level;
    updateSelectedNote();
    if (briefingCode) briefingCode.textContent = level.code;
    if (briefingTitle) briefingTitle.textContent = level.name;
    if (briefingDepth) briefingDepth.textContent = `Depth: ${level.depthMeters}m`;
    if (briefingDesc) {
      const targets = getTargetBearings();
      briefingDesc.textContent = `${level.description} Objective: Align mirrors to ${targets.upper}° / ${targets.lower}° and reach the right-side Safe Sea Lane.`;
    }
    showScreen("briefing");
  }

  const STORAGE_KEY = "nautilus_sextant_completed";

  function getCompletedLevels() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      const parsed = raw ? JSON.parse(raw) : [];
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  }

  function markLevelCompleted(levelId) {
    const completed = getCompletedLevels();
    if (!completed.includes(levelId)) {
      completed.push(levelId);
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(completed));
      } catch {
        // Ignore storage quota errors
      }
    }
  }

  function renderLevelCards() {
    if (!levelsGrid) return;
    const completed = getCompletedLevels();
    levelsGrid.innerHTML = "";
    levels.forEach((level) => {
      const isCleared = completed.includes(level.id);
      const card = document.createElement("button");
      card.type = "button";
      card.className = "level-card" + (level.id === selectedLevel.id ? " selected" : "");
      card.setAttribute("role", "listitem");
      card.innerHTML = `
        <div class="level-meta">
          <span>${level.code}${isCleared ? " • CLEARED" : ""}</span>
          <span>${level.depthMeters}m</span>
        </div>
        <div class="level-name">${level.name}</div>
        <div class="level-desc">${level.description}</div>
      `;
      card.addEventListener("click", () => {
        openBriefing(level);
      });
      levelsGrid.appendChild(card);
    });
  }

  function getLevelTheme() {
    const isMenu = screens.main && !screens.main.hidden;
    if (isMenu) {
      return { top: "#06233d", mid: "#031222", bot: "#01060d", ray: "rgba(78, 242, 210, 0.07)" };
    }
    const id = selectedLevel ? selectedLevel.id : 1;
    const themes = {
      1: { top: "#083354", mid: "#041c30", bot: "#010912", ray: "rgba(78, 242, 210, 0.09)" },
      2: { top: "#052c36", mid: "#02181f", bot: "#01080b", ray: "rgba(80, 230, 175, 0.07)" },
      3: { top: "#1e1624", mid: "#0d0c16", bot: "#040308", ray: "rgba(255, 155, 80, 0.06)" },
      4: { top: "#121536", mid: "#080b20", bot: "#02030b", ray: "rgba(130, 150, 255, 0.06)" },
      5: { top: "#0c0714", mid: "#05030a", bot: "#010103", ray: "rgba(255, 70, 110, 0.05)" }
    };
    return themes[id] || themes[1];
  }

  function drawUnderwaterScene(time) {
    const theme = getLevelTheme();
    const grad = ctx.createLinearGradient(0, 0, 0, HEIGHT);
    grad.addColorStop(0, theme.top);
    grad.addColorStop(0.55, theme.mid);
    grad.addColorStop(1, theme.bot);
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, WIDTH, HEIGHT);

    // Subtle surface light rays
    ctx.save();
    for (let i = 0; i < 4; i++) {
      const x = 160 + i * 210 + Math.sin(time * 0.0004 + i) * 20;
      const rayGrad = ctx.createLinearGradient(x, 0, x + 70, HEIGHT * 0.75);
      rayGrad.addColorStop(0, theme.ray);
      rayGrad.addColorStop(1, "rgba(78, 242, 210, 0)");
      ctx.fillStyle = rayGrad;
      ctx.beginPath();
      ctx.moveTo(x - 35, 0);
      ctx.lineTo(x + 45, 0);
      ctx.lineTo(x + 150, HEIGHT * 0.78);
      ctx.lineTo(x - 95, HEIGHT * 0.78);
      ctx.closePath();
      ctx.fill();
    }
    ctx.restore();

    // Pulsing sonar rings
    ctx.save();
    ctx.strokeStyle = "rgba(78, 242, 210, 0.09)";
    ctx.lineWidth = 1.2;
    const pulse = (time * 0.025) % 180;
    for (let r = 80; r < 540; r += 120) {
      ctx.beginPath();
      ctx.arc(WIDTH / 2, HEIGHT / 2, r + pulse * 0.35, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.restore();

    // Moving shoals of bioluminescent fish (faster in Level 2+, changing patterns in Level 4+)
    const baseMult = selectedLevel && selectedLevel.id >= 2 ? 1.75 : 1;
    const patternMult = selectedLevel && selectedLevel.id >= 4 ? 1 + 0.5 * Math.sin(time * 0.002) : 1;
    for (const shoal of shoals) {
      shoal.x += shoal.speedX * baseMult * patternMult;
      if (shoal.dir > 0 && shoal.x > WIDTH + 110) shoal.x = -110;
      if (shoal.dir < 0 && shoal.x < -110) shoal.x = WIDTH + 110;

      for (let i = 0; i < shoal.count; i++) {
        const fx = shoal.x - shoal.dir * (i * 14 + (i % 3) * 6);
        const fy = shoal.y + Math.sin(time * 0.003 + shoal.phase + i * 0.7) * 14 + ((i % 3) - 1) * 9;
        ctx.save();
        ctx.translate(fx, fy);
        ctx.scale(shoal.dir, 1);
        ctx.fillStyle = "rgba(78, 242, 210, 0.35)";
        ctx.beginPath();
        ctx.ellipse(0, 0, 6, 2.5, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.beginPath();
        ctx.moveTo(-5, 0);
        ctx.lineTo(-10, -3);
        ctx.lineTo(-10, 3);
        ctx.closePath();
        ctx.fill();
        ctx.restore();
      }
    }

    // Underwater trench silhouettes & seafloor rocks
    ctx.save();
    ctx.fillStyle = "#020b15";
    ctx.beginPath();
    ctx.moveTo(0, HEIGHT);
    ctx.lineTo(0, HEIGHT - 95);
    ctx.lineTo(85, HEIGHT - 72);
    ctx.lineTo(155, HEIGHT - 58);
    ctx.lineTo(250, HEIGHT - 84);
    ctx.lineTo(360, HEIGHT - 52);
    ctx.lineTo(465, HEIGHT - 48);
    ctx.lineTo(590, HEIGHT - 78);
    ctx.lineTo(705, HEIGHT - 54);
    ctx.lineTo(785, HEIGHT - 62);
    ctx.lineTo(890, HEIGHT - 88);
    ctx.lineTo(WIDTH, HEIGHT - 70);
    ctx.lineTo(WIDTH, HEIGHT);
    ctx.closePath();
    ctx.fill();
    ctx.restore();

    // Glowing corals (Level 1) & swaying kelp (Level 2)
    const lvlId = selectedLevel ? selectedLevel.id : 1;
    if (lvlId === 1) {
      const corals = [110, 290, 520, 690, 840];
      corals.forEach((cx, idx) => {
        const pulse = 0.65 + 0.35 * Math.sin(time * 0.003 + idx);
        ctx.save();
        ctx.strokeStyle = idx % 2 === 0 ? `rgba(78, 242, 210, ${0.55 * pulse})` : `rgba(255, 130, 170, ${0.5 * pulse})`;
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(cx, HEIGHT - 60);
        ctx.quadraticCurveTo(cx - 12, HEIGHT - 95, cx - 18, HEIGHT - 115);
        ctx.moveTo(cx, HEIGHT - 60);
        ctx.quadraticCurveTo(cx + 10, HEIGHT - 92, cx + 16, HEIGHT - 110);
        ctx.stroke();
        ctx.restore();
      });
    } else if (lvlId === 2) {
      const kelps = [95, 220, 390, 560, 740, 870];
      kelps.forEach((kx, idx) => {
        const sway = Math.sin(time * 0.0018 + idx) * 14;
        ctx.save();
        ctx.strokeStyle = "rgba(42, 168, 128, 0.32)";
        ctx.lineWidth = 5;
        ctx.beginPath();
        ctx.moveTo(kx, HEIGHT - 50);
        ctx.quadraticCurveTo(kx + sway, HEIGHT - 160, kx - sway * 0.6, HEIGHT - 260);
        ctx.stroke();
        ctx.restore();
      });
    }

    // Ancient underwater ruins (Level 4+)
    if (selectedLevel && selectedLevel.id >= 4) {
      ctx.save();
      ctx.fillStyle = "#061523";
      ctx.strokeStyle = "rgba(78, 242, 210, 0.18)";
      ctx.lineWidth = 1;
      const pillars = [
        { x: 240, w: 26, h: 135 },
        { x: 315, w: 22, h: 105 },
        { x: 640, w: 28, h: 145 },
        { x: 710, w: 22, h: 95 }
      ];
      for (const p of pillars) {
        ctx.fillRect(p.x, HEIGHT - 60 - p.h, p.w, p.h);
        ctx.strokeRect(p.x, HEIGHT - 60 - p.h, p.w, p.h);
      }
      // Broken lintel arch
      ctx.fillRect(236, HEIGHT - 205, 105, 16);
      ctx.restore();
    }

    // Glowing thermal vents
    for (const vent of thermalVents) {
      const glowPulse = 0.55 + 0.45 * Math.sin(time * 0.003 + vent.phase);
      const glowGrad = ctx.createRadialGradient(vent.x, vent.y, 4, vent.x, vent.y - 12, 85);
      glowGrad.addColorStop(0, `rgba(255, 140, 66, ${0.42 * glowPulse})`);
      glowGrad.addColorStop(0.5, `rgba(212, 168, 83, ${0.16 * glowPulse})`);
      glowGrad.addColorStop(1, "rgba(255, 140, 66, 0)");
      ctx.fillStyle = glowGrad;
      ctx.beginPath();
      ctx.arc(vent.x, vent.y - 10, 85, 0, Math.PI * 2);
      ctx.fill();

      // Vent chimney rock
      ctx.fillStyle = "#081826";
      ctx.beginPath();
      ctx.moveTo(vent.x - vent.width * 0.5, vent.y + vent.height * 0.6);
      ctx.lineTo(vent.x - vent.width * 0.28, vent.y);
      ctx.lineTo(vent.x + vent.width * 0.28, vent.y);
      ctx.lineTo(vent.x + vent.width * 0.5, vent.y + vent.height * 0.6);
      ctx.closePath();
      ctx.fill();

      // Glowing vent rim
      ctx.strokeStyle = `rgba(255, 165, 80, ${0.65 * glowPulse})`;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(vent.x - vent.width * 0.26, vent.y);
      ctx.lineTo(vent.x + vent.width * 0.26, vent.y);
      ctx.stroke();
    }

    // Rising thermal plume embers
    for (const ember of ventPlumes) {
      ember.y -= ember.speedY;
      ember.x += Math.sin(time * 0.004 + ember.y * 0.05) * 0.35;
      if (ember.y < ember.vent.y - 150) {
        ember.y = ember.vent.y - 2;
        ember.x = ember.vent.x + (Math.random() - 0.5) * 16;
      }
      ctx.beginPath();
      ctx.arc(ember.x, ember.y, ember.r, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(255, 170, 90, ${ember.alpha})`;
      ctx.fill();
    }

    // Bioluminescent particles
    for (const p of particles) {
      p.y -= p.speedY;
      if (p.y < -4) {
        p.y = HEIGHT + 4;
        p.x = Math.random() * WIDTH;
      }
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(78, 242, 210, ${p.alpha})`;
      ctx.fill();
    }

    // Animated rising bubbles
    for (const b of bubbles) {
      b.y -= b.speedY;
      b.x += Math.sin(time * 0.002 + b.swayOffset) * b.swayAmp;
      if (b.y < -b.r * 2) {
        b.y = HEIGHT + b.r * 2;
        b.x = Math.random() * WIDTH;
      }

      ctx.save();
      ctx.beginPath();
      ctx.arc(b.x, b.y, b.r, 0, Math.PI * 2);
      ctx.strokeStyle = "rgba(160, 248, 236, 0.38)";
      ctx.lineWidth = 1;
      ctx.stroke();
      ctx.fillStyle = "rgba(78, 242, 210, 0.06)";
      ctx.fill();

      // Specular highlight
      ctx.beginPath();
      ctx.arc(b.x - b.r * 0.32, b.y - b.r * 0.32, Math.max(1, b.r * 0.24), 0, Math.PI * 2);
      ctx.fillStyle = "rgba(228, 243, 248, 0.55)";
      ctx.fill();
      ctx.restore();
    }
  }

  let currentCrushDepthY = HEIGHT - 150;

  function getCrushDepthY(time) {
    if (selectedLevel && selectedLevel.id >= 3) {
      return HEIGHT - 165 + Math.sin(time * 0.0012) * 35;
    }
    return HEIGHT - 150;
  }

  function isCrushZoneActive() {
    return selectedLevel && selectedLevel.id >= 2;
  }

  function triggerFailure(reasonText) {
    rig.hull = 0;
    rig.isFailed = true;
    if (failureReason) failureReason.textContent = reasonText;
    showScreen("failure");
  }

  function updateRig(dt, time) {
    if (rig.isFailed || rig.isWon) return;

    if (rig.invulnTimer > 0) rig.invulnTimer = Math.max(0, rig.invulnTimer - dt);
    if (rig.warningFlash > 0) rig.warningFlash = Math.max(0, rig.warningFlash - dt * 2.2);

    // Alternating Warm Expansion (> 0) and Cold Contraction (< 0)
    const id = selectedLevel ? selectedLevel.id : 1;
    const thermalFreq = id >= 5 ? 0.0022 : id >= 3 ? 0.0015 : 0.0008;
    thermalPhase = Math.sin(time * thermalFreq);
    currentCrushDepthY = getCrushDepthY(time);

    // Level 5 countdown timer
    const isPlaying = Object.values(screens).every((el) => !el || el.hidden);
    if (isPlaying && id >= 5) {
      level5Timer -= dt;
      if (level5Timer <= 0) {
        triggerFailure("Countdown expired before charting the final Safe Sea Lane.");
        return;
      }
    }

    // Active thermal vent updrafts in Level 3+
    if (selectedLevel && selectedLevel.id >= 3) {
      for (const vent of thermalVents) {
        if (Math.abs(rig.x - vent.x) < 42 && rig.y > vent.y - 180) {
          rig.vy -= 140 * dt;
        }
      }
    }

    // Chamber-ballast controls (1 = vent/rise, 2 = intake/sink; limited capacity in Level 4+)
    const ballastRate = 38;
    const minBallast = selectedLevel && selectedLevel.id >= 4 ? 20 : 0;
    const maxBallast = selectedLevel && selectedLevel.id >= 4 ? 80 : 100;
    if (keys.has("1")) rig.ballast = Math.max(minBallast, rig.ballast - ballastRate * dt);
    if (keys.has("2")) rig.ballast = Math.min(maxBallast, rig.ballast + ballastRate * dt);

    // Thermal expansion boosts movement; cold contraction damps it
    const thermalSpeedFactor = 1 + thermalPhase * 0.22;
    const accel = 720 * thermalSpeedFactor;
    const damping = 0.88;
    let ax = 0;
    let ay = 0;

    if (keys.has("a") || keys.has("arrowleft")) ax -= 1;
    if (keys.has("d") || keys.has("arrowright")) ax += 1;
    if (keys.has("w") || keys.has("arrowup")) ay -= 1;
    if (keys.has("s") || keys.has("arrowdown")) ay += 1;

    if (ax !== 0 && ay !== 0) {
      const inv = 1 / Math.SQRT2;
      ax *= inv;
      ay *= inv;
    }

    // Buoyancy force from chamber ballast + thermal expansion/contraction
    const effectiveBallast = rig.ballast - thermalPhase * 12;
    const buoyancyAccel = (effectiveBallast - 50) * 4.5;

    rig.vx = (rig.vx + ax * accel * dt) * damping;
    rig.vy = (rig.vy + (ay * accel + buoyancyAccel) * dt) * damping;
    rig.x += rig.vx * dt;
    rig.y += rig.vy * dt;

    // Keep rig within canvas boundaries
    const marginX = 46;
    const minY = 92;
    const maxY = HEIGHT - 96;
    if (rig.x < marginX) { rig.x = marginX; rig.vx = 0; }
    if (rig.x > WIDTH - marginX) { rig.x = WIDTH - marginX; rig.vx = 0; }
    if (rig.y < minY) { rig.y = minY; rig.vy = 0; }
    if (rig.y > maxY) { rig.y = maxY; rig.vy = 0; }

    // Rotate horizon mirrors
    const rotSpeed = 95;
    if (keys.has("q")) rig.upperMirrorDeg = (rig.upperMirrorDeg - rotSpeed * dt + 360) % 360;
    if (keys.has("e")) rig.upperMirrorDeg = (rig.upperMirrorDeg + rotSpeed * dt) % 360;
    if (keys.has("z")) rig.lowerMirrorDeg = (rig.lowerMirrorDeg - rotSpeed * dt + 360) % 360;
    if (keys.has("c")) rig.lowerMirrorDeg = (rig.lowerMirrorDeg + rotSpeed * dt) % 360;

    // Crushing depth gradient damage (disabled in Level 1, active from Level 2+; upper zone in Level 4+)
    const inBottomCrush = isCrushZoneActive() && rig.y + rig.nodeOffset > currentCrushDepthY;
    const inTopCrush = selectedLevel && selectedLevel.id >= 4 && rig.y - rig.nodeOffset < 145;
    if (inBottomCrush || inTopCrush) {
      const depthExcess = inBottomCrush ? (rig.y + rig.nodeOffset - currentCrushDepthY) / 100 : (145 - (rig.y - rig.nodeOffset)) / 80;
      rig.hull -= (14 + depthExcess * 18) * dt;
      rig.warningFlash = Math.max(rig.warningFlash, 0.55);
      if (rig.hull <= 0) {
        triggerFailure("Crushed by extreme abyssal pressure in the danger zone.");
      }
    }

    // Moving shoal collision detection
    if (rig.invulnTimer <= 0) {
      const nodes = [
        { x: rig.x, y: rig.y - rig.nodeOffset },
        { x: rig.x, y: rig.y + rig.nodeOffset }
      ];
      let hit = false;
      for (const shoal of shoals) {
        for (let i = 0; i < shoal.count; i++) {
          const fx = shoal.x - shoal.dir * (i * 14 + (i % 3) * 6);
          const fy = shoal.y + Math.sin(time * 0.003 + shoal.phase + i * 0.7) * 14 + ((i % 3) - 1) * 9;
          for (const n of nodes) {
            const dx = n.x - fx;
            const dy = n.y - fy;
            if (dx * dx + dy * dy < 22 * 22) {
              hit = true;
              rig.vx += shoal.dir * 160;
              rig.vy -= 90;
              break;
            }
          }
          if (hit) break;
        }
        if (hit) break;
      }
      if (hit) {
        rig.hull -= 20;
        rig.invulnTimer = 0.9;
        rig.warningFlash = 1;
        playTone(130, 0.28, "sawtooth", 0.22, 55);
        if (rig.hull <= 0) {
          triggerFailure("Hull breached by repeated collisions with abyssal shoals.");
        }
      }
    }

    // Level 1 tutorial hints & Safe Sea Lane win condition
    const targets = getTargetBearings();
    const upperOk = isMirrorAligned(rig.upperMirrorDeg, targets.upper);
    const lowerOk = isMirrorAligned(rig.lowerMirrorDeg, targets.lower);
    if ((upperOk && !prevUpperOk) || (lowerOk && !prevLowerOk)) {
      playTone(880, 0.18, "sine", 0.14, 1174);
    }
    prevUpperOk = upperOk;
    prevLowerOk = lowerOk;
    const bothAligned = upperOk && lowerOk;

    if (tutorialHint && tutorialText) {
      const isPlaying = Object.values(screens).every((el) => !el || el.hidden);
      tutorialHint.hidden = !(isPlaying && selectedLevel && selectedLevel.id === 1);
      if (!tutorialHint.hidden) {
        tutorialText.textContent = bothAligned
          ? "Step 2: Safe Sea Lane charted! Navigate to the green beacon on the right (WASD / 1-2)."
          : `Step 1: Align Upper Mirror (Q/E) to ${targets.upper}° and Lower Mirror (Z/C) to ${targets.lower}°.`;
      }
    }

    if (bothAligned && rig.x >= WIDTH - 90) {
      rig.isWon = true;
      playVictorySound();
      if (selectedLevel) markLevelCompleted(selectedLevel.id);
      showScreen(selectedLevel && selectedLevel.id >= 5 ? "finalVictory" : "win");
    }

    updateHud();
  }

  function drawMirror(x, y, deg, aligned) {
    const rad = (deg * Math.PI) / 180;
    const beamColor = aligned ? "rgba(52, 245, 140, 0.55)" : "rgba(78, 242, 210, 0.3)";
    const plateColor = aligned ? "#34f58c" : "#4ef2d2";

    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(rad);

    // Visible light beam (multi-layered glow)
    const beamGrad = ctx.createLinearGradient(0, 0, 340, 0);
    beamGrad.addColorStop(0, beamColor);
    beamGrad.addColorStop(1, "rgba(78, 242, 210, 0)");
    ctx.strokeStyle = beamGrad;
    ctx.lineWidth = aligned ? 7 : 4;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(340, 0);
    ctx.stroke();

    ctx.strokeStyle = aligned ? "rgba(220, 255, 235, 0.85)" : "rgba(180, 250, 240, 0.45)";
    ctx.lineWidth = aligned ? 2 : 1;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(300, 0);
    ctx.stroke();

    // Glowing horizon mirror plate
    ctx.shadowColor = aligned ? "rgba(52, 245, 140, 0.9)" : "rgba(78, 242, 210, 0.75)";
    ctx.shadowBlur = aligned ? 14 : 10;
    ctx.strokeStyle = plateColor;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(0, -14);
    ctx.lineTo(0, 14);
    ctx.stroke();

    // Brass mount
    ctx.shadowBlur = 0;
    ctx.fillStyle = "#d4a853";
    ctx.beginPath();
    ctx.arc(0, 0, 4, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  function drawSextantRig() {
    const upperY = rig.y - rig.nodeOffset;
    const lowerY = rig.y + rig.nodeOffset;
    const targets = getTargetBearings();
    const upperOk = isMirrorAligned(rig.upperMirrorDeg, targets.upper);
    const lowerOk = isMirrorAligned(rig.lowerMirrorDeg, targets.lower);
    const bothAligned = upperOk && lowerOk;

    ctx.save();

    // Charted Safe Sea Lane when both mirrors are aligned (narrower in Level 3+)
    if (bothAligned) {
      const pad = selectedLevel && selectedLevel.id >= 3 ? -12 : 12;
      const laneTop = upperY - pad;
      const laneBottom = lowerY + pad;
      const laneGrad = ctx.createLinearGradient(rig.x + 22, rig.y, WIDTH, rig.y);
      laneGrad.addColorStop(0, "rgba(52, 245, 140, 0.22)");
      laneGrad.addColorStop(1, "rgba(52, 245, 140, 0.03)");
      ctx.fillStyle = laneGrad;
      ctx.fillRect(rig.x + 22, laneTop, WIDTH - (rig.x + 22), laneBottom - laneTop);

      ctx.strokeStyle = "rgba(52, 245, 140, 0.65)";
      ctx.lineWidth = 1.5;
      ctx.setLineDash([8, 6]);
      ctx.beginPath();
      ctx.moveTo(rig.x + 22, laneTop);
      ctx.lineTo(WIDTH, laneTop);
      ctx.moveTo(rig.x + 22, laneBottom);
      ctx.lineTo(WIDTH, laneBottom);
      ctx.stroke();
      ctx.setLineDash([]);
    }

    // Vertical brass spine connecting the two ballast chambers
    ctx.strokeStyle = bothAligned ? "#34f58c" : "#d4a853";
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(rig.x, upperY);
    ctx.lineTo(rig.x, lowerY);
    ctx.stroke();

    // Draw ballast chamber nodes (2 in L1, 3 in L2-3, 4 in L4, 5 in L5)
    const id = selectedLevel ? selectedLevel.id : 1;
    const nodeYs =
      id >= 5
        ? [upperY, upperY + 19, rig.y, lowerY - 19, lowerY]
        : id >= 4
          ? [upperY, upperY + 25, lowerY - 25, lowerY]
          : id >= 2
            ? [upperY, rig.y, lowerY]
            : [upperY, lowerY];
    nodeYs.forEach((ny, idx) => {
      ctx.fillStyle = "#081b2c";
      ctx.strokeStyle = bothAligned ? "#34f58c" : "#d4a853";
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.arc(rig.x, ny, 16, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // Inner bioluminescent core
      ctx.fillStyle = bothAligned
        ? "rgba(52, 245, 140, 0.6)"
        : idx === 0
          ? "rgba(78, 242, 210, 0.45)"
          : "rgba(212, 168, 83, 0.45)";
      ctx.beginPath();
      ctx.arc(rig.x, ny, 7, 0, Math.PI * 2);
      ctx.fill();
    });

    // Glowing horizon mirrors on each node
    drawMirror(rig.x + 22, upperY, rig.upperMirrorDeg, upperOk);
    drawMirror(rig.x + 22, lowerY, rig.lowerMirrorDeg, lowerOk);
    ctx.restore();
  }

  let lastTime = 0;
  function render(time) {
    const dt = Math.min(0.05, (time - lastTime) / 1000 || 0.016);
    lastTime = time;
    if (!isPaused) {
      simTime += dt * 1000;
      updateRig(dt, simTime);
    }
    drawUnderwaterScene(simTime);

    // Visible Crushing Depth Danger Zone (Level 2+)
    if (isCrushZoneActive()) {
      const pulse = 0.65 + 0.35 * Math.sin(time * 0.005);
      const dangerGrad = ctx.createLinearGradient(0, currentCrushDepthY, 0, HEIGHT);
      dangerGrad.addColorStop(0, `rgba(255, 64, 96, ${0.08 * pulse})`);
      dangerGrad.addColorStop(1, `rgba(255, 32, 68, ${0.34 * pulse})`);
      ctx.fillStyle = dangerGrad;
      ctx.fillRect(0, currentCrushDepthY, WIDTH, HEIGHT - currentCrushDepthY);

      ctx.strokeStyle = `rgba(255, 82, 110, ${0.7 * pulse})`;
      ctx.lineWidth = 1.5;
      ctx.setLineDash([10, 6]);
      ctx.beginPath();
      ctx.moveTo(0, currentCrushDepthY);
      ctx.lineTo(WIDTH, currentCrushDepthY);
      ctx.stroke();
      ctx.setLineDash([]);

      // Upper crushing shear zone in Level 4+
      if (selectedLevel && selectedLevel.id >= 4) {
        const topGrad = ctx.createLinearGradient(0, 0, 0, 145);
        topGrad.addColorStop(0, `rgba(255, 32, 68, ${0.3 * pulse})`);
        topGrad.addColorStop(1, `rgba(255, 64, 96, ${0.06 * pulse})`);
        ctx.fillStyle = topGrad;
        ctx.fillRect(0, 0, WIDTH, 145);

        ctx.strokeStyle = `rgba(255, 82, 110, ${0.65 * pulse})`;
        ctx.lineWidth = 1.5;
        ctx.setLineDash([10, 6]);
        ctx.beginPath();
        ctx.moveTo(0, 145);
        ctx.lineTo(WIDTH, 145);
        ctx.stroke();
        ctx.setLineDash([]);
      }
    }

    drawSextantRig();

    // Red warning vignette on impact or low hull
    const lowHullPulse = rig.hull <= 35 ? 0.25 + 0.2 * Math.sin(time * 0.008) : 0;
    const warnAlpha = Math.max(rig.warningFlash * 0.38, lowHullPulse);
    if (warnAlpha > 0.01) {
      const vig = ctx.createRadialGradient(WIDTH / 2, HEIGHT / 2, WIDTH * 0.28, WIDTH / 2, HEIGHT / 2, WIDTH * 0.62);
      vig.addColorStop(0, "rgba(255, 40, 70, 0)");
      vig.addColorStop(1, `rgba(255, 40, 70, ${warnAlpha})`);
      ctx.fillStyle = vig;
      ctx.fillRect(0, 0, WIDTH, HEIGHT);
    }

    requestAnimationFrame(render);
  }

  // Menu event listeners
  if (playBtn) {
    playBtn.addEventListener("click", () => openBriefing(selectedLevel));
  }
  if (levelSelectBtn) {
    levelSelectBtn.addEventListener("click", () => {
      renderLevelCards();
      showScreen("levels");
    });
  }
  if (howToPlayBtn) {
    howToPlayBtn.addEventListener("click", () => showScreen("howTo"));
  }
  if (backFromLevelsBtn) {
    backFromLevelsBtn.addEventListener("click", () => showScreen("main"));
  }
  if (backFromHowToBtn) {
    backFromHowToBtn.addEventListener("click", () => showScreen("main"));
  }
  if (backToMenuBtn) {
    backToMenuBtn.addEventListener("click", () => showScreen("main"));
  }
  if (changeSectorBtn) {
    changeSectorBtn.addEventListener("click", () => {
      renderLevelCards();
      showScreen("levels");
    });
  }
  if (launchDiveBtn) {
    launchDiveBtn.addEventListener("click", () => {
      resetRig();
      showScreen("none");
    });
  }
  if (retrySectorBtn) {
    retrySectorBtn.addEventListener("click", () => {
      resetRig();
      showScreen("none");
    });
  }
  if (failBackToMenuBtn) {
    failBackToMenuBtn.addEventListener("click", () => {
      resetRig();
      showScreen("main");
    });
  }
  if (winNextLevelBtn) {
    winNextLevelBtn.addEventListener("click", () => {
      const currentIdx = levels.findIndex((l) => l.id === selectedLevel.id);
      const nextLevel = currentIdx >= 0 && currentIdx + 1 < levels.length ? levels[currentIdx + 1] : levels[0];
      if (nextLevel) {
        selectedLevel = nextLevel;
        updateSelectedNote();
      }
      resetRig();
      showScreen("none");
    });
  }
  if (winRetryBtn) {
    winRetryBtn.addEventListener("click", () => {
      resetRig();
      showScreen("none");
    });
  }
  if (winBackToMenuBtn) {
    winBackToMenuBtn.addEventListener("click", () => {
      resetRig();
      showScreen("main");
    });
  }
  if (finalPlayAgainBtn) {
    finalPlayAgainBtn.addEventListener("click", () => {
      resetRig();
      showScreen("none");
    });
  }
  if (finalBackToMenuBtn) {
    finalBackToMenuBtn.addEventListener("click", () => {
      resetRig();
      showScreen("main");
    });
  }
  if (pauseResumeBtn) {
    pauseResumeBtn.addEventListener("click", () => {
      isPaused = false;
      showScreen("none");
    });
  }
  if (pauseRestartBtn) {
    pauseRestartBtn.addEventListener("click", () => {
      resetRig();
      showScreen("none");
    });
  }
  if (pauseMainMenuBtn) {
    pauseMainMenuBtn.addEventListener("click", () => {
      resetRig();
      showScreen("main");
    });
  }

  updateSelectedNote();
  showScreen("main");
  requestAnimationFrame(render);
})();

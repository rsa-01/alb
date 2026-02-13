/* ============================================
   Valentine's Day Voxel Website — Script
   ============================================ */

(function () {
  'use strict';

  // --- DOM Elements ---
  const bgVideo = document.getElementById('bg-video');
  const overlay = document.getElementById('gradient-overlay');
  const scene = document.getElementById('scene');
  const sparklesEl = document.getElementById('sparkles');
  const ambientHearts = document.getElementById('ambient-hearts');
  const popupOverlay = document.getElementById('popup-overlay');
  const btnYes = document.getElementById('btn-yes');
  const btnNo = document.getElementById('btn-no');
  const celebration = document.getElementById('celebration');
  const heartsContainer = document.getElementById('hearts-container');
  const successMsg = document.getElementById('success-message');

  // --- Utilities ---
  function rand(min, max) {
    return Math.random() * (max - min) + min;
  }
  function randInt(min, max) {
    return Math.floor(rand(min, max + 1));
  }

  // ================================================
  //  1. SPARKLES
  // ================================================
  function createSparkles(count = 30) {
    for (let i = 0; i < count; i++) {
      const s = document.createElement('div');
      s.classList.add('sparkle');
      s.style.left = rand(2, 98) + '%';
      s.style.top = rand(2, 85) + '%';
      s.style.setProperty('--duration', rand(2, 5).toFixed(1) + 's');
      s.style.setProperty('--delay', rand(0, 4).toFixed(1) + 's');
      sparklesEl.appendChild(s);
    }
  }

  // ================================================
  //  2. AMBIENT FLOATING HEARTS
  // ================================================
  function createAmbientHearts(count = 12) {
    const heartChars = ['♥', '❤', '💕', '💗'];
    for (let i = 0; i < count; i++) {
      const h = document.createElement('div');
      h.classList.add('ambient-heart');
      h.textContent = heartChars[randInt(0, heartChars.length - 1)];
      h.style.left = rand(5, 90) + '%';
      h.style.top = rand(15, 80) + '%';
      h.style.setProperty('--size', randInt(12, 28) + 'px');
      h.style.setProperty('--duration', rand(8, 18).toFixed(1) + 's');
      h.style.setProperty('--delay', rand(0, 8).toFixed(1) + 's');
      ambientHearts.appendChild(h);
    }
  }

  // ================================================
  //  3. NO BUTTON — DODGE BEHAVIOR
  // ================================================
  let dodgeCount = 0;

  function dodgeNoButton() {
    dodgeCount++;

    // First dodge: switch to fixed positioning
    if (!btnNo.classList.contains('dodging')) {
      btnNo.classList.add('dodging');
    }

    // After many dodges, shrink for comedy
    let scale = 1;
    if (dodgeCount > 5) {
      scale = Math.max(0.6, 1 - (dodgeCount - 5) * 0.05);
    }

    // Use the actual rendered size (accounts for scale, border, padding)
    const rect = btnNo.getBoundingClientRect();
    const btnWidth = rect.width > 0 ? rect.width : 160;
    const btnHeight = rect.height > 0 ? rect.height : 50;

    const vw = window.innerWidth;
    const vh = window.innerHeight;

    // Generous margins to keep fully inside viewport
    const edgeMargin = 20;
    const minX = edgeMargin;
    const minY = edgeMargin;
    const maxX = vw - btnWidth - edgeMargin;
    const maxY = vh - btnHeight - edgeMargin;

    // If viewport is too small, just center it
    if (maxX <= minX || maxY <= minY) {
      btnNo.style.left = Math.max(0, (vw - btnWidth) / 2) + 'px';
      btnNo.style.top = Math.max(0, (vh - btnHeight) / 2) + 'px';
      btnNo.style.transform = `scale(${scale})`;
      return;
    }

    // Yes button bounding box (to avoid overlap)
    const yesRect = btnYes.getBoundingClientRect();
    const padding = 40;

    let newX, newY, attempts = 0;
    do {
      newX = rand(minX, maxX);
      newY = rand(minY, maxY);
      attempts++;
    } while (
      attempts < 100 &&
      // Check if overlapping Yes button
      !(newX + btnWidth < yesRect.left - padding ||
        newX > yesRect.right + padding ||
        newY + btnHeight < yesRect.top - padding ||
        newY > yesRect.bottom + padding)
    );

    // Hard clamp — absolutely stay inside viewport
    newX = Math.round(Math.max(minX, Math.min(newX, maxX)));
    newY = Math.round(Math.max(minY, Math.min(newY, maxY)));

    btnNo.style.left = newX + 'px';
    btnNo.style.top = newY + 'px';
    btnNo.style.transform = `scale(${scale})`;
  }

  btnNo.addEventListener('mouseenter', dodgeNoButton);
  btnNo.addEventListener('touchstart', function (e) {
    e.preventDefault();
    dodgeNoButton();
  }, { passive: false });

  // ================================================
  //  4. YES BUTTON — CELEBRATION
  // ================================================
  const isMobile = window.innerWidth <= 600;

  btnYes.addEventListener('click', function () {
    // --- Fade out popup ---
    popupOverlay.classList.add('hidden');

    // --- Fade overlay to fully reveal video ---
    overlay.classList.add('fade-out');

    // --- Start playing video ---
    bgVideo.play().catch(() => {
      // Autoplay might be blocked — that's OK, video will still show first frame
    });

    // --- Hide all scene elements (clouds, grass, sparkles, ambient hearts) ---
    scene.style.transition = 'opacity 1.5s ease';
    scene.style.opacity = '0';
    setTimeout(() => { scene.style.display = 'none'; }, 1600);

    // --- Show celebration ---
    celebration.classList.remove('hidden');

    // --- Spawn hearts (fewer on mobile for performance) ---
    const wave1 = isMobile ? 30 : 55;
    const wave2 = isMobile ? 15 : 30;
    const wave3 = isMobile ? 10 : 20;
    spawnCelebrationHearts(wave1);

    // --- Show success message ---
    setTimeout(() => {
      successMsg.classList.add('visible');
    }, 800);

    // --- Continue spawning hearts in waves ---
    setTimeout(() => spawnCelebrationHearts(wave2), 3000);
    setTimeout(() => spawnCelebrationHearts(wave3), 6000);
  });

  // ================================================
  //  5. CELEBRATION HEARTS
  // ================================================
  const heartColors = [
    { color: '#e91e63', dark: '#ad1457', light: '#f48fb1' },
    { color: '#c2185b', dark: '#880e4f', light: '#f06292' },
    { color: '#e91e63', dark: '#c2185b', light: '#f8bbd0' },
    { color: '#d81b60', dark: '#ad1457', light: '#f48fb1' },
    { color: '#ec407a', dark: '#c2185b', light: '#fce4ec' },
  ];

  function spawnCelebrationHearts(count) {
    for (let i = 0; i < count; i++) {
      const isFloatUp = Math.random() < 0.25;
      const isCube = Math.random() < 0.4;

      if (isCube) {
        createVoxelCubeHeart(isFloatUp);
      } else {
        createEmojiHeart(isFloatUp);
      }
    }
  }

  function createEmojiHeart(floatUp) {
    const h = document.createElement('div');
    h.classList.add('celebration-heart');
    if (floatUp) h.classList.add('float-up');

    const emojis = ['❤️', '💖', '💗', '💕', '💓', '💘', '💝', '♥️'];
    h.textContent = emojis[randInt(0, emojis.length - 1)];

    const size = randInt(16, 40);
    h.style.left = rand(2, 95) + '%';
    h.style.top = floatUp ? rand(60, 90) + '%' : '-40px';
    h.style.setProperty('--size', size + 'px');
    h.style.setProperty('--fall-duration', rand(3, 7).toFixed(1) + 's');
    h.style.setProperty('--delay', rand(0, 2.5).toFixed(2) + 's');
    h.style.setProperty('--rotate-end', randInt(-360, 360) + 'deg');
    h.style.fontSize = size + 'px';

    heartsContainer.appendChild(h);

    // Clean up after animation
    setTimeout(() => h.remove(), 10000);
  }

  function createVoxelCubeHeart(floatUp) {
    const palette = heartColors[randInt(0, heartColors.length - 1)];
    const cubeSize = randInt(12, 28);

    const cube = document.createElement('div');
    cube.classList.add('voxel-cube-heart');
    cube.style.left = rand(2, 95) + '%';
    cube.style.top = floatUp ? rand(60, 90) + '%' : '-60px';
    cube.style.setProperty('--cube-size', cubeSize + 'px');
    cube.style.setProperty('--fall-duration', rand(3.5, 7).toFixed(1) + 's');
    cube.style.setProperty('--delay', rand(0, 2.5).toFixed(2) + 's');
    cube.style.setProperty('--heart-color', palette.color);
    cube.style.setProperty('--heart-dark', palette.dark);
    cube.style.setProperty('--heart-light', palette.light);

    // 6 faces of the cube
    const faces = ['front', 'back', 'left', 'right', 'top', 'bottom'];
    faces.forEach(f => {
      const face = document.createElement('div');
      face.classList.add('face', f);
      cube.appendChild(face);
    });

    heartsContainer.appendChild(cube);
    setTimeout(() => cube.remove(), 10000);
  }

  // ================================================
  //  INIT
  // ================================================
  createSparkles(isMobile ? 18 : 35);
  createAmbientHearts(isMobile ? 8 : 14);

})();

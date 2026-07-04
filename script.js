/* Custom JS for Cartoon Surprise Multi-Page Website */

// --- STATE MANAGEMENT ---
let activePageId = 'page-home';
const particlesContainer = document.getElementById('particles-container');

// --- THEME STICKERS DATA ---
const themeStickers = {
  'page-home': ['❤️', '💙', '💛', '⭐', '✨', '☁️', '⚡', '🎈', '🍭'],
  'page-hug': ['🧸', '💖', '💕', '☁️', '⭐', '🤗', '🐻', '🌈'],
  'page-kiss': ['💋', '❤️', '😘', '✨', '💖', '🍭', '🎀', '🎈'],
  'page-flower': ['🌸', '🦋', '🌼', '🌺', '☁️', '⭐', '🌿', '🌱', '🎈']
};

// --- INITIALIZATION ---
document.addEventListener('DOMContentLoaded', () => {
  // Determine current active page based on the data-page attribute on body
  const pageType = document.body.getAttribute('data-page') || 'home';
  activePageId = `page-${pageType}`;

  // Generate background floating stickers
  generateBackgroundStickers(activePageId);
  
  // Set up Sparkle Canvas cursor trail & click burst
  initSparkleCanvas();
  
  // Create entrance animation effect on title chars
  triggerTitleReveal();
  
  // Handle transition overlay scale down on load
  const transitionOverlay = document.getElementById('paint-transition');
  if (transitionOverlay) {
    // Wait a tiny moment to ensure initial CSS class is applied, then slide out
    setTimeout(() => {
      transitionOverlay.classList.remove('animating');
    }, 80);
  }

  // Handle fallback / debugging if default images fail to load
  const images = document.querySelectorAll('.surprise-image');
  images.forEach(img => {
    img.addEventListener('error', () => {
      showComicToast(`Failed to load image from: ${img.getAttribute('src')}`);
    });
    // Trigger immediately if already loaded and failed
    if (img.complete && img.naturalWidth === 0) {
      showComicToast(`Failed to load image from: ${img.getAttribute('src')}`);
    }
  });
});

// --- GRAFFITI TITLE REVEAL ANIMATION ---
function triggerTitleReveal() {
  const chars = document.querySelectorAll('.page-title .char, .graffiti-title .char');
  chars.forEach((char, index) => {
    char.style.opacity = '0';
    char.style.transform = 'scale(0.3) rotate(-30deg)';
    setTimeout(() => {
      char.style.transition = 'opacity 0.6s cubic-bezier(0.175, 0.885, 0.32, 1.275), transform 0.6s cubic-bezier(0.175, 0.885, 0.32, 1.275)';
      char.style.opacity = '1';
      char.style.transform = 'scale(1) rotate(0deg)';
    }, index * 35);
  });
}

// --- DYNAMIC BACKGROUND FLOATING STICKERS ---
function generateBackgroundStickers(pageId) {
  if (!particlesContainer) return;
  particlesContainer.innerHTML = '';
  
  const stickers = themeStickers[pageId] || themeStickers['page-home'];
  const stickerCount = window.innerWidth < 768 ? 15 : 28;
  
  for (let i = 0; i < stickerCount; i++) {
    const sticker = document.createElement('div');
    sticker.className = 'floating-sticker';
    sticker.innerText = stickers[Math.floor(Math.random() * stickers.length)];
    
    // Position
    const left = Math.random() * 100;
    const top = Math.random() * 100;
    sticker.style.left = `${left}%`;
    sticker.style.top = `${top}%`;
    
    // Size
    const size = Math.random() * 1.5 + 1.2; // 1.2rem - 2.7rem
    sticker.style.fontSize = `${size}rem`;
    
    // Rotation & float parameters
    const rotation = Math.random() * 360;
    const duration = Math.random() * 10 + 10; // 10s - 20s
    const delay = Math.random() * -20;
    
    sticker.style.transform = `rotate(${rotation}deg)`;
    sticker.style.animation = `floatRandom ${duration}s infinite ease-in-out alternate`;
    sticker.style.animationDelay = `${delay}s`;
    
    sticker.style.setProperty('--dx', `${Math.random() * 40 - 20}px`);
    sticker.style.setProperty('--dy', `${Math.random() * 40 - 20}px`);
    
    particlesContainer.appendChild(sticker);
  }
}

// --- PAGE NAVIGATION WITH PAINT SPLAT TRANSITION ---
function navigateWithTransition(targetUrl, color) {
  const transitionOverlay = document.getElementById('paint-transition');
  const splashPath = document.getElementById('splash-path');
  
  if (transitionOverlay && splashPath) {
    // Set splatter color to match targeted theme
    splashPath.setAttribute('fill', color);
    
    // Trigger transition animation (splat covers screen)
    transitionOverlay.classList.add('animating');
    
    // Trigger a particle burst at page center
    createExplosion(window.innerWidth / 2, window.innerHeight / 2, color, 40);
    
    // Perform standard page change once covered
    setTimeout(() => {
      window.location.href = targetUrl;
    }, 450); // Matches midpoint of the transition animation
  } else {
    window.location.href = targetUrl;
  }
}

// --- SPARKLE & POP CONFETTI CANVAS ---
let canvas, ctx;
let particles = [];
const maxParticles = 120;
const colors = ['#ff4b82', '#00bfff', '#ffd700', '#9b51e0', '#2ecc71', '#ff9f43', '#ff6b6b', '#54a0ff'];

function initSparkleCanvas() {
  canvas = document.getElementById('sparkle-canvas');
  if (!canvas) return;
  ctx = canvas.getContext('2d');
  
  resizeCanvas();
  window.addEventListener('resize', resizeCanvas);
  
  // Cursor trail
  window.addEventListener('mousemove', (e) => {
    if (particles.length < maxParticles) {
      createSparkle(e.clientX, e.clientY, 1.5);
    }
  });
  
  // Click burst
  window.addEventListener('click', (e) => {
    createExplosion(e.clientX, e.clientY, null, 15);
  });
  
  requestAnimationFrame(animateParticles);
}

function resizeCanvas() {
  if (!canvas) return;
  canvas.width = window.innerWidth;
  canvas.height = window.innerHeight;
}

class SparkleParticle {
  constructor(x, y, color, speedMultiplier = 1, isExplosion = false) {
    this.x = x;
    this.y = y;
    this.color = color || colors[Math.floor(Math.random() * colors.length)];
    this.size = Math.random() * (isExplosion ? 8 : 4) + 2;
    this.isExplosion = isExplosion;
    
    const angle = Math.random() * Math.PI * 2;
    const speed = (Math.random() * 2 + 1) * speedMultiplier;
    
    this.vx = Math.cos(angle) * speed;
    this.vy = Math.sin(angle) * speed + (isExplosion ? -1.5 : 0);
    this.gravity = isExplosion ? 0.08 : 0.02;
    this.alpha = 1;
    this.decay = Math.random() * 0.015 + 0.01;
    this.spin = Math.random() * 0.2 - 0.1;
    this.angle = Math.random() * Math.PI;
  }
  
  update() {
    this.x += this.vx;
    this.y += this.vy;
    this.vy += this.gravity;
    this.alpha -= this.decay;
    this.angle += this.spin;
    this.size *= 0.98;
  }
  
  draw() {
    ctx.save();
    ctx.globalAlpha = this.alpha;
    ctx.translate(this.x, this.y);
    ctx.rotate(this.angle);
    ctx.fillStyle = this.color;
    
    if (!this.isExplosion && Math.random() > 0.4) {
      // Draw 4-point star for sparkle trail
      ctx.beginPath();
      ctx.moveTo(0, -this.size * 1.5);
      ctx.lineTo(this.size * 0.4, -this.size * 0.4);
      ctx.lineTo(this.size * 1.5, 0);
      ctx.lineTo(this.size * 0.4, this.size * 0.4);
      ctx.lineTo(0, this.size * 1.5);
      ctx.lineTo(-this.size * 0.4, this.size * 0.4);
      ctx.lineTo(-this.size * 1.5, 0);
      ctx.lineTo(-this.size * 0.4, -this.size * 0.4);
      ctx.closePath();
      ctx.fill();
    } else {
      // Standard round puff for clicks
      ctx.beginPath();
      ctx.arc(0, 0, this.size, 0, Math.PI * 2);
      ctx.fill();
      
      ctx.lineWidth = 1;
      ctx.strokeStyle = '#1a1a1a';
      ctx.stroke();
    }
    
    ctx.restore();
  }
}

function createSparkle(x, y, speedMultiplier = 1) {
  particles.push(new SparkleParticle(x, y, null, speedMultiplier, false));
}

function createExplosion(x, y, customColor = null, count = 20) {
  for (let i = 0; i < count; i++) {
    particles.push(new SparkleParticle(x, y, customColor, 2.5, true));
  }
}

function animateParticles() {
  if (!ctx || !canvas) return;
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  
  for (let i = particles.length - 1; i >= 0; i--) {
    const p = particles[i];
    p.update();
    p.draw();
    
    if (p.alpha <= 0 || p.size <= 0.5) {
      particles.splice(i, 1);
    }
  }
  
  requestAnimationFrame(animateParticles);
}

// --- COMIC TOAST NOTIFICATIONS ---
function showComicToast(message) {
  let container = document.getElementById('comic-toast-container');
  if (!container) {
    container = document.createElement('div');
    container.id = 'comic-toast-container';
    document.body.appendChild(container);
  }

  const toast = document.createElement('div');
  toast.className = 'comic-toast';
  toast.innerHTML = `
    <span class="comic-toast-icon">⚠️</span>
    <span class="comic-toast-text">${message}</span>
  `;
  container.appendChild(toast);

  // Trigger anim
  setTimeout(() => toast.classList.add('show'), 10);

  // Auto-remove
  setTimeout(() => {
    toast.classList.remove('show');
    toast.classList.add('hide');
    setTimeout(() => toast.remove(), 400);
  }, 5000);
}

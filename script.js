let highestZ = 10;
let confettiTriggered = false;

function triggerBirthdayConfetti(isBig = false) {
  if (typeof confetti === 'function') {
    confetti({
      particleCount: isBig ? 80 : 35,
      spread: isBig ? 80 : 60,
      origin: { y: 0.6 },
      colors: ['#f59e0b', '#ec4899', '#3b82f6', '#10b981', '#8b5cf6']
    });
  }
}

class Paper {
  holdingPaper = false;
  touchStartX = 0;
  touchStartY = 0;
  prevTouchX = 0;
  prevTouchY = 0;
  prevMouseX = 0;
  prevMouseY = 0;
  currentPaperX = 0;
  currentPaperY = 0;
  rotation = (Math.random() * 20) - 10; // Random tilt between -10 and 10 deg
  isPinching = false;
  initialPinchAngle = 0;
  initialRotation = 0;

  getTouchAngle(touch1, touch2) {
    const dx = touch2.clientX - touch1.clientX;
    const dy = touch2.clientY - touch1.clientY;
    return Math.atan2(dy, dx) * (180 / Math.PI);
  }

  updateTransform(paper) {
    paper.style.transform = `translate3d(${this.currentPaperX}px, ${this.currentPaperY}px, 0) rotate(${this.rotation}deg)`;
  }

  init(paper, index, total) {
    // Initial staggered stacking and gentle offset
    this.currentPaperX = (Math.random() - 0.5) * 16;
    this.currentPaperY = (Math.random() - 0.5) * 16;
    
    // Set z-index so top elements in HTML appear on top
    const initialZ = total - index;
    paper.style.zIndex = initialZ;
    if (initialZ > highestZ) highestZ = initialZ + 1;

    this.updateTransform(paper);

    /* --- TOUCH EVENTS (Mobile & Tablet) --- */
    paper.addEventListener('touchstart', (e) => {
      e.preventDefault();
      highestZ += 1;
      paper.style.zIndex = highestZ;

      if (!confettiTriggered) {
        confettiTriggered = true;
        triggerBirthdayConfetti(false);
      }

      if (paper.classList.contains('bday-card') || paper.classList.contains('red')) {
        triggerBirthdayConfetti(false);
      }

      if (e.touches.length === 1) {
        this.holdingPaper = true;
        this.isPinching = false;
        this.touchStartX = e.touches[0].clientX;
        this.touchStartY = e.touches[0].clientY;
        this.prevTouchX = this.touchStartX;
        this.prevTouchY = this.touchStartY;
      } else if (e.touches.length === 2) {
        this.isPinching = true;
        this.holdingPaper = false;
        this.initialPinchAngle = this.getTouchAngle(e.touches[0], e.touches[1]);
        this.initialRotation = this.rotation;
      }
    }, { passive: false });

    window.addEventListener('touchmove', (e) => {
      if (!this.holdingPaper && !this.isPinching) return;
      e.preventDefault();

      if (this.holdingPaper && e.touches.length === 1) {
        const touch = e.touches[0];
        const dx = touch.clientX - this.prevTouchX;
        const dy = touch.clientY - this.prevTouchY;

        this.currentPaperX += dx;
        this.currentPaperY += dy;

        this.prevTouchX = touch.clientX;
        this.prevTouchY = touch.clientY;

        this.updateTransform(paper);
      } else if (this.isPinching && e.touches.length === 2) {
        const currentAngle = this.getTouchAngle(e.touches[0], e.touches[1]);
        const angleDiff = currentAngle - this.initialPinchAngle;
        this.rotation = this.initialRotation + angleDiff;
        this.updateTransform(paper);
      }
    }, { passive: false });

    window.addEventListener('touchend', (e) => {
      if (e.touches.length === 0) {
        this.holdingPaper = false;
        this.isPinching = false;
      } else if (e.touches.length === 1) {
        this.isPinching = false;
        this.holdingPaper = true;
        this.prevTouchX = e.touches[0].clientX;
        this.prevTouchY = e.touches[0].clientY;
      }
    });

    window.addEventListener('touchcancel', () => {
      this.holdingPaper = false;
      this.isPinching = false;
    });

    /* --- MOUSE EVENTS (Desktop / Cursor preview) --- */
    paper.addEventListener('mousedown', (e) => {
      highestZ += 1;
      paper.style.zIndex = highestZ;
      this.holdingPaper = true;
      this.prevMouseX = e.clientX;
      this.prevMouseY = e.clientY;

      if (!confettiTriggered) {
        confettiTriggered = true;
        triggerBirthdayConfetti(false);
      }

      if (paper.classList.contains('bday-card') || paper.classList.contains('red')) {
        triggerBirthdayConfetti(false);
      }
    });

    window.addEventListener('mousemove', (e) => {
      if (!this.holdingPaper) return;
      const dx = e.clientX - this.prevMouseX;
      const dy = e.clientY - this.prevMouseY;

      this.currentPaperX += dx;
      this.currentPaperY += dy;

      this.prevMouseX = e.clientX;
      this.prevMouseY = e.clientY;

      this.updateTransform(paper);
    });

    window.addEventListener('mouseup', () => {
      this.holdingPaper = false;
    });
  }
}

document.addEventListener('DOMContentLoaded', () => {
  const papers = Array.from(document.querySelectorAll('.paper'));
  papers.forEach((paper, index) => {
    const p = new Paper();
    p.init(paper, index, papers.length);
  });

  // Welcome birthday confetti
  setTimeout(() => {
    triggerBirthdayConfetti(true);
  }, 600);
});
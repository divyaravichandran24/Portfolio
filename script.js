/* ==========================================================================
   PRELOADER
   ========================================================================== */
window.addEventListener('load', () => {
    const preloader = document.getElementById('preloader');
    if (preloader) {
        preloader.classList.add('fade-out');
        setTimeout(() => {
            preloader.style.display = 'none';
        }, 500);
    }
    // Trigger animations for home section instantly
    revealOnScroll();
});

/* ==========================================================================
   PARTICLE CANVAS SYSTEM
   ========================================================================== */
const canvas = document.getElementById('particle-canvas');
const ctx = canvas.getContext('2d');

let particlesArray = [];
let mouse = {
    x: null,
    y: null,
    radius: 120 // Interaction radius
};

// Handle window resizing
window.addEventListener('resize', () => {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
    initParticles();
});

// Track mouse position
window.addEventListener('mousemove', (e) => {
    mouse.x = e.clientX;
    mouse.y = e.clientY;
});

// Mouse leaves screen
window.addEventListener('mouseout', () => {
    mouse.x = null;
    mouse.y = null;
});

// Particle Class
class Particle {
    constructor(x, y, directionX, directionY, size, color) {
        this.x = x;
        this.y = y;
        this.directionX = directionX;
        this.directionY = directionY;
        this.size = size;
        this.color = color;
    }
    
    // Draw individual particle
    draw() {
        ctx.beginPath();
        ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2, false);
        ctx.fillStyle = this.color;
        ctx.fill();
    }
    
    // Update particle position and behavior
    update() {
        // Bounce off canvas edges
        if (this.x > canvas.width || this.x < 0) {
            this.directionX = -this.directionX;
        }
        if (this.y > canvas.height || this.y < 0) {
            this.directionY = -this.directionY;
        }
        
        // Mouse interaction (push away)
        if (mouse.x !== null && mouse.y !== null) {
            let dx = mouse.x - this.x;
            let dy = mouse.y - this.y;
            let distance = Math.sqrt(dx * dx + dy * dy);
            if (distance < mouse.radius) {
                // Direction vectors from mouse to particle
                let forceDirectionX = dx / distance;
                let forceDirectionY = dy / distance;
                
                // Strength of repulsion based on closeness
                let force = (mouse.radius - distance) / mouse.radius;
                let directionX = forceDirectionX * force * 5;
                let directionY = forceDirectionY * force * 5;
                
                this.x -= directionX;
                this.y -= directionY;
            }
        }
        
        // General movement
        this.x += this.directionX;
        this.y += this.directionY;
        this.draw();
    }
}

// Populate particle array
function initParticles() {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
    particlesArray = [];
    
    // Scale density by screen size
    let numberOfParticles = (canvas.width * canvas.height) / 13000;
    numberOfParticles = Math.min(numberOfParticles, 120); // Cap it for performance
    
    for (let i = 0; i < numberOfParticles; i++) {
        let size = (Math.random() * 2) + 1;
        let x = (Math.random() * ((innerWidth - size * 2) - (size * 2)) + size * 2);
        let y = (Math.random() * ((innerHeight - size * 2) - (size * 2)) + size * 2);
        // Soft drift speed
        let directionX = (Math.random() * 0.4) - 0.2;
        let directionY = (Math.random() * 0.4) - 0.2;
        
        // Subtle blue-purple accents
        let color = Math.random() > 0.5 ? 'rgba(56, 189, 248, 0.25)' : 'rgba(139, 92, 246, 0.25)';
        
        particlesArray.push(new Particle(x, y, directionX, directionY, size, color));
    }
}

// Connect particles close to each other
function connectParticles() {
    let opacityValue = 1;
    for (let a = 0; a < particlesArray.length; a++) {
        for (let b = a; b < particlesArray.length; b++) {
            let dx = particlesArray[a].x - particlesArray[b].x;
            let dy = particlesArray[a].y - particlesArray[b].y;
            let distance = Math.sqrt(dx * dx + dy * dy);
            
            // Connect if close enough
            if (distance < 110) {
                opacityValue = 1 - (distance / 110);
                // Highlight lines near the mouse pointer
                let mouseDistA = mouse.x !== null ? Math.sqrt((mouse.x - particlesArray[a].x)**2 + (mouse.y - particlesArray[a].y)**2) : 999;
                
                if (mouseDistA < mouse.radius) {
                    ctx.strokeStyle = `rgba(139, 92, 246, ${opacityValue * 0.25})`;
                } else {
                    ctx.strokeStyle = `rgba(148, 163, 184, ${opacityValue * 0.08})`;
                }
                
                ctx.lineWidth = 1;
                ctx.beginPath();
                ctx.moveTo(particlesArray[a].x, particlesArray[a].y);
                ctx.lineTo(particlesArray[b].x, particlesArray[b].y);
                ctx.stroke();
            }
        }
    }
}

// Animation loop
function animateParticles() {
    ctx.clearRect(0, 0, innerWidth, innerHeight);
    for (let i = 0; i < particlesArray.length; i++) {
        particlesArray[i].update();
    }
    connectParticles();
    requestAnimationFrame(animateParticles);
}

// Start particles
initParticles();
animateParticles();

/* ==========================================================================
   NAVIGATION & ACTIVE STATE ON SCROLL
   ========================================================================== */
const header = document.querySelector('header');
const sections = document.querySelectorAll('section');
const navLinks = document.querySelectorAll('.nav-links a');

window.addEventListener('scroll', () => {
    // Add header scrolled background
    if (window.scrollY > 50) {
        header.classList.add('scrolled');
    } else {
        header.classList.remove('scrolled');
    }
    
    // Active link highlighting
    let currentSection = '';
    sections.forEach(section => {
        const sectionTop = section.offsetTop - 120;
        const sectionHeight = section.clientHeight;
        if (window.scrollY >= sectionTop) {
            currentSection = section.getAttribute('id');
        }
    });

    navLinks.forEach(link => {
        link.classList.remove('active');
        if (link.getAttribute('href') === `#${currentSection}`) {
            link.classList.add('active');
        }
    });
});

/* ==========================================================================
   MOBILE MENU TOGGLE
   ========================================================================== */
const hamburger = document.querySelector('.hamburger');
const navLinksContainer = document.querySelector('.nav-links');

hamburger.addEventListener('click', () => {
    hamburger.classList.toggle('active');
    navLinksContainer.classList.toggle('active');
});

// Close mobile menu when a link is clicked
navLinks.forEach(link => {
    link.addEventListener('click', () => {
        hamburger.classList.remove('active');
        navLinksContainer.classList.remove('active');
    });
});

/* ==========================================================================
   AUTO-TYPING TAGLINE EFFECT
   ========================================================================== */
const typingText = document.querySelector('.hero-tagline');
const words = ["Aspiring Frontend Developer", "Future Full Stack Developer", "AI & DS Student"];
let wordIndex = 0;
let charIndex = 0;
let isDeleting = false;
let typeDelay = 100;

function typeEffect() {
    const currentWord = words[wordIndex];
    
    if (isDeleting) {
        typingText.textContent = currentWord.substring(0, charIndex - 1);
        charIndex--;
        typeDelay = 50; // Deletes faster
    } else {
        typingText.textContent = currentWord.substring(0, charIndex + 1);
        charIndex++;
        typeDelay = 120; // Normal typing speed
    }
    
    if (!isDeleting && charIndex === currentWord.length) {
        typeDelay = 2000; // Pause at end of word
        isDeleting = true;
    } else if (isDeleting && charIndex === 0) {
        isDeleting = false;
        wordIndex = (wordIndex + 1) % words.length;
        typeDelay = 500; // Pause before typing next word
    }
    
    setTimeout(typeEffect, typeDelay);
}

// Start typing effect
if (typingText) {
    setTimeout(typeEffect, 1000);
}

/* ==========================================================================
   SCROLL REVEAL & SKILLS PROGRESS ANIMATION
   ========================================================================== */
const revealElements = document.querySelectorAll('.reveal, .reveal-left, .reveal-right');
const skillProgressBars = document.querySelectorAll('.skill-progress-bar');

function revealOnScroll() {
    revealElements.forEach(element => {
        const elementTop = element.getBoundingClientRect().top;
        const windowHeight = window.innerHeight;
        
        if (elementTop < windowHeight - 80) {
            element.classList.add('visible');
            
            // If this is the skills section or parent container, trigger skills animation
            if (element.id === 'skills' || element.querySelector('.skills-grid')) {
                animateProgressBars();
            }
        }
    });
}

function animateProgressBars() {
    skillProgressBars.forEach(bar => {
        const targetPercent = bar.getAttribute('data-percent');
        bar.style.width = targetPercent;
    });
}

// Listen to scroll events
window.addEventListener('scroll', revealOnScroll);

/* ==========================================================================
   CONTACT FORM SUBMISSION VISUAL FEEDBACK
   ========================================================================== */
const contactForm = document.getElementById('contact-form');
const toastNotification = document.getElementById('toast-notification');

if (contactForm) {
    contactForm.addEventListener('submit', (e) => {
        e.preventDefault();
        
        // Simple visual feedback validation check
        const name = contactForm.querySelector('input[type="text"]').value;
        const email = contactForm.querySelector('input[type="email"]').value;
        const message = contactForm.querySelector('textarea').value;
        
        if (name && email && message) {
            // Mock successfully sending message
            showToast();
            contactForm.reset();
        }
    });
}

function showToast() {
    if (toastNotification) {
        toastNotification.classList.add('show');
        setTimeout(() => {
            toastNotification.classList.remove('show');
        }, 4000);
    }
}

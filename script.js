const canvas = document.getElementById('animation-canvas');
const context = canvas?.getContext('2d');
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
const frameCount = 240;
const images = new Map();
let pending = false;
let lastFrame = null;
let activeLoads = 0;
function targetFrame() {
    const max = document.documentElement.scrollHeight - window.innerHeight;
    return reducedMotion.matches || max <= 0 ? 0 : Math.max(0, Math.min(frameCount - 1, Math.floor(window.scrollY / max * frameCount)));
}
function loadFrame(index) {
    if (images.has(index) || activeLoads >= 6) return;
    const img = new Image();
    images.set(index, img);
    activeLoads++;
    img.onload = img.onerror = () => { activeLoads--; schedule(); };
    img.src = 'video_frames_30fps_small/frame_' + String(index).padStart(6, '0') + '.jpg';
}
function render() {
    pending = false;
    if (!context) return;
    const index = targetFrame();
    loadFrame(index);
    if (!reducedMotion.matches) {
        for (let d = 1; d <= 3; d++) {
            if (index + d < frameCount) loadFrame(index + d);
            if (index - d >= 0) loadFrame(index - d);
        }
    }
    const img = images.get(index);
    if (img?.naturalWidth) lastFrame = img;
    if (lastFrame?.naturalWidth) {
        const scale = Math.max(canvas.width / lastFrame.naturalWidth, canvas.height / lastFrame.naturalHeight) * 1.1;
        const w = lastFrame.naturalWidth * scale, h = lastFrame.naturalHeight * scale;
        context.clearRect(0, 0, canvas.width, canvas.height);
        context.drawImage(lastFrame, (canvas.width-w)/2, (canvas.height-h)/2, w, h);
    }
    for (const [key, value] of images) {
        if (Math.abs(key-index)>12 && value.complete) images.delete(key);
    }
}
function schedule() {
    if (!pending) { pending = true; requestAnimationFrame(render); }
}
function resizeCanvas() {
    if (!context) return;
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
    schedule();
}
window.addEventListener('resize', resizeCanvas);
window.addEventListener('scroll', schedule, {passive:true});
reducedMotion.addEventListener?.('change', schedule);
resizeCanvas();

// Smooth Scroll Reveal Animation
function initScrollReveal() {
    const revealElements = document.querySelectorAll('.reveal-on-scroll');
    if ('IntersectionObserver' in window && !reducedMotion.matches) {
        const observer = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    entry.target.classList.add('is-visible');
                    observer.unobserve(entry.target);
                }
            });
        }, {
            threshold: 0,
            rootMargin: '0px 0px -40px 0px'
        });
        revealElements.forEach(el => { el.classList.add('will-reveal'); observer.observe(el); });
    } else {
        revealElements.forEach(el => el.classList.add('is-visible'));
    }
}

// Active Nav Link Spy on Scroll
function initNavSpy() {
    const sections = document.querySelectorAll('section[id]');
    const navLinks = document.querySelectorAll('nav a');
    
    window.addEventListener('scroll', () => {
        let current = '';
        const scrollY = window.pageYOffset;
        
        sections.forEach(section => {
            const sectionTop = section.offsetTop - 180;
            const sectionHeight = section.offsetHeight;
            if (scrollY >= sectionTop && scrollY < sectionTop + sectionHeight) {
                current = section.getAttribute('id');
            }
        });
        
        navLinks.forEach(link => {
            link.classList.remove('active');
            if (link.getAttribute('href') === `#${current}`) {
                link.classList.add('active');
            }
        });
    });
}

function init() {
    initScrollReveal();
    initNavSpy();
    const form = document.querySelector('.contact-form');
    form?.addEventListener('submit', event => {
        event.preventDefault();
        const data = new FormData(form);
        const subject = encodeURIComponent('Portfolio enquiry from ' + data.get('name'));
        const body = encodeURIComponent('Reply to: ' + data.get('email') + '\n\n' + data.get('message'));
        const email = document.querySelector('.contact-info a[href^="mailto:"]')?.getAttribute('href');
        if (email) window.location.href = email + '?subject=' + subject + '&body=' + body;
    });
}

if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
} else {
    init();
}


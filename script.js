/* ==========================================================================
   PORTFOLIO INTERACTIVE LOADER
   ========================================================================== */
document.addEventListener('DOMContentLoaded', () => {
    initCursor();
    initCanvasParticles();
    initCardGlow();
    initDockAnimation();
    initScrollReveal();
    initProjectModal();
    initContactForm();
});

/* ==========================================================================
   CUSTOM CURSOR PHYSICS
   ========================================================================== */
function initCursor() {
    const cursor = document.getElementById('customCursor');
    const cursorDot = document.getElementById('customCursorDot');
    
    if (!cursor || !cursorDot) return;

    let mouseX = 0;
    let mouseY = 0;
    let cursorX = 0;
    let cursorY = 0;
    
    // Smooth trailing physics using linear interpolation (LERP)
    const speed = 0.12; 

    window.addEventListener('mousemove', (e) => {
        mouseX = e.clientX;
        mouseY = e.clientY;
        
        // Immediate tracking for inner dot
        cursorDot.style.left = `${mouseX}px`;
        cursorDot.style.top = `${mouseY}px`;
    });

    function animateCursor() {
        // LERP formula: current = current + (target - current) * speed
        cursorX += (mouseX - cursorX) * speed;
        cursorY += (mouseY - cursorY) * speed;
        
        cursor.style.left = `${cursorX}px`;
        cursor.style.top = `${cursorY}px`;
        
        requestAnimationFrame(animateCursor);
    }
    animateCursor();

    // Hover Expansion States
    const interactiveElements = document.querySelectorAll('a, button, .project-card, .dock-item, .social-link, input, textarea');
    
    interactiveElements.forEach(el => {
        el.addEventListener('mouseenter', () => {
            cursor.classList.add('hover');
            cursorDot.style.transform = 'translate(-50%, -50%) scale(1.5)';
            cursorDot.style.backgroundColor = '#ffffff';
        });
        
        el.addEventListener('mouseleave', () => {
            cursor.classList.remove('hover');
            cursorDot.style.transform = 'translate(-50%, -50%) scale(1)';
            cursorDot.style.backgroundColor = 'var(--primary)';
        });
    });

    // Hide default cursor when active
    document.body.style.cursor = 'none';
}

/* ==========================================================================
   CANVAS PARTICLE SYSTEM (OBSIDIAN CONSTELLATIONS)
   ========================================================================== */
function initCanvasParticles() {
    const canvas = document.getElementById('particleCanvas');
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    let particlesArray = [];
    let mouse = {
        x: null,
        y: null,
        radius: 120
    };

    // Track mouse position on screen
    window.addEventListener('mousemove', (e) => {
        mouse.x = e.clientX;
        mouse.y = e.clientY;
    });

    // Adjust canvas dimensions on resize
    function resizeCanvas() {
        canvas.width = window.innerWidth;
        canvas.height = window.innerHeight;
        initParticles();
    }
    window.addEventListener('resize', resizeCanvas);
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;

    // Particle blueprints
    class Particle {
        constructor(x, y, directionX, directionY, size, color) {
            this.x = x;
            this.y = y;
            this.directionX = directionX;
            this.directionY = directionY;
            this.size = size;
            this.color = color;
            this.baseSize = size;
        }

        draw() {
            ctx.beginPath();
            ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2, false);
            ctx.fillStyle = this.color;
            ctx.fill();
        }

        update() {
            // Collision detection & window limits
            if (this.x > canvas.width || this.x < 0) {
                this.directionX = -this.directionX;
            }
            if (this.y > canvas.height || this.y < 0) {
                this.directionY = -this.directionY;
            }

            // Mouse proximity interactions (magnetic push)
            let dx = mouse.x - this.x;
            let dy = mouse.y - this.y;
            let distance = Math.sqrt(dx * dx + dy * dy);
            
            if (distance < mouse.radius) {
                if (mouse.x < this.x && this.x < canvas.width - this.size * 10) {
                    this.x += 2;
                }
                if (mouse.x > this.x && this.x > this.size * 10) {
                    this.x -= 2;
                }
                if (mouse.y < this.y && this.y < canvas.height - this.size * 10) {
                    this.y += 2;
                }
                if (mouse.y > this.y && this.y > this.size * 10) {
                    this.y -= 2;
                }
                
                // Shrink/Grow hover details
                this.size = this.baseSize * 1.5;
            } else {
                this.size = this.baseSize;
            }

            // Drift movement
            this.x += this.directionX;
            this.y += this.directionY;
            
            this.draw();
        }
    }

    function initParticles() {
        particlesArray = [];
        // Calculate particle count dynamically based on viewport area
        let numberOfParticles = (canvas.width * canvas.height) / 13000;
        numberOfParticles = Math.min(numberOfParticles, 120); // Cap at 120 nodes

        for (let i = 0; i < numberOfParticles; i++) {
            let size = (Math.random() * 2) + 0.5;
            let x = (Math.random() * ((canvas.width - size * 2) - (size * 2)) + size * 2);
            let y = (Math.random() * ((canvas.height - size * 2) - (size * 2)) + size * 2);
            
            // Subtle slow speeds
            let directionX = (Math.random() * 0.4) - 0.2;
            let directionY = (Math.random() * 0.4) - 0.2;
            
            // Multi-hue obsidian-red palette
            const redTones = [
                'rgba(230, 26, 39, 0.45)', // Crimson
                'rgba(156, 25, 33, 0.35)',  // Deep ruby
                'rgba(255, 123, 133, 0.25)', // Muted pink-rose
            ];
            let color = redTones[Math.floor(Math.random() * redTones.length)];

            particlesArray.push(new Particle(x, y, directionX, directionY, size, color));
        }
    }

    // Connect close proximity nodes with delicate spiderwebs
    function connect() {
        let opacityValue = 1;
        for (let a = 0; a < particlesArray.length; a++) {
            for (let b = a; b < particlesArray.length; b++) {
                let distance = ((particlesArray[a].x - particlesArray[b].x) * (particlesArray[a].x - particlesArray[b].x)) 
                             + ((particlesArray[a].y - particlesArray[b].y) * (particlesArray[a].y - particlesArray[b].y));
                
                // Web link distance threshold
                let maxDist = (canvas.width / 8) * (canvas.height / 8);
                maxDist = Math.min(maxDist, 10000); 

                if (distance < maxDist) {
                    opacityValue = 1 - (distance / maxDist);
                    ctx.strokeStyle = `rgba(230, 26, 39, ${opacityValue * 0.08})`;
                    ctx.lineWidth = 0.5;
                    ctx.beginPath();
                    ctx.moveTo(particlesArray[a].x, particlesArray[a].y);
                    ctx.lineTo(particlesArray[b].x, particlesArray[b].y);
                    ctx.stroke();
                }
            }
        }
    }

    // Animation Loop
    function animate() {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        
        for (let i = 0; i < particlesArray.length; i++) {
            particlesArray[i].update();
        }
        connect();
        requestAnimationFrame(animate);
    }

    initParticles();
    animate();
}

/* ==========================================================================
   BENTO GLASS CARDS INTERACTIVE GLOW
   ========================================================================== */
function initCardGlow() {
    const cards = document.querySelectorAll('.glass-card');
    
    cards.forEach(card => {
        card.addEventListener('mousemove', (e) => {
            const rect = card.getBoundingClientRect();
            // Calculate absolute hover offset coordinates inside the element
            const x = e.clientX - rect.left;
            const y = e.clientY - rect.top;
            
            card.style.setProperty('--mouse-x', `${x}px`);
            card.style.setProperty('--mouse-y', `${y}px`);
        });
    });
}

/* ==========================================================================
   FLOATING DOCK & DYNAMIC MAGNIFICATION (MACOS DOCK SIMULATION)
   ========================================================================== */
function initDockAnimation() {
    const dock = document.querySelector('.dock');
    const dockItems = document.querySelectorAll('.dock-item');
    const sections = document.querySelectorAll('.section');
    
    if (!dock) return;

    // 1. macOS Magnifying Hover Physics
    dock.addEventListener('mousemove', (e) => {
        const dockRect = dock.getBoundingClientRect();
        
        dockItems.forEach(item => {
            const itemRect = item.getBoundingClientRect();
            // Compute horizontal center point
            const itemCenter = itemRect.left + itemRect.width / 2;
            const dist = Math.abs(e.clientX - itemCenter);
            
            // Effect radius limit: 120px
            const maxDistance = 120;
            
            if (dist < maxDistance) {
                // Compute non-linear bell-curve scale factor (magnification curve)
                const scale = 1 + (0.35 * Math.cos((dist / maxDistance) * (Math.PI / 2)));
                item.style.transform = `translateY(${-12 * (scale - 1)}px) scale(${scale})`;
                
                // Add class for neighbors transitions
                if (dist < 60) {
                    item.classList.add('adjacent');
                } else {
                    item.classList.remove('adjacent');
                }
            } else {
                item.style.transform = '';
                item.classList.remove('adjacent');
            }
        });
    });

    dock.addEventListener('mouseleave', () => {
        dockItems.forEach(item => {
            item.style.transform = '';
            item.classList.remove('adjacent');
        });
    });

    // 2. Active Section Navigator Link Tracker on Scroll
    const observerOptions = {
        root: null,
        rootMargin: '-30% 0px -30% 0px', // Trigger middle section active
        threshold: 0.15
    };

    const sectionObserver = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                // Toggle active tags in both sections class and dock nav state
                sections.forEach(s => s.classList.remove('active'));
                entry.target.classList.add('active');
                
                const id = entry.target.getAttribute('id');
                dockItems.forEach(item => {
                    item.classList.remove('active');
                    if (item.getAttribute('href') === `#${id}`) {
                        item.classList.add('active');
                    }
                });
            }
        });
    }, observerOptions);

    sections.forEach(section => {
        sectionObserver.observe(section);
    });

    // 3. Smooth Auto-Scroll Handler
    const scrollLinks = document.querySelectorAll('.scroll-to, .dock-item');
    scrollLinks.forEach(link => {
        link.addEventListener('click', (e) => {
            e.preventDefault();
            const targetId = link.getAttribute('href');
            const targetSection = document.querySelector(targetId);
            
            if (targetSection) {
                targetSection.scrollIntoView({
                    behavior: 'smooth',
                    block: 'center'
                });
            }
        });
    });
}

/* ==========================================================================
   SCROLL REVEAL INTERSECTIONS
   ========================================================================== */
function initScrollReveal() {
    const revealElements = document.querySelectorAll('.reveal-text, .reveal-text-delay');
    
    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('revealed');
                observer.unobserve(entry.target); // Unobserve to retain reveal
            }
        });
    }, {
        threshold: 0.1,
        rootMargin: '0px 0px -10% 0px'
    });

    revealElements.forEach(el => observer.observe(el));
    
    // Automatically trigger Home elements since they load viewport immediately
    setTimeout(() => {
        document.querySelectorAll('#home .reveal-text, #home .reveal-text-delay').forEach(el => {
            el.classList.add('revealed');
        });
    }, 200);
}

/* ==========================================================================
   PROJECT MODAL DETAILS
   ========================================================================== */
const projectData = {
    "1": {
        title: "Gallery of Cats",
        category: "Interactive App",
        year: "2026",
        role: "Frontend Developer",
        stack: "HTML5 / JavaScript / Fetch API",
        desc: "A fun interactive portal featuring randomized high-fidelity cat imagery and cat details.",
        details: "Built as an exploration of API structures, asynchronous tasks, and error handling. Click the button below to fetch cute cat images in real-time."
    },
    "2": {
        title: "Premium Calculator",
        category: "Utility Engine",
        year: "2026",
        role: "Developer / Designer",
        stack: "CSS Grid / ES6 JavaScript",
        desc: "A fully functional, sleek interactive calculator with advanced theme components.",
        details: "Built to demonstrate complex state management, mathematical evaluation, and CSS grid alignments inside modular layout layers."
    },
    "3": {
        title: "Secure Login Interface",
        category: "Security Form",
        year: "2026",
        role: "UI/UX & Web Developer",
        stack: "HTML5 / Vanilla CSS / JS Animation",
        desc: "A gorgeous glassmorphic login screen simulation with custom verification animation loops.",
        details: "Designed with modern access workflows in mind. Featuring interactive floating labels, focus-ring animations, and fake authentication delays."
    }
};

function initProjectModal() {
    const modal = document.getElementById('projectModal');
    const modalBackdrop = document.getElementById('modalBackdrop');
    const modalClose = document.getElementById('modalClose');
    const modalBody = document.getElementById('modalBody');
    const projectCards = document.querySelectorAll('.project-card');

    if (!modal || !modalBody) return;

    function openModal(id) {
        const data = projectData[id];
        if (!data) return;

        // Render basic metadata & container for the app
        modalBody.innerHTML = `
            <span class="modal-tag">${data.category}</span>
            <h2>${data.title}</h2>
            
            <div class="modal-meta-grid">
                <div class="modal-meta-item">
                    <span class="label">Timeline</span>
                    <span class="val">${data.year}</span>
                </div>
                <div class="modal-meta-item">
                    <span class="label">Role</span>
                    <span class="val">${data.role}</span>
                </div>
                <div class="modal-meta-item">
                    <span class="label">Stack</span>
                    <span class="val">${data.stack}</span>
                </div>
            </div>
            
            <div class="modal-description" style="margin-bottom: 2rem;">
                <p><strong>Overview:</strong> ${data.desc}</p>
                <p>${data.details}</p>
            </div>

            <div class="project-app-container">
                <!-- Dynamic Interactive Project Rendered Here -->
                ${renderProjectApp(id)}
            </div>
        `;

        modal.classList.add('open');
        document.body.style.overflow = 'hidden'; // Lock main scroll
        
        // Temporarily change custom cursor shape on modal content
        document.getElementById('customCursor').style.borderColor = '#ffffff';

        // Bind events for the loaded application
        bindProjectAppEvents(id);
    }

    function renderProjectApp(id) {
        if (id === "1") {
            return `
                <div class="cat-container">
                    <div class="cat-image-wrapper">
                        <div class="cat-spinner" id="catSpinner">Gathering cats...</div>
                        <img class="cat-image" id="catImage" alt="Dynamic Cat" src="">
                    </div>
                    <button class="btn btn-primary cat-btn-fetch" id="catFetchBtn">
                        <span>Fetch Another Cat 🐱</span>
                    </button>
                </div>
            `;
        } else if (id === "2") {
            return `
                <div class="calc-container">
                    <div class="calc-screen" id="calcScreen">0</div>
                    <div class="calc-buttons">
                        <button class="calc-btn btn-clear" data-val="C">C</button>
                        <button class="calc-btn btn-op" data-val="/">/</button>
                        <button class="calc-btn btn-op" data-val="*">*</button>
                        <button class="calc-btn btn-op" data-val="-">-</button>
                        
                        <button class="calc-btn" data-val="7">7</button>
                        <button class="calc-btn" data-val="8">8</button>
                        <button class="calc-btn" data-val="9">9</button>
                        <button class="calc-btn btn-op" data-val="+">+</button>
                        
                        <button class="calc-btn" data-val="4">4</button>
                        <button class="calc-btn" data-val="5">5</button>
                        <button class="calc-btn" data-val="6">6</button>
                        <button class="calc-btn btn-equals" data-val="=">=</button>
                        
                        <button class="calc-btn" data-val="1">1</button>
                        <button class="calc-btn" data-val="2">2</button>
                        <button class="calc-btn" data-val="3">3</button>
                        
                        <button class="calc-btn btn-zero" data-val="0" style="grid-column: span 2;">0</button>
                        <button class="calc-btn" data-val=".">.</button>
                    </div>
                </div>
            `;
        } else if (id === "3") {
            return `
                <div class="login-container">
                    <div class="login-title">Farah Secure Portal</div>
                    <form class="login-form" id="modalLoginForm">
                        <div class="form-group">
                            <input type="email" id="modalEmail" class="form-input" placeholder=" " value="farahatbi41@gmail.com" required autocomplete="off">
                            <label for="modalEmail" class="form-label">Email Address</label>
                            <span class="form-border-glow"></span>
                        </div>
                        <div class="form-group">
                            <input type="password" id="modalPassword" class="form-input" placeholder=" " value="password123" required autocomplete="off">
                            <label for="modalPassword" class="form-label">Password</label>
                            <span class="form-border-glow"></span>
                        </div>
                        <div class="login-message" id="modalLoginMessage"></div>
                        <button type="submit" class="btn btn-primary" style="width: 100%; border: none;">
                            <span>Authenticate Access</span>
                        </button>
                    </form>
                </div>
            `;
        }
        return ``;
    }

    function bindProjectAppEvents(id) {
        if (id === "1") {
            const img = document.getElementById('catImage');
            const spinner = document.getElementById('catSpinner');
            const btn = document.getElementById('catFetchBtn');
            
            const backupCatImages = [
                'https://images.unsplash.com/photo-1514888286974-6c03e2ca1dba?q=80&w=600&auto=format&fit=crop',
                'https://images.unsplash.com/photo-1519052537078-e6302a4968d4?q=80&w=600&auto=format&fit=crop',
                'https://images.unsplash.com/photo-1495360010541-f48722b34f7d?q=80&w=600&auto=format&fit=crop',
                'https://images.unsplash.com/photo-1533738363-b7f9aef128ce?q=80&w=600&auto=format&fit=crop',
                'https://images.unsplash.com/photo-1573865526739-10659fec78a5?q=80&w=600&auto=format&fit=crop'
            ];

            function fetchCat() {
                spinner.style.display = 'flex';
                img.style.opacity = '0';
                
                fetch('https://api.thecatapi.com/v1/images/search')
                    .then(res => res.json())
                    .then(data => {
                        if (data && data[0] && data[0].url) {
                            img.src = data[0].url;
                        } else {
                            throw new Error();
                        }
                    })
                    .catch(() => {
                        const rand = backupCatImages[Math.floor(Math.random() * backupCatImages.length)];
                        img.src = rand;
                    });
            }

            img.addEventListener('load', () => {
                spinner.style.display = 'none';
                img.style.display = 'block';
                img.style.opacity = '1';
            });

            btn.addEventListener('click', fetchCat);
            fetchCat(); // Initial trigger
            
            btn.addEventListener('mouseenter', () => {
                document.getElementById('customCursor').classList.add('hover');
            });
            btn.addEventListener('mouseleave', () => {
                document.getElementById('customCursor').classList.remove('hover');
            });

        } else if (id === "2") {
            const screen = document.getElementById('calcScreen');
            const buttons = document.querySelectorAll('.calc-btn');
            let currentInput = '';
            let expression = '';

            buttons.forEach(btn => {
                btn.addEventListener('click', () => {
                    const val = btn.getAttribute('data-val');
                    
                    if (val === 'C') {
                        currentInput = '';
                        expression = '';
                        screen.textContent = '0';
                    } else if (val === '=') {
                        try {
                            if (expression) {
                                const result = new Function(`return ${expression}`)();
                                screen.textContent = result;
                                expression = String(result);
                                currentInput = String(result);
                            }
                        } catch {
                            screen.textContent = 'Error';
                            currentInput = '';
                            expression = '';
                        }
                    } else if (['+', '-', '*', '/'].includes(val)) {
                        if (expression && !['+', '-', '*', '/'].includes(expression.slice(-1))) {
                            expression += val;
                            screen.textContent = expression;
                        }
                    } else {
                        if (val === '.' && currentInput.includes('.')) return;
                        
                        if (screen.textContent === '0' && val !== '.') {
                            expression = val;
                        } else {
                            expression += val;
                        }
                        
                        if (['+', '-', '*', '/'].includes(val)) {
                            currentInput = '';
                        } else {
                            currentInput += val;
                        }
                        screen.textContent = expression;
                    }
                });

                btn.addEventListener('mouseenter', () => {
                    document.getElementById('customCursor').classList.add('hover');
                });
                btn.addEventListener('mouseleave', () => {
                    document.getElementById('customCursor').classList.remove('hover');
                });
            });

        } else if (id === "3") {
            const form = document.getElementById('modalLoginForm');
            const message = document.getElementById('modalLoginMessage');
            
            form.addEventListener('submit', (e) => {
                e.preventDefault();
                message.className = 'login-message loading';
                message.textContent = 'Checking credentials...';
                
                setTimeout(() => {
                    message.className = 'login-message success';
                    message.textContent = 'Access Granted! Welcome back Farah.';
                }, 1500);
            });

            const inputs = form.querySelectorAll('.form-input, button');
            inputs.forEach(item => {
                item.addEventListener('mouseenter', () => {
                    document.getElementById('customCursor').classList.add('hover');
                });
                item.addEventListener('mouseleave', () => {
                    document.getElementById('customCursor').classList.remove('hover');
                });
            });
        }
    }

    function closeModal() {
        modal.classList.remove('open');
        document.body.style.overflow = '';
        document.getElementById('customCursor').style.borderColor = 'var(--primary)';
    }

    projectCards.forEach(card => {
        card.addEventListener('click', () => {
            const id = card.getAttribute('data-project');
            openModal(id);
        });
    });

    modalClose.addEventListener('click', closeModal);
    modalBackdrop.addEventListener('click', closeModal);
    
    window.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && modal.classList.contains('open')) {
            closeModal();
        }
    });
}

/* ==========================================================================
   CONTACT FORM HANDLER
   ========================================================================== */
function initContactForm() {
    const form = document.getElementById('contactForm');
    const toast = document.getElementById('toast');
    
    if (!form || !toast) return;

    form.addEventListener('submit', (e) => {
        e.preventDefault();
        
        const submitBtn = form.querySelector('.btn-submit');
        const submitText = submitBtn.querySelector('span');
        const originalText = submitText.textContent;
        
        // Loading animation feedback
        submitBtn.style.pointerEvents = 'none';
        submitText.textContent = 'TRANSMITTING...';
        submitBtn.style.opacity = '0.7';

        // Simulate network delay
        setTimeout(() => {
            toast.classList.add('show');
            form.reset();
            
            // Revert state
            submitBtn.style.pointerEvents = '';
            submitText.textContent = originalText;
            submitBtn.style.opacity = '';
            
            // Clear toast message after 4.5 seconds
            setTimeout(() => {
                toast.classList.remove('show');
            }, 4500);
        }, 1800);
    });
}

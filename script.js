document.addEventListener('DOMContentLoaded', () => {
    // Canvas Image Sequence Logic
    const canvas = document.getElementById('hero-canvas');
    if (canvas) {
        const context = canvas.getContext('2d');
        const frameCount = 151; // 1 to 151 frames
        const currentFrame = index => (`assets/hero-sec/ezgif-frame-${index.toString().padStart(3, '0')}.png`);
        
        const images = [];
        let imagesLoaded = 0;

        // Ensure canvas scaling is proportional (1920x1080 is standard 16:9)
        canvas.width = 1920; 
        canvas.height = 1080;

        // Preload frames
        for (let i = 1; i <= frameCount; i++) {
            const img = new Image();
            img.src = currentFrame(i);
            img.onload = () => {
                imagesLoaded++;
                if (imagesLoaded === 1) {
                    context.drawImage(img, 0, 0, canvas.width, canvas.height);
                }
            };
            images.push(img);
        }

        const heroScroll = document.getElementById('hero');
        const textItems = document.querySelectorAll('.scroll-text-item');

        window.addEventListener('scroll', () => {
            const scrollTop = window.scrollY;
            const heroOffsetTop = heroScroll.offsetTop;
            const maxScroll = heroScroll.scrollHeight - window.innerHeight;
            
            // Calculate scroll fraction inside the hero section
            let scrollFraction = (scrollTop - heroOffsetTop) / maxScroll;
            scrollFraction = Math.max(0, Math.min(1, scrollFraction));
            
            // Frame calculation
            const frameIndex = Math.floor(scrollFraction * (frameCount - 1));
            
            if (images[frameIndex] && images[frameIndex].complete) {
                requestAnimationFrame(() => {
                    context.clearRect(0, 0, canvas.width, canvas.height);
                    context.drawImage(images[frameIndex], 0, 0, canvas.width, canvas.height);
                });
            }

            // Sync Text Animation to specific scroll fraction ranges
            textItems.forEach((text, index) => {
                let isActive = false;
                if (index === 0 && scrollFraction < 0.25) isActive = true; // First text visible from 0 to 25%
                if (index === 1 && scrollFraction >= 0.3 && scrollFraction < 0.6) isActive = true; // Second text visible from 30% to 60%
                if (index === 2 && scrollFraction >= 0.65) isActive = true; // Third text visible from 65% to end
                
                if (isActive) {
                    text.classList.add('active');
                    text.style.pointerEvents = 'auto'; // ensure clickability when active
                } else {
                    text.classList.remove('active');
                    text.style.pointerEvents = 'none';
                }
            });
            
            // Global Parallax Implementation
            const parallaxElements = document.querySelectorAll('.parallax-element');
            parallaxElements.forEach(el => {
                const speed = parseFloat(el.getAttribute('data-speed')) || 0.1;
                const rect = el.getBoundingClientRect();
                
                // Only animate if element is somewhat near/in the viewport
                if (rect.top <= window.innerHeight && rect.bottom >= 0) {
                    // Calculate distance from center
                    const elementCenter = rect.top + (rect.height / 2);
                    const viewportCenter = window.innerHeight / 2;
                    const distance = elementCenter - viewportCenter;
                    
                    // Simple translate based on distance from viewport center
                    const yOffset = distance * speed;
                    el.style.transform = `translateY(${yOffset}px)`;
                }
            });
        });
    }

    // Color Variants Logic (From previous step)
    const swatches = document.querySelectorAll('.color-swatch');
    const variantImage = document.getElementById('variant-display');
    const colorNameDisplay = document.querySelector('.selected-color-name');

    swatches.forEach(swatch => {
        swatch.addEventListener('click', () => {
            swatches.forEach(s => s.classList.remove('active'));
            swatch.classList.add('active');

            const newImageSrc = swatch.getAttribute('data-image');
            const newColorName = swatch.getAttribute('data-color');
            
            variantImage.setAttribute('src', newImageSrc);
            colorNameDisplay.textContent = newColorName;
        });
    });

    // Auto-apply Scroll Reveal to Key Components
    const autoRevealSelectors = [
        '.section-header',
        '.feature-card',
        '.tech-label',
        '.variant-info',
        '.specs-block',
        '.review-card',
        '.table-container',
        '.cta-banner-text',
        '.cta-banner-action',
        '.footer-links'
    ];
    
    autoRevealSelectors.forEach(selector => {
        document.querySelectorAll(selector).forEach(el => {
            el.classList.add('scroll-reveal');
        });
    });

    // Intersection Observer for Scroll Reveals
    const revealObserver = new IntersectionObserver((entries, observer) => {
        entries.forEach(entry => {
            // Add a slight stagger effect based on DOM order for sibling elements
            if (entry.isIntersecting) {
                setTimeout(() => {
                    entry.target.classList.add('visible');
                }, 100); // 100ms lag ensures layout is stable
                observer.unobserve(entry.target);
            }
        });
    }, {
        root: null,
        threshold: 0.15,
        rootMargin: "0px 0px -50px 0px" // Trigger slightly before it hits the viewport
    });

    document.querySelectorAll('.scroll-reveal').forEach(el => {
        revealObserver.observe(el);
    });
});


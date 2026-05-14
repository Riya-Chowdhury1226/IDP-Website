/**
 * Study Destination Pages - 2025 Modern Interactions
 * Unified JavaScript for all country destination pages
 * Version: 2025.1
 */

(function () {
    'use strict';

    // =============================================
    // INTERSECTION OBSERVER - Scroll Reveal
    // =============================================
    const observerOptions = {
        root: null,
        rootMargin: '0px 0px -10% 0px',
        threshold: 0.1
    };

    const revealObserver = new IntersectionObserver((entries) => {
        entries.forEach((entry, index) => {
            if (entry.isIntersecting) {
                // Add staggered delay based on element position
                const delay = entry.target.dataset.delay || (index * 100);
                setTimeout(() => {
                    entry.target.classList.add('animate-in');
                }, delay);
                revealObserver.unobserve(entry.target);
            }
        });
    }, observerOptions);

    // =============================================
    // ANIMATED COUNTER
    // =============================================
    function animateCounter(element) {
        const target = parseInt(element.dataset.value) || parseInt(element.textContent.replace(/[^0-9]/g, ''));
        const suffix = element.textContent.replace(/[0-9,]/g, '').trim() || '+';
        const duration = 2000;
        const start = 0;
        const startTime = performance.now();

        // Easing function for smooth animation
        const easeOutExpo = (t) => t === 1 ? 1 : 1 - Math.pow(2, -10 * t);

        function updateCounter(currentTime) {
            const elapsed = currentTime - startTime;
            const progress = Math.min(elapsed / duration, 1);
            const easedProgress = easeOutExpo(progress);
            const current = Math.floor(start + (target - start) * easedProgress);

            element.textContent = formatNumber(current) + suffix;

            if (progress < 1) {
                requestAnimationFrame(updateCounter);
            } else {
                element.textContent = formatNumber(target) + suffix;
            }
        }

        requestAnimationFrame(updateCounter);
    }

    function formatNumber(num) {
        if (num >= 1000000) {
            return (num / 1000000).toFixed(1) + 'M';
        } else if (num >= 1000) {
            return num.toLocaleString();
        }
        return num.toString();
    }

    // Stats Observer
    const statsObserver = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                const statValues = entry.target.querySelectorAll('.stat-value');
                statValues.forEach((stat, index) => {
                    setTimeout(() => {
                        animateCounter(stat);
                    }, index * 150);
                });
                statsObserver.unobserve(entry.target);
            }
        });
    }, { threshold: 0.3 });

    // =============================================
    // TIMELINE PROGRESS
    // =============================================
    function initTimelineProgress() {
        const timelineSection = document.querySelector('.timeline-section');
        const progressLine = document.querySelector('.timeline-line-progress');

        if (!timelineSection || !progressLine) return;

        const timelineObserver = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    const scrollPercentage = Math.min(
                        (window.scrollY - timelineSection.offsetTop + window.innerHeight) /
                        timelineSection.offsetHeight * 100,
                        100
                    );
                    progressLine.style.height = scrollPercentage + '%';
                }
            });
        }, { threshold: 0 });

        // Update on scroll
        window.addEventListener('scroll', () => {
            const rect = timelineSection.getBoundingClientRect();
            const sectionTop = rect.top;
            const sectionHeight = rect.height;
            const windowHeight = window.innerHeight;

            if (sectionTop < windowHeight && sectionTop > -sectionHeight) {
                const progress = Math.min(
                    Math.max((windowHeight - sectionTop) / (sectionHeight + windowHeight) * 100, 0),
                    100
                );
                progressLine.style.height = progress + '%';
            }
        });
    }

    // =============================================
    // 3D CARD TILT EFFECT
    // =============================================
    function init3DCardTilt() {
        const cards = document.querySelectorAll('.bento-card, .university-card');

        cards.forEach(card => {
            card.addEventListener('mousemove', (e) => {
                const rect = card.getBoundingClientRect();
                const x = e.clientX - rect.left;
                const y = e.clientY - rect.top;
                const centerX = rect.width / 2;
                const centerY = rect.height / 2;

                const rotateX = (y - centerY) / 20;
                const rotateY = (centerX - x) / 20;

                card.style.transform = `perspective(1000px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) translateY(-8px)`;
            });

            card.addEventListener('mouseleave', () => {
                card.style.transform = 'perspective(1000px) rotateX(0) rotateY(0) translateY(0)';
            });
        });
    }

    // =============================================
    // BACK TO TOP BUTTON
    // =============================================
    function initBackToTop() {
        const backToTopBtn = document.querySelector('.back-to-top');
        if (!backToTopBtn) return;

        window.addEventListener('scroll', () => {
            if (window.scrollY > 500) {
                backToTopBtn.classList.add('visible');
            } else {
                backToTopBtn.classList.remove('visible');
            }
        });

        backToTopBtn.addEventListener('click', () => {
            window.scrollTo({
                top: 0,
                behavior: 'smooth'
            });
        });
    }

    // =============================================
    // SMOOTH SCROLL FOR ANCHOR LINKS
    // =============================================
    function initSmoothScroll() {
        document.querySelectorAll('a[href^="#"]').forEach(anchor => {
            anchor.addEventListener('click', function (e) {
                e.preventDefault();
                const target = document.querySelector(this.getAttribute('href'));
                if (target) {
                    const headerOffset = 100;
                    const elementPosition = target.getBoundingClientRect().top;
                    const offsetPosition = elementPosition + window.pageYOffset - headerOffset;

                    window.scrollTo({
                        top: offsetPosition,
                        behavior: 'smooth'
                    });
                }
            });
        });
    }

    // =============================================
    // PARALLAX HERO EFFECT
    // =============================================
    function initParallaxHero() {
        const heroSection = document.querySelector('.hero-2025');
        const heroBg = document.querySelector('.hero-bg-image');

        if (!heroSection || !heroBg) return;

        window.addEventListener('scroll', () => {
            const scrolled = window.pageYOffset;
            const heroHeight = heroSection.offsetHeight;

            if (scrolled < heroHeight) {
                const translateY = scrolled * 0.4;
                const scale = 1.05 + (scrolled * 0.0001);
                heroBg.style.transform = `translateY(${translateY}px) scale(${scale})`;
            }
        });
    }

    // =============================================
    // NAVBAR SCROLL EFFECT
    // =============================================
    function initNavbarScroll() {
        const navbar = document.querySelector('.navbar');
        if (!navbar) return;

        let lastScroll = 0;

        window.addEventListener('scroll', () => {
            const currentScroll = window.pageYOffset;

            if (currentScroll > 100) {
                navbar.classList.add('scrolled');
            } else {
                navbar.classList.remove('scrolled');
            }

            lastScroll = currentScroll;
        });
    }

    // =============================================
    // BUTTON RIPPLE EFFECT
    // =============================================
    function initRippleEffect() {
        const buttons = document.querySelectorAll('.btn-hero, .btn-uni, .btn-cta, .btn-view-all');

        buttons.forEach(button => {
            button.addEventListener('click', function (e) {
                const rect = this.getBoundingClientRect();
                const ripple = document.createElement('span');
                ripple.className = 'ripple';
                ripple.style.cssText = `
                    position: absolute;
                    background: rgba(255, 255, 255, 0.4);
                    border-radius: 50%;
                    pointer-events: none;
                    transform: scale(0);
                    animation: rippleEffect 0.6s ease-out;
                `;

                const size = Math.max(rect.width, rect.height);
                ripple.style.width = ripple.style.height = size + 'px';
                ripple.style.left = (e.clientX - rect.left - size / 2) + 'px';
                ripple.style.top = (e.clientY - rect.top - size / 2) + 'px';

                this.style.position = 'relative';
                this.style.overflow = 'hidden';
                this.appendChild(ripple);

                setTimeout(() => ripple.remove(), 600);
            });
        });

        // Add ripple animation CSS if not exists
        if (!document.querySelector('#ripple-styles')) {
            const style = document.createElement('style');
            style.id = 'ripple-styles';
            style.textContent = `
                @keyframes rippleEffect {
                    to { transform: scale(4); opacity: 0; }
                }
            `;
            document.head.appendChild(style);
        }
    }

    // =============================================
    // TYPING EFFECT FOR HERO SUBTITLE (Optional)
    // =============================================
    function initTypingEffect() {
        const heroSubtitle = document.querySelector('.hero-subtitle[data-typing]');
        if (!heroSubtitle) return;

        const text = heroSubtitle.textContent;
        heroSubtitle.textContent = '';
        let index = 0;

        function type() {
            if (index < text.length) {
                heroSubtitle.textContent += text.charAt(index);
                index++;
                setTimeout(type, 30);
            }
        }

        setTimeout(type, 1000);
    }

    // =============================================
    // INITIALIZE ALL
    // =============================================
    function init() {
        // Observe elements for scroll reveal
        document.querySelectorAll('.bento-card, .university-card, .table-card, .timeline-item').forEach((el, index) => {
            el.dataset.delay = index * 100;
            revealObserver.observe(el);
        });

        // Observe stats container
        const statsContainer = document.querySelector('.stats-container');
        if (statsContainer) {
            statsObserver.observe(statsContainer);
        }

        // Initialize all features
        initTimelineProgress();
        init3DCardTilt();
        initBackToTop();
        initSmoothScroll();
        initParallaxHero();
        initNavbarScroll();
        initRippleEffect();
        initTypingEffect();

        // Add loaded class to body for any page load animations
        document.body.classList.add('loaded');
    }

    // Run when DOM is ready
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', init);
    } else {
        init();
    }

    // Also run on window load for any deferred elements
    window.addEventListener('load', () => {
        setTimeout(() => {
            document.body.classList.add('fully-loaded');
        }, 100);
    });

})();

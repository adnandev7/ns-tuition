/* ==========================================================================
   NS Tuition Classes Nagpur - Interactive Website Script
   ========================================================================== */

document.addEventListener('DOMContentLoaded', () => {

    // 1. Header Scroll Transition Effect
    const header = document.getElementById('site-header');

    const updateHeaderOnScroll = () => {
        if (!header) return;
        header.classList.toggle('header-scrolled', window.scrollY > 40);
    };

    window.addEventListener('scroll', updateHeaderOnScroll, { passive: true });
    updateHeaderOnScroll();


    // 2. Mobile Nav Menu Toggle Drawer
    const mobileMenuBtn = document.getElementById('mobile-menu-btn');
    const mobileMenuCloseBtn = document.getElementById('mobile-menu-close');
    const mobileMenuBackdrop = document.getElementById('mobile-menu-backdrop');
    const mobileMenu = document.getElementById('mobile-menu');
    const mobileLinks = document.querySelectorAll('.nav-mobile-link');

    const openMenu = () => {
        if (!mobileMenu) return;
        mobileMenu.classList.add('open');
        mobileMenu.setAttribute('aria-hidden', 'false');
        document.body.classList.add('menu-open');
        if (mobileMenuBtn) mobileMenuBtn.setAttribute('aria-expanded', 'true');
    };

    const closeMenu = () => {
        if (!mobileMenu) return;
        mobileMenu.classList.remove('open');
        mobileMenu.setAttribute('aria-hidden', 'true');
        document.body.classList.remove('menu-open');
        if (mobileMenuBtn) mobileMenuBtn.setAttribute('aria-expanded', 'false');
    };

    if (mobileMenuBtn) mobileMenuBtn.addEventListener('click', openMenu);
    if (mobileMenuCloseBtn) mobileMenuCloseBtn.addEventListener('click', closeMenu);
    if (mobileMenuBackdrop) mobileMenuBackdrop.addEventListener('click', closeMenu);

    mobileLinks.forEach(link => {
        link.addEventListener('click', closeMenu);
    });

    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape') closeMenu();
    });


    // 2b. Active nav link — click + scroll section tracking
    const navLinks = document.querySelectorAll('.nav-link, .nav-mobile-link');
    const sectionIds = ['about', 'courses', 'faculty', 'results', 'classroom', 'admission', 'contact'];
    const sectionElements = sectionIds
        .map(id => document.getElementById(id))
        .filter(Boolean);

    let isNavigating = false;
    let navigationTimer = null;

    const setActiveNav = (id) => {
        navLinks.forEach(link => {
            const href = link.getAttribute('href') || '';
            const isHome = id === 'home' && (href === '#' || href === '');
            const isMatch = href === `#${id}`;
            link.classList.toggle('active', isHome || isMatch);
        });
    };

    const lockNavDuringScroll = () => {
        isNavigating = true;
        clearTimeout(navigationTimer);
        navigationTimer = setTimeout(() => {
            isNavigating = false;
            setActiveNav(getActiveSectionId());
        }, 900);
    };

    const getActiveSectionId = () => {
        const headerOffset = 110;
        const scrollPos = window.scrollY + headerOffset;

        if (!sectionElements.length || scrollPos < sectionElements[0].offsetTop) {
            return 'home';
        }

        let activeId = 'home';
        sectionElements.forEach(section => {
            if (section.offsetTop <= scrollPos) {
                activeId = section.id;
            }
        });
        return activeId;
    };

    const updateActiveOnScroll = () => {
        if (isNavigating) return;
        setActiveNav(getActiveSectionId());
    };

    navLinks.forEach(link => {
        link.addEventListener('click', () => {
            const href = link.getAttribute('href') || '';
            if (href === '#' || href === '') {
                setActiveNav('home');
                lockNavDuringScroll();
                return;
            }
            const sectionId = href.replace('#', '');
            if (sectionIds.includes(sectionId)) {
                setActiveNav(sectionId);
                lockNavDuringScroll();
            }
        });
    });

    window.addEventListener('scroll', updateActiveOnScroll, { passive: true });
    updateActiveOnScroll();


    // 3. Count-Up Animation for Academic Statistics
    const stats = document.querySelectorAll('[data-count]');
    
    const countUp = (el) => {
        const target = parseInt(el.getAttribute('data-count'), 10);
        const duration = 1500; // 1.5 seconds animation
        const startTime = performance.now();

        const formatValue = (value) => {
            if (target === 10) return `${value}+ Yrs`;
            if (target === 2000) return `${value.toLocaleString()}+`;
            if (target === 95) return `${value}%+`;
            return value;
        };

        const updateCount = (currentTime) => {
            const elapsed = currentTime - startTime;
            const progress = Math.min(elapsed / duration, 1);
            
            // Cubic Ease Out Easing function
            const ease = 1 - Math.pow(1 - progress, 3);
            const currentVal = Math.floor(ease * target);

            el.textContent = formatValue(currentVal);

            if (progress < 1) {
                requestAnimationFrame(updateCount);
            } else {
                el.textContent = formatValue(target);
            }
        };

        requestAnimationFrame(updateCount);
    };

    // Intersection Observer to trigger counter on scroll
    const statsObserver = new IntersectionObserver((entries, observer) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                const elements = entry.target.querySelectorAll('[data-count]');
                elements.forEach(el => countUp(el));
                observer.unobserve(entry.target); // Trigger only once
            }
        });
    }, {
        threshold: 0.2
    });

    const statsSection = document.querySelector('[data-count]').parentElement.parentElement.parentElement;
    if (statsSection) {
        statsObserver.observe(statsSection);
    }


    // 4. Form Client-Side Validation and Custom Success Modal
    const form = document.getElementById('enquiry-form');
    const successModal = document.getElementById('success-modal');
    const closeSuccessBtn = document.getElementById('close-success-btn');

    // Form Fields
    const studentName = document.getElementById('student-name');
    const parentName = document.getElementById('parent-name');
    const phone = document.getElementById('phone-number');

    // Error Spans
    const studentNameError = document.getElementById('student-name-error');
    const parentNameError = document.getElementById('parent-name-error');
    const phoneError = document.getElementById('phone-number-error');

    const validateField = (input, errorEl, condition, defaultErrorMsg) => {
        if (condition) {
            input.classList.remove('input-error', 'border-red-400');
            errorEl.classList.add('hidden');
            return true;
        } else {
            input.classList.add('input-error', 'border-red-400');
            errorEl.classList.remove('hidden');
            return false;
        }
    };

    if (form) {
        form.addEventListener('submit', (e) => {
            e.preventDefault();

            // Validate Fields
            const isStudentNameValid = validateField(
                studentName, 
                studentNameError, 
                studentName.value.trim() !== '', 
                'Please enter the student\'s name.'
            );

            const isParentNameValid = validateField(
                parentName, 
                parentNameError, 
                parentName.value.trim() !== '', 
                'Please enter the parent/guardian name.'
            );

            // Indian phone format match (10 digits starting with 6, 7, 8, or 9)
            const phoneRegex = /^[6-9]\d{9}$/;
            const isPhoneValid = validateField(
                phone, 
                phoneError, 
                phoneRegex.test(phone.value.trim()), 
                'Please enter a valid 10-digit mobile number.'
            );

            if (isStudentNameValid && isParentNameValid && isPhoneValid) {
                // Form is fully valid, trigger success feedback popup
                successModal.classList.remove('hidden');
                successModal.classList.add('flex');
                setTimeout(() => {
                    successModal.classList.add('show');
                }, 10);

                // Reset form inputs
                form.reset();
            }
        });
    }

    if (closeSuccessBtn && successModal) {
        closeSuccessBtn.addEventListener('click', () => {
            successModal.classList.remove('show');
            setTimeout(() => {
                successModal.classList.add('hidden');
                successModal.classList.remove('flex');
            }, 300);
        });
    }


    // 5. Native Smooth Navigation Scroll Behavior
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function (e) {
            const targetId = this.getAttribute('href');
            if (targetId === '#') {
                e.preventDefault();
                window.scrollTo({ top: 0, behavior: 'smooth' });
                return;
            }
            
            const targetElement = document.querySelector(targetId);
            if (targetElement) {
                e.preventDefault();
                const headerOffset = 100;
                const elementPosition = targetElement.getBoundingClientRect().top;
                const offsetPosition = elementPosition + window.pageYOffset - headerOffset;

                window.scrollTo({
                    top: offsetPosition,
                    behavior: 'smooth'
                });
            }
        });
    });


    // 6. Shared carousel (hero + about sections)
    const initCarousel = (root) => {
        if (!root) return;

        const slides = root.querySelectorAll('.hero-carousel-slide');
        const dots = root.querySelectorAll('[data-carousel-dot]');
        const prevBtn = root.querySelector('[data-carousel-prev]');
        const nextBtn = root.querySelector('[data-carousel-next]');
        const total = slides.length;
        if (!total) return;

        let current = 0;
        let autoTimer = null;
        const AUTO_INTERVAL = 5000;
        const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

        const goTo = (index) => {
            current = (index + total) % total;
            slides.forEach((slide, i) => {
                slide.classList.toggle('is-active', i === current);
            });
            dots.forEach((dot, i) => {
                dot.classList.toggle('is-active', i === current);
                dot.setAttribute('aria-selected', i === current ? 'true' : 'false');
            });
        };

        const next = () => goTo(current + 1);
        const prev = () => goTo(current - 1);

        const stopAuto = () => {
            if (autoTimer) {
                clearInterval(autoTimer);
                autoTimer = null;
            }
        };

        const startAuto = () => {
            stopAuto();
            if (prefersReducedMotion) return;
            autoTimer = setInterval(next, AUTO_INTERVAL);
        };

        if (prevBtn) prevBtn.addEventListener('click', () => { prev(); startAuto(); });
        if (nextBtn) nextBtn.addEventListener('click', () => { next(); startAuto(); });

        dots.forEach((dot) => {
            dot.addEventListener('click', () => {
                goTo(parseInt(dot.getAttribute('data-carousel-dot'), 10));
                startAuto();
            });
        });

        root.addEventListener('mouseenter', stopAuto);
        root.addEventListener('mouseleave', startAuto);
        root.addEventListener('focusin', stopAuto);
        root.addEventListener('focusout', (e) => {
            if (!root.contains(e.relatedTarget)) startAuto();
        });

        root.addEventListener('keydown', (e) => {
            if (e.key === 'ArrowLeft') { e.preventDefault(); prev(); startAuto(); }
            if (e.key === 'ArrowRight') { e.preventDefault(); next(); startAuto(); }
        });

        startAuto();
    };

    initCarousel(document.getElementById('hero-student-carousel'));
    initCarousel(document.getElementById('about-classroom-carousel'));

});

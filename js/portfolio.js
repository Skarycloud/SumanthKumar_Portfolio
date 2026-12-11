/* ===================================================================
 * Portfolio - Work section interactions
 * reveal on scroll, filters, card spotlight, project modal, marquee
 * ------------------------------------------------------------------- */

(function() {

    "use strict";

    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;


   /* Reveal on scroll
    * -------------------------------------------------- */
    const ssReveal = function() {

        const items = document.querySelectorAll('[data-reveal]');
        if (!items.length) return;

        if (!('IntersectionObserver' in window) || reduceMotion) {
            items.forEach(function(el) { el.classList.add('is-in'); });
            return;
        }

        const observer = new IntersectionObserver(function(entries) {
            let batch = 0;
            entries.forEach(function(entry) {
                if (!entry.isIntersecting) return;
                entry.target.style.setProperty('--d', (batch++ * 90) + 'ms');
                entry.target.classList.add('is-in');
                observer.unobserve(entry.target);
            });
        }, { rootMargin: '0px 0px -10% 0px', threshold: 0.12 });

        items.forEach(function(el) { observer.observe(el); });

    }; // end ssReveal


   /* Filters
    * -------------------------------------------------- */
    const ssFilters = function() {

        const chips = document.querySelectorAll('.work__filters .chip');
        const cards = document.querySelectorAll('.work__grid .pcard');
        if (!chips.length || !cards.length) return;

        cards.forEach(function(card, i) {
            card.style.viewTransitionName = 'pcard-' + i;
        });

        // counts
        chips.forEach(function(chip) {
            const filter = chip.dataset.filter;
            const count = filter === 'all'
                ? cards.length
                : Array.prototype.filter.call(cards, function(c) { return c.dataset.cat.split(' ').indexOf(filter) > -1; }).length;

            if (!count) { chip.hidden = true; return; }

            const badge = document.createElement('span');
            badge.className = 'chip__count';
            badge.textContent = count;
            chip.appendChild(badge);
        });

        function apply(filter) {
            cards.forEach(function(card) {
                const match = filter === 'all' || card.dataset.cat.split(' ').indexOf(filter) > -1;
                card.classList.toggle('is-hidden', !match);
                card.classList.add('is-in');
            });
        }

        chips.forEach(function(chip) {
            chip.addEventListener('click', function() {
                if (chip.classList.contains('is-active')) return;

                chips.forEach(function(c) {
                    c.classList.remove('is-active');
                    c.setAttribute('aria-selected', 'false');
                });
                chip.classList.add('is-active');
                chip.setAttribute('aria-selected', 'true');

                const filter = chip.dataset.filter;

                if (document.startViewTransition && !reduceMotion) {
                    document.startViewTransition(function() { apply(filter); });
                } else {
                    apply(filter);
                }
            });
        });

    }; // end ssFilters


   /* Card cursor spotlight
    * -------------------------------------------------- */
    const ssSpotlight = function() {

        if (!window.matchMedia('(hover: hover)').matches) return;

        document.querySelectorAll('.pcard, .xcard').forEach(function(card) {
            card.addEventListener('pointermove', function(e) {
                const r = card.getBoundingClientRect();
                card.style.setProperty('--mx', (e.clientX - r.left) + 'px');
                card.style.setProperty('--my', (e.clientY - r.top) + 'px');
            });
        });

    }; // end ssSpotlight


   /* Draggable gallery - mouse drag with momentum, arrows, keyboard.
    * Touch devices keep native swipe scrolling.
    * -------------------------------------------------- */
    const ICON_PREV = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 6l-6 6 6 6"/></svg>';
    const ICON_NEXT = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 6l6 6-6 6"/></svg>';
    const ICON_DRAG = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 7l-5 5 5 5M16 7l5 5-5 5M3 12h18"/></svg>';

    const enhanceGallery = function(gallery) {

        const wrap = document.createElement('div');
        wrap.className = 'pm-gallery-wrap';
        gallery.parentNode.insertBefore(wrap, gallery);
        wrap.appendChild(gallery);

        const prev = document.createElement('button');
        prev.type = 'button';
        prev.className = 'pm-nav pm-nav--prev';
        prev.setAttribute('aria-label', 'Previous screenshots');
        prev.innerHTML = ICON_PREV;

        const next = prev.cloneNode(false);
        next.className = 'pm-nav pm-nav--next';
        next.setAttribute('aria-label', 'Next screenshots');
        next.innerHTML = ICON_NEXT;

        const hint = document.createElement('span');
        hint.className = 'pm-hint';
        hint.setAttribute('aria-hidden', 'true');
        hint.innerHTML = ICON_DRAG + (window.matchMedia('(hover: none)').matches ? 'Swipe to explore' : 'Drag to explore');

        wrap.append(prev, next, hint);

        gallery.setAttribute('tabindex', '0');
        gallery.setAttribute('aria-label', 'Project screenshots');

        // state ------------------------------------------------------
        let momentum = 0;

        function update() {
            const max = gallery.scrollWidth - gallery.clientWidth;
            const scrollable = max > 4;
            gallery.classList.toggle('is-draggable', scrollable);
            wrap.classList.toggle('can-prev', scrollable && gallery.scrollLeft > 4);
            wrap.classList.toggle('can-next', scrollable && gallery.scrollLeft < max - 4);
            hint.hidden = !scrollable;
        }

        function stopMomentum() {
            if (momentum) cancelAnimationFrame(momentum);
            momentum = 0;
        }

        function markUsed() { wrap.classList.add('is-used'); }

        gallery.addEventListener('scroll', function() {
            update();
            if (gallery.scrollLeft > 8) markUsed();
        }, { passive: true });

        gallery.querySelectorAll('img').forEach(function(img) {
            img.setAttribute('draggable', 'false');
            if (!img.complete) img.addEventListener('load', update, { once: true });
        });

        if ('ResizeObserver' in window) new ResizeObserver(update).observe(gallery);
        update();

        // arrows -----------------------------------------------------
        function step(dir) {
            stopMomentum();
            markUsed();
            gallery.scrollBy({ left: dir * gallery.clientWidth * 0.8, behavior: reduceMotion ? 'auto' : 'smooth' });
        }

        prev.addEventListener('click', function() { step(-1); });
        next.addEventListener('click', function() { step(1); });

        gallery.addEventListener('keydown', function(e) {
            if (e.key === 'ArrowLeft')  { e.preventDefault(); step(-1); }
            if (e.key === 'ArrowRight') { e.preventDefault(); step(1); }
        });

        // mouse drag -------------------------------------------------
        let startX = 0, startScroll = 0, lastX = 0, lastT = 0, velocity = 0;
        let pressed = false, dragged = false;

        gallery.addEventListener('pointerdown', function(e) {
            if (e.pointerType !== 'mouse' || e.button !== 0) return;
            if (!gallery.classList.contains('is-draggable')) return;

            stopMomentum();
            pressed = true;
            dragged = false;
            startX = lastX = e.clientX;
            startScroll = gallery.scrollLeft;
            lastT = performance.now();
            velocity = 0;
        });

        gallery.addEventListener('pointermove', function(e) {
            if (!pressed) return;

            const dx = e.clientX - startX;

            if (!dragged) {
                if (Math.abs(dx) < 5) return;
                dragged = true;
                gallery.setPointerCapture(e.pointerId);
                gallery.classList.add('is-dragging');
                markUsed();
            }

            const now = performance.now();
            const dt = Math.max(1, now - lastT);
            // smoothed px-per-ms velocity for the release fling
            velocity = 0.8 * ((e.clientX - lastX) / dt) + 0.2 * velocity;
            lastX = e.clientX;
            lastT = now;

            gallery.scrollLeft = startScroll - dx;
        });

        function release(e) {
            if (!pressed) return;
            pressed = false;
            if (!dragged) return;

            if (gallery.hasPointerCapture(e.pointerId)) gallery.releasePointerCapture(e.pointerId);

            // ignore a fling if the pointer rested before release
            let v = performance.now() - lastT > 80 || reduceMotion ? 0 : velocity * 16;

            const glide = function() {
                if (Math.abs(v) < 0.4) {
                    momentum = 0;
                    gallery.classList.remove('is-dragging'); // re-enables snap
                    return;
                }
                gallery.scrollLeft -= v;
                v *= 0.93;
                momentum = requestAnimationFrame(glide);
            };
            glide();
        }

        gallery.addEventListener('pointerup', release);
        gallery.addEventListener('pointercancel', release);

        // a drag should not count as a click on the images
        gallery.addEventListener('click', function(e) {
            if (dragged) {
                e.preventDefault();
                e.stopPropagation();
                dragged = false;
            }
        }, true);

        gallery.addEventListener('wheel', stopMomentum, { passive: true });

    }; // end enhanceGallery


   /* Project modal
    * -------------------------------------------------- */
    const ssModal = function() {

        const modal = document.getElementById('project-modal');
        if (!modal || typeof modal.showModal !== 'function') return;

        const content = modal.querySelector('.pmodal__content');
        const root = document.documentElement;
        let lastTrigger = null;

        function open(card, trigger) {
            const tpl = card.querySelector('template.pcard__detail');
            if (!tpl) return;

            content.innerHTML = '';
            content.appendChild(tpl.content.cloneNode(true));

            const title = content.querySelector('.pm-title');
            if (title) title.id = 'pm-title';

            modal.style.setProperty('--accent', card.style.getPropertyValue('--accent'));
            modal.style.setProperty('--tint', card.style.getPropertyValue('--tint'));

            lastTrigger = trigger;
            root.classList.add('modal-open');
            modal.showModal();
            modal.querySelector('.pmodal__panel').scrollTop = 0;
            content.querySelectorAll('.pm-gallery').forEach(enhanceGallery);

            requestAnimationFrame(function() { modal.classList.add('is-open'); });
        }

        function close() {
            if (!modal.open) return;
            modal.classList.remove('is-open');

            const done = function() {
                modal.close();
                root.classList.remove('modal-open');
                if (lastTrigger) lastTrigger.focus({ preventScroll: true });
            };

            reduceMotion ? done() : setTimeout(done, 280);
        }

        document.querySelectorAll('.pcard [data-open]').forEach(function(btn) {
            btn.addEventListener('click', function() {
                open(btn.closest('.pcard'), btn);
            });
        });

        // clicking the card media also opens the case study
        document.querySelectorAll('.pcard__media').forEach(function(media) {
            media.style.cursor = 'pointer';
            media.addEventListener('click', function() {
                const card = media.closest('.pcard');
                open(card, card.querySelector('[data-open]'));
            });
        });

        modal.querySelector('[data-close]').addEventListener('click', close);

        modal.addEventListener('cancel', function(e) {
            e.preventDefault();
            close();
        });

        // Escape closes the modal (capture phase, so it wins over other
        // Escape handlers such as the chat's) and runs our exit animation
        window.addEventListener('keydown', function(e) {
            if (modal.open && (e.key === 'Escape' || e.keyCode === 27)) {
                e.preventDefault();
                e.stopPropagation();
                close();
            }
        }, true);

        // click on backdrop
        modal.addEventListener('click', function(e) {
            if (e.target === modal) close();
        });

    }; // end ssModal


   /* Tech stack: pick a layer, the stack opens at that plate.
    * Cycles on its own while in view until someone picks one.
    * -------------------------------------------------- */
    const ssStack = function() {

        const root = document.querySelector('[data-tsx]');
        if (!root) return;

        const rows   = Array.prototype.slice.call(root.querySelectorAll('.tsx-row'));
        const btns   = rows.map(function(r) { return r.querySelector('.tsx-row__btn'); });
        const plates = Array.prototype.slice.call(root.querySelectorAll('.tsx-plate'));
        const iso    = root.querySelector('.tsx__iso');
        const stage  = root.querySelector('.tsx__stage');
        let active = 0, timer = 0, chosen = false, visible = false;

        const set = function(i) {
            active = i;
            rows.forEach(function(r, k) {
                r.classList.toggle('is-active', k === i);
                btns[k].setAttribute('aria-expanded', k === i ? 'true' : 'false');
            });
            plates.forEach(function(p, k) {
                p.classList.toggle('is-active', k === i);
                p.classList.toggle('is-above', k < i);
            });
        };

        const stopCycle = function() { clearInterval(timer); timer = 0; };
        const startCycle = function() {
            if (timer || chosen || !visible || reduceMotion) return;
            timer = setInterval(function() { set((active + 1) % rows.length); }, 3800);
        };
        const choose = function(i) { chosen = true; stopCycle(); set(i); };

        btns.forEach(function(b, k) { b.addEventListener('click', function() { choose(k); }); });

        // the stage is decorative for assistive tech; for a pointer it
        // steps through the layers, top to bottom
        stage.addEventListener('click', function() { choose((active + 1) % rows.length); });

        // pause while the pointer or focus is inside, so nothing moves under the reader
        root.addEventListener('pointerenter', stopCycle);
        root.addEventListener('pointerleave', startCycle);
        root.addEventListener('focusin', stopCycle);

        if ('IntersectionObserver' in window) {
            new IntersectionObserver(function(entries) {
                visible = entries[0].isIntersecting;
                if (visible) startCycle(); else stopCycle();
            }, { threshold: 0.35 }).observe(root);
        }

        // a slight tilt toward the pointer
        if (!reduceMotion && window.matchMedia('(hover: hover) and (pointer: fine)').matches) {
            let raf = 0, nx = 0, ny = 0;
            stage.addEventListener('pointermove', function(e) {
                const r = stage.getBoundingClientRect();
                nx = (e.clientX - r.left) / r.width - 0.5;
                ny = (e.clientY - r.top) / r.height - 0.5;
                if (raf) return;
                raf = requestAnimationFrame(function() {
                    raf = 0;
                    iso.style.setProperty('--rz', (-45 + nx * 10).toFixed(2) + 'deg');
                    iso.style.setProperty('--rx', (58 - ny * 8).toFixed(2) + 'deg');
                });
            });
            stage.addEventListener('pointerleave', function() {
                iso.style.removeProperty('--rz');
                iso.style.removeProperty('--rx');
            });
        }

    }; // end ssStack


   /* How I build (about section)
    * Three products (mobile app, website, AI automation), the same four
    * steps: Sketch -> Design -> Build -> Launch. Sets data-scene,
    * data-step and data-key on .hib; the choreography is all CSS.
    * Plays by itself (keeps playing on hover); after the four steps the
    * next product plays. Runs only on screen and in a visible tab. The
    * switch picks a product, the steps can be clicked or arrowed through.
    * Reduced motion: still frames, no auto-advance.
    * -------------------------------------------------- */
    const ssHowIBuild = function() {

        const hib = document.querySelector('.hib');
        if (!hib) return;

        const DUR    = 3400;
        const SCENES = ['app', 'web', 'ai'];
        const tabs   = Array.prototype.slice.call(hib.querySelectorAll('[data-go]'));
        const pills  = Array.prototype.slice.call(document.querySelectorAll('.hib__switch [data-scene]'));
        let scene = 'app', step = 1, timer = 0, startedAt = 0, remaining = DUR;
        let inView = false, started = false, raf = 0;

        hib.style.setProperty('--dur', DUR + 'ms');

        // the step-4 counters count up once their card has slid in
        function countUp() {
            cancelAnimationFrame(raf);
            const els = Array.prototype.slice.call(hib.querySelectorAll('.hib__card[data-key="' + scene + '-4"] .hib__count'));
            if (!els.length) return;
            const fmt = function(n) { return n.toLocaleString('en-US'); };
            if (reduceMotion) { els.forEach(function(el) { el.textContent = fmt(Number(el.dataset.to)); }); return; }
            const t0 = performance.now() + 1000;
            (function tick(now) {
                const p = Math.min(1, Math.max(0, (now - t0) / 1500)), e = 1 - Math.pow(1 - p, 3);
                els.forEach(function(el) { el.textContent = fmt(Math.round(Number(el.dataset.to) * e)); });
                if (p < 1) raf = requestAnimationFrame(tick);
            })(performance.now());
        }

        function restartAnimations() {
            hib.classList.add('is-reset');
            void hib.offsetWidth;
            hib.classList.remove('is-reset');
        }

        function show(s, n) {
            if (s === scene && n === step) restartAnimations();
            scene = s;
            step = n;
            remaining = DUR;
            hib.dataset.scene = s;
            hib.dataset.step = String(n);
            hib.dataset.key = s + '-' + n;
            tabs.forEach(function(t, i) {
                if (i + 1 === n) t.setAttribute('aria-current', 'step');
                else t.removeAttribute('aria-current');
            });
            pills.forEach(function(p) { p.setAttribute('aria-pressed', p.dataset.scene === s ? 'true' : 'false'); });
            if (n === 4) countUp();
        }

        function canRun() { return inView && !document.hidden && !reduceMotion; }

        function run() {
            if (timer) return;
            if (!canRun()) { hib.classList.add('is-paused'); return; }
            hib.classList.remove('is-paused');
            startedAt = performance.now();
            timer = setTimeout(function() {
                timer = 0;
                if (step < 4) show(scene, step + 1);
                else show(SCENES[(SCENES.indexOf(scene) + 1) % SCENES.length], 1);
                run();
            }, remaining);
        }

        function pause() {
            if (timer) {
                clearTimeout(timer);
                timer = 0;
                remaining = Math.max(200, remaining - (performance.now() - startedAt));
            }
            hib.classList.add('is-paused');
        }

        function jump(s, n) {
            clearTimeout(timer);
            timer = 0;
            show(s, n);
            run();
        }

        tabs.forEach(function(tab, i) {
            tab.addEventListener('click', function() { jump(scene, i + 1); });
            tab.addEventListener('keydown', function(e) {
                const dir = (e.key === 'ArrowDown' || e.key === 'ArrowRight') ? 1
                          : (e.key === 'ArrowUp' || e.key === 'ArrowLeft') ? -1 : 0;
                if (!dir) return;
                e.preventDefault();
                const next = (i + dir + 4) % 4;
                tabs[next].focus();
                jump(scene, next + 1);
            });
        });

        pills.forEach(function(p) {
            p.addEventListener('click', function() { jump(p.dataset.scene, 1); });
        });

        if (reduceMotion) hib.classList.add('is-static');
        show('app', 1);
        pause();

        if ('IntersectionObserver' in window) {
            new IntersectionObserver(function(entries) {
                inView = entries[0].isIntersecting;
                if (inView && !started) { started = true; show(scene, 1); }   // first look: start fresh
                if (inView) run(); else pause();
            }, { threshold: 0.3 }).observe(hib);
        } else {
            inView = true;
            run();
        }

        document.addEventListener('visibilitychange', function() {
            if (document.hidden) pause(); else run();
        });

    }; // end ssHowIBuild

   /* Copy email / phone
    * -------------------------------------------------- */
    const ssCopy = function() {

        const status = document.querySelector('.copy-status');

        function fallback(text) {
            const ta = document.createElement('textarea');
            ta.value = text;
            ta.setAttribute('readonly', '');
            ta.style.position = 'fixed';
            ta.style.opacity = '0';
            document.body.appendChild(ta);
            ta.select();
            let ok = false;
            try { ok = document.execCommand('copy'); } catch (e) {}
            ta.remove();
            return ok ? Promise.resolve() : Promise.reject();
        }

        document.querySelectorAll('[data-copy]').forEach(function(btn) {
            const label = btn.querySelector('.copy-btn__text');
            let timer = 0;

            btn.addEventListener('click', function() {
                const text = btn.getAttribute('data-copy');
                const write = navigator.clipboard && window.isSecureContext
                    ? navigator.clipboard.writeText(text).catch(function() { return fallback(text); })
                    : fallback(text);

                write.then(function() {
                    btn.classList.add('is-copied');
                    label.textContent = 'Copied';
                    if (status) status.textContent = text + ' copied to clipboard';
                }, function() {
                    label.textContent = 'Press Ctrl+C';
                }).then(function() {
                    clearTimeout(timer);
                    timer = setTimeout(function() {
                        btn.classList.remove('is-copied');
                        label.textContent = 'Copy';
                    }, 1800);
                });
            });
        });

    }; // end ssCopy


   /* About portrait: cycle the outfit / background variants
    * mouse: while the pointer is over the portrait, back to the original on leave
    * touch: continuously while the portrait is on screen
    * -------------------------------------------------- */
    const ssPortraitCycle = function() {

        const fig = document.querySelector('[data-portrait-cycle]');
        if (!fig || reduceMotion) return;
        const frames = fig.querySelectorAll('.about-portrait__frame');
        if (!frames.length) return;

        const STEP = 400;   // ms per look; kept under 3 changes a second (flash safety)
        let i = 0, timer = null;

        const show = function(k) {
            frames.forEach(function(f, n) { f.classList.toggle('is-active', n === k - 1); });
        };
        const start = function() {
            if (timer) return;
            frames.forEach(function(f) { f.loading = 'eager'; });
            timer = setInterval(function() { i = (i + 1) % (frames.length + 1); show(i); }, STEP);
        };
        const stop = function(reset) {
            clearInterval(timer); timer = null;
            if (reset) { i = 0; show(0); }
        };

        if (window.matchMedia('(hover: hover) and (pointer: fine)').matches) {
            fig.addEventListener('mouseenter', start);
            fig.addEventListener('mouseleave', function() { stop(true); });
        } else if ('IntersectionObserver' in window) {
            new IntersectionObserver(function(entries) {
                entries.forEach(function(e) { if (e.isIntersecting) start(); else stop(false); });
            }, { threshold: .2 }).observe(fig);
        } else {
            start();
        }

    }; // end ssPortraitCycle


   /* About portrait: background music with the hover effect
    * muted by default; once turned on it plays while the pointer is over
    * the portrait (mouse) or while the portrait is on screen (touch),
    * fading in and out. The file starts 7 s into the track and loops.
    * -------------------------------------------------- */
    const ssPortraitSound = function() {

        const fig = document.querySelector('[data-portrait-cycle]');
        const btn = fig && fig.querySelector('[data-portrait-sound]');
        if (!btn) return;

        const SRC = 'assets/audio/portrait-music.mp3', VOL = .55, FADE = 400;
        const mouse = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
        let audio = null, on = false, active = false, raf = 0;

        const fadeTo = function(target, done) {
            cancelAnimationFrame(raf);
            const from = audio.volume, t0 = performance.now();
            const tick = function(now) {
                const k = Math.max(0, Math.min(1, (now - t0) / FADE));
                audio.volume = Math.max(0, Math.min(1, from + (target - from) * k));
                if (k < 1) raf = requestAnimationFrame(tick); else if (done) done();
            };
            raf = requestAnimationFrame(tick);
        };
        const play = function() {
            if (!audio) { audio = new Audio(SRC); audio.loop = true; audio.volume = 0; }
            if (audio.paused) { audio.currentTime = 0; audio.volume = 0; audio.play().catch(function() {}); }
            fadeTo(VOL);
        };
        const pause = function() {
            if (!audio || audio.paused) return;
            fadeTo(0, function() { audio.pause(); });
        };
        const sync = function() { if (on && active && !document.hidden) play(); else pause(); };

        btn.addEventListener('click', function() {
            on = !on;
            const label = on ? 'Turn music off' : 'Turn music on';
            btn.setAttribute('aria-pressed', String(on)); btn.setAttribute('aria-label', label); btn.title = label;
            if (on && mouse) active = true;     // clicked (or keyboard-pressed) on the portrait: play now
            sync();
        });

        if (mouse) {
            fig.addEventListener('mouseenter', function() { active = true; sync(); });
            fig.addEventListener('mouseleave', function() { active = document.activeElement === btn && btn.matches(':focus-visible'); sync(); });
            btn.addEventListener('blur', function() { if (!fig.matches(':hover')) { active = false; sync(); } });
        } else if ('IntersectionObserver' in window) {
            new IntersectionObserver(function(entries) {
                entries.forEach(function(e) { active = e.isIntersecting; sync(); });
            }, { threshold: .2 }).observe(fig);
        } else {
            active = true;
        }
        document.addEventListener('visibilitychange', sync);

    }; // end ssPortraitSound


   /* Footer year
    * -------------------------------------------------- */
    const ssYear = function() {
        document.querySelectorAll('[data-year]').forEach(function(el) {
            el.textContent = new Date().getFullYear();
        });
    };


   /* Footer: local time in Mangalore, and a light that
    * follows the pointer across the wordmark
    * -------------------------------------------------- */
    const ssFooter = function() {
        const clock = document.querySelector('[data-local-time]');
        if (clock) {
            let fmt = null;
            try {
                fmt = new Intl.DateTimeFormat('en-GB', { hour: '2-digit', minute: '2-digit', hour12: false, timeZone: 'Asia/Kolkata' });
            } catch (e) { /* very old browsers keep the placeholder */ }
            const tick = function() {
                if (!fmt) return;
                const now = new Date();
                clock.textContent = fmt.format(now);
                clock.setAttribute('datetime', now.toISOString());
            };
            tick();
            setInterval(tick, 20000);
        }

        const mark = document.querySelector('[data-ft-mark]');
        if (!mark || !window.matchMedia('(hover: hover) and (pointer: fine)').matches) return;
        let raf = 0, x = 0, y = 0;
        mark.addEventListener('pointermove', function(e) {
            const r = mark.getBoundingClientRect();
            x = e.clientX - r.left; y = e.clientY - r.top;
            if (raf) return;
            raf = requestAnimationFrame(function() {
                raf = 0;
                mark.style.setProperty('--mx', x + 'px');
                mark.style.setProperty('--my', y + 'px');
            });
        });
        mark.addEventListener('pointerenter', function() { mark.classList.add('is-lit'); });
        mark.addEventListener('pointerleave', function() { mark.classList.remove('is-lit'); });
    };


   /* Initialize
    * -------------------------------------------------- */
    (function ssInit() {
        ssReveal();
        ssFilters();
        ssSpotlight();
        ssModal();
        ssStack();
        ssYear();
        ssFooter();
        ssCopy();
        ssHowIBuild();
        ssPortraitCycle();
        ssPortraitSound();
    })();

})();

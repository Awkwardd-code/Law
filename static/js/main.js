document.addEventListener("DOMContentLoaded", function () {
    const mobileNavToggle = document.querySelector(".mobile-nav-toggle");
    const mobileNav = document.getElementById("mobile-nav");
    const mobileOverlay = document.getElementById("mobile-nav-overlay");
    const closeBtn = document.querySelector(".mobile-nav-close");

    if (mobileNavToggle && mobileNav && mobileOverlay) {
        mobileNavToggle.addEventListener("click", function () {
            const isOpen = mobileNav.classList.toggle("is-open");
            mobileOverlay.classList.toggle("is-visible", isOpen);
            document.body.style.overflow = isOpen ? "hidden" : "";
            mobileNavToggle.setAttribute("aria-expanded", String(isOpen));
        });
    }

    if (closeBtn && mobileNav && mobileOverlay) {
        closeBtn.addEventListener("click", function () {
            mobileNav.classList.remove("is-open");
            mobileOverlay.classList.remove("is-visible");
            document.body.style.overflow = "";
            if (mobileNavToggle) mobileNavToggle.setAttribute("aria-expanded", "false");
        });
    }

    if (mobileOverlay) {
        mobileOverlay.addEventListener("click", function () {
            mobileNav.classList.remove("is-open");
            mobileOverlay.classList.remove("is-visible");
            document.body.style.overflow = "";
            if (mobileNavToggle) mobileNavToggle.setAttribute("aria-expanded", "false");
        });
    }

    document.addEventListener("keydown", function (event) {
        if (event.key === "Escape" && mobileNav && mobileNav.classList.contains("is-open")) {
            mobileNav.classList.remove("is-open");
            if (mobileOverlay) mobileOverlay.classList.remove("is-visible");
            document.body.style.overflow = "";
            if (mobileNavToggle) {
                mobileNavToggle.setAttribute("aria-expanded", "false");
                mobileNavToggle.focus();
            }
        }
    });

    mobileNav?.querySelectorAll("a").forEach(function (link) {
        link.addEventListener("click", function () {
            mobileNav.classList.remove("is-open");
            if (mobileOverlay) mobileOverlay.classList.remove("is-visible");
            document.body.style.overflow = "";
            if (mobileNavToggle) mobileNavToggle.setAttribute("aria-expanded", "false");
        });
    });

    document.querySelectorAll("[data-password-toggle]").forEach(function (button) {
        button.addEventListener("click", function () {
            const input = button.parentElement.querySelector("input");
            if (!input) return;
            const showPassword = input.type === "password";
            input.type = showPassword ? "text" : "password";
            button.textContent = showPassword ? "Hide" : "Show";
            button.setAttribute("aria-label", showPassword ? "Hide password" : "Show password");
            button.setAttribute("aria-pressed", String(showPassword));
        });
    });

    document.querySelectorAll("[data-password-confirm]").forEach(function (form) {
        const password = form.querySelector('input[name="password"]');
        const confirmation = form.querySelector('input[name="confirm_password"]');
        if (!password || !confirmation) return;
        const validateMatch = function () {
            confirmation.setCustomValidity(
                confirmation.value && confirmation.value !== password.value
                    ? "Passwords do not match."
                    : ""
            );
        };
        password.addEventListener("input", validateMatch);
        confirmation.addEventListener("input", validateMatch);
    });

    document.querySelectorAll("[data-demo-form]").forEach(function (form) {
        form.addEventListener("submit", function (event) {
            event.preventDefault();
            if (!form.reportValidity()) return;
            const status = form.querySelector(".form-status");
            if (status) {
                status.textContent = "This is a frontend preview. Your information was not sent or saved.";
                status.classList.add("is-visible");
            }
        });
    });

    document.querySelectorAll("[data-auth-form]").forEach(function (form) {
        const formType = form.dataset.authForm;
        const fields = Array.from(form.querySelectorAll("[data-auth-field]"));
        const submitButton = form.querySelector('button[type="submit"]');
        const submitLabel = submitButton && submitButton.querySelector("[data-submit-label]");
        const originalLabel = submitLabel ? submitLabel.textContent : "";
        const status = form.querySelector("[data-auth-status]");
        const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        const usernamePattern = /^[A-Za-z0-9_]{3,24}$/;

        const setFieldError = function (field, message) {
            const error = form.querySelector('[data-auth-error-for="' + field.name + '"]');
            field.setAttribute("aria-invalid", String(Boolean(message)));
            if (error) {
                error.textContent = message;
                error.hidden = !message;
            }
        };

        const validateField = function (field) {
            const rawValue = field.type === "checkbox" ? field.checked : field.value;
            const value = typeof rawValue === "string" && field.type !== "password"
                ? rawValue.trim()
                : rawValue;
            let message = "";

            if (field.required && !value) {
                message = field.name === "terms"
                    ? "Please agree to the Terms and Privacy Policy."
                    : "This field is required.";
            } else if (field.name === "email" && value && !emailPattern.test(value)) {
                message = "Enter a valid email address.";
            } else if (field.name === "username" && value && !usernamePattern.test(value)) {
                message = "Use 3–24 letters, numbers, or underscores.";
            } else if (
                field.name === "password"
                && value
                && (formType === "register" || formType === "reset")
                && field.value.length < 8
            ) {
                message = "Use at least 8 characters.";
            } else if (field.name === "confirm_password" && value) {
                const password = form.querySelector('[name="password"]');
                if (password && field.value !== password.value) {
                    message = "Passwords do not match.";
                }
            }

            setFieldError(field, message);
            return !message;
        };

        const strengthInput = form.querySelector("[data-password-strength]");
        const strengthTrack = form.querySelector("[data-strength-track]");
        const strengthMeter = form.querySelector("[data-strength-meter]");
        const strengthLabel = form.querySelector("[data-strength-label]");
        const updatePasswordStrength = function () {
            if (!strengthInput || !strengthTrack || !strengthMeter || !strengthLabel) return;

            const value = strengthInput.value;
            const criteria = [
                value.length >= 8,
                value.length >= 12,
                /[a-z]/.test(value) && /[A-Z]/.test(value),
                /\d/.test(value),
                /[^A-Za-z0-9]/.test(value),
            ];
            const score = criteria.filter(Boolean).length;
            let label = "Not entered";
            let level = "";
            let levelValue = 0;
            let percentage = 0;

            if (value) {
                if (value.length < 8 || score <= 1) {
                    label = "Weak";
                    level = "weak";
                    levelValue = 1;
                    percentage = 25;
                } else if (score === 2) {
                    label = "Fair";
                    level = "fair";
                    levelValue = 2;
                    percentage = 50;
                } else if (score <= 4) {
                    label = "Good";
                    level = "good";
                    levelValue = 3;
                    percentage = 75;
                } else {
                    label = "Strong";
                    level = "strong";
                    levelValue = 4;
                    percentage = 100;
                }
            }

            strengthLabel.textContent = label;
            strengthTrack.dataset.strength = level;
            strengthTrack.setAttribute("aria-valuenow", String(levelValue));
            strengthTrack.setAttribute("aria-valuetext", label);
            strengthMeter.style.width = percentage + "%";
        };

        fields.forEach(function (field) {
            field.setAttribute("aria-invalid", "false");
            field.addEventListener("blur", function () {
                field.dataset.authTouched = "true";
                validateField(field);
            });
            field.addEventListener("input", function () {
                if (field.dataset.authTouched === "true") validateField(field);
                if (field.name === "password") {
                    updatePasswordStrength();
                    const confirmation = form.querySelector('[name="confirm_password"]');
                    if (confirmation && confirmation.dataset.authTouched === "true") {
                        validateField(confirmation);
                    }
                }
                if (status) {
                    status.textContent = "";
                    status.classList.remove("is-visible");
                }
            });
            field.addEventListener("change", function () {
                if (field.dataset.authTouched === "true") validateField(field);
            });
        });
        updatePasswordStrength();

        form.addEventListener("submit", function (event) {
            event.preventDefault();
            if (!submitButton || submitButton.disabled) return;

            let firstInvalidField = null;
            fields.forEach(function (field) {
                field.dataset.authTouched = "true";
                if (!validateField(field) && !firstInvalidField) firstInvalidField = field;
            });
            if (firstInvalidField) {
                firstInvalidField.focus();
                return;
            }

            form.setAttribute("aria-busy", "true");
            submitButton.disabled = true;
            submitButton.classList.add("is-loading");
            if (submitLabel) submitLabel.textContent = submitButton.dataset.loadingLabel || "Please wait...";

            window.setTimeout(function () {
                form.removeAttribute("aria-busy");
                submitButton.disabled = false;
                submitButton.classList.remove("is-loading");
                if (submitLabel) submitLabel.textContent = originalLabel;

                if (formType === "forgot" || formType === "reset") {
                    const card = form.closest(".auth-card");
                    const successPanel = card && card.querySelector("[data-auth-success]");
                    if (successPanel) {
                        form.hidden = true;
                        successPanel.hidden = false;
                        const heading = successPanel.querySelector("h2");
                        if (heading) heading.focus();
                        return;
                    }
                }

                if (status) {
                    status.textContent = formType === "login"
                        ? "Demo validation complete. No sign-in took place or account session was created."
                        : "Demo validation complete. No account was created; your information was not sent or saved.";
                    status.classList.add("is-visible");
                }
            }, 650);
        });
    });

    document.querySelectorAll("[data-bookmark]").forEach(function (button) {
        button.addEventListener("click", function () {
            const saved = button.getAttribute("aria-pressed") !== "true";
            button.setAttribute("aria-pressed", String(saved));
            button.setAttribute("aria-label", saved ? "Remove saved article" : "Save article");
            const label = button.querySelector("[data-bookmark-label]");
            if (label) label.textContent = saved ? "Saved" : "Save article";
        });
    });

    document.querySelectorAll("[data-article-feedback]").forEach(function (feedback) {
        const buttons = Array.from(feedback.querySelectorAll("[data-feedback-value]"));
        const status = feedback.querySelector("[data-feedback-status]");
        buttons.forEach(function (button) {
            button.addEventListener("click", function () {
                buttons.forEach(function (item) {
                    item.setAttribute("aria-pressed", String(item === button));
                });
                if (status) status.textContent = "Thanks for your feedback. It is not saved in this preview.";
            });
        });
    });

    document.querySelectorAll("[data-article-calendar]").forEach(function (calendar) {
        const monthSelect = calendar.querySelector("[data-calendar-month]");
        const yearSelect = calendar.querySelector("[data-calendar-year]");
        const caption = calendar.querySelector("[data-calendar-caption]");
        const daysBody = calendar.querySelector("[data-calendar-days]");
        if (!monthSelect || !yearSelect || !caption || !daysBody) return;

        const today = new Date();
        const monthLabel = new Intl.DateTimeFormat(document.documentElement.lang || undefined, { month: "long" });
        for (let month = 0; month < 12; month += 1) {
            const option = document.createElement("option");
            option.value = String(month);
            option.textContent = monthLabel.format(new Date(today.getFullYear(), month, 1));
            monthSelect.appendChild(option);
        }
        for (let year = today.getFullYear() - 20; year <= today.getFullYear() + 1; year += 1) {
            const option = document.createElement("option");
            option.value = String(year);
            option.textContent = String(year);
            yearSelect.appendChild(option);
        }
        monthSelect.value = String(today.getMonth());
        yearSelect.value = String(today.getFullYear());

        const renderCalendar = function () {
            const month = Number(monthSelect.value);
            const year = Number(yearSelect.value);
            const firstWeekday = new Date(year, month, 1).getDay();
            const daysInMonth = new Date(year, month + 1, 0).getDate();
            const weekCount = Math.ceil((firstWeekday + daysInMonth) / 7);
            const rows = [];

            caption.textContent = monthLabel.format(new Date(year, month, 1)) + " " + year;
            for (let week = 0; week < weekCount; week += 1) {
                const row = document.createElement("tr");
                for (let weekday = 0; weekday < 7; weekday += 1) {
                    const day = week * 7 + weekday - firstWeekday + 1;
                    const cell = document.createElement("td");
                    if (day > 0 && day <= daysInMonth) {
                        const date = document.createElement("time");
                        const monthValue = String(month + 1).padStart(2, "0");
                        const dayValue = String(day).padStart(2, "0");
                        date.dateTime = year + "-" + monthValue + "-" + dayValue;
                        date.textContent = String(day);
                        if (year === today.getFullYear() && month === today.getMonth() && day === today.getDate()) {
                            date.setAttribute("aria-current", "date");
                        }
                        cell.appendChild(date);
                    } else {
                        cell.className = "is-empty";
                    }
                    row.appendChild(cell);
                }
                rows.push(row);
            }
            daysBody.replaceChildren.apply(daysBody, rows);
        };

        monthSelect.addEventListener("change", renderCalendar);
        yearSelect.addEventListener("change", renderCalendar);
        renderCalendar();
    });

    const coupledArticleLayout = document.querySelector("[data-coupled-article-scroll]");
    if (coupledArticleLayout) {
        const articleMain = coupledArticleLayout.querySelector(".article-detail__main");
        const articleSidebar = coupledArticleLayout.querySelector(".article-detail__sidebar");
        const pageScroller = document.scrollingElement || document.documentElement;
        const desktopScroll = window.matchMedia("(min-width: 761px)");
        const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
        let targetScroll = 0;
        let animationFrame = null;
        let previousFrameTime = 0;

        const updateScrollbarVisibility = function () {
            document.documentElement.classList.toggle("article-scrollbars-hidden", desktopScroll.matches);
        };
        updateScrollbarVisibility();
        desktopScroll.addEventListener("change", updateScrollbarVisibility);

        const getMaximumScroll = function (element) {
            return Math.max(0, element.scrollHeight - element.clientHeight);
        };

        if (articleMain && articleSidebar) {
            const getCurrentScroll = function () {
                if (pageScroller.scrollTop > 0) {
                    return Math.max(getMaximumScroll(articleSidebar), getMaximumScroll(articleMain))
                        + pageScroller.scrollTop;
                }
                return Math.max(articleSidebar.scrollTop, articleMain.scrollTop) + pageScroller.scrollTop;
            };
            const getTotalMaximumScroll = function () {
                return Math.max(getMaximumScroll(articleSidebar), getMaximumScroll(articleMain))
                    + getMaximumScroll(pageScroller);
            };
            const applyScrollPosition = function (position) {
                const boundedPosition = Math.max(0, Math.min(getTotalMaximumScroll(), position));
                const sidebarMaximum = getMaximumScroll(articleSidebar);
                const mainMaximum = getMaximumScroll(articleMain);
                const sharedMaximum = Math.max(sidebarMaximum, mainMaximum);
                const sharedPosition = Math.min(boundedPosition, sharedMaximum);
                articleSidebar.scrollTop = Math.min(sharedPosition, sidebarMaximum);
                articleMain.scrollTop = Math.min(sharedPosition, mainMaximum);
                pageScroller.scrollTop = Math.max(0, boundedPosition - sharedMaximum);
            };

            targetScroll = getCurrentScroll();
            const animateScroll = function (timestamp) {
                if (!desktopScroll.matches) {
                    animationFrame = null;
                    previousFrameTime = 0;
                    targetScroll = getCurrentScroll();
                    return;
                }

                targetScroll = Math.min(targetScroll, getTotalMaximumScroll());
                const elapsed = previousFrameTime ? Math.min(timestamp - previousFrameTime, 50) : 16;
                previousFrameTime = timestamp;
                const currentScroll = getCurrentScroll();
                const difference = targetScroll - currentScroll;
                const nextScroll = Math.abs(difference) < 2
                    ? targetScroll
                    : currentScroll + difference * (1 - Math.exp(-elapsed / 85));
                applyScrollPosition(nextScroll);

                if (Math.abs(targetScroll - getCurrentScroll()) < 2) {
                    applyScrollPosition(targetScroll);
                    animationFrame = null;
                    previousFrameTime = 0;
                    return;
                }
                animationFrame = window.requestAnimationFrame(animateScroll);
            };

            document.addEventListener("wheel", function (event) {
                if (!desktopScroll.matches || event.ctrlKey || !event.deltaY) return;
                const target = event.target instanceof Element ? event.target : event.target.parentElement;
                if (target && target.closest("input, select, textarea, [data-no-coupled-scroll]")) return;

                const scale = event.deltaMode === WheelEvent.DOM_DELTA_LINE
                    ? 16
                    : event.deltaMode === WheelEvent.DOM_DELTA_PAGE
                        ? window.innerHeight
                        : 1;
                const startingScroll = animationFrame === null ? getCurrentScroll() : targetScroll;
                targetScroll = Math.max(0, Math.min(getTotalMaximumScroll(), startingScroll + event.deltaY * scale));
                event.preventDefault();

                if (reducedMotion.matches) {
                    if (animationFrame !== null) window.cancelAnimationFrame(animationFrame);
                    animationFrame = null;
                    previousFrameTime = 0;
                    applyScrollPosition(targetScroll);
                } else if (animationFrame === null) {
                    animationFrame = window.requestAnimationFrame(animateScroll);
                }
            }, { capture: true, passive: false });
        }
    }

    document.querySelectorAll("[data-follow]").forEach(function (button) {
        button.addEventListener("click", function () {
            const following = button.getAttribute("aria-pressed") !== "true";
            button.setAttribute("aria-pressed", String(following));
            button.textContent = following ? "Following" : "Follow";
        });
    });

    document.querySelectorAll("[data-slider]").forEach(function (carousel) {
        const track = carousel.querySelector("[data-slider-track]");
        const controls = carousel.querySelector("[data-slider-controls]");
        const previous = carousel.querySelector("[data-slider-prev]");
        const next = carousel.querySelector("[data-slider-next]");
        const dotsContainer = carousel.querySelector("[data-slider-dots]");
        const status = carousel.querySelector("[data-slider-status]");
        const toggle = carousel.querySelector("[data-slider-toggle]");
        const progress = carousel.querySelector("[data-slider-progress]");
        const slides = track
            ? Array.from(track.children).filter(function (slide) { return slide.matches("[data-slider-slide]"); })
            : [];
        if (!track || !slides.length) return;

        const controller = new AbortController();
        const signal = controller.signal;
        const motionPreference = window.matchMedia("(prefers-reduced-motion: reduce)");
        const autoplayDelay = Number.parseInt(carousel.dataset.sliderAutoplay, 10);
        const loop = carousel.dataset.sliderLoop === "true" && slides.length > 1;
        const slideCount = slides.length;
        const clones = [];
        let physicalSlides = slides.slice();
        let activeIndex = 0;
        let activePhysicalIndex = loop ? 1 : 0;
        let isAnimating = false;
        let pendingReset = false;
        let transitionTimer = null;
        let autoplayTimer = null;
        let pointerStart = null;
        let userPaused = false;
        const pauseReasons = new Set();

        const createClone = function (slide, logicalIndex) {
            const clone = slide.cloneNode(true);
            clone.dataset.sliderClone = "true";
            clone.dataset.sliderIndex = String(logicalIndex);
            clone.setAttribute("aria-hidden", "true");
            clone.inert = true;
            clones.push(clone);
            return clone;
        };

        if (loop) {
            track.insertBefore(createClone(slides[slideCount - 1], slideCount - 1), slides[0]);
            track.appendChild(createClone(slides[0], 0));
            physicalSlides = Array.from(track.children);
        }

        physicalSlides.forEach(function (slide, index) {
            slide.style.flexBasis = (100 / physicalSlides.length) + "%";
            slide.dataset.sliderIndex = slide.dataset.sliderIndex || String(loop
                ? (index - 1 + slideCount) % slideCount
                : index);
        });
        track.style.width = (physicalSlides.length * 100) + "%";
        slides.forEach(function (slide, index) {
            slide.setAttribute("aria-roledescription", "slide");
            slide.setAttribute("aria-label", "Slide " + (index + 1) + " of " + slideCount);
        });
        carousel.classList.add("is-enhanced");
        if (controls) controls.hidden = false;

        const dotButtons = [];
        if (dotsContainer) {
            slides.forEach(function (slide, index) {
                const heading = slide.querySelector("h1, h2, h3");
                const dot = document.createElement("button");
                dot.type = "button";
                dot.className = "slider__dot";
                dot.setAttribute(
                    "aria-label",
                    "Show slide " + (index + 1) + " of " + slideCount
                        + (heading ? ": " + heading.textContent.trim() : "")
                );
                dot.addEventListener("click", function () { goTo(index); }, { signal: signal });
                dotsContainer.appendChild(dot);
                dotButtons.push(dot);
            });
        }

        const setTrackPosition = function (physicalIndex, animate) {
            track.style.transition = animate && !motionPreference.matches ? "" : "none";
            track.style.transform = "translate3d(-" + (physicalIndex * 100 / physicalSlides.length) + "%, 0, 0)";
        };

        const updateActiveSlide = function (physicalIndex) {
            activePhysicalIndex = physicalIndex;
            physicalSlides.forEach(function (slide, index) {
                const isActive = index === physicalIndex;
                slide.classList.toggle("is-active", isActive);
                slide.setAttribute("aria-hidden", String(!isActive));
                slide.inert = !isActive;
            });
        };

        const updateControls = function () {
            if (previous) previous.disabled = !loop && activeIndex === 0;
            if (next) next.disabled = !loop && activeIndex === slideCount - 1;
            dotButtons.forEach(function (dot, index) {
                if (index === activeIndex) {
                    dot.setAttribute("aria-current", "true");
                    dot.setAttribute("aria-label", "Slide " + (index + 1) + " of " + slideCount + ", current");
                } else {
                    dot.removeAttribute("aria-current");
                    const heading = slides[index].querySelector("h1, h2, h3");
                    dot.setAttribute(
                        "aria-label",
                        "Show slide " + (index + 1) + " of " + slideCount
                            + (heading ? ": " + heading.textContent.trim() : "")
                    );
                }
            });
            if (status) {
                status.textContent = String(activeIndex + 1).padStart(2, "0")
                    + " / " + String(slideCount).padStart(2, "0");
            }
            if (progress) {
                progress.setAttribute("aria-valuenow", String(activeIndex + 1));
                progress.setAttribute("aria-valuetext", "Chapter " + (activeIndex + 1) + " of " + slideCount);
                const fill = progress.querySelector("span");
                if (fill) fill.style.transform = "scaleX(" + ((activeIndex + 1) / slideCount) + ")";
            }
        };

        const finishTransition = function () {
            if (transitionTimer !== null) {
                window.clearTimeout(transitionTimer);
                transitionTimer = null;
            }
            if (pendingReset) {
                const realPosition = activeIndex + (loop ? 1 : 0);
                setTrackPosition(realPosition, false);
                updateActiveSlide(realPosition);
                track.offsetWidth;
                track.style.transition = "";
                pendingReset = false;
            }
            isAnimating = false;
        };

        const goTo = function (requestedIndex) {
            if (isAnimating) return;
            let targetIndex = requestedIndex;
            if (loop) {
                targetIndex = (targetIndex + slideCount) % slideCount;
            } else {
                targetIndex = Math.max(0, Math.min(slideCount - 1, targetIndex));
            }
            if (targetIndex === activeIndex) return;

            const previousIndex = activeIndex;
            const wrapsForward = loop && previousIndex === slideCount - 1 && targetIndex === 0;
            const wrapsBackward = loop && previousIndex === 0 && targetIndex === slideCount - 1;
            const animate = !motionPreference.matches;
            let targetPhysicalIndex = targetIndex + (loop ? 1 : 0);
            pendingReset = false;
            if (animate && wrapsForward) {
                targetPhysicalIndex = physicalSlides.length - 1;
                pendingReset = true;
            } else if (animate && wrapsBackward) {
                targetPhysicalIndex = 0;
                pendingReset = true;
            }

            activeIndex = targetIndex;
            updateActiveSlide(targetPhysicalIndex);
            updateControls();
            setTrackPosition(targetPhysicalIndex, animate);
            if (animate) {
                isAnimating = true;
                transitionTimer = window.setTimeout(finishTransition, 850);
            } else {
                finishTransition();
            }
        };

        const stopAutoplay = function () {
            if (autoplayTimer !== null) {
                window.clearInterval(autoplayTimer);
                autoplayTimer = null;
            }
        };

        const reconcileAutoplay = function () {
            const canPlay = Number.isFinite(autoplayDelay)
                && autoplayDelay > 0
                && !userPaused
                && pauseReasons.size === 0
                && !document.hidden
                && !motionPreference.matches;
            if (!canPlay) {
                stopAutoplay();
            } else if (autoplayTimer === null) {
                autoplayTimer = window.setInterval(function () {
                    goTo(activeIndex + 1);
                }, autoplayDelay);
            }
        };

        const setPauseReason = function (reason, paused) {
            if (paused) pauseReasons.add(reason);
            else pauseReasons.delete(reason);
            reconcileAutoplay();
        };

        if (previous) previous.addEventListener("click", function () { goTo(activeIndex - 1); }, { signal: signal });
        if (next) next.addEventListener("click", function () { goTo(activeIndex + 1); }, { signal: signal });
        if (toggle && Number.isFinite(autoplayDelay) && autoplayDelay > 0) {
            const pauseLabel = toggle.getAttribute("aria-label") || "Pause automatic slide rotation";
            const resumeLabel = pauseLabel.replace(/^Pause/, "Resume");
            toggle.addEventListener("click", function () {
                userPaused = !userPaused;
                toggle.textContent = userPaused ? "Resume" : "Pause";
                toggle.setAttribute("aria-label", userPaused ? resumeLabel : pauseLabel);
                toggle.setAttribute("aria-pressed", String(userPaused));
                reconcileAutoplay();
            }, { signal: signal });
        } else if (toggle) {
            toggle.hidden = true;
        }

        carousel.addEventListener("mouseenter", function () { setPauseReason("hover", true); }, { signal: signal });
        carousel.addEventListener("mouseleave", function () { setPauseReason("hover", false); }, { signal: signal });
        carousel.addEventListener("focusin", function () { setPauseReason("focus", true); }, { signal: signal });
        carousel.addEventListener("focusout", function (event) {
            if (!carousel.contains(event.relatedTarget)) setPauseReason("focus", false);
        }, { signal: signal });
        carousel.addEventListener("keydown", function (event) {
            if (event.target.closest("input, textarea, select, [contenteditable='true']")) return;
            if (event.key === "ArrowRight") {
                event.preventDefault();
                goTo(activeIndex + 1);
            } else if (event.key === "ArrowLeft") {
                event.preventDefault();
                goTo(activeIndex - 1);
            } else if (event.key === "Home") {
                event.preventDefault();
                goTo(0);
            } else if (event.key === "End") {
                event.preventDefault();
                goTo(slideCount - 1);
            }
        }, { signal: signal });

        const startSwipe = function (event) {
            if (event.target.closest("button, a")) return;
            if (event.pointerType === "mouse" && event.button !== 0) return;
            pointerStart = { x: event.clientX, y: event.clientY };
            setPauseReason("pointer", true);
        };
        const endSwipe = function (event) {
            if (!pointerStart) return;
            const deltaX = event.clientX - pointerStart.x;
            const deltaY = event.clientY - pointerStart.y;
            pointerStart = null;
            if (event.type === "pointerup" && Math.abs(deltaX) > 48 && Math.abs(deltaX) > Math.abs(deltaY) * 1.25) {
                goTo(activeIndex + (deltaX < 0 ? 1 : -1));
            }
            setPauseReason("pointer", false);
        };
        const viewport = carousel.querySelector("[data-slider-viewport]");
        if (viewport) viewport.addEventListener("pointerdown", startSwipe, { signal: signal });
        window.addEventListener("pointerup", endSwipe, { signal: signal });
        window.addEventListener("pointercancel", endSwipe, { signal: signal });
        track.addEventListener("transitionend", function (event) {
            if (event.target === track && event.propertyName === "transform") finishTransition();
        }, { signal: signal });
        document.addEventListener("visibilitychange", function () {
            setPauseReason("visibility", document.hidden);
        }, { signal: signal });
        motionPreference.addEventListener("change", function (event) {
            setPauseReason("reduced-motion", event.matches);
            if (!event.matches) track.style.transition = "";
        }, { signal: signal });

        window.addEventListener("pagehide", function () {
            stopAutoplay();
            if (transitionTimer !== null) window.clearTimeout(transitionTimer);
            controller.abort();
        }, { once: true, signal: signal });

        if (document.hidden) pauseReasons.add("visibility");
        if (motionPreference.matches) pauseReasons.add("reduced-motion");
        setTrackPosition(activePhysicalIndex, false);
        updateActiveSlide(activePhysicalIndex);
        updateControls();
        track.offsetWidth;
        track.style.transition = "";
        reconcileAutoplay();
    });

    const articleList = document.querySelector("[data-article-list]");
    if (articleList) {
        const searchInput = document.querySelector("[data-search-input]");
        const categoryFilter = document.querySelector("[data-filter-category]");
        const jurisdictionFilter = document.querySelector("[data-filter-jurisdiction]");
        const sortSelect = document.querySelector("[data-sort-articles]");
        const emptyState = document.querySelector("[data-empty-state]");
        const resultCount = document.querySelector(".article-results-count");
        const cards = Array.from(articleList.querySelectorAll("[data-article-card]"));
        const pageSize = 6;
        let currentPage = 1;
        const query = new URLSearchParams(window.location.search).get("q");
        const sort = new URLSearchParams(window.location.search).get("sort");
        if (searchInput && query) searchInput.value = query;
        if (sortSelect && ["latest", "oldest", "popular"].includes(sort)) sortSelect.value = sort;
        const topic = new URLSearchParams(window.location.search).get("topic");
        const topicNames = {
            "constitutional": "Constitutional Law",
            "human-rights": "Human Rights",
            "criminal": "Criminal Law",
            "civil": "Civil Law",
            "administrative": "Administrative Law",
            "corporate": "Corporate & Commercial",
            "intellectual-property": "Intellectual Property",
            "family": "Family Law",
            "international": "International Law",
            "technology": "Technology & Law",
            "environmental": "Environmental Law",
            "cyber": "Technology & Law"
        };
        if (categoryFilter && topicNames[topic]) categoryFilter.value = topicNames[topic];

        const updateArticles = function () {
            const term = searchInput ? searchInput.value.trim().toLowerCase() : "";
            const category = categoryFilter ? categoryFilter.value.toLowerCase() : "";
            const jurisdiction = jurisdictionFilter ? jurisdictionFilter.value.toLowerCase() : "";
            const matching = [];
            cards.forEach(function (card) {
                const matches = (!term || card.textContent.toLowerCase().includes(term))
                    && (!category || card.dataset.category.toLowerCase() === category)
                    && (!jurisdiction || card.dataset.jurisdiction.toLowerCase() === jurisdiction);
                card.dataset.matchesFilters = String(matches);
                if (matches) matching.push(card);
            });
            if (sortSelect) {
                matching.sort(function (a, b) {
                    if (sortSelect.value === "popular") {
                        return Number(b.dataset.popularity) - Number(a.dataset.popularity);
                    }
                    return sortSelect.value === "oldest"
                        ? a.dataset.date.localeCompare(b.dataset.date)
                        : b.dataset.date.localeCompare(a.dataset.date);
                }).forEach(function (card) { articleList.appendChild(card); });
            }
            const pageCount = Math.max(1, Math.ceil(matching.length / pageSize));
            currentPage = Math.min(currentPage, pageCount);
            cards.forEach(function (card) {
                const matchIndex = matching.indexOf(card);
                card.hidden = matchIndex < 0 || matchIndex < (currentPage - 1) * pageSize || matchIndex >= currentPage * pageSize;
            });
            if (emptyState) emptyState.hidden = matching.length > 0;
            if (resultCount) resultCount.textContent = matching.length + (matching.length === 1 ? " article" : " articles");
            const pageNumber = document.querySelector("[data-page-number]");
            const pageTotal = document.querySelector("[data-page-total]");
            const previous = document.querySelector("[data-page-prev]");
            const next = document.querySelector("[data-page-next]");
            if (pageNumber) pageNumber.textContent = String(currentPage);
            if (pageTotal) pageTotal.textContent = String(pageCount);
            if (previous) previous.disabled = currentPage <= 1;
            if (next) next.disabled = currentPage >= pageCount;
        };
        [searchInput, categoryFilter, jurisdictionFilter, sortSelect].forEach(function (control) {
            if (control) control.addEventListener("input", function () {
                currentPage = 1;
                updateArticles();
            });
            if (control && control.tagName === "SELECT") control.addEventListener("change", function () {
                currentPage = 1;
                updateArticles();
            });
        });
        const previous = document.querySelector("[data-page-prev]");
        const next = document.querySelector("[data-page-next]");
        if (previous) previous.addEventListener("click", function () { currentPage -= 1; updateArticles(); });
        if (next) next.addEventListener("click", function () { currentPage += 1; updateArticles(); });
        const searchForm = document.querySelector("[data-search-form]");
        if (searchForm) searchForm.addEventListener("submit", function (event) {
            event.preventDefault();
            updateArticles();
        });
        const clearButton = document.querySelector("[data-clear-filters]");
        if (clearButton) clearButton.addEventListener("click", function () {
            if (searchInput) searchInput.value = "";
            if (categoryFilter) categoryFilter.value = "";
            if (jurisdictionFilter) jurisdictionFilter.value = "";
            if (sortSelect) sortSelect.value = "latest";
            currentPage = 1;
            updateArticles();
        });
        updateArticles();
    }

    const authorList = document.querySelector("[data-author-list]");
    if (authorList) {
        const search = document.querySelector("[data-author-search]");
        const expertise = document.querySelector("[data-author-expertise]");
        const role = document.querySelector("[data-author-role]");
        const empty = document.querySelector("[data-author-empty]");
        const cards = Array.from(authorList.querySelectorAll("[data-author-card]"));
        const pageSize = 4;
        let currentPage = 1;
        const filterAuthors = function () {
            const term = search ? search.value.trim().toLowerCase() : "";
            const selectedExpertise = expertise ? expertise.value.toLowerCase() : "";
            const selectedRole = role ? role.value.toLowerCase() : "";
            const matching = [];
            cards.forEach(function (card) {
                const visible = (!term || card.textContent.toLowerCase().includes(term))
                    && (!selectedExpertise || card.dataset.expertise.includes(selectedExpertise))
                    && (!selectedRole || card.dataset.role.includes(selectedRole));
                if (visible) matching.push(card);
            });
            const pageCount = Math.max(1, Math.ceil(matching.length / pageSize));
            currentPage = Math.min(currentPage, pageCount);
            cards.forEach(function (card) {
                const index = matching.indexOf(card);
                card.hidden = index < 0 || index < (currentPage - 1) * pageSize || index >= currentPage * pageSize;
            });
            if (empty) empty.hidden = matching.length > 0;
            const pageNumber = document.querySelector("[data-author-page]");
            const pageTotal = document.querySelector("[data-author-total]");
            const previous = document.querySelector("[data-author-prev]");
            const next = document.querySelector("[data-author-next]");
            if (pageNumber) pageNumber.textContent = String(currentPage);
            if (pageTotal) pageTotal.textContent = String(pageCount);
            if (previous) previous.disabled = currentPage <= 1;
            if (next) next.disabled = currentPage >= pageCount;
        };
        [search, expertise, role].forEach(function (control) {
            if (control) {
                control.addEventListener("input", function () { currentPage = 1; filterAuthors(); });
                control.addEventListener("change", function () { currentPage = 1; filterAuthors(); });
            }
        });
        const previous = document.querySelector("[data-author-prev]");
        const next = document.querySelector("[data-author-next]");
        if (previous) previous.addEventListener("click", function () { currentPage -= 1; filterAuthors(); });
        if (next) next.addEventListener("click", function () { currentPage += 1; filterAuthors(); });
        filterAuthors();
    }

    const legalDocument = document.querySelector("[data-legal-document]");
    if (legalDocument) {
        const sections = Array.from(legalDocument.querySelectorAll(".legal-section[id]"));
        const links = Array.from(legalDocument.querySelectorAll(".legal-toc nav a[href^='#']"));
        const toc = legalDocument.querySelector(".legal-toc");
        const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

        links.forEach(function (link) {
            link.addEventListener("click", function () {
                if (toc && window.matchMedia("(max-width: 760px)").matches) toc.open = false;
            });
        });

        if ("IntersectionObserver" in window && !reducedMotion.matches) {
            document.documentElement.classList.add("has-legal-reveal");
            const sectionObserver = new IntersectionObserver(function (entries) {
                entries.forEach(function (entry) {
                    if (entry.isIntersecting) {
                        entry.target.classList.add("is-visible");
                        sectionObserver.unobserve(entry.target);
                    }
                });
            }, { rootMargin: "0px 0px -8% 0px", threshold: 0.06 });
            sections.forEach(function (section) { sectionObserver.observe(section); });
        } else {
            sections.forEach(function (section) { section.classList.add("is-visible"); });
        }

        if ("IntersectionObserver" in window && sections.length && links.length) {
            const activeObserver = new IntersectionObserver(function (entries) {
                const visible = entries.filter(function (entry) { return entry.isIntersecting; });
                if (!visible.length) return;
                visible.sort(function (a, b) { return a.boundingClientRect.top - b.boundingClientRect.top; });
                const activeId = visible[0].target.id;
                links.forEach(function (link) {
                    if (link.hash === "#" + activeId) link.setAttribute("aria-current", "location");
                    else link.removeAttribute("aria-current");
                });
            }, { rootMargin: "-12% 0px -72% 0px", threshold: 0 });
            sections.forEach(function (section) { activeObserver.observe(section); });
        }
    }

    const contactForm = document.querySelector("[data-contact-form]");
    if (contactForm) {
        const fields = Array.from(contactForm.querySelectorAll("[name]"));
        const message = contactForm.querySelector('[name="message"]');
        const counter = contactForm.querySelector("[data-contact-character-count]");
        const submitButton = contactForm.querySelector('button[type="submit"]');
        const submitLabel = contactForm.querySelector("[data-contact-submit-label]");
        const status = contactForm.querySelector("[data-contact-status]");
        const successPanel = document.querySelector("[data-contact-success]");
        const errorPanel = document.querySelector("[data-contact-error]");
        const errorMessage = document.querySelector("[data-contact-error-message]");
        const maxMessageLength = message ? Number(message.maxLength) : 1200;

        const setError = function (field, text) {
            const error = contactForm.querySelector('[data-contact-error-for="' + field.name + '"]');
            field.setAttribute("aria-invalid", String(Boolean(text)));
            if (error) {
                error.textContent = text;
                error.hidden = !text;
            }
        };
        const validate = function (field) {
            const value = field.type === "checkbox" ? field.checked : field.value.trim();
            let text = "";
            if (field.required && !value) {
                text = field.type === "checkbox" ? "Please agree to the Privacy Policy to continue." : "This field is required.";
            } else if (field.type === "email" && value && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) {
                text = "Enter a valid email address.";
            } else if (field.name === "message" && value && value.length < 10) {
                text = "Please enter at least 10 characters.";
            } else if (field.name === "message" && value.length > maxMessageLength) {
                text = "Please keep your message within " + maxMessageLength + " characters.";
            }
            setError(field, text);
            return !text;
        };
        const updateCounter = function () {
            if (message && counter) counter.textContent = message.value.length + " / " + maxMessageLength;
        };

        fields.forEach(function (field) {
            field.addEventListener("blur", function () { validate(field); });
            field.addEventListener(field.type === "checkbox" || field.tagName === "SELECT" ? "change" : "input", function () {
                if (field.getAttribute("aria-invalid") === "true") validate(field);
                if (field === message) updateCounter();
            });
        });
        if (message) message.addEventListener("input", updateCounter);
        updateCounter();

        contactForm.addEventListener("submit", function (event) {
            event.preventDefault();
            if (errorPanel) errorPanel.hidden = true;
            if (successPanel) successPanel.hidden = true;
            const invalidFields = fields.filter(function (field) { return !validate(field); });
            if (invalidFields.length) {
                invalidFields[0].focus();
                return;
            }

            if (submitButton) submitButton.disabled = true;
            if (submitLabel) submitLabel.textContent = "Preparing…";
            contactForm.setAttribute("aria-busy", "true");
            if (status) status.textContent = "Preparing your message in this browser…";

            window.setTimeout(function () {
                contactForm.removeAttribute("aria-busy");
                if (submitButton) submitButton.disabled = false;
                if (submitLabel) submitLabel.textContent = "Prepare Message";
                if (!navigator.onLine) {
                    if (errorMessage) errorMessage.textContent = "Your browser appears to be offline. Reconnect and try again. Nothing has been sent.";
                    if (errorPanel) errorPanel.hidden = false;
                    if (status) status.textContent = "Could not prepare your message.";
                    return;
                }
                contactForm.hidden = true;
                if (successPanel) successPanel.hidden = false;
                if (status) status.textContent = "";
                if (successPanel) successPanel.querySelector("h3").focus({ preventScroll: true });
            }, 550);
        });

        const retryButton = document.querySelector("[data-contact-retry]");
        if (retryButton) retryButton.addEventListener("click", function () {
            if (errorPanel) errorPanel.hidden = true;
            if (status) status.textContent = "";
            const firstField = contactForm.querySelector("input");
            if (firstField) firstField.focus();
        });

        const restartButton = document.querySelector("[data-contact-restart]");
        if (restartButton) restartButton.addEventListener("click", function () {
            contactForm.reset();
            fields.forEach(function (field) { setError(field, ""); });
            updateCounter();
            contactForm.hidden = false;
            if (successPanel) successPanel.hidden = true;
            const firstField = contactForm.querySelector("input");
            if (firstField) firstField.focus();
        });
    }

    const topicSearch = document.querySelector("[data-topic-search]");
    if (topicSearch) {
        topicSearch.addEventListener("input", function () {
            const term = topicSearch.value.trim().toLowerCase();
            document.querySelectorAll("[data-topic-card]").forEach(function (card) {
                card.hidden = term && !card.dataset.name.includes(term);
            });
        });
    }

    document.querySelectorAll(".alert__close").forEach(function (button) {
        button.addEventListener("click", function () {
            const alert = button.closest(".alert");
            if (alert) alert.remove();
        });
    });

    document.querySelectorAll(".toast__close").forEach(function (button) {
        button.addEventListener("click", function () {
            const toast = button.closest(".toast");
            if (toast) toast.remove();
        });
    });
});

async function apiRequest(url, options = {}) {
    const response = await fetch(url, options);
    if (!response.ok) {
        throw new Error("Request failed with status " + response.status);
    }
    return response;
}

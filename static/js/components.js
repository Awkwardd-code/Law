function toggleDropdown(trigger, menu) {
    const dropdown = trigger.closest(".dropdown");
    if (!dropdown) return;

    const isOpen = dropdown.classList.contains("is-open");
    document.querySelectorAll(".dropdown.is-open").forEach(function (item) {
        item.classList.remove("is-open");
        const toggle = item.querySelector(".dropdown-toggle");
        if (toggle) toggle.setAttribute("aria-expanded", "false");
    });

    if (!isOpen) {
        dropdown.classList.add("is-open");
        trigger.setAttribute("aria-expanded", "true");
    } else {
        dropdown.classList.remove("is-open");
        trigger.setAttribute("aria-expanded", "false");
    }

    if (menu) {
        menu.classList.toggle("is-open", !isOpen);
    }
}

function initSearch() {
    const searchInputs = document.querySelectorAll("input[type='search']");

    searchInputs.forEach(function (input) {
        input.addEventListener("input", function () {
            const value = input.value.trim().toLowerCase();
            const rows = document.querySelectorAll(".data-table tbody tr");

            rows.forEach(function (row) {
                const text = row.textContent.toLowerCase();
                row.style.display = text.includes(value) ? "" : "none";
            });
        });
    });
}

document.addEventListener("DOMContentLoaded", function () {
    document.querySelectorAll(".dropdown-toggle").forEach(function (trigger) {
        trigger.addEventListener("click", function (event) {
            event.stopPropagation();
            const menu = trigger.parentElement.querySelector(".dropdown-menu");
            toggleDropdown(trigger, menu);
        });
    });

    const topicNavToggles = Array.from(document.querySelectorAll("[data-topic-nav-toggle]"));
    const hoverCloseTimers = new WeakMap();
    const clearHoverClose = function (toggle) {
        const timer = hoverCloseTimers.get(toggle);
        if (timer) window.clearTimeout(timer);
        hoverCloseTimers.delete(toggle);
    };
    const closeTopicMenus = function (except) {
        topicNavToggles.forEach(function (toggle) {
            const root = toggle.parentElement;
            if (root === except) return;
            clearHoverClose(toggle);
            root.classList.remove("is-open");
            toggle.setAttribute("aria-expanded", "false");
        });
    };
    const setTopicMenuOpen = function (toggle, isOpen) {
        const root = toggle.parentElement;
        clearHoverClose(toggle);
        if (isOpen) closeTopicMenus(root);
        root.classList.toggle("is-open", isOpen);
        toggle.setAttribute("aria-expanded", String(isOpen));
    };
    const canHover = window.matchMedia("(hover: hover) and (pointer: fine)").matches;

    topicNavToggles.forEach(function (toggle) {
        const root = toggle.parentElement;
        if (root.classList.contains("topics-nav")) {
            root.addEventListener("pointerenter", function () {
                if (!canHover) return;
                root.classList.remove("is-dismissed");
                setTopicMenuOpen(toggle, true);
            });
            root.addEventListener("pointerleave", function () {
                if (!canHover) return;
                const timer = window.setTimeout(function () {
                    if (root.matches(":hover") || root.contains(document.activeElement)) return;
                    root.classList.remove("is-dismissed");
                    setTopicMenuOpen(toggle, false);
                }, 150);
                hoverCloseTimers.set(toggle, timer);
            });
            root.addEventListener("focusin", function () {
                if (!root.classList.contains("is-dismissed")) setTopicMenuOpen(toggle, true);
            });
            root.addEventListener("focusout", function (event) {
                if (root.contains(event.relatedTarget) || root.matches(":hover")) return;
                root.classList.remove("is-dismissed");
                setTopicMenuOpen(toggle, false);
            });
        }
        toggle.addEventListener("click", function () {
            if (canHover && root.classList.contains("topics-nav") && root.classList.contains("is-open")) return;
            root.classList.remove("is-dismissed");
            const shouldOpen = !root.classList.contains("is-open");
            setTopicMenuOpen(toggle, shouldOpen);
        });
    });

    document.addEventListener("click", function (event) {
        if (!event.target.closest(".dropdown")) {
            document.querySelectorAll(".dropdown.is-open").forEach(function (dropdown) {
                dropdown.classList.remove("is-open");
                const toggle = dropdown.querySelector(".dropdown-toggle");
                if (toggle) toggle.setAttribute("aria-expanded", "false");
            });
        }
        if (!event.target.closest(".topics-nav, .mobile-topics")) closeTopicMenus();
    });

    document.addEventListener("keydown", function (event) {
        if (event.key !== "Escape") return;
        const openToggle = topicNavToggles.find(function (toggle) {
            return toggle.parentElement.classList.contains("is-open");
        });
        if (openToggle) {
            if (openToggle.parentElement.classList.contains("topics-nav")) {
                openToggle.parentElement.classList.add("is-dismissed");
            }
            closeTopicMenus();
            openToggle.focus();
        }
    });

    initSearch();
});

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

    document.addEventListener("click", function (event) {
        if (!event.target.closest(".dropdown")) {
            document.querySelectorAll(".dropdown.is-open").forEach(function (dropdown) {
                dropdown.classList.remove("is-open");
                const toggle = dropdown.querySelector(".dropdown-toggle");
                if (toggle) toggle.setAttribute("aria-expanded", "false");
            });
        }
    });

    initSearch();
});

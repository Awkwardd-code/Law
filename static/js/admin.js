(function () {
    "use strict";

    const iconPaths = {
        grid: '<rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/>',
        article: '<path d="M6 3.75h8l4 4v12.5A1.75 1.75 0 0 1 16.25 22h-10A1.75 1.75 0 0 1 4.5 20.25V5.5A1.75 1.75 0 0 1 6.25 3.75Z"/><path d="M14 4v4h4M8 12h8M8 16h8"/>',
        inbox: '<path d="M4 4.75h16A1.75 1.75 0 0 1 21.75 6.5v11A1.75 1.75 0 0 1 20 19.25H4A1.75 1.75 0 0 1 2.25 17.5v-11A1.75 1.75 0 0 1 4 4.75Z"/><path d="M3 13h5l1.5 2h5L16 13h5"/>',
        tag: '<path d="M20.5 13.5 13 21l-10-10V3h8l9.5 9.5a.7.7 0 0 1 0 1Z"/><circle cx="7.5" cy="7.5" r="1"/>',
        star: '<path d="m12 3 2.75 5.58 6.16.9-4.45 4.33 1.05 6.13L12 17.05l-5.51 2.9 1.05-6.14L3.1 9.48l6.16-.9L12 3Z"/>',
        author: '<circle cx="12" cy="8" r="3.25"/><path d="M5.5 20c.4-3.1 2.7-5 6.5-5s6.1 1.9 6.5 5"/>',
        users: '<path d="M16 20v-1.6c0-2-1.6-3.4-4-3.4H7c-2.4 0-4 1.4-4 3.4V20"/><circle cx="9.5" cy="8" r="3"/><path d="M17 11a3 3 0 1 0-1.1-5.8M18 15h.8c1.9 0 3.2 1.2 3.2 3v1"/>',
        shield: '<path d="M12 3 20 6v5.5c0 4.8-3.2 8-8 9.5-4.8-1.5-8-4.7-8-9.5V6l8-3Z"/><path d="m8.5 11.8 2.2 2.2 4.8-5"/>',
        message: '<path d="M4.5 4.75h15A1.75 1.75 0 0 1 21.25 6.5v9A1.75 1.75 0 0 1 19.5 17.25h-9l-5.75 3v-13A1.75 1.75 0 0 1 6.5 4.75Z"/><path d="M8 9h8M8 13h5"/>',
        mail: '<rect x="2.75" y="4.75" width="18.5" height="14.5" rx="2"/><path d="m4 6 8 6 8-6"/>',
        megaphone: '<path d="m3 11 15-6v14L3 13v-2Z"/><path d="m7 14 2 6h4l-2.2-4.7M18 9.5h2.5a2.5 2.5 0 0 1 0 5H18"/>',
        chart: '<path d="M3.5 20V4M3.5 20h17"/><path d="m6.5 15 4-4 3 2 6-7"/>',
        key: '<circle cx="8" cy="15.5" r="4.25"/><path d="m11 12.5 8-8 2 2-2 2 1.5 1.5-2 2L17 10.5l-3 3"/>',
        clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3.5 2"/>',
        settings: '<path d="M12 8.25a3.75 3.75 0 1 0 0 7.5 3.75 3.75 0 0 0 0-7.5Z"/><path d="m19.4 13.5 1.1.8-1.8 3.1-1.3-.5a7.7 7.7 0 0 1-1.4.8l-.2 1.4h-3.6l-.2-1.4a7.7 7.7 0 0 1-1.4-.8l-1.3.5-1.8-3.1 1.1-.8a7 7 0 0 1 0-1.6l-1.1-.8 1.8-3.1 1.3.5a7.7 7.7 0 0 1 1.4-.8l.2-1.4h3.6l.2 1.4a7.7 7.7 0 0 1 1.4.8l1.3-.5 1.8 3.1-1.1.8a7 7 0 0 1 0 1.6Z"/>',
        help: '<circle cx="12" cy="12" r="9"/><path d="M9.6 9a2.5 2.5 0 1 1 4.5 1.5c-.9 1-2.1 1.2-2.1 2.7M12 16.8h.01"/>',
        search: '<circle cx="10.8" cy="10.8" r="6.8"/><path d="m16 16 4.5 4.5"/>',
        bell: '<path d="M18 9a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9M10 21h4"/>',
        menu: '<path d="M4 6h16M4 12h16M4 18h16"/>',
        chevron: '<path d="m9 18 6-6-6-6"/>',
        plus: '<path d="M12 5v14M5 12h14"/>',
        eye: '<path d="M2.5 12s3.2-6 9.5-6 9.5 6 9.5 6-3.2 6-9.5 6-9.5-6-9.5-6Z"/><circle cx="12" cy="12" r="2.5"/>',
        repeat: '<path d="m17 2 4 4-4 4M3 11V9a3 3 0 0 1 3-3h15M7 22l-4-4 4-4M21 13v2a3 3 0 0 1-3 3H3"/>',
        arrowUp: '<path d="m6 14 6-6 6 6"/>',
        arrowDown: '<path d="m6 10 6 6 6-6"/>',
        more: '<circle cx="5" cy="12" r="1"/><circle cx="12" cy="12" r="1"/><circle cx="19" cy="12" r="1"/>',
        check: '<path d="m5 12 4 4L19 6"/>',
        download: '<path d="M12 3v12m-5-5 5 5 5-5M4 20h16"/>',
        send: '<path d="m21 3-7.5 18-3.8-7.7L2 9.5 21 3Z"/><path d="M9.7 13.3 21 3"/>',
        calendar: '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M7 3v4M17 3v4M3 10h18"/>',
        close: '<path d="m6 6 12 12M18 6 6 18"/>'
    };

    const STORAGE_KEY = "anweshon.admin.preview.v1";
    const arrayKeys = ["articles", "topics", "authors", "members", "reports", "messages", "campaigns", "announcements", "featured", "roles", "audit"];
    let state;
    let canPersist = true;
    let toastTimer;
    let activeFilters = {};
    let analyticsRange = "30 days";

    function icon(name) {
        const path = iconPaths[name] || iconPaths.grid;
        return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + path + "</svg>";
    }

    function escapeHtml(value) {
        return String(value == null ? "" : value).replace(/[&<>"']/g, function (char) {
            return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[char];
        });
    }

    function clone(value) {
        return JSON.parse(JSON.stringify(value));
    }

    function freshState() {
        const result = clone(window.ANWESHON_ADMIN_DATA);
        const formatDate = function (offset, direction) {
            const date = new Date();
            date.setDate(date.getDate() + (direction === "future" ? offset : -offset));
            if (direction !== "future" && offset === 0) return "Today";
            if (direction !== "future" && offset === 1) return "Yesterday";
            return new Intl.DateTimeFormat("en-US", { month: "short", day: "numeric", year: "numeric" }).format(date);
        };
        result.articles.forEach(function (article, index) {
            article.date = article.status === "Scheduled" ? formatDate(index + 2, "future") : formatDate(index * 2, "past");
        });
        result.members.forEach(function (member, index) { member.joined = formatDate(index * 2, "past"); });
        result.campaigns.forEach(function (campaign, index) {
            campaign.sent = campaign.status === "Scheduled" ? formatDate(index + 2, "future") : formatDate(index * 7 + 1, "past");
        });
        result.announcements.forEach(function (announcement, index) {
            announcement.date = announcement.status === "Scheduled" ? formatDate(index + 2, "future") : formatDate(index * 3, "past");
        });
        result.profile = { name: "Sadia Ahmed", email: "sadia.ahmed@example.test", title: "Workspace administrator" };
        result.settings = {
            editorialDigest: true,
            moderationAlerts: true,
            weeklyReport: false,
            publicAuthorProfiles: true,
            commentNotifications: true,
            newsletterOptIn: false
        };
        return result;
    }

    function isValidSavedState(saved) {
        return Boolean(saved && saved.version === 1 && saved.data &&
            arrayKeys.every(function (key) { return Array.isArray(saved.data[key]); }) &&
            saved.data.profile && typeof saved.data.profile.name === "string" &&
            saved.data.settings && typeof saved.data.settings === "object");
    }

    function loadState() {
        const initial = freshState();
        try {
            const raw = window.sessionStorage.getItem(STORAGE_KEY);
            if (!raw) return initial;
            const saved = JSON.parse(raw);
            if (!isValidSavedState(saved)) {
                canPersist = false;
                console.error("Admin preview state has an unsupported or invalid format; using fresh sample data for this page.");
                return initial;
            }
            const imageCollections = ["articles", "authors", "members", "messages"];
            const defaultImages = {};
            imageCollections.forEach(function (key) {
                defaultImages[key] = {};
                initial[key].forEach(function (item) { defaultImages[key][item.id] = item.image; });
            });
            arrayKeys.forEach(function (key) { initial[key] = saved.data[key]; });
            imageCollections.forEach(function (key) {
                initial[key].forEach(function (item) {
                    if (!item.image && defaultImages[key][item.id]) item.image = defaultImages[key][item.id];
                });
            });
            initial.profile = saved.data.profile;
            initial.settings = saved.data.settings;
            return initial;
        } catch (error) {
            canPersist = false;
            console.error("Unable to read admin preview state from this browser.", error);
            return initial;
        }
    }

    function persistState() {
        if (!canPersist) return;
        try {
            const data = {};
            arrayKeys.forEach(function (key) { data[key] = state[key]; });
            data.profile = state.profile;
            data.settings = state.settings;
            window.sessionStorage.setItem(STORAGE_KEY, JSON.stringify({ version: 1, data: data }));
        } catch (error) {
            canPersist = false;
            console.error("Unable to save admin preview changes in this browser.", error);
            showToast("Changes remain available for this page, but browser storage is unavailable.", true);
        }
    }

    function showToast(message, isError) {
        const toast = document.querySelector("[data-admin-toast]");
        if (!toast) return;
        window.clearTimeout(toastTimer);
        toast.textContent = message;
        toast.classList.toggle("is-error", Boolean(isError));
        toast.classList.add("is-visible");
        toastTimer = window.setTimeout(function () { toast.classList.remove("is-visible"); }, 2800);
    }

    function id(prefix) {
        return prefix + "-" + Date.now().toString(36) + "-" + Math.random().toString(36).slice(2, 7);
    }

    function statusClass(status) {
        const value = String(status || "").toLowerCase();
        if (value === "in review") return "review";
        if (value === "replied") return "resolved";
        if (value === "invited") return "pending";
        return value.replace(/\s+/g, "-");
    }

    function statusPill(status) {
        return '<span class="admin-status admin-status--' + escapeHtml(statusClass(status)) + '">' + escapeHtml(status) + "</span>";
    }

    function avatar(initials, color, image) {
        const colorClass = ["gold", "blue", "rose"].indexOf(color) >= 0 ? " admin-mini-avatar--" + color : "";
        const validImage = typeof image === "string" && image.indexOf("https://images.unsplash.com/") === 0;
        const content = validImage ? '<img src="' + escapeHtml(image) + '" alt="" loading="lazy" decoding="async">' : escapeHtml(initials || "?");
        return '<span class="admin-mini-avatar' + colorClass + (validImage ? " admin-mini-avatar--photo" : "") + '" aria-hidden="true">' + content + "</span>";
    }

    function button(label, action, idValue, options) {
        const settings = options || {};
        const classes = ["admin-button"];
        if (settings.primary) classes.push("admin-button--primary");
        if (settings.quiet) classes.push("admin-button--quiet");
        if (settings.danger) classes.push("admin-button--danger");
        if (settings.small) classes.push("admin-button--small");
        const idAttr = idValue ? ' data-id="' + escapeHtml(idValue) + '"' : "";
        const iconHtml = settings.icon ? icon(settings.icon) : "";
        return '<button class="' + classes.join(" ") + '" type="button" data-action="' + escapeHtml(action) + '"' + idAttr + '>' + iconHtml + "<span>" + escapeHtml(label) + "</span></button>";
    }

    function actionLink(label, action, idValue) {
        return '<button class="admin-link-button" type="button" data-action="' + escapeHtml(action) + '" data-id="' + escapeHtml(idValue) + '">' + escapeHtml(label) + "</button>";
    }

    function statCards(items) {
        return '<section class="admin-stat-grid" aria-label="Summary metrics">' + items.map(function (item) {
            const tone = item.tone === "amber" ? ' style="background:#fbf2df;color:#a47720"' : "";
            const down = item.change && item.change.charAt(0) === "-" ? " admin-stat-card__change--down" : "";
            return '<article class="admin-stat-card"><div class="admin-stat-card__top"><span class="admin-stat-card__label">' + escapeHtml(item.label) + '</span><span class="admin-stat-card__icon"' + tone + ">" + icon(item.icon) + '</span></div><strong class="admin-stat-card__value">' + escapeHtml(item.value) + '</strong><div class="admin-stat-card__foot"><span class="admin-stat-card__change' + down + '">' + escapeHtml(item.change) + "</span><span>" + escapeHtml(item.note) + "</span></div></article>";
        }).join("") + "</section>";
    }

    function panel(title, body, subtitle, controls, extraClass) {
        return '<section class="admin-panel ' + (extraClass || "") + '"><header class="admin-panel__heading"><div><h2>' + escapeHtml(title) + "</h2>" + (subtitle ? '<p>' + escapeHtml(subtitle) + "</p>" : "") + "</div>" + (controls || "") + '</header><div class="admin-panel__body">' + body + "</div></section>";
    }

    function tablePanel(title, subtitle, headings, rows, options) {
        const settings = options || {};
        const empty = settings.empty || "Nothing to show yet.";
        const tableClass = settings.compact ? "admin-table admin-table--compact" : "admin-table";
        const content = rows.length ? rows.join("") : '<tr><td class="admin-table__empty" colspan="' + headings.length + '">' + escapeHtml(empty) + "</td></tr>";
        return '<section class="admin-panel"><header class="admin-panel__heading"><div><h2>' + escapeHtml(title) + "</h2>" + (subtitle ? '<p>' + escapeHtml(subtitle) + "</p>" : "") + '</div>' + (settings.action || "") + '</header><div class="admin-panel__body admin-panel__body--flush"><div class="admin-table-wrap" role="region" aria-label="Scrollable table: ' + escapeHtml(title) + '" tabindex="0"><table class="' + tableClass + '"><thead><tr>' + headings.map(function (heading) { return "<th>" + escapeHtml(heading) + "</th>"; }).join("") + "</tr></thead><tbody>" + content + "</tbody></table></div></div></section>";
    }

    function filterBar(values, current) {
        return '<div class="admin-filter-bar" role="group" aria-label="Filter list">' + values.map(function (value) {
            const active = current === value.value ? " is-active" : "";
            return '<button type="button" class="admin-filter' + active + '" data-filter="' + escapeHtml(value.value) + '">' + escapeHtml(value.label) + (value.count == null ? "" : " <span>(" + escapeHtml(value.count) + ")</span>") + "</button>";
        }).join("") + "</div>";
    }

    function filterRecords(records, statusKey) {
        const selected = activeFilters[document.querySelector("[data-admin-root]").dataset.page] || "All";
        return selected === "All" ? records : records.filter(function (record) {
            return String(record[statusKey] || "").toLowerCase() === selected.toLowerCase();
        });
    }

    function articleCover(article, extraClass) {
        const allowed = ["green", "blue", "gold", "rose"];
        const cover = allowed.indexOf(article.cover) >= 0 ? article.cover : "green";
        const extra = extraClass ? " " + extraClass : "";
        const image = typeof article.image === "string" && article.image.indexOf("https://images.unsplash.com/") === 0 ?
            article.image : "/static/images/admin-cover-" + cover + ".svg";
        return '<img class="admin-cover admin-cover--' + cover + extra + '" src="' + escapeHtml(image) + '" alt="" loading="lazy" decoding="async">';
    }

    function articleTableRows(records) {
        return records.map(function (article) {
            const author = state.authors.find(function (person) { return person.name === article.author; });
            const authorAvatar = author ? avatar(author.initials, author.color, author.image) : "";
            return '<tr data-status="' + escapeHtml(article.status) + '"><td><div class="admin-table__primary">' + articleCover(article) + '<span><strong>' + escapeHtml(article.title) + '</strong><small>' + escapeHtml(article.category) + '</small></span></div></td><td><div class="admin-table__person">' + authorAvatar + '<span>' + escapeHtml(article.author) + '</span></div></td><td>' + statusPill(article.status) + '</td><td class="admin-table__muted">' + escapeHtml(article.date) + '</td><td class="admin-table__number">' + Number(article.views || 0).toLocaleString() + '</td><td><div class="admin-row-actions">' + actionLink("Preview", "preview-article", article.id) + actionLink("Edit", "edit-article", article.id) + "</div></td></tr>";
        });
    }

    function analyticsChart() {
        const chart = state.analytics;
        const values = chart.values;
        const labels = chart.labels;
        const width = 440;
        const left = 34;
        const right = 424;
        const bottom = 158;
        const top = 24;
        const max = Math.max.apply(null, values) + 10;
        const points = values.map(function (value, index) {
            const x = left + (right - left) * index / Math.max(values.length - 1, 1);
            const y = bottom - (value / max) * (bottom - top);
            return [x, y];
        });
        const line = points.map(function (point, index) { return (index ? "L" : "M") + point[0].toFixed(1) + " " + point[1].toFixed(1); }).join(" ");
        const area = line + " L" + right + " " + bottom + " L" + left + " " + bottom + " Z";
        const grid = [0, 1, 2, 3].map(function (index) {
            const y = top + (bottom - top) * index / 3;
            return '<line class="admin-chart__grid" x1="' + left + '" y1="' + y + '" x2="' + right + '" y2="' + y + '"/>';
        }).join("");
        const pointsHtml = points.map(function (point) { return '<circle class="admin-chart__point" cx="' + point[0].toFixed(1) + '" cy="' + point[1].toFixed(1) + '" r="3.2"/>'; }).join("");
        const labelHtml = labels.map(function (label, index) {
            if (index % 2 !== 0 && index !== labels.length - 1) return "";
            const x = left + (right - left) * index / Math.max(labels.length - 1, 1);
            return '<text class="admin-chart__label" x="' + x.toFixed(1) + '" y="184" text-anchor="middle">' + escapeHtml(label) + "</text>";
        }).join("");
        return '<div class="admin-chart"><div class="admin-chart__summary"><strong>84.6k</strong><span>↗ 16.7% · <span data-range-label>' + escapeHtml(analyticsRange.toLowerCase()) + "</span></span></div><svg viewBox=\"0 0 440 195\" role=\"img\" aria-label=\"Readers increased through the month\"><defs><linearGradient id=\"admin-chart-fill\" x1=\"0\" x2=\"0\" y1=\"0\" y2=\"1\"><stop offset=\"0%\" stop-color=\"#6da77c\" stop-opacity=\".24\"/><stop offset=\"100%\" stop-color=\"#6da77c\" stop-opacity=\"0\"/></linearGradient></defs>" + grid + '<path class="admin-chart__area" d="' + area + '"/><path class="admin-chart__line" d="' + line + '"/>' + pointsHtml + labelHtml + "</svg></div>";
    }

    function dashboardOverview() {
        const recent = state.articles.filter(function (article) { return article.status === "Published"; }).slice(0, 4);
        const actions = [
            ["Write an article", "Start a new editorial draft", "new-article", "article"],
            ["Review submissions", "6 stories need a decision", "go-editorial", "inbox"],
            ["Add a topic", "Organize the library", "new-topic", "tag"],
            ["View messages", "Respond to your community", "go-messages", "message"]
        ];
        const quickLinks = '<div class="admin-quick-grid">' + actions.map(function (item) {
            const tag = item[2].indexOf("go-") === 0 ? "a" : "button";
            const action = item[2].indexOf("go-") === 0 ?
                ' href="' + escapeHtml(document.querySelector("[data-admin-root]").dataset.adminHomeUrl + item[2].slice(3) + "/") + '"' :
                ' type="button" data-action="' + item[2] + '"';
            return "<" + tag + ' class="admin-quick-link"' + action + '><span class="admin-quick-link__icon">' + icon(item[3]) + '</span><span><strong>' + escapeHtml(item[0]) + "</strong><small>" + escapeHtml(item[1]) + "</small></span></" + tag + ">";
        }).join("") + "</div>";
        const queue = '<div class="admin-list">' +
            '<div class="admin-list-item"><div><span class="admin-mini-avatar admin-mini-avatar--gold">6</span><span class="admin-list-item__text"><strong>Submissions to review</strong><small>Oldest waiting 2 days</small></span></div>' + statusPill("Pending") + "</div>" +
            '<div class="admin-list-item"><div><span class="admin-mini-avatar admin-mini-avatar--blue">4</span><span class="admin-list-item__text"><strong>Community reports</strong><small>One needs urgent attention</small></span></div>' + statusPill("Flagged") + "</div>" +
            '<div class="admin-list-item"><div><span class="admin-mini-avatar">2</span><span class="admin-list-item__text"><strong>Reader messages</strong><small>Latest received at 10:42 AM</small></span></div>' + statusPill("Unread") + "</div></div>";
        const recentRows = articleTableRows(recent);
        return statCards(window.ANWESHON_ADMIN_DATA.stats.overview) +
            '<div class="admin-dashboard-grid">' +
            panel("Reader activity", "Readers reached the library throughout the month." + analyticsChart(), "Monthly unique readers", '<select class="admin-select" aria-label="Analytics time period" data-range-select><option>30 days</option><option>7 days</option><option>90 days</option></select>') +
            panel("Needs your attention", queue + '<h3 class="admin-panel-subheading">Quick actions</h3>' + quickLinks, "A short list to keep your publication moving") +
            "</div>" +
            tablePanel("Recently published", "The latest stories in your library", ["Article", "Author", "Status", "Published", "Views", ""], recentRows, { action: '<a class="admin-link-button" href="' + escapeHtml(document.querySelector("[data-admin-root]").dataset.adminHomeUrl + "articles/") + '">All articles</a>' });
    }

    function articlesPage() {
        const records = filterRecords(state.articles, "status");
        const counts = ["All", "Published", "In review", "Draft", "Scheduled"].map(function (status) {
            const count = status === "All" ? state.articles.length : state.articles.filter(function (article) { return article.status === status; }).length;
            return { value: status, label: status, count: count };
        });
        return '<div class="admin-callout">' + icon("help") + '<span><strong>Editorial preview.</strong> These controls update sample data in your browser only; they do not publish or change live content.</span></div>' +
            filterBar(counts, activeFilters.articles || "All") +
            tablePanel("All articles", "Manage publication status and review performance", ["Article", "Author", "Status", "Last updated", "Views", "Actions"], articleTableRows(records), { empty: "No articles match this filter." });
    }

    function editorialPage() {
        const records = state.articles.filter(function (article) { return article.status === "In review"; });
        const cards = records.map(function (article) {
            const author = state.authors.find(function (person) { return person.name === article.author; });
            const initials = article.author.split(/\s+/).map(function (part) { return part.charAt(0); }).slice(0, 2).join("");
            const authorAvatar = avatar(author ? author.initials : initials, author && author.color, author && author.image);
            const specialty = author && author.specialty ? author.specialty : article.category;
            const contributor = '<div class="admin-review-contributor">' + authorAvatar + '<span class="admin-review-contributor__details"><small>Contributor</small><strong>' + escapeHtml(article.author) + '</strong><span>' + escapeHtml(specialty) + '</span></span></div>';
            return '<article class="admin-content-card admin-searchable">' + contributor + '<div class="admin-content-card__top"><span class="admin-status admin-status--review">In review</span><span class="admin-table__muted">' + escapeHtml(article.date) + "</span></div><h3>" + escapeHtml(article.title) + '</h3><p>' + escapeHtml(article.summary) + '</p><div class="admin-content-card__meta"><span>' + escapeHtml(article.category) + '</span></div><div class="admin-form-actions">' + button("Review story", "review-article", article.id, { primary: true, small: true }) + "</div></article>";
        }).join("");
        const content = cards ? '<div class="admin-card-grid admin-card-grid--editorial">' + cards + '</div>' : '<div class="admin-empty">The queue is clear. New submissions will appear here.</div>';
        return '<div class="admin-callout">' + icon("inbox") + '<span><strong>Editorial workflow.</strong> Approvals and revision requests below are prototype interactions; no author is notified.</span></div>' +
            '<div class="admin-stat-grid">' +
            '<article class="admin-stat-card"><span class="admin-stat-card__label">Awaiting first review</span><strong class="admin-stat-card__value">6</strong><div class="admin-stat-card__foot">Target: within 3 days</div></article>' +
            '<article class="admin-stat-card"><span class="admin-stat-card__label">In second review</span><strong class="admin-stat-card__value">4</strong><div class="admin-stat-card__foot">Revised by authors</div></article>' +
            '<article class="admin-stat-card"><span class="admin-stat-card__label">Average review time</span><strong class="admin-stat-card__value">2.4 days</strong><div class="admin-stat-card__foot">This month</div></article>' +
            '<article class="admin-stat-card"><span class="admin-stat-card__label">Published this month</span><strong class="admin-stat-card__value">22</strong><div class="admin-stat-card__foot">Across 8 topics</div></article></div>' +
            panel("Ready for editorial review", content, "Select a story to review or return for revisions.");
    }

    function topicsPage() {
        const rows = state.topics.map(function (topic) {
            return '<tr><td><div class="admin-table__primary"><span class="admin-mini-avatar">#</span><span><strong>' + escapeHtml(topic.name) + '</strong><small>/' + escapeHtml(topic.slug) + "</small></span></div></td><td class=\"admin-table__number\">" + Number(topic.count || 0) + '</td><td>' + statusPill(topic.status) + '</td><td><div class="admin-row-actions">' + actionLink("Edit", "edit-topic", topic.id) + actionLink("Remove", "remove-topic", topic.id) + "</div></td></tr>";
        });
        return '<div class="admin-callout">' + icon("tag") + '<span>Topics help readers discover reliable explainers. Removing a topic here only changes this browser preview.</span></div>' +
            tablePanel("Topic library", state.topics.length + " topics currently organize your legal publishing", ["Topic", "Articles", "Status", "Actions"], rows, { empty: "No topics have been added." });
    }

    function authorsPage() {
        const rows = state.authors.map(function (author) {
            return '<tr><td><div class="admin-table__person">' + avatar(author.initials, author.color, author.image) + '<span><strong>' + escapeHtml(author.name) + '</strong><br><small class="admin-table__muted">' + escapeHtml(author.email) + "</small></span></div></td><td>" + escapeHtml(author.specialty) + '</td><td class="admin-table__number">' + Number(author.articles || 0) + '</td><td>' + statusPill(author.status) + '</td><td><div class="admin-row-actions">' + actionLink("View", "view-author", author.id) + actionLink(author.status === "Active" ? "Pause" : "Activate", "toggle-author", author.id) + "</div></td></tr>";
        });
        return '<div class="admin-callout">' + icon("author") + '<span>Contributor records and invitations are illustrative. No email invitations are sent from this preview.</span></div>' +
            tablePanel("Contributor directory", state.authors.length + " writers in your editorial community", ["Author", "Focus areas", "Published", "Access", "Actions"], rows);
    }

    function membersPage() {
        const rows = state.members.map(function (member) {
            return '<tr><td><div class="admin-table__person">' + avatar(member.initials, member.color, member.image) + '<span><strong>' + escapeHtml(member.name) + '</strong><br><small class="admin-table__muted">' + escapeHtml(member.email) + "</small></span></div></td><td>" + escapeHtml(member.joined) + '</td><td class="admin-table__number">' + Number(member.contributions || 0) + '</td><td>' + statusPill(member.status) + '</td><td><div class="admin-row-actions">' + actionLink("View", "view-member", member.id) + actionLink(member.status === "Active" ? "Suspend" : "Restore", "toggle-member", member.id) + "</div></td></tr>";
        });
        return '<div class="admin-callout">' + icon("users") + '<span>Member actions in this demo do not affect real accounts or access to the site.</span></div>' +
            tablePanel("Community members", "A sample view of recently active members", ["Member", "Joined", "Contributions", "Status", "Actions"], rows);
    }

    function communityPage() {
        const selected = activeFilters.community || "All";
        const records = selected === "All" ? state.reports : state.reports.filter(function (report) { return report.status === selected; });
        const filters = ["All", "Flagged", "Pending", "Resolved"].map(function (value) {
            return { value: value, label: value, count: value === "All" ? state.reports.length : state.reports.filter(function (item) { return item.status === value; }).length };
        });
        const rows = records.map(function (report) {
            const member = state.members.find(function (person) { return person.name === report.author; });
            const memberAvatar = member ? avatar(member.initials, member.color, member.image) : "";
            return '<tr><td><div class="admin-table__primary"><span class="admin-mini-avatar admin-mini-avatar--rose">' + escapeHtml(report.type.slice(0, 1)) + '</span><span><strong>' + escapeHtml(report.title) + '</strong><small>' + escapeHtml(report.reason) + "</small></span></div></td><td><div class=\"admin-table__person\">" + memberAvatar + '<span>' + escapeHtml(report.author) + '</span></div></td><td>' + escapeHtml(report.type) + '</td><td>' + statusPill(report.status) + '</td><td class="admin-table__muted">' + escapeHtml(report.date) + '</td><td><div class="admin-row-actions">' + actionLink("Review", "review-report", report.id) + "</div></td></tr>";
        });
        return '<div class="admin-callout">' + icon("shield") + '<span><strong>Community care.</strong> Review reports with context. Demo moderation changes are local and do not remove real content.</span></div>' +
            filterBar(filters, selected) +
            tablePanel("Reported content", "Reports raised by the community or automated checks", ["Content", "Member", "Type", "Status", "Received", "Actions"], rows, { empty: "No reports in this view." });
    }

    function messagesPage() {
        const selected = activeFilters.messages || "All";
        const records = selected === "All" ? state.messages : state.messages.filter(function (message) { return message.status === selected; });
        const filters = ["All", "Unread", "Replied"].map(function (value) {
            return { value: value, label: value, count: value === "All" ? state.messages.length : state.messages.filter(function (item) { return item.status === value; }).length };
        });
        const body = records.length ? records.map(function (message) {
            return '<article class="admin-message admin-searchable">' + avatar(message.initials, message.color, message.image) + '<div class="admin-message__body"><strong>' + escapeHtml(message.subject) + " · " + escapeHtml(message.name) + '</strong><p>' + escapeHtml(message.preview) + '</p><small>' + escapeHtml(message.email) + " · " + escapeHtml(message.date) + "</small></div>" + button(message.status === "Unread" ? "Open" : "View", "open-message", message.id, { small: true }) + "</article>";
        }).join("") : '<div class="admin-empty">No messages match this filter.</div>';
        return '<div class="admin-callout">' + icon("message") + '<span>This inbox contains sample reader messages. Replies are not emailed or delivered to a live account.</span></div>' +
            filterBar(filters, selected) + panel("Reader inbox", body, "Questions, corrections, and partnership notes");
    }

    function newsletterPage() {
        const rows = state.campaigns.map(function (campaign) {
            return '<tr><td><div class="admin-table__primary"><span class="admin-mini-avatar">' + icon("mail") + '</span><span><strong>' + escapeHtml(campaign.title) + '</strong><small>' + escapeHtml(campaign.audience) + "</small></span></div></td><td>" + escapeHtml(campaign.sent) + '</td><td>' + statusPill(campaign.status) + '</td><td class="admin-table__number">' + escapeHtml(campaign.openRate) + '</td><td class="admin-table__number">' + escapeHtml(campaign.clicks) + '</td><td><div class="admin-row-actions">' + (campaign.status === "Scheduled" ? actionLink("Mark sent", "send-campaign", campaign.id) : actionLink("Preview", "preview-campaign", campaign.id)) + "</div></td></tr>";
        });
        const side = '<div class="admin-stack"><div class="admin-list-item"><div class="admin-list-item__text"><strong>Subscriber growth</strong><small>+538 new readers this month</small></div><span class="admin-status admin-status--active">Growing</span></div><div class="admin-progress"><div class="admin-progress__meta"><span>Open rate</span><strong>42.6%</strong></div><div class="admin-progress__track"><span style="width:42.6%"></span></div></div><div class="admin-progress"><div class="admin-progress__meta"><span>Click-through rate</span><strong>8.3%</strong></div><div class="admin-progress__track"><span style="width:34%"></span></div></div><p class="admin-table__muted">A thoughtful, consistent digest helps readers return to trusted legal explainers.</p></div>';
        return statCards(window.ANWESHON_ADMIN_DATA.stats.newsletter) +
            '<div class="admin-two-column">' + tablePanel("Recent campaigns", "A preview of recent newsletter activity", ["Campaign", "Send date", "Status", "Opens", "Clicks", "Actions"], rows) + panel("Audience overview", side, "Subscriber engagement at a glance") + "</div>";
    }

    function announcementsPage() {
        const rows = state.announcements.map(function (item) {
            return '<tr><td><div class="admin-table__primary"><span class="admin-mini-avatar admin-mini-avatar--gold">' + icon("megaphone") + '</span><span><strong>' + escapeHtml(item.title) + '</strong><small>' + escapeHtml(item.audience) + "</small></span></div></td><td>" + escapeHtml(item.date) + '</td><td>' + statusPill(item.status) + '</td><td><div class="admin-row-actions">' + actionLink(item.status === "Scheduled" ? "Publish now" : "Preview", item.status === "Scheduled" ? "toggle-announcement" : "preview-announcement", item.id) + actionLink("Edit", "edit-announcement", item.id) + "</div></td></tr>";
        });
        return '<div class="admin-callout">' + icon("megaphone") + '<span>Announcements in this preview are sample content only; publishing does not notify members.</span></div>' +
            tablePanel("Community announcements", "Keep authors and readers informed about what is happening", ["Announcement", "Date", "Status", "Actions"], rows);
    }

    function featuredPage() {
        const selected = state.featured.map(function (featureId) { return state.articles.find(function (article) { return article.id === featureId; }); }).filter(Boolean);
        const rows = selected.map(function (article, index) {
            return '<div class="admin-feature-row"><span class="admin-feature-row__rank">' + (index + 1) + '</span>' + articleCover(article, "admin-feature-row__cover") + '<span class="admin-feature-row__info"><strong>' + escapeHtml(article.title) + '</strong><small>' + escapeHtml(article.category) + " · By " + escapeHtml(article.author) + '</small></span><span class="admin-feature-row__controls"><button type="button" aria-label="Move up" data-action="move-feature-up" data-id="' + escapeHtml(article.id) + '">' + icon("arrowUp") + '</button><button type="button" aria-label="Move down" data-action="move-feature-down" data-id="' + escapeHtml(article.id) + '">' + icon("arrowDown") + '</button><button type="button" aria-label="Remove from featured" data-action="remove-feature" data-id="' + escapeHtml(article.id) + '">' + icon("close") + "</button></span></div>";
        }).join("");
        const available = state.articles.filter(function (article) { return article.status === "Published" && state.featured.indexOf(article.id) === -1; });
        const availableRows = available.slice(0, 5).map(function (article) {
            return '<tr><td><div class="admin-table__primary">' + articleCover(article) + '<span><strong>' + escapeHtml(article.title) + '</strong><small>' + escapeHtml(article.category) + "</small></span></div></td><td>" + statusPill(article.status) + '</td><td><div class="admin-row-actions">' + actionLink("Feature", "add-feature", article.id) + "</div></td></tr>";
        });
        return '<div class="admin-callout">' + icon("star") + '<span>Choose up to five pieces to spotlight. Ordering and selection are saved only in this browser preview.</span></div>' +
            '<div class="admin-two-column">' +
            panel("Homepage feature order", '<div class="admin-feature-list">' + (rows || '<div class="admin-empty">No featured articles yet.</div>') + "</div>", "Drag-free controls keep this list keyboard accessible.", '<span class="admin-inline-meta">Up to 5 stories</span>') +
            tablePanel("Available articles", "Published pieces not currently featured", ["Article", "Status", "Actions"], availableRows, { empty: "Every published article is already featured.", compact: true }) +
            "</div>";
    }

    function analyticsPage() {
        const rows = articleTableRows(state.articles.filter(function (article) { return article.status === "Published"; }).sort(function (a, b) { return b.views - a.views; }).slice(0, 5));
        const bars = state.analytics.categories.map(function (category) {
            return '<div class="admin-progress"><div class="admin-progress__meta"><span>' + escapeHtml(category.name) + '</span><strong>' + category.value + '%</strong></div><div class="admin-progress__track"><span style="width:' + category.value + '%"></span></div></div>';
        }).join("");
        const chartPanel = panel("Reader activity", '<div class="admin-chart__summary"><strong>84,620</strong><span>↗ 16.7% vs previous period</span></div>' + analyticsChart(), "Unique readers by day", '<select class="admin-select" aria-label="Analytics time period" data-range-select><option>30 days</option><option>7 days</option><option>90 days</option></select>');
        return statCards(window.ANWESHON_ADMIN_DATA.stats.analytics) +
            '<div class="admin-dashboard-grid">' + chartPanel + panel("Most-read topics", bars, "Share of article reads this month") + "</div>" +
            tablePanel("Top articles", "Ranked by sample article reads", ["Article", "Author", "Status", "Published", "Views", "Actions"], rows);
    }

    function profilePage() {
        const profile = state.profile;
        const body = '<form data-dialog-form data-form-action="save-profile"><div class="admin-form-grid">' +
            '<div class="admin-field"><label for="profile-name">Full name</label><input id="profile-name" name="name" placeholder="Enter your full name" required value="' + escapeHtml(profile.name) + '"></div>' +
            '<div class="admin-field"><label for="profile-title">Role title</label><input id="profile-title" name="title" placeholder="Enter your role title" required value="' + escapeHtml(profile.title) + '"></div>' +
            '<div class="admin-field admin-field--wide"><label for="profile-email">Email address</label><input id="profile-email" name="email" type="email" placeholder="you@example.com" required value="' + escapeHtml(profile.email) + '"></div>' +
            '<div class="admin-field admin-field--wide"><span class="admin-form-help">Profile changes are a local preview; they do not update a user account.</span></div></div></form>';
        const profileForm = body.replace('<form data-dialog-form data-form-action="save-profile">', '<form data-inline-form data-form-action="save-profile">').replace('</form>', '<div class="admin-form-actions"><button class="admin-button admin-button--primary" type="submit">Save profile</button></div></form>');
        const activity = '<div class="admin-timeline">' + state.audit.slice(0, 3).map(function (item) {
            return '<div class="admin-timeline__item"><span class="admin-timeline__dot"></span><div class="admin-timeline__body"><strong>' + escapeHtml(item.actor) + " " + escapeHtml(item.action) + '</strong><p>' + escapeHtml(item.target) + '</p><small>' + escapeHtml(item.time) + "</small></div></div>";
        }).join("") + "</div>";
        return '<div class="admin-two-column">' + panel("Administrator profile", profileForm, "A sample workspace identity") + panel("Recent activity", activity, "Your recent preview actions") + "</div>";
    }

    function rolesPage() {
        const rows = state.roles.map(function (role) {
            const cells = ["overview", "articles", "community", "settings"].map(function (permission) {
                const checked = role[permission] === true || role[permission] === "own";
                const label = role[permission] === "own" ? "Own" : (checked ? "Yes" : "No");
                return '<td><span class="admin-status admin-status--' + (checked ? "active" : "draft") + '">' + label + "</span></td>";
            }).join("");
            return "<tr><td><strong>" + escapeHtml(role.name) + "</strong></td>" + cells + '<td><div class="admin-row-actions">' + actionLink("Edit", "edit-role", role.id || role.name) + "</div></td></tr>";
        });
        const matrix = tablePanel("Role access matrix", "An illustrative overview; no permissions are enforced by this prototype", ["Role", "Overview", "Articles", "Community", "Settings", "Actions"], rows, { compact: true, empty: "No roles available." });
        return '<div class="admin-callout">' + icon("key") + '<span><strong>Permission preview only.</strong> Role changes here do not grant, revoke, or validate access anywhere in the application.</span></div>' +
            '<div class="admin-two-column">' + matrix + panel("Access principles", '<div class="admin-list"><div class="admin-list-item"><div class="admin-list-item__text"><strong>Least privilege</strong><small>Only grant the access needed for a role.</small></div></div><div class="admin-list-item"><div class="admin-list-item__text"><strong>Editorial separation</strong><small>Authors draft; editors make publishing decisions.</small></div></div><div class="admin-list-item"><div class="admin-list-item__text"><strong>Accountability</strong><small>Keep a clear record of changes to access.</small></div></div></div>') + "</div>";
    }

    function auditPage() {
        const content = '<div class="admin-timeline">' + state.audit.map(function (item) {
            return '<div class="admin-timeline__item"><span class="admin-timeline__dot"></span><div class="admin-timeline__body"><strong>' + escapeHtml(item.actor) + " " + escapeHtml(item.action) + '</strong><p>' + escapeHtml(item.target) + '</p><small>' + escapeHtml(item.time) + "</small></div></div>";
        }).join("") + "</div>";
        return '<div class="admin-callout">' + icon("clock") + '<span>Activity shown here is a sample log of this workspace preview. It is not a production audit record.</span></div>' +
            '<div class="admin-two-column">' + panel("Workspace activity", content, "Recent editorial and community actions", '<span class="admin-inline-meta">Sample records</span>') + panel("Audit log guidance", '<div class="admin-list"><div class="admin-list-item"><div class="admin-list-item__text"><strong>Record consequential changes</strong><small>Capture actor, action, target, and timestamp.</small></div></div><div class="admin-list-item"><div class="admin-list-item__text"><strong>Keep records append-only</strong><small>Preserve reliable history for the team.</small></div></div><div class="admin-list-item"><div class="admin-list-item__text"><strong>Respect member privacy</strong><small>Include only information needed for accountability.</small></div></div></div>') + "</div>";
    }

    function settingRow(label, description, key) {
        const checked = state.settings[key] ? "true" : "false";
        return '<div class="admin-setting-row"><span class="admin-setting-row__text"><strong>' + escapeHtml(label) + '</strong><small>' + escapeHtml(description) + '</small></span><button class="admin-switch" type="button" role="switch" aria-checked="' + checked + '" aria-label="' + escapeHtml(label) + '" data-action="toggle-setting" data-setting="' + escapeHtml(key) + '"></button></div>';
    }

    function settingsPage() {
        const body = '<div class="admin-setting-row"><span class="admin-setting-row__text"><strong>Publication name</strong><small>Shown across your editorial workspace.</small></span><span class="admin-status admin-status--active">Law Anweshon</span></div>' +
            settingRow("Editorial digest", "A weekly summary of the editorial queue.", "editorialDigest") +
            settingRow("Moderation alerts", "Notify workspace admins about new reports.", "moderationAlerts") +
            settingRow("Weekly analytics report", "A concise readership summary for your team.", "weeklyReport") +
            settingRow("Public author profiles", "Allow contributors to display their public profile.", "publicAuthorProfiles") +
            settingRow("Comment notifications", "Receive updates on article conversations.", "commentNotifications") +
            '<div class="admin-form-actions"><button class="admin-button admin-button--primary" type="button" data-action="save-settings">Save preferences</button></div>';
        const policy = '<div class="admin-list"><div class="admin-list-item"><div class="admin-list-item__text"><strong>Editorial review required</strong><small>New contributions enter the review queue.</small></div>' + statusPill("Active") + "</div>" +
            '<div class="admin-list-item"><div class="admin-list-item__text"><strong>Community guidelines</strong><small>Clear, accessible expectations for members.</small></div>' + actionLink("Review", "go-help", "") + "</div></div>";
        return '<div class="admin-callout">' + icon("settings") + '<span>These controls are a visual prototype. Preferences do not alter site behavior or account settings.</span></div>' +
            '<div class="admin-two-column">' + panel("Workspace preferences", body, "Choose what the admin team sees in this sample workspace") + panel("Editorial standards", policy, "Current publication practices") + "</div>";
    }

    function helpPage() {
        const faq = '<details class="admin-faq"><summary>How does the editorial review flow work?</summary><p>Submissions begin in the editorial queue. Editors can review, request revisions, and approve a piece for publication. In this preview, each action only updates sample data.</p></details>' +
            '<details class="admin-faq"><summary>Can I invite a new author from this dashboard?</summary><p>The author directory includes an invitation preview. It does not send an email or create a live account.</p></details>' +
            '<details class="admin-faq"><summary>How should community reports be handled?</summary><p>Review the reported content and context, apply the community guidelines consistently, and record the reason for the decision.</p></details>' +
            '<details class="admin-faq"><summary>Are analytics connected to live traffic?</summary><p>No. All figures in this workspace are illustrative mock data and are not connected to production analytics.</p></details>';
        const contact = '<div class="admin-list"><div class="admin-list-item"><div class="admin-list-item__text"><strong>Editorial operations</strong><small>Guidance on submissions and publication.</small></div><span class="admin-status admin-status--active">Available</span></div><div class="admin-list-item"><div class="admin-list-item__text"><strong>Community support</strong><small>Help with moderation and member care.</small></div><span class="admin-status admin-status--active">Available</span></div></div>';
        return '<div class="admin-two-column">' + panel("Frequently asked questions", faq, "Practical notes for the Law Anweshon admin team") + panel("Need a hand?", contact + '<div class="admin-form-actions">' + button("Compose a message", "go-messages", "", { primary: true }) + "</div>", "This is a demo contact panel; it does not send a support request.") + "</div>";
    }

    function pageActions(page) {
        const actions = {
            overview: button("New article", "new-article", "", { primary: true, icon: "plus" }),
            articles: button("New article", "new-article", "", { primary: true, icon: "plus" }),
            editorial: button("View articles", "go-articles", "", { icon: "article" }),
            topics: button("Add topic", "new-topic", "", { primary: true, icon: "plus" }),
            authors: button("Invite author", "new-author", "", { primary: true, icon: "plus" }),
            members: button("Add member", "new-member", "", { primary: true, icon: "plus" }),
            messages: button("Compose", "compose-message", "", { primary: true, icon: "plus" }),
            newsletter: button("New campaign", "new-campaign", "", { primary: true, icon: "plus" }),
            announcements: button("Create announcement", "new-announcement", "", { primary: true, icon: "plus" }),
            featured: button("Add feature", "choose-feature", "", { primary: true, icon: "plus" }),
            analytics: button("Export report", "export-analytics", "", { icon: "download" }),
            audit: button("Export activity", "export-audit", "", { icon: "download" }),
            roles: button("Add role", "new-role", "", { primary: true, icon: "plus" })
        };
        return actions[page] || "";
    }

    function render() {
        const root = document.querySelector("[data-admin-root]");
        if (!root) return;
        const app = root.querySelector("[data-admin-app]");
        const actions = root.querySelector("[data-admin-page-actions]");
        const page = root.dataset.page;
        const renderers = {
            overview: dashboardOverview,
            articles: articlesPage,
            editorial: editorialPage,
            topics: topicsPage,
            authors: authorsPage,
            members: membersPage,
            community: communityPage,
            messages: messagesPage,
            newsletter: newsletterPage,
            announcements: announcementsPage,
            featured: featuredPage,
            analytics: analyticsPage,
            profile: profilePage,
            roles: rolesPage,
            audit: auditPage,
            settings: settingsPage,
            help: helpPage
        };
        if (!renderers[page]) {
            app.innerHTML = '<div class="admin-empty">This section is not available in the preview.</div>';
            app.setAttribute("aria-busy", "false");
            return;
        }
        actions.innerHTML = pageActions(page);
        app.innerHTML = renderers[page]();
        app.setAttribute("aria-busy", "false");
        app.querySelectorAll("[data-range-select]").forEach(function (select) { select.value = analyticsRange; });
        applySearch();
        updateProfileHeader();
    }

    function applySearch() {
        const input = document.querySelector("[data-admin-search]");
        const clearButton = document.querySelector("[data-admin-search-clear]");
        const status = document.querySelector("[data-admin-search-status]");
        if (!input) return;
        const query = input.value.trim().toLowerCase();
        if (clearButton) clearButton.hidden = !query;
        const items = Array.from(document.querySelectorAll(".admin-table tbody tr, .admin-searchable"));
        let matchCount = 0;
        items.forEach(function (item) {
            const isMatch = !query || item.textContent.toLowerCase().indexOf(query) >= 0;
            item.hidden = !isMatch;
            if (isMatch) matchCount++;
        });
        if (status) status.textContent = query ? (matchCount + " matching results") : "";
    }

    function updateProfileHeader() {
        const name = document.querySelector("[data-admin-profile-name]");
        const avatarEl = document.querySelector("[data-admin-profile-avatar]");
        if (name) name.textContent = state.profile.name;
        if (avatarEl) avatarEl.textContent = state.profile.name.split(/\s+/).map(function (part) { return part.charAt(0); }).slice(0, 2).join("").toUpperCase();
    }

    function openModal(title, subtitle, body, submitLabel, formAction) {
        const oldDialog = document.querySelector(".admin-dialog");
        if (oldDialog) oldDialog.remove();
        const dialog = document.createElement("dialog");
        dialog.className = "admin-dialog";
        dialog.innerHTML = `<form data-dialog-form${formAction ? ' data-form-action="' + escapeHtml(formAction) + '"' : ""}>
            <header class="admin-dialog__header"><div><h2>${escapeHtml(title)}</h2>${subtitle ? "<p>" + escapeHtml(subtitle) + "</p>" : ""}</div>
                <button class="admin-dialog__close" type="button" aria-label="Close dialog" data-close-dialog>&times;</button>
            </header>
            <div class="admin-dialog__body">${body}</div>
            ${submitLabel ? '<footer class="admin-dialog__footer"><button class="admin-button" type="button" data-close-dialog>Cancel</button><button class="admin-button admin-button--primary" type="submit">' + escapeHtml(submitLabel) + "</button></footer>" : ""}
        </form>`;
        document.body.appendChild(dialog);
        dialog.addEventListener("click", function (event) {
            if (event.target === dialog) dialog.close();
        });
        dialog.addEventListener("close", function () { dialog.remove(); });
        if (submitLabel) {
            dialog.querySelector("[data-dialog-form]").addEventListener("submit", function (event) {
                event.preventDefault();
                if (handleForm(formAction, new FormData(event.currentTarget))) {
                    dialog.close();
                    render();
                }
            });
        }
        dialog.showModal();
        const firstInput = dialog.querySelector("input, select, textarea");
        if (firstInput) firstInput.focus();
        return dialog;
    }

    function field(label, name, type, value, required, extra) {
        const idValue = "admin-field-" + name;
        const inputType = type || "text";
        const requiredAttr = required ? " required" : "";
        const extraAttr = extra || "";
        const placeholderAttr = inputType === "date" || extraAttr.indexOf("placeholder=") !== -1
            ? ""
            : ' placeholder="' + escapeHtml(inputType === "email" ? "you@example.com" : "Enter " + label.toLowerCase()) + '"';
        return '<div class="admin-field"><label for="' + escapeHtml(idValue) + '">' + escapeHtml(label) + '</label><input id="' + escapeHtml(idValue) + '" name="' + escapeHtml(name) + '" type="' + escapeHtml(inputType) + '"' + placeholderAttr + ' value="' + escapeHtml(value || "") + '"' + requiredAttr + extraAttr + "></div>";
    }

    function selectField(label, name, options, selected) {
        return '<div class="admin-field"><label for="admin-field-' + escapeHtml(name) + '">' + escapeHtml(label) + '</label><select id="admin-field-' + escapeHtml(name) + '" name="' + escapeHtml(name) + '">' + options.map(function (option) {
            return '<option value="' + escapeHtml(option.value) + '"' + (option.value === selected ? " selected" : "") + ">" + escapeHtml(option.label) + "</option>";
        }).join("") + "</select></div>";
    }

    function openArticleForm(article) {
        const editing = Boolean(article);
        const authors = state.authors.filter(function (author) { return author.status !== "Suspended"; }).map(function (author) { return { value: author.name, label: author.name }; });
        const topics = state.topics.map(function (topic) { return { value: topic.name, label: topic.name }; });
        const body = '<div class="admin-form-grid">' +
            field("Article title", "title", "text", article ? article.title : "", true, ' maxlength="120" placeholder="A clear, reader-friendly title"') +
            field("URL slug", "slug", "text", article ? article.slug : "", false, ' placeholder="Generated from the title if blank"') +
            field("Author", "author", "text", article ? article.author : (authors[0] ? authors[0].value : ""), true, ' list="admin-author-options"') +
            '<datalist id="admin-author-options">' + authors.map(function (author) { return '<option value="' + escapeHtml(author.value) + '">'; }).join("") + "</datalist>" +
            selectField("Topic", "category", topics.length ? topics : [{ value: "General", label: "General" }], article ? article.category : (topics[0] ? topics[0].value : "General")) +
            selectField("Workflow status", "status", [{ value: "Draft", label: "Draft" }, { value: "In review", label: "In review" }, { value: "Scheduled", label: "Scheduled" }, { value: "Published", label: "Published" }], article ? article.status : "Draft") +
            '<div class="admin-field admin-field--wide"><label for="admin-field-summary">Short summary</label><textarea id="admin-field-summary" name="summary" maxlength="240" placeholder="A short introduction for readers">' + escapeHtml(article ? article.summary : "") + '</textarea></div>' +
            '<div class="admin-field admin-field--wide"><label for="admin-field-content">Article draft</label><textarea id="admin-field-content" name="content" placeholder="Write the article content...">' + escapeHtml(article ? article.content : "") + "</textarea></div></div>" +
            '<p class="admin-form-help">This creates or updates a local sample record. It does not publish an article.</p>';
        openModal(editing ? "Edit article" : "Create article", "Draft an editorial item in the browser preview.", body, editing ? "Save changes" : "Create draft", editing ? "edit-article:" + article.id : "new-article");
    }

    function openTopicForm(topic) {
        const body = '<div class="admin-form-grid">' + field("Topic name", "name", "text", topic ? topic.name : "", true, ' maxlength="60" placeholder="e.g. Digital rights"') + field("Slug", "slug", "text", topic ? topic.slug : "", false, ' placeholder="Created from the topic name if blank"') + "</div>";
        openModal(topic ? "Edit topic" : "Add a topic", "Organize legal explainers so readers can find them.", body, topic ? "Save topic" : "Add topic", topic ? "edit-topic:" + topic.id : "new-topic");
    }

    function openAuthorForm() {
        const body = '<div class="admin-form-grid">' + field("Full name", "name", "text", "", true, ' placeholder="Contributor name"') + field("Email address", "email", "email", "", true, ' placeholder="name@example.test"') + field("Area of focus", "specialty", "text", "", false, ' placeholder="e.g. Human rights"') + "</div><p class=\"admin-form-help\">No invitation email is sent in this demo.</p>";
        openModal("Invite an author", "Add a sample contributor to the directory.", body, "Create invitation", "new-author");
    }

    function openMemberForm() {
        const body = '<div class="admin-form-grid">' + field("Full name", "name", "text", "", true, ' placeholder="Member name"') + field("Email address", "email", "email", "", true, ' placeholder="name@example.test"') + "</div><p class=\"admin-form-help\">This does not create an account or send an invitation.</p>";
        openModal("Add a member", "Create a local sample entry for the community directory.", body, "Add member", "new-member");
    }

    function openCampaignForm() {
        const body = '<div class="admin-form-grid">' + field("Campaign name", "title", "text", "", true, ' placeholder="Monthly legal reading list"') + selectField("Audience", "audience", [{ value: "All subscribers", label: "All subscribers" }, { value: "Authors", label: "Authors" }, { value: "Human rights readers", label: "Human rights readers" }, { value: "Technology & law readers", label: "Technology & law readers" }], "All subscribers") + field("Schedule date", "sent", "date", "", false) + "</div><p class=\"admin-form-help\">Creating a campaign does not send an email.</p>";
        openModal("Create newsletter campaign", "Plan a sample message for your readers.", body, "Save campaign", "new-campaign");
    }

    function openAnnouncementForm(item) {
        const body = '<div class="admin-form-grid">' + field("Announcement", "title", "text", item ? item.title : "", true, ' placeholder="What should the community know?"') + selectField("Audience", "audience", [{ value: "All members", label: "All members" }, { value: "Authors", label: "Authors" }, { value: "Readers interested in environment", label: "Readers interested in environment" }], item ? item.audience : "All members") + field("Publish date", "date", "date", "", false) + selectField("Status", "status", [{ value: "Draft", label: "Draft" }, { value: "Scheduled", label: "Scheduled" }, { value: "Published", label: "Published" }], item ? item.status : "Draft") + "</div><p class=\"admin-form-help\">This announcement remains a sample record in this browser.</p>";
        openModal(item ? "Edit announcement" : "Create announcement", "Share an update with a selected audience.", body, item ? "Save changes" : "Save announcement", item ? "edit-announcement:" + item.id : "new-announcement");
    }

    function openRoleForm(role) {
        const access = role && role.community ? "community" : (role && role.articles ? "editor" : "reader");
        const body = '<div class="admin-form-grid">' + field("Role name", "name", "text", role ? role.name : "", true, ' placeholder="e.g. Copy editor"') + selectField("Starting access", "access", [{ value: "editor", label: "Editorial access" }, { value: "community", label: "Community moderation" }, { value: "reader", label: "Read-only overview" }], access) + "</div><p class=\"admin-form-help\">This role is illustrative and will not enforce permissions.</p>";
        openModal(role ? "Edit role" : "Add a role", "Update the sample role access matrix.", body, role ? "Save role" : "Add role", role ? "edit-role:" + (role.id || role.name) : "new-role");
    }

    function openMessage(message) {
        if (!message) return;
        const body = '<div class="admin-message">' + avatar(message.initials, message.color, message.image) + '<div class="admin-message__body"><strong>' + escapeHtml(message.subject) + '</strong><p>' + escapeHtml(message.preview) + '</p><small>' + escapeHtml(message.name) + " · " + escapeHtml(message.email) + "</small></div></div>" +
            '<div class="admin-field"><label for="message-reply">Reply (preview only)</label><textarea id="message-reply" name="reply" placeholder="Write a thoughtful response..."></textarea></div>';
        openModal(message.subject, "This reply will not be sent.", body, "Save reply", "reply-message:" + message.id);
    }

    function openReview(article) {
        if (!article) return;
        const body = '<div class="admin-callout">' + icon("inbox") + '<span>Editorial decision preview only. Nothing is sent to the author.</span></div><div class="admin-content-card">' + articleCover(article, "admin-content-card__image") + '<div class="admin-content-card__top">' + statusPill(article.status) + "<span>" + escapeHtml(article.category) + '</span></div><h3>' + escapeHtml(article.title) + '</h3><p>' + escapeHtml(article.summary || "No summary has been added.") + '</p><div class="admin-content-card__meta"><span>By ' + escapeHtml(article.author) + '</span><span>·</span><span>' + escapeHtml(article.date) + '</span></div><div class="admin-article-content">' + escapeHtml(article.content || "No long-form draft content has been added.") + "</div></div>" +
            '<div class="admin-form-actions"><button class="admin-button" type="button" data-action="request-revisions" data-id="' + escapeHtml(article.id) + '">Request revisions</button><button class="admin-button admin-button--primary" type="button" data-action="approve-article" data-id="' + escapeHtml(article.id) + '">' + icon("check") + "<span>Approve article</span></button></div>";
        openModal("Editorial review", "Review the sample submission and choose a next step.", body, "", "");
    }

    function openReport(report) {
        if (!report) return;
        const member = state.members.find(function (person) { return person.name === report.author; });
        const memberAvatar = member ? avatar(member.initials, member.color, member.image) : "";
        const body = '<div class="admin-callout">' + icon("shield") + '<span>Moderation decisions in this demo are not applied to live community content.</span></div><div class="admin-content-card"><div class="admin-content-card__top">' + statusPill(report.status) + "<span>" + escapeHtml(report.type) + '</span></div><h3>' + escapeHtml(report.title) + '</h3><p>' + escapeHtml(report.reason) + '</p><div class="admin-content-card__meta"><span class="admin-person-inline">' + memberAvatar + '<span>Reported member: ' + escapeHtml(report.author) + '</span></span><span>·</span><span>' + escapeHtml(report.date) + "</span></div></div>" +
            '<div class="admin-form-actions"><button class="admin-button" type="button" data-action="hide-report" data-id="' + escapeHtml(report.id) + '">Hide in preview</button><button class="admin-button admin-button--primary" type="button" data-action="resolve-report" data-id="' + escapeHtml(report.id) + '">Mark resolved</button></div>';
        openModal("Moderation review", "Consider the report and the context provided.", body, "", "");
    }

    function openArticlePreview(article) {
        if (!article) return;
        const body = '<div class="admin-content-card">' + articleCover(article, "admin-content-card__image") + '<div class="admin-content-card__top">' + statusPill(article.status) + "<span>" + escapeHtml(article.category) + '</span></div><h3>' + escapeHtml(article.title) + '</h3><p>' + escapeHtml(article.summary || "No summary has been added.") + '</p><div class="admin-content-card__meta"><span>By ' + escapeHtml(article.author) + '</span><span>·</span><span>' + Number(article.views || 0).toLocaleString() + " reads</span></div><div class=\"admin-article-content\">" + escapeHtml(article.content || "No article draft has been added.") + "</div></div>";
        openModal("Article preview", "A sample editorial record; full article content is not connected.", body, "", "");
    }

    function openPerson(person, type) {
        if (!person) return;
        const body = '<div class="admin-content-card"><div class="admin-person-preview">' + avatar(person.initials, person.color, person.image) + '<div><strong>' + escapeHtml(person.name) + '</strong><small>' + escapeHtml(person.email) + '</small></div></div><div class="admin-content-card__top">' + statusPill(person.status) + "<span>" + escapeHtml(type) + '</span></div><p>' + escapeHtml(person.specialty || (person.contributions + " community contributions")) + '</p></div>';
        openModal(type + " profile", "A sample directory record.", body, "", "");
    }

    function handleForm(action, formData) {
        const values = {};
        formData.forEach(function (value, key) { values[key] = String(value).trim(); });
        if (action === "new-article" || action.indexOf("edit-article:") === 0) {
            let article = action.indexOf("edit-article:") === 0 ? state.articles.find(function (item) { return item.id === action.split(":")[1]; }) : null;
            if (!article) {
                article = { id: id("art"), views: 0, date: document.querySelector("[data-admin-root]").dataset.today, cover: "green" };
                state.articles.unshift(article);
            }
            article.title = values.title || "Untitled article";
            article.slug = values.slug || article.title.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
            article.author = values.author || "Guest author";
            article.category = values.category || "General";
            article.status = values.status || "Draft";
            article.summary = values.summary || "";
            article.content = values.content || "";
            recordAudit(article.status.toLowerCase() === "published" ? "updated a sample article" : "saved a sample article", article.title);
            persistState();
            showToast("Sample article saved in this browser.");
            return true;
        }
        if (action === "new-topic" || action.indexOf("edit-topic:") === 0) {
            const topic = action.indexOf("edit-topic:") === 0 ? state.topics.find(function (item) { return item.id === action.split(":")[1]; }) : null;
            const name = values.name;
            if (!name) return false;
            const slug = values.slug || name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
            if (topic) {
                topic.name = name;
                topic.slug = slug;
            } else {
                state.topics.unshift({ id: id("topic"), name: name, slug: slug, count: 0, status: "Active" });
            }
            recordAudit(topic ? "updated a topic" : "created a topic", name);
            persistState();
            showToast("Topic saved to the local preview.");
            return true;
        }
        if (action === "new-author") {
            const name = values.name;
            const parts = name.split(/\s+/);
            state.authors.unshift({ id: id("author"), name: name, email: values.email, specialty: values.specialty || "Contributor", articles: 0, status: "Invited", initials: parts.map(function (part) { return part.charAt(0); }).slice(0, 2).join("").toUpperCase(), color: "blue" });
            recordAudit("created an author invitation preview for", name);
            persistState();
            showToast("Author invitation added to the sample directory.");
            return true;
        }
        if (action === "new-member") {
            const parts = values.name.split(/\s+/);
            state.members.unshift({ id: id("member"), name: values.name, email: values.email, joined: document.querySelector("[data-admin-root]").dataset.today, contributions: 0, status: "Active", initials: parts.map(function (part) { return part.charAt(0); }).slice(0, 2).join("").toUpperCase(), color: "green" });
            recordAudit("added a sample community member", values.name);
            persistState();
            showToast("Member added to the local preview.");
            return true;
        }
        if (action === "new-campaign") {
            state.campaigns.unshift({ id: id("campaign"), title: values.title, audience: values.audience, sent: values.sent || "Not scheduled", status: values.sent ? "Scheduled" : "Draft", openRate: "—", clicks: "—" });
            recordAudit("created a newsletter campaign preview", values.title);
            persistState();
            showToast("Campaign saved; no email was sent.");
            return true;
        }
        if (action === "new-announcement" || action.indexOf("edit-announcement:") === 0) {
            const item = action.indexOf("edit-announcement:") === 0 ? state.announcements.find(function (entry) { return entry.id === action.split(":")[1]; }) : null;
            if (item) {
                item.title = values.title;
                item.audience = values.audience;
                item.date = values.date || item.date;
                item.status = values.status || item.status;
            } else {
                state.announcements.unshift({ id: id("announcement"), title: values.title, audience: values.audience, date: values.date || document.querySelector("[data-admin-root]").dataset.today, status: values.status || "Draft" });
            }
            recordAudit(item ? "updated an announcement preview" : "created an announcement preview", values.title);
            persistState();
            showToast("Announcement saved; no members were notified.");
            return true;
        }
        if (action.indexOf("reply-message:") === 0) {
            const messageId = action.split(":")[1];
            const message = state.messages.find(function (item) { return item.id === messageId; });
            if (message) message.status = "Replied";
            recordAudit("saved a reply preview", values.reply ? values.reply.slice(0, 50) : "Reader message");
            persistState();
            showToast("Reply saved locally; it was not sent.");
            return true;
        }
        if (action === "compose-message") {
            recordAudit("saved a message draft preview", values.subject || "New message");
            persistState();
            showToast("Message draft saved locally; it was not sent.");
            return true;
        }
        if (action === "save-profile") {
            state.profile = { name: values.name, email: values.email, title: values.title };
            recordAudit("updated the admin profile preview", state.profile.name);
            persistState();
            showToast("Profile updated in this browser preview.");
            return true;
        }
        if (action === "new-role" || action.indexOf("edit-role:") === 0) {
            const permissions = values.access === "editor" ? { overview: true, articles: true, community: false, settings: false } :
                values.access === "community" ? { overview: true, articles: false, community: true, settings: false } :
                    { overview: true, articles: false, community: false, settings: false };
            const existing = action.indexOf("edit-role:") === 0 ? state.roles.find(function (role) { return role.id === action.split(":")[1] || role.name === action.split(":")[1]; }) : null;
            if (existing) {
                existing.name = values.name;
                Object.assign(existing, permissions);
            } else {
                state.roles.push(Object.assign({ id: id("role"), name: values.name }, permissions));
            }
            recordAudit(existing ? "updated a sample role" : "created a sample role", values.name);
            persistState();
            showToast("Role saved to the local preview.");
            return true;
        }
        return false;
    }

    function recordAudit(action, target) {
        state.audit.unshift({ actor: state.profile.name, action: action, target: target, time: "Just now" });
    }

    function updateRecord(collection, recordId, callback) {
        const record = state[collection].find(function (item) { return item.id === recordId; });
        if (!record) {
            showToast("That sample record is no longer available.", true);
            return;
        }
        callback(record);
        persistState();
        render();
    }

    function downloadCsv(filename, headers, rows) {
        const lines = [headers].concat(rows).map(function (row) {
            return row.map(function (value) { return '"' + String(value == null ? "" : value).replace(/"/g, '""') + '"'; }).join(",");
        });
        const blob = new Blob(["\uFEFF" + lines.join("\r\n")], { type: "text/csv;charset=utf-8" });
        const url = URL.createObjectURL(blob);
        const link = document.createElement("a");
        link.href = url;
        link.download = filename;
        document.body.appendChild(link);
        link.click();
        link.remove();
        window.setTimeout(function () { URL.revokeObjectURL(url); }, 1000);
        showToast("Sample report downloaded.");
    }

    function handleAction(action, recordId) {
        const record = function (collection) { return state[collection].find(function (item) { return item.id === recordId; }); };
        if (action === "new-article") return openArticleForm();
        if (action === "new-topic") return openTopicForm();
        if (action === "new-author") return openAuthorForm();
        if (action === "new-member") return openMemberForm();
        if (action === "new-campaign") return openCampaignForm();
        if (action === "new-announcement") return openAnnouncementForm();
        if (action === "new-role") return openRoleForm();
        if (action === "edit-role") {
            const role = state.roles.find(function (item) { return item.id === recordId || item.name === recordId; });
            if (role) openRoleForm(role);
            return;
        }
        if (action === "choose-feature") {
            const available = state.articles.filter(function (article) { return article.status === "Published" && state.featured.indexOf(article.id) < 0; });
            if (state.featured.length >= 5) {
                showToast("The preview supports up to five featured stories.", true);
                return;
            }
            if (available.length) updateRecord("articles", available[0].id, function (article) {
                state.featured.push(article.id);
                recordAudit("featured a sample article", article.title);
                showToast("Article added to the featured list.");
            });
            else showToast("All sample articles are already featured.");
            return;
        }
        if (action === "compose-message") {
            const body = '<div class="admin-form-grid">' + field("To", "to", "email", "", true, ' placeholder="reader@example.test"') + field("Subject", "subject", "text", "", true) + '<div class="admin-field admin-field--wide"><label for="compose-body">Message</label><textarea id="compose-body" name="body" required placeholder="Write your message..."></textarea></div></div><p class="admin-form-help">This is a compose preview; no email will be sent.</p>';
            openModal("Compose a message", "Prepare a sample response for a reader.", body, "Save draft", "compose-message");
            return;
        }
        if (action === "go-articles" || action === "go-editorial" || action === "go-messages" || action === "go-help") {
            const destination = action.slice(3);
            window.location.href = document.querySelector("[data-admin-root]").dataset.adminHomeUrl + destination + "/";
            return;
        }
        if (action === "preview-article") return openArticlePreview(record("articles"));
        if (action === "review-article") return openReview(record("articles"));
        if (action === "approve-article") {
            updateRecord("articles", recordId, function (article) { article.status = "Published"; article.date = "Just now"; recordAudit("approved a sample article", article.title); showToast("Sample article approved locally."); });
            const dialog = document.querySelector(".admin-dialog");
            if (dialog) dialog.close();
            return;
        }
        if (action === "request-revisions") {
            updateRecord("articles", recordId, function (article) { article.status = "Draft"; recordAudit("requested sample revisions for", article.title); showToast("Revision request saved locally."); });
            const dialog = document.querySelector(".admin-dialog");
            if (dialog) dialog.close();
            return;
        }
        if (action === "edit-article") return openArticleForm(record("articles"));
        if (action === "edit-topic") return openTopicForm(record("topics"));
        if (action === "remove-topic") {
            const topic = record("topics");
            if (topic) updateRecord("topics", recordId, function () { state.topics = state.topics.filter(function (item) { return item.id !== recordId; }); recordAudit("removed a topic from the preview", topic.name); showToast("Topic removed from this preview."); });
            return;
        }
        if (action === "toggle-author") return updateRecord("authors", recordId, function (author) { author.status = author.status === "Active" ? "Suspended" : "Active"; recordAudit("changed author preview status", author.name); showToast("Author status updated locally."); });
        if (action === "view-author") return openPerson(record("authors"), "Author");
        if (action === "toggle-member") return updateRecord("members", recordId, function (member) { member.status = member.status === "Active" ? "Suspended" : "Active"; recordAudit("changed member preview status", member.name); showToast("Member status updated locally."); });
        if (action === "view-member") return openPerson(record("members"), "Member");
        if (action === "review-report") return openReport(record("reports"));
        if (action === "resolve-report") {
            updateRecord("reports", recordId, function (report) { report.status = "Resolved"; recordAudit("resolved a sample community report", report.title); showToast("Report marked resolved in this preview."); });
            const dialog = document.querySelector(".admin-dialog");
            if (dialog) dialog.close();
            return;
        }
        if (action === "hide-report") {
            updateRecord("reports", recordId, function (report) { report.status = "Resolved"; recordAudit("hid sample content in the preview", report.title); showToast("Content hidden in this preview."); });
            const dialog = document.querySelector(".admin-dialog");
            if (dialog) dialog.close();
            return;
        }
        if (action === "open-message") return openMessage(record("messages"));
        if (action === "send-campaign") return updateRecord("campaigns", recordId, function (campaign) { campaign.status = "Sent"; campaign.sent = "Just now"; recordAudit("marked a sample newsletter as sent", campaign.title); showToast("Campaign marked sent in this preview; no email was sent."); });
        if (action === "preview-campaign") {
            const campaign = record("campaigns");
            if (campaign) openModal("Campaign preview", "Sample newsletter campaign.", '<div class="admin-content-card"><h3>' + escapeHtml(campaign.title) + '</h3><p>Audience: ' + escapeHtml(campaign.audience) + '</p><div class="admin-content-card__meta"><span>Status: ' + escapeHtml(campaign.status) + "</span></div></div>", "", "");
            return;
        }
        if (action === "toggle-announcement") return updateRecord("announcements", recordId, function (item) { item.status = item.status === "Published" ? "Scheduled" : "Published"; recordAudit("changed announcement preview status", item.title); showToast("Announcement status changed locally."); });
        if (action === "preview-announcement") {
            const item = record("announcements");
            if (item) openModal("Announcement preview", "Sample announcement; no member notifications are sent.", '<div class="admin-content-card"><div class="admin-content-card__top">' + statusPill(item.status) + "<span>" + escapeHtml(item.audience) + '</span></div><h3>' + escapeHtml(item.title) + '</h3><div class="admin-content-card__meta"><span>' + escapeHtml(item.date) + "</span></div></div>", "", "");
            return;
        }
        if (action === "edit-announcement") return openAnnouncementForm(record("announcements"));
        if (action === "add-feature") {
            if (state.featured.length >= 5) {
                showToast("The preview supports up to five featured stories.", true);
                return;
            }
            return updateRecord("articles", recordId, function (article) { state.featured.push(article.id); recordAudit("featured a sample article", article.title); showToast("Article added to the featured list."); });
        }
        if (action === "remove-feature") return updateRecord("articles", recordId, function (article) { state.featured = state.featured.filter(function (item) { return item !== article.id; }); recordAudit("removed a sample featured article", article.title); showToast("Article removed from featured content."); });
        if (action === "move-feature-up" || action === "move-feature-down") {
            const index = state.featured.indexOf(recordId);
            const next = action === "move-feature-up" ? index - 1 : index + 1;
            if (index >= 0 && next >= 0 && next < state.featured.length) {
                const current = state.featured[index];
                state.featured[index] = state.featured[next];
                state.featured[next] = current;
                persistState();
                render();
            }
            return;
        }
        if (action === "export-analytics") return downloadCsv("anweshon-sample-analytics.csv", ["Article", "Author", "Topic", "Status", "Views"], state.articles.map(function (item) { return [item.title, item.author, item.category, item.status, item.views]; }));
        if (action === "export-audit") return downloadCsv("anweshon-sample-activity.csv", ["Actor", "Action", "Target", "Time"], state.audit.map(function (item) { return [item.actor, item.action, item.target, item.time]; }));
        if (action === "save-settings") {
            recordAudit("saved workspace preview preferences", "Settings");
            persistState();
            showToast("Preferences saved in this browser preview.");
            return;
        }
        if (action === "new-campaign" || action === "new-announcement") return;
    }

    function initialize() {
        const root = document.querySelector("[data-admin-root]");
        document.querySelectorAll("[data-icon]").forEach(function (element) {
            if (!element.firstChild) element.innerHTML = icon(element.dataset.icon);
        });
        if (!root || !window.ANWESHON_ADMIN_DATA) return;
        state = loadState();
        render();

        const searchForm = document.querySelector("[data-admin-search-form]");
        const searchInput = document.querySelector("[data-admin-search]");
        const searchClear = document.querySelector("[data-admin-search-clear]");
        const mobileSearch = document.querySelector("[data-admin-search-toggle]");

        if (searchForm) searchForm.addEventListener("submit", function (event) { event.preventDefault(); applySearch(); });
        if (searchInput) searchInput.addEventListener("input", applySearch);
        if (searchClear) searchClear.addEventListener("click", function () {
            searchInput.value = "";
            applySearch();
            searchInput.focus();
        });
        if (mobileSearch) mobileSearch.addEventListener("click", function () {
            searchForm.classList.toggle("is-mobile-open");
            const open = searchForm.classList.contains("is-mobile-open");
            mobileSearch.setAttribute("aria-expanded", open ? "true" : "false");
            if (open) searchInput.focus();
        });

        document.addEventListener("keydown", function (event) {
            const tableScroller = event.target.closest && event.target.closest(".admin-table-wrap");
            if (tableScroller === event.target && tableScroller.scrollWidth > tableScroller.clientWidth) {
                const maxScroll = tableScroller.scrollWidth - tableScroller.clientWidth;
                let nextScroll = null;
                if (event.key === "ArrowRight") nextScroll = Math.min(maxScroll, tableScroller.scrollLeft + 48);
                if (event.key === "ArrowLeft") nextScroll = Math.max(0, tableScroller.scrollLeft - 48);
                if (event.key === "Home") nextScroll = 0;
                if (event.key === "End") nextScroll = maxScroll;
                if (nextScroll !== null) {
                    event.preventDefault();
                    tableScroller.scrollLeft = nextScroll;
                }
            }
            if (event.key === "/" && !event.ctrlKey && !event.metaKey && !event.altKey && !/INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName)) {
                event.preventDefault();
                if (searchForm && window.matchMedia("(max-width: 620px)").matches) searchForm.classList.add("is-mobile-open");
                if (searchInput) searchInput.focus();
            }
            if (event.key === "Escape") {
                if (shell) setSidebarOpen(false);
                if (searchForm) searchForm.classList.remove("is-mobile-open");
                if (mobileSearch) mobileSearch.setAttribute("aria-expanded", "false");
                document.querySelectorAll(".admin-dropdown__menu:not([hidden])").forEach(function (menu) {
                    menu.hidden = true;
                    const trigger = menu.parentElement.querySelector("[data-admin-dropdown-toggle]");
                    if (trigger) {
                        trigger.setAttribute("aria-expanded", "false");
                        trigger.focus();
                    }
                });
            }
        });

        const shell = document.querySelector("[data-admin-shell]");
        const sidebar = document.querySelector(".admin-sidebar");
        const openSidebar = document.querySelector("[data-admin-open]");
        const closeSidebar = document.querySelector("[data-admin-sidebar-close]");
        const collapseSidebar = document.querySelector("[data-admin-collapse]");
        function setSidebarOpen(open) {
            shell.classList.toggle("is-sidebar-open", open);
            if (openSidebar) openSidebar.setAttribute("aria-expanded", open ? "true" : "false");
            if (open && sidebar) {
                const firstLink = sidebar.querySelector(".admin-nav__link");
                if (firstLink) firstLink.focus();
            }
        }
        if (openSidebar) openSidebar.addEventListener("click", function () {
            if (window.matchMedia("(max-width: 850px)").matches) setSidebarOpen(!shell.classList.contains("is-sidebar-open"));
            else {
                shell.classList.toggle("is-sidebar-collapsed");
                const expanded = !shell.classList.contains("is-sidebar-collapsed");
                openSidebar.setAttribute("aria-label", expanded ? "Collapse navigation" : "Expand navigation");
                openSidebar.setAttribute("aria-expanded", expanded ? "true" : "false");
                if (collapseSidebar) collapseSidebar.setAttribute("aria-expanded", expanded ? "true" : "false");
            }
        });
        if (closeSidebar) closeSidebar.addEventListener("click", function () { setSidebarOpen(false); });
        if (collapseSidebar) collapseSidebar.addEventListener("click", function () {
            shell.classList.toggle("is-sidebar-collapsed");
            const expanded = !shell.classList.contains("is-sidebar-collapsed");
            collapseSidebar.setAttribute("aria-expanded", expanded ? "true" : "false");
            if (openSidebar) openSidebar.setAttribute("aria-expanded", expanded ? "true" : "false");
        });
        if (window.matchMedia("(max-width: 850px)").matches && shell) shell.classList.remove("is-sidebar-collapsed");

        document.querySelectorAll("[data-admin-dropdown-toggle]").forEach(function (trigger) {
            trigger.addEventListener("click", function (event) {
                event.stopPropagation();
                const menu = trigger.parentElement.querySelector(".admin-dropdown__menu");
                const willOpen = menu && menu.hidden;
                document.querySelectorAll(".admin-dropdown__menu").forEach(function (item) { item.hidden = true; });
                document.querySelectorAll("[data-admin-dropdown-toggle]").forEach(function (item) { item.setAttribute("aria-expanded", "false"); });
                if (menu && willOpen) {
                    menu.hidden = false;
                    trigger.setAttribute("aria-expanded", "true");
                }
            });
        });
        document.addEventListener("click", function (event) {
            if (!event.target.closest(".admin-dropdown")) {
                document.querySelectorAll(".admin-dropdown__menu").forEach(function (menu) { menu.hidden = true; });
                document.querySelectorAll("[data-admin-dropdown-toggle]").forEach(function (toggle) { toggle.setAttribute("aria-expanded", "false"); });
            }
        });

        document.addEventListener("click", function (event) {
            const filter = event.target.closest("[data-filter]");
            if (filter) {
                const page = root.dataset.page;
                activeFilters[page] = filter.dataset.filter;
                render();
                return;
            }
            const range = event.target.closest("[data-range]");
            if (range) {
                analyticsRange = range.dataset.range;
                return;
            }
            const toggle = event.target.closest("[data-action='toggle-setting']");
            if (toggle) {
                const key = toggle.dataset.setting;
                if (Object.prototype.hasOwnProperty.call(state.settings, key)) {
                    state.settings[key] = !state.settings[key];
                    toggle.setAttribute("aria-checked", state.settings[key] ? "true" : "false");
                    persistState();
                    showToast("Preference updated in the local preview.");
                }
                return;
            }
            const actionButton = event.target.closest("[data-action]");
            if (!actionButton) return;
            handleAction(actionButton.dataset.action, actionButton.dataset.id || "");
        });

        document.addEventListener("click", function (event) {
            const close = event.target.closest("[data-close-dialog]");
            if (close) {
                const dialog = close.closest("dialog");
                if (dialog) dialog.close();
            }
        });

        document.addEventListener("submit", function (event) {
            const form = event.target.closest("[data-inline-form]");
            if (!form) return;
            event.preventDefault();
            if (handleForm(form.dataset.formAction, new FormData(form))) render();
        });

        document.addEventListener("change", function (event) {
            if (event.target.matches("[data-range-select]")) {
                analyticsRange = event.target.value;
                document.querySelectorAll("[data-range-label]").forEach(function (label) { label.textContent = analyticsRange.toLowerCase(); });
                showToast("Showing the " + analyticsRange.toLowerCase() + " sample view.");
            }
        });
    }

    document.addEventListener("DOMContentLoaded", initialize);
}());

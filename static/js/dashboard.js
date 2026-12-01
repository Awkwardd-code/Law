(function () {
    "use strict";

    const root = document.querySelector("[data-dashboard-root]");
    if (!root || !window.ANWESHON_DASHBOARD_DEMO) return;

    const app = root.querySelector("[data-dashboard-app]");
    const page = root.dataset.page;
    const storeKey = "anweshon.dashboard.demo.v1";
    const demo = window.ANWESHON_DASHBOARD_DEMO;
    const copy = function (value) { return JSON.parse(JSON.stringify(value)); };
    const initialState = function () {
        return {
            profile: copy(demo.profile),
            articles: copy(demo.articles),
            drafts: copy(demo.drafts),
            bookmarks: copy(demo.bookmarks),
            followedAuthors: demo.authors.filter(function (item) { return item.followed; }).map(function (item) { return item.id; }),
            followedTopics: demo.topics.filter(function (item) { return item.followed; }).map(function (item) { return item.id; }),
            history: copy(demo.history),
            notifications: copy(demo.notifications),
            discussions: copy(demo.discussions),
            submissions: copy(demo.submissions),
            settings: copy(demo.settings),
            weeklyReading: copy(demo.weeklyReading),
            sessions: ["This device · Current session", "Chrome · Windows · 4 hours ago"]
        };
    };

    let state = initialState();
    let storageAvailable = true;
    try {
        const stored = window.localStorage.getItem(storeKey);
        if (stored) {
            const parsed = JSON.parse(stored);
            if (parsed && parsed.version === 1 && parsed.data && typeof parsed.data === "object") {
                state = Object.assign(state, parsed.data);
            } else {
                window.localStorage.removeItem(storeKey);
                window.setTimeout(function () { toast("Saved demo data was not recognized; the sample workspace has been restored.", "warning"); }, 0);
            }
        }
    } catch (error) {
        storageAvailable = false;
        window.setTimeout(function () { toast("Browser storage is unavailable. Changes will last only for this visit.", "warning"); }, 0);
    }

    const iconPaths = {
        landmark: '<path d="M3 21h18M4 18h16M5 10v8m7-8v8m7-8v8M3 7l9-4 9 4v2H3V7z"/>',
        scale: '<path d="M12 3v18M5 7h14M5 7l-3 7h6L5 7zm14 0-3 7h6l-3-7zM7 21h10"/>',
        book: '<path d="M12 7v14M3 5.5A2.5 2.5 0 0 1 5.5 3H12v18H5.5A2.5 2.5 0 0 0 3 23V5.5zm18 0A2.5 2.5 0 0 0 18.5 3H12v18h6.5a2.5 2.5 0 0 1 2.5 2V5.5z"/>',
        globe: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3a15 15 0 0 1 0 18M12 3a15 15 0 0 0 0 18"/>',
        shield: '<path d="M12 22s8-4 8-11V5l-8-3-8 3v6c0 7 8 11 8 11z"/><path d="m9 12 2 2 4-4"/>',
        users: '<path d="M16 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="10" cy="7" r="4"/><path d="M20 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75"/>',
        message: '<path d="M21 11.5a8.4 8.4 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.4 8.4 0 0 1-3.8-.9L3 21l1.9-5.7a8.4 8.4 0 0 1-.9-3.8A8.5 8.5 0 0 1 8.7 3.9a8.4 8.4 0 0 1 3.8-.9h.5a8.5 8.5 0 0 1 8 8v.5z"/>',
        bookmark: '<path d="M6 4.5A1.5 1.5 0 0 1 7.5 3h9A1.5 1.5 0 0 1 18 4.5V21l-6-4-6 4V4.5z"/>',
        cpu: '<rect x="5" y="5" width="14" height="14" rx="2"/><path d="M9 9h6v6H9zM9 1v4m6-4v4M9 19v4m6-4v4M1 9h4m-4 6h4m14-6h4m-4 6h4"/>',
        leaf: '<path d="M20 4c-8 0-14 3-14 10a6 6 0 0 0 6 6c7 0 10-6 10-14V4h-2z"/><path d="M4 21c3-5 7-8 12-10"/>',
        network: '<circle cx="12" cy="12" r="3"/><circle cx="5" cy="5" r="2"/><circle cx="19" cy="5" r="2"/><circle cx="5" cy="19" r="2"/><circle cx="19" cy="19" r="2"/><path d="m7 7 3 3m4 0 3-3m-10 10 3-3m4 0 3 3"/>',
        sparkle: '<path d="m12 3 1.9 5.8L20 11l-6.1 2.2L12 19l-1.9-5.8L4 11l6.1-2.2L12 3z"/>',
        edit: '<path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L8 18l-4 1 1-4z"/>',
        file: '<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><path d="M14 2v6h6M8 13h8m-8 4h8"/>',
        settings: '<circle cx="12" cy="12" r="3"/><path d="M19.4 15a7.8 7.8 0 0 0 0-6l1.5-1.1-1.7-3-1.8.7a7.8 7.8 0 0 0-5.2-1.5L11.5 2h-3l-.7 2.1a7.8 7.8 0 0 0-2.3 1.3l-2-.7-1.5 2.7 1.5 1.4a7.8 7.8 0 0 0 0 2.4L2 12.7l1.5 2.7 2-.7a7.8 7.8 0 0 0 2.3 1.3l.7 2.1h3l.7-2.1a7.8 7.8 0 0 0 2.3-1.3l2 .7 1.5-2.7z"/>',
        help: '<circle cx="12" cy="12" r="9"/><path d="M9.6 9a2.5 2.5 0 1 1 4.2 1.8c-1.1 1-1.8 1.4-1.8 2.7m0 3h.01"/>',
        bell: '<path d="M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9"/><path d="M10 21h4"/>',
        search: '<circle cx="11" cy="11" r="7"/><path d="m20 20-4-4"/>',
        clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
        check: '<path d="m5 12 4 4L19 6"/>',
        arrow: '<path d="M5 12h14m-6-6 6 6-6 6"/>',
        external: '<path d="M14 3h7v7m0-7L10 14"/><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/>',
        trash: '<path d="M3 6h18m-2 0-1 14H6L5 6m3 0V4h8v2m-5 4v6m4-6v6"/>',
        eye: '<path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7-10-7-10-7z"/><circle cx="12" cy="12" r="3"/>',
        plus: '<path d="M12 5v14m-7-7h14"/>'
    };

    function icon(name, extraClass) {
        return '<svg class="ui-icon ' + (extraClass || "") + '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">' + (iconPaths[name] || iconPaths.sparkle) + "</svg>";
    }

    function escapeHTML(value) {
        return String(value == null ? "" : value).replace(/[&<>"']/g, function (char) {
            return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[char];
        });
    }

    function safeImage(url, fallback) {
        const value = String(url || "");
        return /^(https:\/\/|data:image\/(?:jpeg|png|gif|webp);base64,)/i.test(value) ? value : fallback;
    }

    function saveState() {
        if (!storageAvailable) return;
        try {
            window.localStorage.setItem(storeKey, JSON.stringify({ version: 1, data: state }));
        } catch (error) {
            storageAvailable = false;
            toast("Could not save this demo change in browser storage.", "warning");
        }
    }

    function toast(message, kind) {
        const region = document.querySelector("[data-dashboard-toasts]");
        if (!region) return;
        const item = document.createElement("div");
        item.className = "dash-toast";
        item.setAttribute("role", kind === "warning" ? "alert" : "status");
        item.innerHTML = '<span class="dash-toast__mark" aria-hidden="true">' + (kind === "warning" ? "!" : "✓") + "</span><span>" + escapeHTML(message) + "</span>";
        region.appendChild(item);
        window.setTimeout(function () { item.remove(); }, 4200);
    }

    function askConfirmation(title, message, confirmLabel, onConfirm, danger) {
        const backdrop = document.createElement("div");
        backdrop.className = "dash-modal-backdrop";
        backdrop.innerHTML = '<section class="dash-modal" role="dialog" aria-modal="true" aria-labelledby="dash-modal-title" aria-describedby="dash-modal-copy"><h2 id="dash-modal-title">' + escapeHTML(title) + '</h2><p id="dash-modal-copy">' + escapeHTML(message) + '</p><div class="dash-modal__actions"><button type="button" class="dash-btn" data-modal-cancel>Cancel</button><button type="button" class="dash-btn ' + (danger ? "dash-btn--danger" : "dash-btn--primary") + '" data-modal-confirm>' + escapeHTML(confirmLabel) + "</button></div></section>";
        document.body.appendChild(backdrop);
        const cancel = backdrop.querySelector("[data-modal-cancel]");
        const confirm = backdrop.querySelector("[data-modal-confirm]");
        const close = function () { backdrop.remove(); document.removeEventListener("keydown", handleKey); };
        const handleKey = function (event) {
            if (event.key === "Escape") close();
            if (event.key === "Tab") {
                event.preventDefault();
                (document.activeElement === cancel ? confirm : cancel).focus();
            }
        };
        cancel.addEventListener("click", close);
        confirm.addEventListener("click", function () { close(); onConfirm(); });
        backdrop.addEventListener("click", function (event) { if (event.target === backdrop) close(); });
        document.addEventListener("keydown", handleKey);
        cancel.focus();
    }

    function statusClass(status) {
        const value = status.toLowerCase();
        if (value.includes("publish")) return "published";
        if (value.includes("draft")) return "draft";
        if (value.includes("review") || value.includes("revision") || value.includes("submitted")) return "review";
        if (value.includes("approved")) return "approved";
        if (value.includes("scheduled")) return "scheduled";
        if (value.includes("reject")) return "rejected";
        return "";
    }

    function statusBadge(status) {
        return '<span class="dash-status dash-status--' + statusClass(status) + '">' + escapeHTML(status) + "</span>";
    }

    function formatDate(date) {
        if (!date) return "—";
        const parsed = new Date(date + "T12:00:00");
        if (Number.isNaN(parsed.getTime())) return escapeHTML(date);
        return new Intl.DateTimeFormat("en", { day: "numeric", month: "short", year: "numeric" }).format(parsed);
    }

    function imageTag(url, alt, className) {
        return '<img class="' + (className || "") + '" src="' + escapeHTML(safeImage(url, demo.profile.avatar)) + '" alt="' + escapeHTML(alt || "") + '" loading="lazy" decoding="async">';
    }

    function button(label, action, style, extra) {
        return '<button type="button" class="dash-btn ' + (style || "") + '" data-action="' + escapeHTML(action) + '" ' + (extra || "") + ">" + label + "</button>";
    }

    function statCard(label, value, iconName, trend) {
        return '<article class="dash-stat"><span class="dash-stat__icon">' + icon(iconName) + '</span><span class="dash-stat__copy"><strong class="dash-stat__value">' + escapeHTML(value) + '</strong><span class="dash-stat__label">' + escapeHTML(label) + '</span><span class="dash-stat__trend">' + escapeHTML(trend || "Demo data") + "</span></span></article>";
    }

    function cardHeader(title, subtitle, action) {
        return '<header class="dash-card__header"><div><h2>' + escapeHTML(title) + "</h2>" + (subtitle ? '<p>' + escapeHTML(subtitle) + "</p>" : "") + "</div>" + (action || "") + "</header>";
    }

    function emptyState(title, message, iconName, action) {
        return '<div class="dash-empty"><span class="dash-empty__icon">' + icon(iconName || "book") + "</span><h3>" + escapeHTML(title) + "</h3><p>" + escapeHTML(message) + "</p>" + (action || "") + "</div>";
    }

    function articleRecord(id) {
        return state.articles.find(function (item) { return item.id === id; }) || state.drafts.find(function (item) { return item.id === id; });
    }

    function getRecommendation(id) {
        return demo.recommended.find(function (item) { return item.id === id; });
    }

    function pageActions() {
        const target = root.querySelector("[data-page-actions]");
        if (!target) return;
        const actions = {
            overview: '<a class="dash-btn dash-btn--primary" href="/dashboard/articles/create/">' + icon("edit") + "Write an Article</a>",
            articles: '<a class="dash-btn dash-btn--primary" href="/dashboard/articles/create/">' + icon("plus") + "Write New Article</a>",
            drafts: '<a class="dash-btn dash-btn--primary" href="/dashboard/articles/create/">' + icon("plus") + "Create New Article</a>",
            editor: '<button class="dash-btn dash-btn--primary" type="button" data-action="save-draft">' + icon("check") + "Save Draft</button>",
            profile: '<button class="dash-btn dash-btn--primary" type="button" data-action="edit-profile">' + icon("edit") + "Edit Profile</button>",
            notifications: '<button class="dash-btn" type="button" data-action="mark-all-read">' + icon("check") + "Mark all as read</button>",
            help: '<a class="dash-btn dash-btn--primary" href="/contact/">' + icon("message") + "Contact Support</a>"
        };
        target.innerHTML = actions[page] || "";
    }

    function overviewMarkup() {
        const published = state.articles.filter(function (item) { return item.status === "Published"; }).length;
        const followers = state.profile.followers || 284;
        const currentDate = escapeHTML(root.dataset.pageDate || "");
        const topArticles = state.articles.slice().sort(function (a, b) { return b.date.localeCompare(a.date); }).slice(0, 4);
        const recentRows = topArticles.map(articleTableRow).join("");
        const recommendationCards = demo.recommended.slice(0, 3).map(function (item) { return recommendationCard(item, true); }).join("");
        const activity = demo.activity.slice(0, 4).map(activityRow).join("");
        const quickLinks = [
            ["Write an Article", "/dashboard/articles/create/", "edit"],
            ["Explore Articles", "/articles/", "book"],
            ["Browse Legal Topics", "/topics/", "scale"],
            ["Discover Authors", "/authors/", "users"],
            ["Visit Community", "/community/", "globe"],
            ["Manage Profile", "/dashboard/profile/", "settings"]
        ].map(function (item) { return '<a class="dash-quick-link" href="' + item[1] + '"><span>' + icon(item[2]) + "</span><span>" + item[0] + "</span></a>"; }).join("");
        const bars = demo.weeklyReading.map(function (count, index) {
            const days = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
            const height = Math.max(6, Math.round(count / 6 * 100));
            return '<div class="dash-chart__day"><span class="dash-chart__track" title="' + count + ' articles read"><span class="dash-chart__bar" style="height:' + height + '%"></span></span><span>' + days[index] + "</span></div>";
        }).join("");
        return '<section class="dash-welcome dash-card"><div class="dash-welcome__copy"><p class="dash-section-kicker">Your workspace · ' + currentDate + '</p><h2>Welcome back, ' + escapeHTML(state.profile.name.split(" ")[0]) + '.</h2><p>Your legal knowledge journey continues here. Explore new research, manage your publications, and connect with the global legal community.</p><div class="dash-welcome__actions"><a class="dash-btn dash-btn--primary" href="/dashboard/articles/create/">' + icon("edit") + 'Write an Article</a><a class="dash-link" href="/community/">Explore the community →</a></div></div><div class="dash-welcome__profile"><span class="dashboard-avatar">' + imageTag(state.profile.avatar, "", "") + '</span><div><strong>' + escapeHTML(state.profile.name) + '</strong><small>' + escapeHTML(state.profile.role) + '</small></div><span class="dash-demo-chip">Demo workspace</span></div></section>' +
            '<div class="dash-demo-notice">' + icon("sparkle") + "<span>Demonstration workspace: all metrics and activity below are sample data stored only in this browser.</span></div>" +
            '<section class="dash-stats" aria-label="Workspace statistics">' + statCard("Published articles", published, "book", "Across your author profile") + statCard("Draft articles", state.drafts.length, "edit", "Ready when you are") + statCard("Saved articles", state.bookmarks.length, "bookmark", "In your reading list") + statCard("Followers", followers, "users", "+12 this month · demo") + "</section>" +
            '<section class="dash-card dash-quick-actions">' + cardHeader("Quick actions", "Pick up where you left off") + '<div class="dash-card__body"><div class="dash-quick-grid">' + quickLinks + "</div></div></section>" +
            '<div class="dash-two-col"><section class="dash-card">' + cardHeader("Recent activity", "A little of everything you have been exploring", '<a class="dash-link" href="/dashboard/community/">View activity</a>') + '<div class="dash-card__body"><div class="dash-activity-list">' + activity + "</div></div></section>" +
            '<section class="dash-card">' + cardHeader("Reading this week", "Articles opened · demonstration", '<a class="dash-link" href="/dashboard/reading-history/">Reading history</a>') + '<div class="dash-card__body"><div class="dash-chart" role="img" aria-label="Weekly reading activity chart">' + bars + '</div><p class="dash-chart__note">23 articles explored this month in this sample workspace.</p></div></section></div>' +
            '<section class="dash-card">' + cardHeader("My recent articles", "Your latest writing and submissions", '<a class="dash-link" href="/dashboard/articles/">Manage articles</a>') + '<div class="dash-table-wrap"><table class="dash-table"><thead><tr><th>Article</th><th>Category</th><th>Updated</th><th>Status</th><th>Views</th><th>Actions</th></tr></thead><tbody>' + recentRows + "</tbody></table></div></section>" +
            '<section class="dash-section-block"><div class="dash-section-title"><div><p class="dash-section-kicker">For your reading list</p><h2>Recommended perspectives</h2></div><a class="dash-link" href="/articles/">Explore articles →</a></div><div class="dash-article-grid">' + recommendationCards + "</div></section>" +
            '<div class="dash-two-col"><section class="dash-card">' + cardHeader("Community at a glance", "Your circle of readers and writers") + '<div class="dash-card__body"><div class="dash-community-counts"><div><strong>' + followers + '</strong><span>Followers</span></div><div><strong>' + state.followedAuthors.length + '</strong><span>Following</span></div><div><strong>12</strong><span>Discussions</span></div></div><p class="dash-community-copy">The conversation grows when perspectives meet. Catch up with your community and the topics you follow.</p><a class="dash-btn" href="/dashboard/community/">View Community</a></div></section>' +
            '<section class="dash-card">' + cardHeader("Authors to discover", "Writers with interests close to yours") + '<div class="dash-card__body"><div class="dash-suggested-authors">' + demo.authors.filter(function (person) { return !state.followedAuthors.includes(person.id); }).slice(0, 2).map(suggestedAuthor).join("") + '</div><a class="dash-link" href="/dashboard/following/">Manage following →</a></div></section></div>';
    }

    function articleTableRow(article) {
        return '<tr data-client-item data-id="' + escapeHTML(article.id) + '" data-search="' + escapeHTML([article.title, article.author, article.category].filter(Boolean).join(" ")) + '" data-category="' + escapeHTML(article.category) + '" data-status="' + escapeHTML(article.status) + '" data-date="' + escapeHTML(article.date || article.updated) + '"><td data-label="Article"><div class="dash-table__article">' + imageTag(article.image, "", "") + '<span><strong>' + escapeHTML(article.title) + '</strong><small>' + escapeHTML(article.readTime || "5") + ' min read</small></span></div></td><td data-label="Category">' + escapeHTML(article.category) + '</td><td data-label="Date">' + formatDate(article.date || article.updated) + '</td><td data-label="Status">' + statusBadge(article.status) + '</td><td data-label="Views">' + escapeHTML(article.views || 0) + '</td><td data-label="Actions"><div class="dash-row-actions"><a class="dash-icon-action" href="/articles/" aria-label="View ' + escapeHTML(article.title) + '">' + icon("eye") + '</a><a class="dash-icon-action" href="/dashboard/articles/' + numericId(article.id) + '/edit/" aria-label="Edit ' + escapeHTML(article.title) + '">' + icon("edit") + '</a><button type="button" class="dash-icon-action" data-action="duplicate-article" data-id="' + escapeHTML(article.id) + '" aria-label="Duplicate ' + escapeHTML(article.title) + '">' + icon("file") + "</button></div></td></tr>";
    }

    function numericId(id) {
        const match = String(id).match(/(\d+)$/);
        return match ? match[1] : "0";
    }

    function recommendationCard(article, showBookmark) {
        const saved = state.bookmarks.includes(article.id);
        return '<article class="dash-article-card" data-recommended-card data-id="' + escapeHTML(article.id) + '"><div class="dash-article-card__image">' + imageTag(article.image, article.title, "") + (showBookmark ? '<button class="dash-card-bookmark' + (saved ? " is-saved" : "") + '" type="button" data-action="toggle-bookmark" data-id="' + escapeHTML(article.id) + '" aria-pressed="' + saved + '" aria-label="' + (saved ? "Remove saved article" : "Save article") + '">' + icon("bookmark") + "</button>" : "") + '</div><div class="dash-article-card__body"><div class="dash-article-card__meta"><span>' + escapeHTML(article.category) + '</span><span>' + escapeHTML(article.readTime) + ' min read</span></div><h3>' + escapeHTML(article.title) + '</h3><p>' + escapeHTML(article.excerpt) + '</p><div class="dash-author-line">' + imageTag(article.authorImage, "", "") + "<span>" + escapeHTML(article.author) + "</span></div></div></article>";
    }

    function activityRow(item) {
        return '<article class="dash-activity"><span class="dash-activity__icon">' + icon(item.icon) + '</span><div class="dash-activity__body">' + escapeHTML(item.text) + ' <strong>' + escapeHTML(item.highlight) + '</strong><p>Community activity · demonstration</p></div><time>' + escapeHTML(item.time) + "</time></article>";
    }

    function suggestedAuthor(person) {
        return '<div class="dash-suggested-author">' + imageTag(person.image, "", "") + '<div><strong>' + escapeHTML(person.name) + '</strong><small>' + escapeHTML(person.title) + '</small></div><button type="button" class="dash-follow-mini" data-action="toggle-author" data-id="' + escapeHTML(person.id) + '" aria-label="Follow ' + escapeHTML(person.name) + '">+</button></div>';
    }

    function filterToolbar(kind, categories) {
        const options = (categories || []).map(function (item) { return '<option value="' + escapeHTML(item) + '">' + escapeHTML(item) + "</option>"; }).join("");
        return '<div class="dash-toolbar"><div class="dash-toolbar__filters"><label class="dash-search">' + icon("search") + '<input class="dash-field" type="search" placeholder="Search ' + escapeHTML(kind) + '" aria-label="Search ' + escapeHTML(kind) + '" data-filter-search></label><select class="dash-select dash-filter-select" aria-label="Filter by category" data-filter-category><option value="">All categories</option>' + options + '</select><select class="dash-select dash-filter-select" aria-label="Sort results" data-filter-sort><option value="newest">Newest first</option><option value="oldest">Oldest first</option><option value="title">Title A–Z</option></select></div><span class="dash-results-count" data-results-count></span></div>';
    }

    function paginationMarkup() {
        return '<div class="dash-pagination"><span data-page-summary></span><div class="dash-pagination__actions"><button type="button" data-page-prev aria-label="Previous page">‹</button><span data-page-current>1</span><button type="button" data-page-next aria-label="Next page">›</button></div></div>';
    }

    function filteredList(items, render, kind, pageSize) {
        return '<div data-client-list data-list-kind="' + kind + '" data-page-size="' + (pageSize || 5) + '">' + items.map(render).join("") + '</div><div class="dash-list-empty" data-list-empty hidden>' + emptyState("Nothing matches this view", "Try changing the search or filters to see more of your workspace.", "search") + "</div>" + paginationMarkup();
    }

    function articleManagementMarkup() {
        const stats = '<section class="dash-stats">' + statCard("Total articles", state.articles.length, "book", "All statuses · demo") + statCard("Published", state.articles.filter(function (item) { return item.status === "Published"; }).length, "check", "Available to readers") + statCard("Drafts", state.drafts.length, "edit", "Saved in this browser") + statCard("Under review", state.articles.filter(function (item) { return item.status === "Under Review"; }).length, "file", "Editorial workflow demo") + "</section>";
        const categories = Array.from(new Set(state.articles.map(function (item) { return item.category; })));
        const filters = '<div class="dash-tabs" role="tablist" aria-label="Filter articles">' + ["All Articles", "Published", "Draft", "Under Review", "Rejected", "Scheduled"].map(function (item, index) { return '<button type="button" role="tab" aria-selected="' + (index === 0) + '" data-status-tab="' + (index === 0 ? "" : item) + '">' + item + "</button>"; }).join("") + "</div>";
        const rows = state.articles.slice().sort(function (a, b) { return b.date.localeCompare(a.date); }).map(articleTableRow).join("");
        return '<div class="dash-demo-notice">' + icon("sparkle") + "<span>Article data and all management actions are demonstrations; nothing is published or submitted.</span></div>" + stats + filters + filterToolbar("articles", categories) + '<div class="dash-table-wrap"><table class="dash-table"><thead><tr><th>Article</th><th>Category</th><th>Publication date</th><th>Status</th><th>Views</th><th>Actions</th></tr></thead><tbody data-article-table>' + rows + "</tbody></table></div>";
    }

    function profileMarkup() {
        const profile = state.profile;
        const completionFields = ["name", "title", "country", "bio"];
        const completion = Math.round(completionFields.filter(function (key) { return String(profile[key] || "").trim(); }).length / completionFields.length * 100);
        return '<div class="dash-demo-notice">' + icon("sparkle") + "<span>Profile updates are saved only in this browser for this demonstration.</span></div><section class=\"dash-card\"><div class=\"dash-profile-cover\">" + imageTag(profile.cover, "", "") + '</div><div class="dash-profile-summary">' + imageTag(profile.avatar, "Alex Morgan", "dash-profile-summary__avatar") + '<div class="dash-profile-summary__meta"><h2 data-profile-heading>' + escapeHTML(profile.name) + '</h2><p>' + escapeHTML(profile.title) + " · " + escapeHTML(profile.organization) + " · " + escapeHTML(profile.country) + '</p><p class="dash-profile-summary__handle">@' + escapeHTML(profile.username) + " · " + escapeHTML(profile.role) + '</p></div><div class="dash-profile-summary__actions">' + button(icon("edit") + "Edit Profile", "edit-profile", "dash-btn--primary") + "</div></div><div class=\"dash-profile-stats\"><span><strong>" + state.articles.filter(function (item) { return item.status === "Published"; }).length + '</strong> published articles</span><span><strong>284</strong> followers</span><span><strong>' + state.followedAuthors.length + '</strong> following</span></div><div class="dash-profile-completion"><div><strong>Profile completeness</strong><span data-profile-completion-label>' + completion + "%</span></div><div class=\"dash-progress\"><span data-profile-progress style=\"width:" + completion + '%"></span></div><small>A complete profile helps other readers find your work.</small></div></section>' +
            '<div class="dash-two-col"><section class="dash-card">' + cardHeader("Profile information", "Edit the details visible on your member profile") + '<form class="dash-card__body dash-profile-edit" data-profile-form><div class="dash-form-grid">' +
            profileField("Full name", "name", profile.name) + profileField("Username", "username", profile.username) + profileField("Email address", "email", profile.email, "email") + profileField("Professional title", "title", profile.title) + profileField("Organization / institution", "organization", profile.organization) + profileField("Country", "country", profile.country) + profileField("Website", "website", profile.website, "url") + profileField("LinkedIn URL", "linkedin", profile.linkedin, "url") +
            '<div class="dash-form-field dash-form-field--full"><label for="profile-interests">Areas of legal interest</label><input id="profile-interests" class="dash-field" name="interests" value="' + escapeHTML(profile.interests.join(", ")) + '" data-profile-field disabled><small>Separate interests with commas.</small></div><div class="dash-form-field dash-form-field--full"><label for="profile-bio">Biography</label><textarea id="profile-bio" class="dash-textarea" name="bio" maxlength="500" data-profile-field disabled>' + escapeHTML(profile.bio) + '</textarea><small><span data-bio-count>' + profile.bio.length + '</span> / 500 characters</small></div><div class="dash-form-field dash-form-field--full"><label>Profile photo preview</label><div class="dash-profile-image-field"><img class="dash-profile-upload-preview" src="' + escapeHTML(safeImage(profile.avatar, demo.profile.avatar)) + '" alt="Profile photo preview" data-profile-upload-preview><div class="dash-profile-image-control"><div class="dash-image-dropzone dash-image-dropzone--compact" data-image-dropzone="profile"><input id="profile-avatar-file" class="dash-image-input" type="file" accept="image/jpeg,image/png,image/gif,image/webp" data-avatar-input aria-label="Choose a profile photo" disabled><strong>Drop a photo here</strong><span>or browse from your device</span><button class="dash-btn" type="button" data-image-browse>Browse photo</button></div><div class="dash-image-file-meta" data-profile-image-meta role="status" aria-live="polite" hidden><span class="dash-image-file-meta__name" data-image-file-name></span><button class="dash-link-button" type="button" data-action="clear-profile-image" data-profile-image-control disabled>Remove photo</button></div></div></div><small>JPG, PNG, GIF or WEBP · Max 8 MB. Preview only; the photo is not uploaded or saved.</small></div></div><div class="dash-form-actions" data-profile-edit-actions hidden><button class="dash-btn" type="button" data-action="cancel-profile">Cancel</button><button class="dash-btn dash-btn--primary" type="submit">Save demonstration changes</button></div></form></section>' +
            '<section class="dash-card">' + cardHeader("Recent contributions", "Your published writing") + '<div class="dash-card__body"><div class="dash-activity-list">' + state.articles.filter(function (item) { return item.status === "Published"; }).slice(0, 3).map(function (item) { return '<div class="dash-profile-contribution"><span>' + icon("book") + '</span><div><strong>' + escapeHTML(item.title) + '</strong><small>' + escapeHTML(item.category) + " · " + formatDate(item.date) + "</small></div></div>"; }).join("") + '</div><a class="dash-link" href="/dashboard/articles/">View all articles →</a></div></section></div>';
    }

    function profileField(label, name, value, type, disabled) {
        return '<div class="dash-form-field"><label for="profile-' + name + '">' + escapeHTML(label) + '</label><input id="profile-' + name + '" class="dash-field" type="' + (type || "text") + '" name="' + name + '" value="' + escapeHTML(value) + '" data-profile-field' + (name === "username" ? ' pattern="[A-Za-z0-9_]{3,24}"' : "") + (disabled === false ? "" : " disabled") + "></div>";
    }

    function draftsMarkup() {
        const drafts = state.drafts.slice().sort(function (a, b) { return b.updated.localeCompare(a.updated); });
        return '<div class="dash-demo-notice">' + icon("sparkle") + "<span>Draft changes are stored in this browser only. They are not sent to Law Anweshon.</span></div>" + filterToolbar("drafts", Array.from(new Set(drafts.map(function (item) { return item.category; })))) + filteredList(drafts, draftCard, "drafts", 6);
    }

    function draftCard(draft) {
        return '<article class="dash-draft-card" data-client-item data-id="' + escapeHTML(draft.id) + '" data-search="' + escapeHTML(draft.title + " " + draft.category) + '" data-category="' + escapeHTML(draft.category) + '" data-date="' + escapeHTML(draft.updated) + '"><div class="dash-draft-card__image">' + imageTag(draft.image, "", "") + '</div><div class="dash-draft-card__body"><div class="dash-draft-card__meta"><span>' + escapeHTML(draft.category) + '</span><span>' + formatDate(draft.updated) + '</span></div><h2>' + escapeHTML(draft.title) + '</h2><p>' + escapeHTML(draft.words || 0) + ' words · Last edited ' + formatDate(draft.updated) + '</p><div class="dash-draft-card__actions"><a class="dash-btn dash-btn--primary" href="/dashboard/articles/' + numericId(draft.id) + '/edit/">' + icon("edit") + "Continue editing</a><button class=\"dash-icon-action\" type=\"button\" data-action=\"preview-draft\" data-id=\"" + escapeHTML(draft.id) + '" aria-label="Preview draft">' + icon("eye") + '</button><button class="dash-icon-action dash-icon-action--danger" type="button" data-action="delete-draft" data-id="' + escapeHTML(draft.id) + '" aria-label="Delete draft">' + icon("trash") + "</button></div></div></article>";
    }

    function bookmarksMarkup() {
        const saved = state.bookmarks.map(getRecommendation).filter(Boolean);
        return '<div class="dash-demo-notice">' + icon("bookmark") + "<span>Your saved-article collection is kept in this browser for the demonstration.</span></div>" + filterToolbar("bookmarks", Array.from(new Set(saved.map(function (item) { return item.category; })))) + filteredList(saved, bookmarkCard, "bookmarks", 6);
    }

    function bookmarkCard(article) {
        return '<article class="dash-saved-card" data-client-item data-id="' + escapeHTML(article.id) + '" data-search="' + escapeHTML(article.title + " " + article.author + " " + article.category) + '" data-category="' + escapeHTML(article.category) + '" data-date="' + escapeHTML(article.date) + '">' + recommendationCard(article, false) + '<div class="dash-saved-card__actions"><a class="dash-btn dash-btn--primary" href="/articles/">' + icon("book") + "Open Article</a><button class=\"dash-btn dash-btn--quiet\" type=\"button\" data-action=\"remove-bookmark\" data-id=\"" + escapeHTML(article.id) + '">' + icon("trash") + "Remove</button></div><small>Saved " + formatDate(article.date) + "</small></article>";
    }

    function readingMarkup() {
        const entries = state.history.map(function (entry) {
            const article = getRecommendation(entry.articleId);
            return article ? Object.assign({}, article, { historyId: entry.id, opened: entry.date, progress: entry.progress }) : null;
        }).filter(Boolean);
        return '<div class="dash-demo-notice">' + icon("clock") + "<span>Reading dates and completion are sample activity. Clear History affects this browser only.</span></div>" +
            '<div class="dash-reading-summary"><div><p class="dash-section-kicker">Your reading rhythm</p><strong>' + entries.length + '</strong><span>articles in this history</span></div><div class="dash-reading-summary__chart">' + demo.weeklyReading.map(function (value, index) { return '<span title="' + value + ' articles" style="height:' + Math.max(8, value / 6 * 100) + '%"></span>'; }).join("") + '</div></div>' +
            '<div class="dash-toolbar"><div class="dash-toolbar__filters"><label class="dash-search">' + icon("search") + '<input class="dash-field" type="search" placeholder="Search reading history" aria-label="Search reading history" data-filter-search></label><select class="dash-select dash-filter-select" aria-label="Filter reading date" data-history-period><option value="all">All time</option><option value="today">Today</option><option value="week">This week</option><option value="month">This month</option></select></div><button class="dash-btn dash-btn--danger" type="button" data-action="clear-history">' + icon("trash") + "Clear History</button></div>" +
            filteredList(entries, historyCard, "history", 6);
    }

    function historyCard(article) {
        return '<article class="dash-history-card" data-client-item data-id="' + escapeHTML(article.historyId) + '" data-search="' + escapeHTML(article.title + " " + article.author + " " + article.category) + '" data-category="' + escapeHTML(article.category) + '" data-date="' + escapeHTML(article.opened) + '"><div class="dash-history-card__image">' + imageTag(article.image, "", "") + '</div><div class="dash-history-card__body"><div class="dash-draft-card__meta"><span>' + escapeHTML(article.category) + '</span><time>' + formatDate(article.opened) + '</time></div><h2>' + escapeHTML(article.title) + '</h2><p>' + escapeHTML(article.author) + ' · ' + escapeHTML(article.readTime) + ' min read</p><div class="dash-history-progress"><span class="dash-progress"><span style="width:' + article.progress + '%"></span></span><small>' + article.progress + '% read</small></div><a class="dash-btn" href="/articles/">Continue Reading ' + icon("arrow") + "</a></div></article>";
    }

    function editorMarkup() {
        const id = root.dataset.articleId;
        const existing = id ? articleRecord("art-" + id) || articleRecord("draft-" + id) : null;
        const item = existing || { title: "", category: "", excerpt: "", content: "", image: "", jurisdiction: "", publicationType: "Analysis" };
        const tags = ["Constitutional Law", "Human Rights", "Comparative Law", "Technology & Law", "Public Policy", "International Law"];
        const selectedTags = item.tags || [];
        const coverImage = safeImage(item.image, "");
        return '<div class="dash-demo-notice">' + icon("edit") + "<span>Writing tools are a frontend demonstration. Saving and submitting will not publish or transmit your work.</span></div>" +
            '<div class="dash-editor-toolbar-top"><div><p class="dash-section-kicker">Writing workspace</p><strong>' + (existing ? "Continue your article" : "Start with a clear idea") + '</strong></div><span class="dash-editor-save-indicator" data-save-indicator>Unsaved changes</span></div>' +
            '<div class="dash-editor-layout"><div class="dash-editor-main"><section class="dash-card dash-editor-fields"><div class="dash-card__body"><div class="dash-form-grid"><div class="dash-form-field dash-form-field--full"><label for="editor-title">Article title</label><input id="editor-title" class="dash-field dash-editor-title" name="title" maxlength="120" placeholder="A clear, thoughtful title" value="' + escapeHTML(item.title) + '" data-editor-title required><small><span data-title-count>' + String(item.title || "").length + '</span> / 120 · Slug preview: <code data-slug-preview>' + escapeHTML(slugify(item.title || "")) + "</code></small></div>" +
            '<div class="dash-form-field dash-form-field--full"><label for="editor-excerpt">Short excerpt</label><textarea id="editor-excerpt" class="dash-textarea" name="excerpt" maxlength="260" rows="3" placeholder="What will readers take away?" data-editor-excerpt>' + escapeHTML(item.excerpt || "") + '</textarea><small><span data-excerpt-count>' + String(item.excerpt || "").length + '</span> / 260 characters</small></div>' +
            '<div class="dash-form-field"><label for="editor-category">Category</label><select class="dash-select" id="editor-category" data-editor-category><option value="">Choose a category</option>' + ["Constitutional Law", "Human Rights", "Technology & Law", "Environmental Law", "International Law", "Public Law", "Legal Research"].map(function (category) { return '<option value="' + category + '"' + (item.category === category ? " selected" : "") + ">" + category + "</option>"; }).join("") + "</select></div>" +
            '<div class="dash-form-field"><label for="editor-jurisdiction">Jurisdiction <span class="dash-muted">(optional)</span></label><input class="dash-field" id="editor-jurisdiction" placeholder="e.g. Comparative / Global" value="' + escapeHTML(item.jurisdiction || "") + '" data-editor-jurisdiction></div>' +
            '<div class="dash-form-field"><label for="editor-publication-type">Publication type</label><select class="dash-select" id="editor-publication-type" data-editor-type>' + ["Analysis", "Case Note", "Research Essay", "Commentary", "Interview"].map(function (type) { return '<option' + ((item.publicationType || "Analysis") === type ? " selected" : "") + ">" + type + "</option>"; }).join("") + "</select></div>" +
            '<div class="dash-form-field dash-form-field--full"><label>Topics / tags</label><div class="dash-tag-choices">' + tags.map(function (tag) { return '<label class="dash-tag-choice"><input type="checkbox" value="' + tag + '"' + (selectedTags.includes(tag) ? " checked" : "") + ' data-editor-tag><span>' + tag + "</span></label>"; }).join("") + "</div></div></div></div></section>" +
            '<section class="dash-card dash-editor-content-card"><div class="dash-card__header"><div><h2>Article content</h2><p>Use the formatting tools to structure your research.</p></div><span class="dash-editor-wordcount" data-word-count>0 words · 1 min read</span></div><div class="dash-editor-toolbar" role="toolbar" aria-label="Article formatting"><button type="button" data-format="bold" aria-label="Bold"><strong>B</strong></button><button type="button" data-format="italic" aria-label="Italic"><em>I</em></button><button type="button" data-format="underline" aria-label="Underline"><u>U</u></button><span class="dash-editor-toolbar__divider"></span><select aria-label="Text style" data-format-block><option value="p">Paragraph</option><option value="h2">Heading</option><option value="h3">Subheading</option><option value="blockquote">Quote</option></select><button type="button" data-format="insertUnorderedList" aria-label="Bulleted list">• List</button><button type="button" data-format="insertOrderedList" aria-label="Numbered list">1. List</button><button type="button" data-format="createLink" aria-label="Insert link">' + icon("external") + "</button><span class=\"dash-editor-toolbar__divider\"></span><button type=\"button\" data-format=\"undo\" aria-label=\"Undo\">↶</button><button type=\"button\" data-format=\"redo\" aria-label=\"Redo\">↷</button></div><div class=\"dash-editor-canvas\" contenteditable=\"true\" role=\"textbox\" aria-label=\"Article content\" aria-multiline=\"true\" data-editor-content data-placeholder=\"Begin your article here. Start with a clear question, support your ideas with sources, and help readers understand why the issue matters.\">" + sanitizeEditorHTML(item.content || "") + "</div><div class=\"dash-card__body dash-editor-content-footer\"><span>Estimated reading time updates as you write.</span><span data-editor-word-total>0 words</span></div></section>" +
            '<div class="dash-editor-actions"><button class="dash-btn" type="button" data-action="editor-preview">' + icon("eye") + 'Preview</button><button class="dash-btn" type="button" data-action="save-draft">' + icon("check") + 'Save Draft</button><button class="dash-btn dash-btn--primary" type="button" data-action="submit-review">' + icon("arrow") + 'Submit for Review</button></div><p class="dash-editor-feedback" data-editor-feedback role="status" aria-live="polite"></p></div>' +
            '<aside class="dash-editor-aside"><section class="dash-card">' + cardHeader("Publishing checklist", "A few things to review before submitting") + '<div class="dash-card__body dash-checklist"><p><span data-check-title>○</span> Add a descriptive title</p><p><span data-check-category>○</span> Select a legal category</p><p><span data-check-content>○</span> Write at least 100 words</p><p><span data-check-citation>○</span> Review your sources and citations</p></div></section><section class="dash-card">' + cardHeader("Cover image", "Add an image to introduce your article") + '<div class="dash-card__body"><div class="dash-image-dropzone dash-image-dropzone--cover' + (coverImage ? " has-image" : "") + '" data-image-dropzone="cover"><input id="editor-cover-file" class="dash-image-input" type="file" accept="image/jpeg,image/png,image/gif,image/webp" data-editor-image-file aria-label="Choose a cover image"><div class="dash-image-dropzone__empty" data-image-empty' + (coverImage ? " hidden" : "") + '><span class="dash-image-dropzone__icon">' + icon("file") + '</span><strong>Drop your image here</strong><span>or browse from your device</span><button class="dash-btn" type="button" data-image-browse>Browse image</button></div><div class="dash-image-dropzone__preview" data-editor-image-preview' + (coverImage ? "" : " hidden") + '><img' + (coverImage ? ' src="' + escapeHTML(coverImage) + '"' : "") + ' alt="Article cover preview" data-editor-cover-image><div class="dash-image-dropzone__overlay" role="status" aria-live="polite"><div class="dash-image-dropzone__caption"><strong data-image-file-name>' + (coverImage ? "Current cover image" : "") + '</strong><small>Drop a new image here to replace it</small></div><div class="dash-image-dropzone__actions"><button class="dash-btn" type="button" data-image-browse>Replace</button><button class="dash-link-button" type="button" data-action="clear-editor-image">Remove</button></div></div></div></div><input type="hidden" value="' + escapeHTML(item.image || "") + '" data-editor-image-source><small class="dash-image-help">JPG, PNG, GIF or WEBP · Max 8 MB. Preview only; a selected file is not uploaded or saved.</small></div></section><section class="dash-card">' + cardHeader("Your byline") + '<div class="dash-card__body"><div class="dash-author-line">' + imageTag(state.profile.avatar, "", "") + "<span><strong>" + escapeHTML(state.profile.name) + "</strong><br>" + escapeHTML(state.profile.title) + "</span></div><p class=\"dash-byline-note\">Author information comes from your member profile.</p></div></section></aside></div>" +
            '<section class="dash-preview-panel" data-editor-preview-panel hidden></section>';
    }

    function slugify(value) {
        return String(value || "").toLowerCase().trim().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
    }

    function sanitizeEditorHTML(html) {
        const parser = new DOMParser();
        const documentFragment = parser.parseFromString(String(html), "text/html");
        const allowed = new Set(["P", "BR", "STRONG", "B", "EM", "I", "U", "UL", "OL", "LI", "H2", "H3", "BLOCKQUOTE", "A"]);
        const cleanNode = function (node) {
            Array.from(node.childNodes).forEach(function (child) {
                if (child.nodeType === Node.ELEMENT_NODE) {
                    if (!allowed.has(child.tagName)) {
                        child.replaceWith(document.createTextNode(child.textContent || ""));
                        return;
                    }
                    Array.from(child.attributes).forEach(function (attribute) {
                        if (child.tagName !== "A" || attribute.name !== "href") child.removeAttribute(attribute.name);
                    });
                    if (child.tagName === "A") {
                        const href = child.getAttribute("href") || "";
                        if (!/^https?:\/\//i.test(href) && !href.startsWith("mailto:")) child.removeAttribute("href");
                        child.setAttribute("rel", "noopener noreferrer");
                    }
                    cleanNode(child);
                } else if (child.nodeType !== Node.TEXT_NODE) {
                    child.remove();
                }
            });
        };
        cleanNode(documentFragment.body);
        return documentFragment.body.innerHTML;
    }

    function wordCount(text) {
        const trimmed = String(text || "").trim();
        return trimmed ? trimmed.split(/\s+/).length : 0;
    }

    function submissionsMarkup() {
        return '<div class="dash-demo-notice">' + icon("file") + "<span>This editorial tracker uses sample submissions and does not send content to an editorial team.</span></div>" +
            '<div class="dash-submission-summary">' + statCard("In editorial review", state.submissions.filter(function (item) { return item.status === "Under Editorial Review"; }).length, "clock", "Sample status") + statCard("Approved", state.submissions.filter(function (item) { return item.status === "Approved"; }).length, "check", "Sample status") + statCard("Revision requested", state.submissions.filter(function (item) { return item.status === "Revision Requested"; }).length, "edit", "Sample status") + "</div>" +
            '<div class="dash-submission-list">' + state.submissions.map(function (submission) { return submissionCard(submission); }).join("") + "</div>";
    }

    function submissionCard(item) {
        const timeline = item.timeline.map(function (step) { return '<div class="dash-timeline__item' + (step.done ? " is-complete" : "") + '"><span class="dash-timeline__marker">' + (step.done ? icon("check") : "") + '</span><div class="dash-timeline__body"><strong>' + escapeHTML(step.title) + '</strong><p>' + escapeHTML(step.date) + "</p></div></div>"; }).join("");
        return '<article class="dash-card dash-submission-card"><div class="dash-card__header"><div><h2>' + escapeHTML(item.title) + '</h2><p>Submitted ' + formatDate(item.submitted) + " · Updated " + formatDate(item.updated) + '</p></div>' + statusBadge(item.status) + '</div><div class="dash-card__body"><p class="dash-submission-feedback"><strong>Editorial update</strong><br>' + escapeHTML(item.feedback) + '</p><button class="dash-btn" type="button" data-action="submission-details" data-id="' + escapeHTML(item.id) + '">' + icon("file") + "View Details</button><div class=\"dash-submission-timeline\" data-submission-timeline hidden><div class=\"dash-timeline\">" + timeline + "</div></div></div></article>";
    }

    function followingMarkup() {
        return '<div class="dash-demo-notice">' + icon("network") + "<span>Your followed authors and topics are sample preferences saved in this browser.</span></div>" +
            '<div class="dash-tabs dash-follow-tabs" role="tablist" aria-label="Following categories"><button type="button" role="tab" aria-selected="true" data-follow-tab="authors">Authors <span>' + state.followedAuthors.length + '</span></button><button type="button" role="tab" aria-selected="false" data-follow-tab="topics">Topics <span>' + state.followedTopics.length + '</span></button></div>' +
            '<div class="dash-toolbar"><label class="dash-search">' + icon("search") + '<input class="dash-field" type="search" placeholder="Search followed authors or topics" aria-label="Search followed authors or topics" data-follow-search></label><span class="dash-results-count" data-follow-count></span></div>' +
            '<div class="dash-author-grid" data-follow-panel="authors">' + demo.authors.map(authorCard).join("") + "</div>" +
            '<div class="dash-topic-grid" data-follow-panel="topics" hidden>' + demo.topics.map(topicCard).join("") + "</div>";
    }

    function authorCard(person) {
        const following = state.followedAuthors.includes(person.id);
        return '<article class="dash-author-card" data-follow-card data-id="' + escapeHTML(person.id) + '" data-search="' + escapeHTML(person.name + " " + person.title + " " + person.bio) + '">' + '<div class="dash-author-card__head">' + imageTag(person.image, person.name, "") + "<div><h3>" + escapeHTML(person.name) + "</h3><p>" + escapeHTML(person.title) + "</p></div></div><p>" + escapeHTML(person.bio) + '</p><div class="dash-author-card__meta">' + person.articles + ' articles · Legal publishing community</div><div class="dash-author-card__actions"><a class="dash-btn" href="/authors/">View Profile</a><button type="button" class="dash-btn ' + (following ? "" : "dash-btn--primary") + '" data-action="toggle-author" data-id="' + escapeHTML(person.id) + '" aria-pressed="' + following + '">' + (following ? "Following" : "Follow") + "</button></div></article>";
    }

    function topicCard(topic) {
        const following = state.followedTopics.includes(topic.id);
        return '<article class="dash-topic-card" data-follow-card data-id="' + escapeHTML(topic.id) + '" data-search="' + escapeHTML(topic.name + " " + topic.description) + '"><span class="dash-topic-card__icon">' + icon(topic.icon) + '</span><h3>' + escapeHTML(topic.name) + '</h3><p>' + escapeHTML(topic.description) + '</p><span class="dash-topic-card__meta">' + topic.count + ' articles · ' + (following ? "Following" : "Suggested topic") + '</span><div class="dash-author-card__actions"><a class="dash-btn" href="/topics/">' + icon("book") + "Explore Topic</a><button type=\"button\" class=\"dash-btn " + (following ? "" : "dash-btn--primary") + '" data-action="toggle-topic" data-id="' + escapeHTML(topic.id) + '" aria-pressed="' + following + '">' + (following ? "Following" : "Follow Topic") + "</button></div></article>";
    }

    function communityMarkup() {
        const counters = [["Discussions started", 4, "message"], ["Comments posted", 28, "edit"], ["Replies received", 16, "users"], ["Mentions", 3, "globe"]];
        return '<div class="dash-demo-notice">' + icon("globe") + "<span>Community conversations and interaction counts are sample content for this frontend demonstration.</span></div>" +
            '<div class="dash-stats dash-community-stats">' + counters.map(function (item) { return statCard(item[0], item[1], item[2], "Sample interactions"); }).join("") + "</div>" +
            '<div class="dash-toolbar"><div class="dash-tabs dash-community-tabs" role="tablist" aria-label="Community activity categories">' + ["All Activity", "My Discussions", "My Comments", "Replies", "Mentions"].map(function (item, index) { return '<button type="button" role="tab" aria-selected="' + (index === 0) + '" data-community-tab="' + (index === 0 ? "" : item) + '">' + item + "</button>"; }).join("") + '</div><button class="dash-btn" type="button" data-action="followed-discussions">' + icon("bookmark") + "Followed discussions</button></div>" +
            '<div class="dash-card"><div class="dash-community-feed" data-community-feed>' + state.discussions.map(discussionCard).join("") + "</div></div>";
    }

    function discussionCard(item) {
        return '<article class="dash-discussion" data-discussion data-type="' + escapeHTML(item.type) + '"><div class="dash-discussion__author">' + imageTag(item.avatar, "", "") + "<strong>" + escapeHTML(item.author) + "</strong><small>" + escapeHTML(item.time) + '</small></div><h3>' + escapeHTML(item.title) + '</h3><p>' + escapeHTML(item.body) + '</p><div class="dash-discussion__meta"><span>' + icon("message") + " " + item.replies + " replies</span><span>" + icon("check") + " " + item.likes + " appreciations</span><span>" + escapeHTML(item.type) + "</span></div></article>";
    }

    function notificationsMarkup() {
        return '<div class="dash-demo-notice">' + icon("bell") + "<span>Notification updates are stored locally in this browser and are not real-time.</span></div>" +
            '<div class="dash-notifications-toolbar"><div class="dash-tabs" role="tablist" aria-label="Notification categories">' + ["All", "Articles", "Community", "Followers", "System"].map(function (item, index) { return '<button type="button" role="tab" aria-selected="' + (index === 0) + '" data-notification-tab="' + item + '">' + item + "</button>"; }).join("") + '</div><button class="dash-btn" type="button" data-action="mark-all-read">' + icon("check") + 'Mark All as Read</button></div>' +
            '<section class="dash-card"><div class="dash-notification-list" data-notification-list>' + state.notifications.map(notificationCard).join("") + '</div><div class="dash-empty" hidden><span class="dash-empty__icon">' + icon("bell") + '</span><h3>All caught up</h3><p>There are no notifications in this category.</p></div></section>';
    }

    function notificationCard(item) {
        return '<article class="dash-notification' + (item.read ? "" : " is-unread") + '" data-notification data-id="' + escapeHTML(item.id) + '" data-category="' + escapeHTML(item.category) + '"><span class="dash-notification__icon">' + icon(item.icon) + '</span><div class="dash-notification__body"><strong>' + escapeHTML(item.title) + '</strong><p>' + escapeHTML(item.detail) + '</p></div><div class="dash-notification__meta"><time>' + escapeHTML(item.time) + '</time><div class="dash-row-actions"><button class="dash-icon-action" type="button" data-action="toggle-notification" data-id="' + escapeHTML(item.id) + '" aria-label="' + (item.read ? "Mark as unread" : "Mark as read") + '">' + icon(item.read ? "bookmark" : "check") + '</button><button class="dash-icon-action dash-icon-action--danger" type="button" data-action="delete-notification" data-id="' + escapeHTML(item.id) + '" aria-label="Delete notification">' + icon("trash") + "</button></div></div></article>";
    }

    function settingsMarkup() {
        const tabs = [["General", "settings"], ["Profile", "users"], ["Notifications", "bell"], ["Privacy", "shield"], ["Security", "file"], ["Danger Zone", "trash"]];
        return '<div class="dash-demo-notice">' + icon("settings") + "<span>Settings are demonstration controls only. They do not update a server account or security credentials.</span></div>" +
            '<div class="dash-settings-layout"><nav class="dash-settings-nav" role="tablist" aria-label="Settings sections">' + tabs.map(function (item, index) { return '<button type="button" role="tab" aria-selected="' + (index === 0) + '" data-settings-tab="' + slugify(item[0]) + '">' + icon(item[1]) + "<span>" + item[0] + "</span></button>"; }).join("") + "</nav><div class=\"dash-settings-panels\">" +
            settingsPanel("general", '<form data-settings-general><div class="dash-form-grid">' + profileField("Full name", "name", state.profile.name, "text", false) + profileField("Username", "username", state.profile.username, "text", false) + profileField("Email address", "email", state.profile.email, "email", false) + '<div class="dash-form-field"><label for="setting-language">Language</label><select id="setting-language" class="dash-select" name="language">' + ["English", "French", "Spanish"].map(function (language) { return '<option' + ((state.settings.language || "English") === language ? " selected" : "") + ">" + language + "</option>"; }).join("") + '</select></div><div class="dash-form-field"><label for="setting-timezone">Time zone</label><select id="setting-timezone" class="dash-select" name="timezone">' + ["Europe/London", "Asia/Dhaka", "America/New_York", "UTC"].map(function (timezone) { return '<option' + ((state.settings.timezone || "Europe/London") === timezone ? " selected" : "") + ">" + timezone + "</option>"; }).join("") + '</select></div><div class="dash-form-field"><label for="setting-role">Demo account type</label><select id="setting-role" class="dash-select" name="role">' + ["General Reader", "Law Student", "Legal Professional", "Researcher / Academic", "Author / Writer"].map(function (role) { return '<option' + (state.profile.role === role ? " selected" : "") + ">" + role + "</option>"; }).join("") + "</select><small>Switch the sample role to preview one flexible dashboard experience.</small></div></div><div class=\"dash-form-actions\"><button class=\"dash-btn dash-btn--primary\" type=\"submit\">Save Demonstration Changes</button></div></form>") +
            settingsPanel("profile", switchRows([["publicProfile", "Public profile", "Let other members find your profile."], ["showProfessional", "Professional information", "Show your title and organization."], ["showArticles", "Published articles", "Display your publications on your profile."], ["showFollowers", "Follower count", "Show your community following count."]])) +
            settingsPanel("notifications", switchRows([["emailNotifications", "Email notifications", "Receive optional updates by email."], ["followerNotifications", "New followers", "Know when a reader follows your profile."], ["articleNotifications", "Article interactions", "Get updates on comments and article activity."], ["communityNotifications", "Community replies", "Hear when people reply to your discussions."], ["editorialNotifications", "Editorial status updates", "Receive updates about submissions."]])) +
            settingsPanel("privacy", switchRows([["publicProfile", "Profile visibility", "Allow your profile to be viewed by other members."], ["searchVisibility", "Search engine visibility", "Allow public profile pages to appear in search engines."], ["publicActivity", "Public activity", "Show selected contributions on your profile."], ["communityInteractions", "Community interactions", "Let other members mention you in discussions."]])) +
            settingsPanel("security", '<form class="dash-security-form" data-security-form><div class="dash-form-grid"><div class="dash-form-field dash-form-field--full"><label for="current-password">Current password</label><input class="dash-field" id="current-password" type="password" autocomplete="current-password" required></div><div class="dash-form-field"><label for="new-password">New password</label><input class="dash-field" id="new-password" type="password" minlength="8" autocomplete="new-password" required></div><div class="dash-form-field"><label for="confirm-password">Confirm new password</label><input class="dash-field" id="confirm-password" type="password" minlength="8" autocomplete="new-password" required></div></div><div class="dash-form-actions"><button class="dash-btn dash-btn--primary" type="submit">Preview Password Change</button></div><p class="dash-form-hint">No password will be changed in this frontend demonstration.</p></form><hr><h3>Active sessions · sample data</h3><div class="dash-session-list" data-session-list>' + state.sessions.map(function (session, index) { return '<div class="dash-switch-row"><div><strong>' + escapeHTML(session) + '</strong><small>' + (index === 0 ? "This demonstration device" : "Sample active session") + '</small></div>' + (index === 0 ? '<span class="dash-status dash-status--published">Current</span>' : '<button type="button" class="dash-btn dash-btn--danger" data-action="end-session" data-index="' + index + '">End Session</button>') + "</div>"; }).join("") + "</div>") +
            settingsPanel("danger-zone", '<section class="dash-card dash-danger-zone"><div class="dash-card__header"><div><h2>Deactivate account</h2><p>Temporarily make an account unavailable.</p></div></div><div class="dash-card__body"><p>This control only demonstrates a confirmation. It does not change account status.</p><button class="dash-btn dash-btn--danger" type="button" data-action="deactivate-account">Deactivate Account</button></div></section><section class="dash-card dash-danger-zone"><div class="dash-card__header"><div><h2>Delete account</h2><p>Account deletion is permanent when supported by a real service.</p></div></div><div class="dash-card__body"><p>This demonstration cannot delete an account or any server-side information.</p><button class="dash-btn dash-btn--danger" type="button" data-action="delete-account">Delete Account</button></div></section>')
            + "</div></div>";
    }

    function settingsPanel(id, content) {
        return '<section class="dash-card dash-setting-panel" data-settings-panel="' + id + '"' + (id === "general" ? "" : " hidden") + ">" + content + "</section>";
    }

    function switchRows(items) {
        return '<div class="dash-switch-list">' + items.map(function (item) { return '<div class="dash-switch-row"><div><strong>' + escapeHTML(item[1]) + '</strong><small>' + escapeHTML(item[2]) + '</small></div><label class="dash-switch"><input type="checkbox" data-setting-toggle="' + item[0] + '"' + (state.settings[item[0]] ? " checked" : "") + '><span></span></label></div>'; }).join("") + "</div>";
    }

    function helpMarkup() {
        const destinations = { articles: "My Articles", profile: "My Profile", bookmarks: "Bookmarks", submissions: "Submission Status", settings: "Account Settings" };
        const questions = [
            ["How do I submit an article?", "Start with Write an Article in your workspace. Add a clear title, choose a legal topic, and provide sources. Submission in this demonstration is local only.", "articles"],
            ["Can I update my profile and author details?", "Open My Profile and choose Edit Profile. Changes are saved in this browser for demonstration purposes.", "profile"],
            ["How do I save an article for later?", "Use the bookmark control on a recommended article or open the Bookmarks page to manage your reading list.", "bookmarks"],
            ["Where can I see editorial feedback?", "Open Submission Status to review sample statuses, feedback, and timelines.", "submissions"],
            ["How do I change notifications or privacy preferences?", "Open Account Settings and choose the matching settings section. Controls here do not affect a real account.", "settings"],
            ["How can I report inappropriate content?", "Use the public Contact Us page to reach the platform team. Avoid including sensitive personal or legal information.", "contact"]
        ];
        return '<div class="dash-demo-notice">' + icon("help") + "<span>Help articles explain the current frontend demonstration. Some features will need backend integration.</span></div>" +
            '<div class="dash-toolbar"><label class="dash-search">' + icon("search") + '<input class="dash-field" type="search" placeholder="Search help articles" aria-label="Search help articles" data-help-search></label></div>' +
            '<div class="dash-help-grid">' + [["Account & Profile", "users"], ["Publishing & Articles", "book"], ["Community Guidelines", "globe"]].map(function (item, index) { return '<a class="dash-help-card" href="#help-faq-' + index + '"><span class="dash-help-card__icon">' + icon(item[1]) + "</span><h3>" + item[0] + "</h3><p>Browse practical guidance and common questions.</p></a>"; }).join("") + "</div>" +
            '<div class="dash-two-col"><section class="dash-card">' + cardHeader("Frequently asked questions", "Search the workspace help guide") + '<div class="dash-card__body dash-faq-list" data-help-list>' + questions.map(function (item, index) { return '<details id="help-faq-' + index + '" data-help-item data-search="' + escapeHTML(item[0] + " " + item[1]) + '"><summary>' + escapeHTML(item[0]) + '<span aria-hidden="true">+</span></summary><p>' + escapeHTML(item[1]) + (item[2] === "contact" ? ' <a href="/contact/">Contact Us →</a>' : ' <a href="/dashboard/' + item[2] + '/">Open ' + escapeHTML(destinations[item[2]]) + " →</a>") + "</p></details>"; }).join("") + "</div></section>" +
            '<aside class="dash-card">' + cardHeader("Need a person?", "The support channel is a public page") + '<div class="dash-card__body"><p class="dash-help-aside-copy">For help with the site, editorial questions, or inappropriate content, get in touch with the Law Anweshon team.</p><a class="dash-btn dash-btn--primary" href="/contact/">' + icon("message") + "Contact Support</a><div class=\"dash-help-legal-links\"><a href=\"/privacy/\">Privacy Policy</a><a href=\"/terms/\">Terms &amp; Conditions</a></div></div></aside></div>";
    }

    function render() {
        const renderers = {
            overview: overviewMarkup,
            profile: profileMarkup,
            articles: articleManagementMarkup,
            editor: editorMarkup,
            drafts: draftsMarkup,
            submissions: submissionsMarkup,
            bookmarks: bookmarksMarkup,
            "reading-history": readingMarkup,
            following: followingMarkup,
            community: communityMarkup,
            notifications: notificationsMarkup,
            settings: settingsMarkup,
            help: helpMarkup
        };
        const renderPage = renderers[page];
        if (!renderPage) {
            app.innerHTML = emptyState("Workspace page unavailable", "This dashboard section is not available.", "help", "");
            return;
        }
        app.innerHTML = renderPage();
        addMissingPlaceholders(app);
        pageActions();
        updateHeader();
        if (page === "drafts" || page === "bookmarks" || page === "reading-history") updateFilteredList();
        if (page === "articles") {
            const query = new URLSearchParams(window.location.search).get("q") || "";
            const search = app.querySelector("[data-filter-search]");
            if (search) search.value = query.trim();
            applyArticleFilters();
        }
        if (page === "editor") updateEditorMetrics();
    }

    function addMissingPlaceholders(root) {
        const fields = root.querySelectorAll(
            'input:not([placeholder]):not([type="checkbox"]):not([type="radio"]):not([type="file"]):not([type="hidden"]):not([type="date"]):not([type="submit"]):not([type="button"]), textarea:not([placeholder])'
        );
        fields.forEach(function (field) {
            const wrapper = field.closest(".dash-form-field");
            const label = wrapper ? wrapper.querySelector("label") : null;
            const labelText = label ? label.textContent.replace(/\s+/g, " ").trim() : field.name;
            const cleanLabel = labelText.replace(/\s*\(optional\)\s*/i, "").toLowerCase();
            if (field.type === "email") {
                field.placeholder = "you@example.com";
            } else if (field.type === "password") {
                field.placeholder = field.id === "confirm-password"
                    ? "Re-enter your new password"
                    : "Enter " + cleanLabel;
            } else if (field.type === "url") {
                field.placeholder = field.id === "profile-linkedin"
                    ? "https://linkedin.com/in/your-profile"
                    : "https://yourwebsite.com";
            } else if (field.id === "profile-interests") {
                field.placeholder = "e.g. Human rights, constitutional law";
            } else if (field.tagName === "TEXTAREA") {
                field.placeholder = field.id === "profile-bio"
                    ? "Introduce your background, interests, and experience."
                    : "Write " + cleanLabel;
            } else {
                field.placeholder = "Enter " + cleanLabel;
            }
        });
        if (page === "following") applyFollowFilter();
        if (page === "notifications") applyNotificationFilter();
        if (page === "help") applyHelpFilter();
        if (page === "community") applyCommunityFilter();
        if (page === "profile") updateProfileCompletion();
    }

    function updateHeader() {
        const name = document.querySelector("[data-dashboard-user-name]");
        const role = document.querySelector("[data-dashboard-user-role]");
        const avatar = document.querySelector(".dashboard-profile-trigger .dashboard-avatar img");
        const articleCount = document.querySelector("[data-article-count]");
        const draftCount = document.querySelector("[data-draft-count]");
        const unreadCount = state.notifications.filter(function (item) { return !item.read; }).length;
        const unreadBadge = document.querySelector("[data-sidebar-unread]");
        const unreadDot = document.querySelector("[data-header-unread]");
        if (name) name.textContent = state.profile.name;
        if (role) role.textContent = state.profile.role;
        if (avatar) avatar.src = safeImage(state.profile.avatar, demo.profile.avatar);
        if (articleCount) articleCount.textContent = String(state.articles.length);
        if (draftCount) draftCount.textContent = String(state.drafts.length);
        if (unreadBadge) {
            unreadBadge.textContent = String(unreadCount);
            unreadBadge.hidden = unreadCount === 0;
        }
        if (unreadDot) unreadDot.hidden = unreadCount === 0;
    }

    function updateFilteredList() {
        const list = app.querySelector("[data-client-list]");
        if (!list) return;
        const search = (app.querySelector("[data-filter-search]") || {}).value || "";
        const category = (app.querySelector("[data-filter-category]") || {}).value || "";
        const sort = (app.querySelector("[data-filter-sort]") || {}).value || "newest";
        const period = (app.querySelector("[data-history-period]") || {}).value || "all";
        const items = Array.from(list.querySelectorAll("[data-client-item]"));
        let matches = items.filter(function (item) {
            const includesSearch = (item.dataset.search || "").toLowerCase().includes(search.toLowerCase());
            const includesCategory = !category || item.dataset.category === category;
            let includesPeriod = true;
            if (page === "reading-history" && period !== "all") {
                const itemDate = new Date((item.dataset.date || "") + "T12:00:00");
                const today = new Date();
                today.setHours(12, 0, 0, 0);
                const elapsed = Math.floor((today - itemDate) / 86400000);
                includesPeriod = !Number.isNaN(itemDate.getTime()) && (period === "today" ? elapsed === 0 : period === "week" ? elapsed >= 0 && elapsed < 7 : elapsed >= 0 && elapsed < 31);
            }
            return includesSearch && includesCategory && includesPeriod;
        });
        matches.sort(function (a, b) {
            if (sort === "title") return (a.dataset.search || "").localeCompare(b.dataset.search || "");
            const comparison = (a.dataset.date || "").localeCompare(b.dataset.date || "");
            return sort === "oldest" ? comparison : -comparison;
        });
        const pageSize = Number(list.dataset.pageSize) || 5;
        const pageCount = Math.max(1, Math.ceil(matches.length / pageSize));
        const currentPage = Math.min(Math.max(1, Number(list.dataset.currentPage) || 1), pageCount);
        list.dataset.currentPage = String(currentPage);
        const start = (currentPage - 1) * pageSize;
        const visibleItems = new Set(matches.slice(start, start + pageSize));
        items.forEach(function (item) { item.hidden = !visibleItems.has(item); });
        const empty = app.querySelector("[data-list-empty]");
        if (empty) empty.hidden = matches.length > 0;
        const pagination = app.querySelector(".dash-pagination");
        if (pagination) pagination.hidden = matches.length <= pageSize;
        const summary = app.querySelector("[data-page-summary]");
        if (summary) summary.textContent = matches.length ? "Showing " + (start + 1) + "–" + Math.min(start + pageSize, matches.length) + " of " + matches.length : "No results";
        const current = app.querySelector("[data-page-current]");
        if (current) current.textContent = currentPage + " / " + pageCount;
        const previous = app.querySelector("[data-page-prev]");
        const next = app.querySelector("[data-page-next]");
        if (previous) previous.disabled = currentPage <= 1;
        if (next) next.disabled = currentPage >= pageCount;
        const results = app.querySelector("[data-results-count]");
        if (results) results.textContent = matches.length + (matches.length === 1 ? " result" : " results");
    }

    function applyArticleFilters() {
        const search = ((app.querySelector("[data-filter-search]") || {}).value || "").trim().toLowerCase();
        const category = (app.querySelector("[data-filter-category]") || {}).value || "";
        const sort = (app.querySelector("[data-filter-sort]") || {}).value || "newest";
        const selectedStatus = app.querySelector('[data-status-tab][aria-selected="true"]');
        const status = selectedStatus ? selectedStatus.dataset.statusTab : "";
        const rows = Array.from(app.querySelectorAll("[data-article-table] [data-client-item]"));
        const visibleRows = rows.filter(function (row) {
            const searchMatches = (row.dataset.search || "").toLowerCase().includes(search);
            const categoryMatches = !category || row.dataset.category === category;
            const statusMatches = !status || row.dataset.status.toLowerCase().includes(status.toLowerCase());
            return searchMatches && categoryMatches && statusMatches;
        });
        visibleRows.sort(function (a, b) {
            if (sort === "title") return (a.dataset.search || "").localeCompare(b.dataset.search || "");
            const comparison = (a.dataset.date || "").localeCompare(b.dataset.date || "");
            return sort === "oldest" ? comparison : -comparison;
        });
        const tableBody = app.querySelector("[data-article-table]");
        visibleRows.forEach(function (row) { tableBody.appendChild(row); row.hidden = false; });
        rows.forEach(function (row) { if (!visibleRows.includes(row)) row.hidden = true; });
        let empty = app.querySelector("[data-article-empty]");
        if (!empty) {
            empty = document.createElement("tr");
            empty.dataset.articleEmpty = "";
            empty.innerHTML = '<td colspan="6"><div class="dash-empty"><span class="dash-empty__icon">' + icon("search") + "</span><h3>No articles match</h3><p>Change your filters or search terms.</p></div></td>";
            tableBody.appendChild(empty);
        }
        empty.hidden = visibleRows.length > 0;
        const count = app.querySelector("[data-results-count]");
        if (count) count.textContent = visibleRows.length + (visibleRows.length === 1 ? " article" : " articles");
    }

    function setActiveTab(selector, selected) {
        app.querySelectorAll(selector).forEach(function (tab) {
            const active = tab === selected;
            tab.setAttribute("aria-selected", String(active));
        });
    }

    function applyFollowFilter() {
        const panel = app.querySelector('[data-follow-panel]:not([hidden])');
        if (!panel) return;
        const search = (app.querySelector("[data-follow-search]") || {}).value || "";
        const cards = Array.from(panel.querySelectorAll("[data-follow-card]"));
        const visible = cards.filter(function (card) { return (card.dataset.search || "").toLowerCase().includes(search.toLowerCase()); });
        cards.forEach(function (card) { card.hidden = !visible.includes(card); });
        const count = app.querySelector("[data-follow-count]");
        if (count) count.textContent = visible.length + (visible.length === 1 ? " result" : " results");
    }

    function applyNotificationFilter() {
        const selected = app.querySelector("[data-notification-tab][aria-selected=\"true\"]");
        const category = selected ? selected.dataset.notificationTab : "All";
        const notifications = Array.from(app.querySelectorAll("[data-notification]"));
        const visible = notifications.filter(function (item) { return category === "All" || item.dataset.category === category; });
        notifications.forEach(function (item) { item.hidden = !visible.includes(item); });
        const empty = app.querySelector(".dash-notification-list + .dash-empty");
        if (empty) empty.hidden = visible.length > 0;
    }

    function applyCommunityFilter() {
        const tab = app.querySelector("[data-community-tab][aria-selected=\"true\"]");
        const type = tab ? tab.dataset.communityTab : "";
        app.querySelectorAll("[data-discussion]").forEach(function (discussion) {
            discussion.hidden = Boolean(type && discussion.dataset.type !== type);
        });
    }

    function applyHelpFilter() {
        const search = (app.querySelector("[data-help-search]") || {}).value || "";
        app.querySelectorAll("[data-help-item]").forEach(function (item) {
            item.hidden = !(item.dataset.search || "").toLowerCase().includes(search.toLowerCase());
        });
    }

    function updateProfileCompletion() {
        const fields = ["name", "title", "country", "bio"];
        const complete = Math.round(fields.filter(function (field) { return String(state.profile[field] || "").trim(); }).length / fields.length * 100);
        const label = app.querySelector("[data-profile-completion-label]");
        const progress = app.querySelector("[data-profile-progress]");
        if (label) label.textContent = complete + "%";
        if (progress) progress.style.width = complete + "%";
    }

    function profileFormValues() {
        return {
            name: state.profile.name,
            username: state.profile.username,
            email: state.profile.email,
            title: state.profile.title,
            organization: state.profile.organization,
            country: state.profile.country,
            website: state.profile.website,
            linkedin: state.profile.linkedin,
            interests: state.profile.interests.join(", "),
            bio: state.profile.bio
        };
    }

    function setProfileEditing(editing) {
        const form = app.querySelector("[data-profile-form]");
        if (!form) return;
        form.querySelectorAll("[data-profile-field], [data-avatar-input], [data-profile-image-control]").forEach(function (field) { field.disabled = !editing; });
        const actions = form.querySelector("[data-profile-edit-actions]");
        if (actions) actions.hidden = !editing;
        const fields = form.querySelectorAll("[data-profile-field]");
        fields.forEach(function (field) { if (!editing) field.value = profileFormValues()[field.name] || ""; });
        if (!editing) clearProfileImageSelection();
        root.querySelectorAll('[data-action="edit-profile"]').forEach(function (editButton) { editButton.hidden = editing; });
        if (!editing) {
            const avatar = app.querySelector(".dash-profile-summary__avatar");
            if (avatar) avatar.src = safeImage(state.profile.avatar, demo.profile.avatar);
        }
    }

    function collectEditorData() {
        const contentElement = app.querySelector("[data-editor-content]");
        const imageSource = app.querySelector("[data-editor-image-source]");
        return {
            title: (app.querySelector("[data-editor-title]") || {}).value.trim(),
            excerpt: (app.querySelector("[data-editor-excerpt]") || {}).value.trim(),
            category: (app.querySelector("[data-editor-category]") || {}).value,
            jurisdiction: (app.querySelector("[data-editor-jurisdiction]") || {}).value.trim(),
            publicationType: (app.querySelector("[data-editor-type]") || {}).value,
            image: safeImage(imageSource ? imageSource.value.trim() : "", ""),
            tags: Array.from(app.querySelectorAll("[data-editor-tag]:checked")).map(function (tag) { return tag.value; }),
            content: contentElement ? sanitizeEditorHTML(contentElement.innerHTML) : "",
            words: contentElement ? wordCount(contentElement.innerText || contentElement.textContent) : 0
        };
    }

    function updateEditorMetrics() {
        const data = collectEditorData();
        const wordLabel = app.querySelector("[data-word-count]");
        const wordTotal = app.querySelector("[data-editor-word-total]");
        const titleCount = app.querySelector("[data-title-count]");
        const excerptCount = app.querySelector("[data-excerpt-count]");
        const slug = app.querySelector("[data-slug-preview]");
        if (wordLabel) wordLabel.textContent = data.words + " words · " + Math.max(1, Math.ceil(data.words / 200)) + " min read";
        if (wordTotal) wordTotal.textContent = data.words + (data.words === 1 ? " word" : " words");
        if (titleCount) titleCount.textContent = String(data.title.length);
        if (excerptCount) excerptCount.textContent = String(data.excerpt.length);
        if (slug) slug.textContent = slugify(data.title);
        const titleCheck = app.querySelector("[data-check-title]");
        const categoryCheck = app.querySelector("[data-check-category]");
        const contentCheck = app.querySelector("[data-check-content]");
        const citationCheck = app.querySelector("[data-check-citation]");
        if (titleCheck) titleCheck.textContent = data.title.length >= 8 ? "✓" : "○";
        if (categoryCheck) categoryCheck.textContent = data.category ? "✓" : "○";
        if (contentCheck) contentCheck.textContent = data.words >= 100 ? "✓" : "○";
        if (citationCheck) citationCheck.textContent = /citation|source|https?:\/\//i.test(contentText(data.content)) ? "✓" : "○";
    }

    function contentText(html) {
        const doc = new DOMParser().parseFromString(String(html), "text/html");
        return doc.body.textContent || "";
    }

    function saveEditor(submit) {
        const data = collectEditorData();
        const feedback = app.querySelector("[data-editor-feedback]");
        if (!data.title) {
            if (feedback) feedback.textContent = "Add an article title before saving.";
            app.querySelector("[data-editor-title]").focus();
            return;
        }
        if (submit && (!data.category || data.words < 100)) {
            if (feedback) feedback.textContent = !data.category ? "Choose a legal category before submitting." : "Add at least 100 words before submitting for review.";
            if (!data.category) app.querySelector("[data-editor-category]").focus();
            else app.querySelector("[data-editor-content]").focus();
            return;
        }
        const idFromRoute = root.dataset.articleId ? "draft-" + root.dataset.articleId : "";
        const existing = (idFromRoute && articleRecord(idFromRoute)) || (idFromRoute && articleRecord("art-" + root.dataset.articleId));
        const identifier = existing ? existing.id : "draft-" + Date.now();
        const currentDate = new Date().toISOString().slice(0, 10);
        const record = Object.assign({}, existing || {}, data, {
            id: identifier,
            author: state.profile.name,
            updated: currentDate,
            date: currentDate,
            status: submit ? "Under Review" : "Draft",
            views: existing ? existing.views || 0 : 0,
            readTime: Math.max(1, Math.ceil(data.words / 200))
        });
        state.drafts = state.drafts.filter(function (item) { return item.id !== identifier; });
        state.articles = state.articles.filter(function (item) { return item.id !== identifier; });
        if (submit) {
            state.articles.unshift(record);
            state.submissions.unshift({
                id: "sub-" + Date.now(),
                title: record.title,
                status: "Under Editorial Review",
                submitted: currentDate,
                updated: currentDate,
                feedback: "Your demonstration submission is ready for editorial review. No content has been sent to an editorial team.",
                timeline: [{ title: "Article submitted", date: formatDate(currentDate), done: true }, { title: "Editorial review started", date: "Not started · demonstration", done: false }]
            });
        } else {
            state.drafts.unshift(record);
        }
        saveState();
        updateHeader();
        const indicator = app.querySelector("[data-save-indicator]");
        if (indicator) {
            indicator.textContent = "Saved in this browser";
            indicator.classList.add("is-saved");
        }
        if (feedback) feedback.textContent = submit ? "Submission status added to your demonstration workspace." : "Draft saved to this browser.";
        toast(submit ? "Demo submission saved locally." : "Draft saved locally.");
    }

    function showEditorPreview() {
        const panel = app.querySelector("[data-editor-preview-panel]");
        if (!panel) return;
        const data = collectEditorData();
        const coverZone = app.querySelector('[data-image-dropzone="cover"]');
        const localCover = coverZone && coverZone.dataset.previewSrc;
        const coverMarkup = localCover ? '<img src="' + escapeHTML(localCover) + '" alt="' + escapeHTML(data.title || "Article cover preview") + '">' : (data.image ? imageTag(data.image, data.title, "") : "");
        panel.hidden = false;
        panel.innerHTML = '<div class="dash-preview"><div class="dash-preview__image">' + coverMarkup + '</div><p class="dash-section-kicker">' + escapeHTML(data.category || "Legal analysis") + " · " + escapeHTML(data.publicationType) + '</p><h1>' + escapeHTML(data.title || "Untitled article") + '</h1><p class="dash-preview__excerpt">' + escapeHTML(data.excerpt) + '</p><div class="dash-author-line">' + imageTag(state.profile.avatar, "", "") + "<span>" + escapeHTML(state.profile.name) + " · " + data.words + " words</span></div><div class=\"dash-preview__content\">" + sanitizeEditorHTML(data.content) + '</div><button class="dash-btn" type="button" data-action="close-preview">Close Preview</button></div>';
        panel.scrollIntoView({ behavior: "smooth", block: "start" });
    }

    function renderEditorCover(url, fileName) {
        const zone = app.querySelector('[data-image-dropzone="cover"]');
        if (!zone) return;
        const safe = safeImage(url, "");
        const image = zone.querySelector("[data-editor-cover-image]");
        const empty = zone.querySelector("[data-image-empty]");
        const preview = zone.querySelector("[data-editor-image-preview]");
        const name = zone.querySelector("[data-image-file-name]");
        if (image) {
            if (safe) image.src = safe;
            else image.removeAttribute("src");
        }
        if (empty) empty.hidden = Boolean(safe);
        if (preview) preview.hidden = !safe;
        if (name) name.textContent = safe ? (fileName || "Current cover image") : "";
        zone.classList.toggle("has-image", Boolean(safe));
    }

    function clearEditorImageSelection() {
        const input = app.querySelector("[data-editor-image-file]");
        const zone = app.querySelector('[data-image-dropzone="cover"]');
        const source = app.querySelector("[data-editor-image-source]");
        if (input) input.value = "";
        if (zone) zone.removeAttribute("data-preview-src");
        if (source) source.value = "";
        renderEditorCover("");
    }

    function previewImageFile(input, file) {
        if (!file) return;
        const supportedTypes = ["image/jpeg", "image/png", "image/gif", "image/webp"];
        if (supportedTypes.indexOf(file.type) === -1) {
            input.value = "";
            toast("Choose a JPG, PNG, GIF or WEBP image.", "warning");
            return;
        }
        if (file.size > 8 * 1024 * 1024) {
            input.value = "";
            toast("Choose an image that is 8 MB or smaller.", "warning");
            return;
        }
        const reader = new FileReader();
        reader.addEventListener("load", function () {
            if (typeof reader.result !== "string") {
                toast("Could not preview this image file.", "warning");
                return;
            }
            const zone = input.closest("[data-image-dropzone]");
            if (zone) zone.dataset.previewSrc = reader.result;
            const isCover = input.matches("[data-editor-image-file]");
            if (isCover) {
                renderEditorCover(reader.result, file.name);
            } else {
                const metadata = app.querySelector("[data-profile-image-meta]");
                if (metadata) {
                    metadata.querySelector("[data-image-file-name]").textContent = file.name;
                    metadata.hidden = false;
                }
                const avatar = app.querySelector(".dash-profile-summary__avatar");
                const preview = app.querySelector("[data-profile-upload-preview]");
                if (avatar) avatar.src = reader.result;
                if (preview) preview.src = reader.result;
            }
        });
        reader.addEventListener("error", function () { toast("Could not preview this image file.", "warning"); });
        reader.readAsDataURL(file);
    }

    function clearProfileImageSelection() {
        const input = app.querySelector("[data-avatar-input]");
        const zone = app.querySelector('[data-image-dropzone="profile"]');
        const metadata = app.querySelector("[data-profile-image-meta]");
        const avatar = app.querySelector(".dash-profile-summary__avatar");
        const preview = app.querySelector("[data-profile-upload-preview]");
        const image = safeImage(state.profile.avatar, demo.profile.avatar);
        if (input) input.value = "";
        if (zone) zone.removeAttribute("data-preview-src");
        if (avatar) avatar.src = image;
        if (preview) preview.src = image;
        if (metadata) {
            metadata.hidden = true;
            metadata.querySelector("[data-image-file-name]").textContent = "";
        }
    }

    function toggleArrayValue(array, value) {
        const index = array.indexOf(value);
        if (index >= 0) array.splice(index, 1);
        else array.push(value);
    }

    function saveAndRefresh(message) {
        saveState();
        render();
        if (message) toast(message);
    }

    function handleAction(action, target) {
        const id = target.dataset.id;
        if (action === "edit-profile") {
            setProfileEditing(true);
            const name = app.querySelector("#profile-name");
            if (name) name.focus();
        } else if (action === "cancel-profile") {
            setProfileEditing(false);
        } else if (action === "save-draft") {
            saveEditor(false);
        } else if (action === "submit-review") {
            saveEditor(true);
        } else if (action === "editor-preview") {
            showEditorPreview();
        } else if (action === "close-preview") {
            const panel = app.querySelector("[data-editor-preview-panel]");
            if (panel) panel.hidden = true;
        } else if (action === "clear-editor-image") {
            clearEditorImageSelection();
        } else if (action === "clear-profile-image") {
            clearProfileImageSelection();
        } else if (action === "toggle-bookmark" || action === "remove-bookmark") {
            toggleArrayValue(state.bookmarks, id);
            saveAndRefresh(action === "remove-bookmark" ? "Article removed from your reading list." : state.bookmarks.includes(id) ? "Article saved to your reading list." : "Article removed from your reading list.");
        } else if (action === "toggle-author") {
            toggleArrayValue(state.followedAuthors, id);
            saveAndRefresh(state.followedAuthors.includes(id) ? "You are now following this author." : "Author removed from your following list.");
        } else if (action === "toggle-topic") {
            toggleArrayValue(state.followedTopics, id);
            saveAndRefresh(state.followedTopics.includes(id) ? "Topic added to your following list." : "Topic removed from your following list.");
        } else if (action === "delete-draft") {
            const draft = state.drafts.find(function (item) { return item.id === id; });
            if (draft) askConfirmation("Delete this draft?", "This removes the draft from this browser's demonstration workspace.", "Delete Draft", function () {
                state.drafts = state.drafts.filter(function (item) { return item.id !== id; });
                saveAndRefresh("Draft deleted.");
            }, true);
        } else if (action === "preview-draft") {
            const draft = articleRecord(id);
            if (draft) {
                const previewWindow = window.open("", "_blank");
                if (!previewWindow) {
                    toast("Allow pop-ups to preview this draft.", "warning");
                    return;
                }
                previewWindow.document.title = draft.title;
                previewWindow.document.body.innerHTML = '<main style="max-width:760px;margin:4rem auto;font:18px/1.7 sans-serif;color:#263b32"><h1>' + escapeHTML(draft.title) + "</h1>" + sanitizeEditorHTML(draft.content || "") + "</main>";
            }
        } else if (action === "clear-history") {
            askConfirmation("Clear your reading history?", "All sample history entries will be removed from this browser.", "Clear History", function () {
                state.history = [];
                saveAndRefresh("Reading history cleared.");
            }, true);
        } else if (action === "duplicate-article") {
            const article = articleRecord(id);
            if (article) {
                const duplicate = Object.assign({}, article, { id: "draft-" + Date.now(), title: article.title + " (copy)", status: "Draft", updated: new Date().toISOString().slice(0, 10), views: 0 });
                state.drafts.unshift(duplicate);
                saveAndRefresh("A copy was added to your drafts.");
            }
        } else if (action === "submission-details") {
            const card = target.closest(".dash-submission-card");
            const timeline = card && card.querySelector("[data-submission-timeline]");
            if (timeline) {
                timeline.hidden = !timeline.hidden;
                target.textContent = timeline.hidden ? "View Details" : "Hide Details";
            }
        } else if (action === "mark-all-read") {
            state.notifications.forEach(function (item) { item.read = true; });
            saveAndRefresh("All notifications marked as read.");
        } else if (action === "toggle-notification") {
            const notification = state.notifications.find(function (item) { return item.id === id; });
            if (notification) notification.read = !notification.read;
            saveAndRefresh(notification && notification.read ? "Notification marked as read." : "Notification marked as unread.");
        } else if (action === "delete-notification") {
            state.notifications = state.notifications.filter(function (item) { return item.id !== id; });
            saveAndRefresh("Notification deleted.");
        } else if (action === "followed-discussions") {
            toast("Followed discussions are sample content in this workspace.");
        } else if (action === "end-session") {
            askConfirmation("End this sample session?", "This only removes the demonstration session from this browser.", "End Session", function () {
                state.sessions.splice(Number(target.dataset.index), 1);
                saveAndRefresh("Sample session removed.");
            }, true);
        } else if (action === "deactivate-account" || action === "delete-account") {
            askConfirmation(action === "delete-account" ? "Delete account?" : "Deactivate account?", "This control is a demonstration only. No account or personal data will be changed.", "Understood", function () { toast("No account changes were made."); }, action === "delete-account");
        }
    }

    app.addEventListener("click", function (event) {
        const imageBrowse = event.target.closest("[data-image-browse]");
        if (imageBrowse && app.contains(imageBrowse) && !imageBrowse.disabled) {
            const dropzone = imageBrowse.closest("[data-image-dropzone]");
            const input = dropzone && dropzone.querySelector('input[type="file"]');
            if (input && input.matches("[data-avatar-input]") && input.disabled) setProfileEditing(true);
            if (input && !input.disabled) input.click();
            return;
        }
        const formatButton = event.target.closest("[data-format]");
        if (formatButton && app.contains(formatButton)) {
            const command = formatButton.dataset.format;
            if (command === "createLink") {
                const url = window.prompt("Enter a full https:// link to insert:");
                if (url && /^https:\/\//i.test(url.trim())) document.execCommand(command, false, url.trim());
                else if (url) toast("Only secure https:// links can be inserted.", "warning");
            } else if (!document.execCommand(command, false, null)) {
                toast("This formatting command is not available in your browser.", "warning");
            }
            const content = app.querySelector("[data-editor-content]");
            if (content) content.focus();
            updateEditorMetrics();
            return;
        }
        const actionTarget = event.target.closest("[data-action]");
        if (actionTarget && app.contains(actionTarget)) {
            handleAction(actionTarget.dataset.action, actionTarget);
            return;
        }
        const statusTab = event.target.closest("[data-status-tab]");
        if (statusTab && app.contains(statusTab)) {
            setActiveTab("[data-status-tab]", statusTab);
            applyArticleFilters();
            return;
        }
        const followTab = event.target.closest("[data-follow-tab]");
        if (followTab && app.contains(followTab)) {
            setActiveTab("[data-follow-tab]", followTab);
            app.querySelectorAll("[data-follow-panel]").forEach(function (panel) { panel.hidden = panel.dataset.followPanel !== followTab.dataset.followTab; });
            applyFollowFilter();
            return;
        }
        const communityTab = event.target.closest("[data-community-tab]");
        if (communityTab && app.contains(communityTab)) {
            setActiveTab("[data-community-tab]", communityTab);
            applyCommunityFilter();
            return;
        }
        const notificationTab = event.target.closest("[data-notification-tab]");
        if (notificationTab && app.contains(notificationTab)) {
            setActiveTab("[data-notification-tab]", notificationTab);
            applyNotificationFilter();
            return;
        }
        const settingsTab = event.target.closest("[data-settings-tab]");
        if (settingsTab && app.contains(settingsTab)) {
            setActiveTab("[data-settings-tab]", settingsTab);
            app.querySelectorAll("[data-settings-panel]").forEach(function (panel) { panel.hidden = panel.dataset.settingsPanel !== settingsTab.dataset.settingsTab; });
            return;
        }
        const pageButton = event.target.closest("[data-page-prev], [data-page-next]");
        if (pageButton && app.contains(pageButton)) {
            const list = app.querySelector("[data-client-list]");
            if (list) {
                const currentPage = Number(list.dataset.currentPage) || 1;
                list.dataset.currentPage = String(currentPage + (pageButton.matches("[data-page-next]") ? 1 : -1));
                updateFilteredList();
            }
        }
    });

    app.addEventListener("mousedown", function (event) {
        if (event.target.closest("[data-format]")) event.preventDefault();
    });

    app.addEventListener("dragover", function (event) {
        const dropzone = event.target.closest("[data-image-dropzone]");
        if (!dropzone) return;
        event.preventDefault();
        dropzone.classList.add("is-dragging");
    });

    app.addEventListener("dragleave", function (event) {
        const dropzone = event.target.closest("[data-image-dropzone]");
        if (!dropzone || dropzone.contains(event.relatedTarget)) return;
        dropzone.classList.remove("is-dragging");
    });

    app.addEventListener("drop", function (event) {
        const dropzone = event.target.closest("[data-image-dropzone]");
        if (!dropzone) return;
        event.preventDefault();
        dropzone.classList.remove("is-dragging");
        const input = dropzone.querySelector('input[type="file"]');
        const file = event.dataTransfer && event.dataTransfer.files && event.dataTransfer.files[0];
        if (input && file) previewImageFile(input, file);
    });

    root.addEventListener("click", function (event) {
        const actionTarget = event.target.closest("[data-action]");
        if (actionTarget && root.contains(actionTarget) && !app.contains(actionTarget)) {
            handleAction(actionTarget.dataset.action, actionTarget);
        }
    });

    app.addEventListener("input", function (event) {
        if (event.target.matches("[data-filter-search], [data-filter-category], [data-filter-sort], [data-history-period]")) {
            const list = app.querySelector("[data-client-list]");
            if (list) list.dataset.currentPage = "1";
            updateFilteredList();
        } else if (event.target.matches("[data-follow-search]")) {
            applyFollowFilter();
        } else if (event.target.matches("[data-help-search]")) {
            applyHelpFilter();
        } else if (event.target.matches("[data-editor-title], [data-editor-excerpt], [data-editor-content], [data-editor-category], [data-editor-jurisdiction], [data-editor-type], [data-editor-tag]")) {
            updateEditorMetrics();
            const indicator = app.querySelector("[data-save-indicator]");
            if (indicator) {
                indicator.textContent = "Unsaved changes";
                indicator.classList.remove("is-saved");
            }
        } else if (event.target.matches("[data-profile-field]")) {
            if (event.target.name === "bio") {
                const count = app.querySelector("[data-bio-count]");
                if (count) count.textContent = String(event.target.value.length);
            }
        }
    });

    app.addEventListener("change", function (event) {
        if (event.target.matches("[data-filter-category], [data-filter-sort], [data-history-period]")) updateFilteredList();
        if (event.target.matches("[data-format-block]")) {
            const content = app.querySelector("[data-editor-content]");
            const format = event.target.value;
            if (content) {
                content.focus();
                document.execCommand("formatBlock", false, format);
                updateEditorMetrics();
            }
        }
        if (event.target.matches("[data-editor-image-file]")) {
            const file = event.target.files && event.target.files[0];
            if (file) previewImageFile(event.target, file);
        }
        if (event.target.matches("[data-avatar-input]")) {
            const file = event.target.files && event.target.files[0];
            if (file) previewImageFile(event.target, file);
        }
        if (event.target.matches("[data-setting-toggle]")) {
            state.settings[event.target.dataset.settingToggle] = event.target.checked;
            saveState();
            toast("Demonstration preference saved in this browser.");
        }
    });

    app.addEventListener("submit", function (event) {
        if (event.target.matches("[data-profile-form]")) {
            event.preventDefault();
            if (!event.target.reportValidity()) return;
            const form = new FormData(event.target);
            ["name", "username", "email", "title", "organization", "country", "website", "linkedin", "bio"].forEach(function (field) {
                if (form.has(field)) state.profile[field] = String(form.get(field)).trim();
            });
            state.profile.interests = String(form.get("interests") || "").split(",").map(function (interest) { return interest.trim(); }).filter(Boolean);
            saveState();
            render();
            toast("Profile updated in this browser.");
        } else if (event.target.matches("[data-settings-general]")) {
            event.preventDefault();
            const form = new FormData(event.target);
            ["name", "username", "email", "role"].forEach(function (field) { if (form.has(field)) state.profile[field] = String(form.get(field)).trim(); });
            ["language", "timezone"].forEach(function (field) { if (form.has(field)) state.settings[field] = String(form.get(field)); });
            saveState();
            render();
            toast("Demonstration settings saved.");
        } else if (event.target.matches("[data-security-form]")) {
            event.preventDefault();
            const newPassword = event.target.querySelector("#new-password").value;
            const confirmation = event.target.querySelector("#confirm-password").value;
            if (newPassword !== confirmation) {
                event.target.querySelector("#confirm-password").setCustomValidity("Passwords do not match.");
                event.target.querySelector("#confirm-password").reportValidity();
                event.target.querySelector("#confirm-password").setCustomValidity("");
                return;
            }
            event.target.reset();
            toast("Password was not changed; this is a frontend-only demonstration.");
        }
    });

    const sidebar = document.querySelector("[data-dashboard-sidebar]");
    const sidebarOverlay = document.querySelector("[data-sidebar-overlay]");
    function closeMobileSidebar() {
        if (sidebar) sidebar.classList.remove("is-open");
        if (sidebarOverlay) sidebarOverlay.hidden = true;
        if (sidebar) {
            const hidden = window.innerWidth <= 800;
            sidebar.setAttribute("aria-hidden", String(hidden));
            if (hidden) sidebar.setAttribute("inert", "");
            else sidebar.removeAttribute("inert");
        }
        const toggle = document.querySelector("[data-sidebar-open]");
        if (toggle) toggle.setAttribute("aria-expanded", "false");
        document.body.classList.remove("is-mobile-sidebar-open");
    }
    function openMobileSidebar() {
        if (sidebar) sidebar.classList.add("is-open");
        if (sidebar) {
            sidebar.setAttribute("aria-hidden", "false");
            sidebar.removeAttribute("inert");
        }
        if (sidebarOverlay) sidebarOverlay.hidden = false;
        const toggle = document.querySelector("[data-sidebar-open]");
        if (toggle) toggle.setAttribute("aria-expanded", "true");
        document.body.classList.add("is-mobile-sidebar-open");
        const close = document.querySelector("[data-sidebar-close]");
        if (close) close.focus();
    }
    if (sidebar && window.innerWidth <= 800) {
        sidebar.setAttribute("aria-hidden", "true");
        sidebar.setAttribute("inert", "");
    }
    const globalSearch = document.querySelector("[data-dashboard-global-search]");
    const globalSearchClear = document.querySelector("[data-global-search-clear]");
    function updateGlobalSearchClear() {
        if (globalSearchClear && globalSearch) globalSearchClear.hidden = !globalSearch.value.trim();
    }
    if (globalSearch) {
        const query = new URLSearchParams(window.location.search).get("q");
        if (query) globalSearch.value = query;
        globalSearch.addEventListener("input", updateGlobalSearchClear);
        updateGlobalSearchClear();
    }
    if (globalSearchClear && globalSearch) {
        globalSearchClear.addEventListener("click", function () {
            globalSearch.value = "";
            updateGlobalSearchClear();
            const currentUrl = new URL(window.location.href);
            if (currentUrl.searchParams.has("q")) {
                currentUrl.searchParams.delete("q");
                window.history.replaceState(window.history.state, "", currentUrl.pathname + currentUrl.search + currentUrl.hash);
            }
            if (page === "articles") {
                const articleSearch = app.querySelector("[data-filter-search]");
                if (articleSearch) articleSearch.value = "";
                applyArticleFilters();
            }
            globalSearch.focus();
        });
    }

    window.addEventListener("resize", function () {
        if (window.innerWidth > 800) {
            closeMobileSidebar();
            setGlobalSearchOpen(false);
        }
    });
    function setGlobalSearchOpen(open) {
        const form = document.querySelector(".dashboard-global-search");
        const toggle = document.querySelector("[data-global-search-toggle]");
        if (!form) return;
        form.classList.toggle("is-search-open", open);
        if (toggle) {
            toggle.setAttribute("aria-expanded", String(open));
            toggle.setAttribute("aria-label", open ? "Close workspace search" : "Open workspace search");
        }
    }

    document.addEventListener("click", function (event) {
        const toggle = event.target.closest("[data-global-search-toggle]");
        const form = document.querySelector(".dashboard-global-search");
        if (toggle && form) {
            const open = !form.classList.contains("is-search-open");
            setGlobalSearchOpen(open);
            if (open) {
                const search = form.querySelector("[data-dashboard-global-search]");
                if (search) search.focus();
            }
        } else if (form && form.classList.contains("is-search-open") && !form.contains(event.target)) {
            setGlobalSearchOpen(false);
        }
    });

    document.addEventListener("click", function (event) {
        if (event.target.closest("[data-sidebar-open]")) openMobileSidebar();
        else if (event.target.closest("[data-sidebar-close]") || event.target === sidebarOverlay || event.target.closest(".dashboard-nav__link")) closeMobileSidebar();
        else if (event.target.closest("[data-sidebar-collapse]")) {
            document.body.classList.toggle("is-sidebar-collapsed");
            const buttonElement = document.querySelector("[data-sidebar-collapse]");
            const collapsed = document.body.classList.contains("is-sidebar-collapsed");
            if (buttonElement) {
                buttonElement.setAttribute("aria-pressed", String(collapsed));
                buttonElement.setAttribute("aria-label", collapsed ? "Expand sidebar" : "Collapse sidebar");
                buttonElement.title = collapsed ? "Expand sidebar" : "Collapse sidebar";
            }
            try { window.localStorage.setItem("anweshon.dashboard.sidebar-collapsed", String(document.body.classList.contains("is-sidebar-collapsed"))); } catch (error) { toast("Sidebar preference could not be saved.", "warning"); }
        }
    });
    document.addEventListener("keydown", function (event) {
        if (event.key === "Escape") {
            closeMobileSidebar();
            const form = document.querySelector(".dashboard-global-search");
            if (form && form.classList.contains("is-search-open")) {
                setGlobalSearchOpen(false);
                const toggle = document.querySelector("[data-global-search-toggle]");
                if (window.innerWidth <= 800 && toggle) toggle.focus();
            }
        }
        if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
            event.preventDefault();
            setGlobalSearchOpen(true);
            const search = document.querySelector("[data-dashboard-global-search]");
            if (search) search.focus();
        }
    });
    try {
        if (window.localStorage.getItem("anweshon.dashboard.sidebar-collapsed") === "true" && window.innerWidth > 800) {
            document.body.classList.add("is-sidebar-collapsed");
            const collapseButton = document.querySelector("[data-sidebar-collapse]");
            if (collapseButton) {
                collapseButton.setAttribute("aria-pressed", "true");
                collapseButton.setAttribute("aria-label", "Expand sidebar");
                collapseButton.title = "Expand sidebar";
            }
        }
    } catch (error) {
        toast("Sidebar preference could not be loaded.", "warning");
    }

    render();
})();

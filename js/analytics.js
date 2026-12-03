/*
 * Site-wide analytics: Microsoft Clarity (session recordings, heatmaps, custom events).
 *
 * Include on a page with:
 *   <script src="/js/analytics.js" data-page="home" defer></script>
 *
 * Every visit is tagged:
 *   page   = the data-page value (home, coming-soon, ...)
 *   source = ?e=<event> or ?utm_source=<x> from the URL, otherwise "direct"
 *
 * Clicks send a Clarity event named click-<what>-<page>, where <what> is the
 * element's data-track value, or worked out from the link (resume, linkedin,
 * github, github-<repo>, email, nav-<section>, link). Contact form submissions
 * send form-contact-<page>.
 *
 * An element with id="privacy-note" is shown once Clarity is on.
 * The /connect page has its own copy of this setup.
 */
(function () {
    var CLARITY_ID = 'znf3qx511z';

    var me = document.currentScript;
    var page = (me && me.dataset.page) || 'unknown';
    var params = new URLSearchParams(location.search);
    var source = (params.get('e') || params.get('utm_source') || 'direct').toLowerCase();

    (function (c, l, a, r, i, t, y) {
        c[a] = c[a] || function () { (c[a].q = c[a].q || []).push(arguments); };
        t = l.createElement(r); t.async = 1; t.src = 'https://www.clarity.ms/tag/' + i;
        y = l.getElementsByTagName(r)[0]; y.parentNode.insertBefore(t, y);
    })(window, document, 'clarity', 'script', CLARITY_ID);

    window.clarity('set', 'page', page);
    window.clarity('set', 'source', source);

    function track(name) {
        if (window.clarity) window.clarity('event', name);
    }
    window.trackEvent = track;

    function nameFor(el) {
        if (el.dataset && el.dataset.track) return el.dataset.track;
        var href = el.getAttribute('href') || '';
        if (/\.pdf($|\?)/i.test(href)) return 'resume';
        if (/linkedin\.com/i.test(href)) return 'linkedin';
        if (/^mailto:/i.test(href)) return 'email';
        var gh = href.match(/github\.com\/omkar3602\/?([^/?#]*)/i);
        if (gh) return gh[1] ? 'github-' + gh[1].toLowerCase() : 'github';
        if (href.charAt(0) === '#' && href.length > 1) return 'nav-' + href.slice(1);
        if (el.classList && el.classList.contains('filter-btn')) return 'filter-' + (el.dataset.filter || 'x');
        return 'link';
    }

    function wire() {
        var note = document.getElementById('privacy-note');
        if (note) note.hidden = false;

        document.addEventListener('click', function (e) {
            var el = e.target.closest('a[href], button, [data-track]');
            if (!el || (el.type === 'submit' && el.form)) return;
            track('click-' + nameFor(el) + '-' + page);
        }, true);

        document.querySelectorAll('form').forEach(function (f) {
            f.addEventListener('submit', function () {
                track('form-' + (f.dataset.track || 'contact') + '-' + page);
            });
        });
    }

    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', wire);
    else wire();
})();

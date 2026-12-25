/* page-work-projects.js: filter buttons for Work Projects (25 Dec 2026).
   Each h2.cert-category starts a group that runs until the next one; a button shows one group. */
(function () {
  var bar = document.getElementById('proj-filter');
  if (!bar) return;
  var heads = Array.prototype.slice.call(document.querySelectorAll('h2.cert-category'));
  if (!heads.length) return;
  var groups = heads.map(function (h) {
    var items = [h], n = h.nextElementSibling;
    while (n && !(n.matches && n.matches('h2.cert-category'))) { items.push(n); n = n.nextElementSibling; }
    return items;
  });
  var buttons = Array.prototype.slice.call(bar.querySelectorAll('button'));
  function show(idx) {
    groups.forEach(function (items, i) {
      items.forEach(function (el) { el.hidden = idx !== 'all' && String(i) !== idx; });
    });
    buttons.forEach(function (b) { b.setAttribute('aria-pressed', b.dataset.group === idx ? 'true' : 'false'); });
  }
  buttons.forEach(function (b) {
    b.addEventListener('click', function () {
      show(b.dataset.group);
      try { history.replaceState(null, '', b.dataset.group === 'all' ? location.pathname : '#' + b.dataset.slug); } catch (e) {}
      if (b.dataset.group !== 'all') bar.scrollIntoView({ block: 'start', behavior: 'smooth' });
    });
  });
  var start = buttons.filter(function (b) { return location.hash && '#' + b.dataset.slug === location.hash; })[0];
  show(start ? start.dataset.group : 'all');
})();

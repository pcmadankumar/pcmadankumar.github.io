/* ============================================================
   road.js: the winding road timeline (Lilac Road look, 31 Dec 2026)

   Works on two kinds of list:
     <ol class="road"> with <li class="road-stop">   (home page)
     <div class="timeline"> with .timeline-item       (experience page)
   For each list it puts a dot on every stop, alternating sides,
   draws a road (dark band with a dashed lime centre line) through
   the dots, and reveals the road as the visitor scrolls. Each stop
   lights up once the road reaches it.
   Without JavaScript the CSS shows a plain straight line instead.
   With reduced motion the whole road shows at once.
   ============================================================ */
(function () {
  var lists = [];
  document.querySelectorAll('.road').forEach(function (el) {
    lists.push({ el: el, items: el.querySelectorAll(':scope > .road-stop') });
  });
  document.querySelectorAll('.timeline').forEach(function (el) {
    lists.push({ el: el, items: el.querySelectorAll('.timeline-item') });
  });
  if (!lists.length) return;

  var SVG = 'http://www.w3.org/2000/svg';
  var reduced = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  var uid = 0;

  function make(tag, attrs) {
    var n = document.createElementNS(SVG, tag);
    for (var k in attrs) n.setAttribute(k, attrs[k]);
    return n;
  }

  lists.forEach(function (list) {
    if (!list.items.length) return;
    var el = list.el;
    var id = 'road-mask-' + (++uid);

    list.items.forEach(function (item, i) {
      item.classList.add(i % 2 ? 'is-right' : 'is-left');
      var dot = document.createElement('span');
      dot.className = 'road-dot';
      dot.setAttribute('aria-hidden', 'true');
      item.insertBefore(dot, item.firstChild);
    });

    var svg = make('svg', { 'class': 'road-svg', 'aria-hidden': 'true', focusable: 'false' });
    var defs = make('defs', {});
    var mask = make('mask', { id: id, maskUnits: 'userSpaceOnUse' });
    var maskPath = make('path', { 'class': 'road-mask-path', pathLength: '1' });
    mask.appendChild(maskPath);
    defs.appendChild(mask);
    var g = make('g', { mask: 'url(#' + id + ')' });
    var body = make('path', { 'class': 'road-body' });
    var centre = make('path', { 'class': 'road-centre' });
    g.appendChild(body);
    g.appendChild(centre);
    svg.appendChild(defs);
    svg.appendChild(g);
    el.insertBefore(svg, el.firstChild);
    el.classList.add('road-on');

    var stops = [];
    var table = [];  /* [y, fraction of road length] samples */

    function build() {
      var box = el.getBoundingClientRect();
      var w = Math.max(box.width, 1);
      var h = Math.max(el.scrollHeight, box.height, 1);
      svg.setAttribute('viewBox', '0 0 ' + w + ' ' + h);
      mask.setAttribute('x', '-40');
      mask.setAttribute('y', '-40');
      mask.setAttribute('width', String(w + 80));
      mask.setAttribute('height', String(h + 80));

      stops = [];
      list.items.forEach(function (item) {
        var d = item.querySelector(':scope > .road-dot').getBoundingClientRect();
        stops.push({ item: item, x: d.left - box.left + d.width / 2, y: d.top - box.top + d.height / 2 });
      });
      if (!stops.length) return;

      var p = stops[0];
      var d = 'M' + p.x + ' 0 L' + p.x + ' ' + p.y;
      for (var i = 1; i < stops.length; i++) {
        var a = stops[i - 1], b = stops[i], mid = (a.y + b.y) / 2;
        d += ' C' + a.x + ' ' + mid + ' ' + b.x + ' ' + mid + ' ' + b.x + ' ' + b.y;
      }
      var last = stops[stops.length - 1];
      d += ' L' + last.x + ' ' + h;
      body.setAttribute('d', d);
      centre.setAttribute('d', d);
      maskPath.setAttribute('d', d);
      maskPath.style.strokeDasharray = '1';
      table = [];
      var total = body.getTotalLength ? body.getTotalLength() : 0;
      if (total > 0) {
        var maxY = 0;
        for (var j = 0; j <= 240; j++) {
          var pt = body.getPointAtLength(total * j / 240);
          maxY = Math.max(maxY, pt.y);
          table.push([maxY, j / 240]);
        }
      }
      update();
    }

    function update() {
      var box = el.getBoundingClientRect();
      var h = Math.max(el.scrollHeight, box.height, 1);
      var reach = reduced ? h : Math.min(Math.max(window.innerHeight * 0.72 - box.top, 0), h);
      var frac = reach / h;
      if (table.length) {
        frac = 0;
        for (var j = 0; j < table.length; j++) {
          if (table[j][0] <= reach) frac = table[j][1]; else break;
        }
        if (reach >= h) frac = 1;
      }
      maskPath.style.strokeDashoffset = String(1 - frac);
      stops.forEach(function (s) {
        if (s.y <= reach + 8) s.item.classList.add('is-on');
      });
    }

    var ticking = false;
    function onScroll() {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(function () { ticking = false; update(); });
    }

    build();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', function () { requestAnimationFrame(build); }, { passive: true });
    window.addEventListener('load', build);
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(build);
  });
})();

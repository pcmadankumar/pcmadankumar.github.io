/* ============================================================
   nav.js — Navigation fallback (nav is static in the HTML)
   Portfolio: Madan Kumar PC
   Nav items live in the HTML; regenerate with tools/build.py.
   ============================================================ */
(function () {
  'use strict';

  var nav = document.querySelector('nav.nav');
  if (!nav) return;

  /* The nav is rendered into the HTML at build time so that crawlers and
     no-JS visitors get the links. Only build it here if that is missing. */
  if (nav.children.length) return;

  /* --- Compute relative prefix based on URL depth --- */
  var depth;
  if (window.location.protocol === 'file:') {
    // Local file:// — detect depth from known directory names
    var segs = window.location.pathname.replace(/\\/g, '/').split('/');
    depth = segs.indexOf('posts') !== -1 ? 2 : (segs.indexOf('blog') !== -1 || segs.indexOf('training') !== -1) ? 1 : 0;
  } else {
    // HTTP/HTTPS — count directory levels from path
    var parts = window.location.pathname.replace(/^\//, '').split('/');
    parts.pop(); // remove filename
    depth = parts.filter(function (s) { return s.length > 0; }).length;
  }
  var p = depth === 0 ? '.' : Array(depth).fill('..').join('/');

  /* --- Active state detection --- */
  var pathname = window.location.pathname;
  var onBlog = pathname.indexOf('/blog') !== -1;
  var onTraining = pathname.indexOf('/training/') !== -1;
  var filename = pathname.split('/').pop() || 'index.html';
  var onIndex = (filename === 'index.html' || filename === '') && !onBlog && !onTraining;

  function a(page) {
    return filename === page && !onBlog ? ' class="nav-active"' : '';
  }

  /* --- Inject nav HTML --- */
  nav.innerHTML =
    '<div class="nav-inner">' +
      '<a href="' + p + '/index.html" class="nav-logo" aria-label="Madan Kumar PC, home"><span class="nav-mono" aria-hidden="true">MK</span><span class="nav-word">Madan Kumar <b>PC</b></span></a>' +
      '<ul class="nav-links">' +
        '<li><a href="' + p + '/index.html"' + (onIndex ? ' class="nav-active"' : '') + '>About</a></li>' +
        '<li class="nav-dropdown">' +
          '<a href="#" class="nav-dropdown-toggle">Capability <i class="fa-solid fa-chevron-down nav-chevron"></i></a>' +
          '<ul class="nav-dropdown-menu">' +
            '<li><a href="' + p + '/experience.html"' + a('experience.html') + '>Experience</a></li>' +
            '<li><a href="' + p + '/education.html"' + a('education.html') + '>Education</a></li>' +
            '<li><a href="' + p + '/skills.html"' + a('skills.html') + '>Skills</a></li>' +
            '<li><a href="' + p + '/achievements.html"' + a('achievements.html') + '>Achievements</a></li>' +
            '<li><a href="' + p + '/certifications.html"' + a('certifications.html') + '>Certifications</a></li>' +
            '<li><a href="' + p + '/work_projects.html"' + a('work_projects.html') + '>Work Projects</a></li>' +
            '<li><a href="' + p + '/growth-axis-careers.html"' + a('growth-axis-careers.html') + '>Growth Axis Careers</a></li>' +
            '<li><a href="' + p + '/tlri.html"' + a('tlri.html') + '>TLRI</a></li>' +
            '<li><a href="' + p + '/testimonials.html"' + a('testimonials.html') + '>Testimonials</a></li>' +
          '</ul>' +
        '</li>' +
        '<li class="nav-dropdown">' +
          '<a href="' + p + '/training/index.html" class="nav-dropdown-toggle' + (onTraining ? ' nav-active' : '') + '">Training <i class="fa-solid fa-chevron-down nav-chevron"></i></a>' +
          '<ul class="nav-dropdown-menu">' +
            '<li><a href="' + p + '/training/index.html"' + (onTraining && filename === 'index.html' ? ' class="nav-active"' : '') + '>Training for Schools</a></li>' +
            '<li><a href="' + p + '/training/delivered.html"' + (onTraining && filename === 'delivered.html' ? ' class="nav-active"' : '') + '>Trainings Delivered</a></li>' +
          '</ul>' +
        '</li>' +
        '<li><a href="' + p + '/blog/index.html"' + (onBlog ? ' class="nav-active"' : '') + '>Blog</a></li>' +
        '<li><a href="' + p + '/resources.html"' + a('resources.html') + '>Resources</a></li>' +
        '<li class="nav-dropdown nav-sites">' +
          '<a href="#" class="nav-dropdown-toggle nav-sister">My Sites <i class="fa-solid fa-chevron-down nav-chevron"></i></a>' +
          '<ul class="nav-dropdown-menu">' +
            '<li><a href="https://growthaxiscareers.github.io/" target="_blank" rel="noopener"><svg class="gac-mark" viewBox="0 0 40 40" width="16" height="16" aria-hidden="true"><path d="M6 33h28" stroke="currentColor" stroke-width="3.5" stroke-linecap="round" opacity=".55"/><rect x="8" y="23" width="7" height="7" rx="2" fill="#5ee7ff" opacity=".7"/><rect x="17" y="17" width="7" height="13" rx="2" fill="#818cf8"/><rect x="26" y="11" width="7" height="19" rx="2" fill="#a78bfa"/><circle cx="29.5" cy="5.5" r="3" fill="#a78bfa"/></svg>Growth Axis Careers <i class="fa-solid fa-arrow-up-right-from-square nav-ext-icon" aria-hidden="true"></i><span class="nav-sub">For students and parents</span></a></li>' +
            '<li><a href="https://www.tlriindia.com/" target="_blank" rel="noopener">TLRI <i class="fa-solid fa-arrow-up-right-from-square nav-ext-icon" aria-hidden="true"></i><span class="nav-sub">For teachers</span></a></li>' +
          '</ul>' +
        '</li>' +
        '<li><a href="' + p + '/work-with-me.html"' + a('work-with-me.html') + '>Work with Me</a></li>' +
        '<li><a href="' + p + '/contact.html"' + a('contact.html') + '>Contact</a></li>' +
      '</ul>' +
      '<div class="nav-actions">' +
        '<button class="theme-toggle" type="button" aria-label="Switch to light theme" title="Switch light / dark theme"><i class="fa-solid fa-sun theme-icon-sun" aria-hidden="true"></i><i class="fa-solid fa-moon theme-icon-moon" aria-hidden="true"></i></button>' +
        '<button class="nav-toggle" aria-label="Toggle navigation" aria-expanded="false"><span></span><span></span><span></span></button>' +
      '</div>' +
    '</div>';

})();

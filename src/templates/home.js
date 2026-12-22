// home.js — the homepage, "/". SPEC.md §9.1.
//
// Deliberately short: name, role, tagline, a rule, the featured projects as
// manifest rows, one link to the full work index, and the three most recent
// notes. No hero image, no showreel, no "scroll for more".

'use strict';

const { escapeHtml, manifestRow, asset, jsonLd } = require('./layout.js');

// The three most recent notes, title and date only. SPEC.md §9.1.
function recentNotes(notes) {
  if (!notes.length) return '';

  const rows = notes.slice(0, 3).map(function (note) {
    return [
      '<li class="note-row">',
      '<time class="note-date" datetime="' + escapeHtml(note.date) + '">' + escapeHtml(note.date) + '</time>',
      '<a href="/notes/' + escapeHtml(note.slug) + '/">' + escapeHtml(note.title) + '</a>',
      '</li>',
    ].join('');
  });

  return '<h2 class="label">Notes</h2><ul class="note-list">' + rows.join('') + '</ul>';
}

/**
 * @param {object} site      Parsed content/site.json
 * @param {Array}  projects  Non-draft projects, in file order
 * @param {Array}  notes     Non-draft notes, newest first
 * @returns {object}         A page object for layout()
 */
function home(site, projects, notes) {
  const featured = projects.filter(function (project) { return project.featured === true; });

  const body = [
    // The name is still a real <h1> containing real text — screen readers read
    // it and search engines index it exactly as before. The signature sits on
    // top of that text visually. It is marked aria-hidden because it is a
    // picture of the same words, and hearing them twice would be worse than
    // not hearing them at all.
    '<h1 class="name">' +
      '<span class="signature" aria-hidden="true"></span>' +
      '<span class="vis-hidden">' + escapeHtml(site.name) + '</span>' +
    '</h1>',
    '<p class="role">' + escapeHtml(site.role) + '<span class="sep" aria-hidden="true"> · </span>' + escapeHtml(site.location) + '</p>',
    '<p class="tagline">' + escapeHtml(site.tagline) + '</p>',
    '<hr>',
    featured.length
      ? '<h2 class="label">Selected work</h2><ul class="manifest">' + featured.map(manifestRow).join('') + '</ul>'
      : '',
    // Only when the work page has something this list does not.
    projects.length > featured.length ? '<p class="more"><a href="/work/">All work →</a></p>' : '',
    recentNotes(notes || []),
  ].filter(function (line) { return line !== ''; }).join('\n');

  return {
    path: '/',
    title: null,
    // What a search result or browser tab shows: the name alone says nothing
    // about what the person does.
    fullTitle: site.name + ' — ' + site.role + ', ' + site.location,
    // The homepage has no summary of its own, so its search-result snippet is
    // built from the details in site.json. The tagline alone is too short to
    // tell a stranger who you are. Nothing here is shown on the page itself.
    description: site.name + ' — ' + site.role + ', ' + site.location + '. ' + site.tagline,
    ogType: 'website',
    // The signature is the largest thing on the homepage, but it is a CSS
    // background, which the browser would only discover after loading the
    // stylesheet. Naming it here lets the download start straight away.
    head: '<link rel="preload" as="image" href="' + escapeHtml(asset(site, 'wordmark-static.webp')) + '" fetchpriority="high">' +
      // Tells search engines this site belongs to a person, and which
      // profiles elsewhere are the same person.
      jsonLd({
        '@type': 'Person',
        name: site.name,
        jobTitle: site.role,
        url: site.domain + '/',
        homeLocation: { '@type': 'Place', name: site.location },
        sameAs: (site.elsewhere || []).map(function (e) { return e.url; }),
      }),
    body: body,
  };
}

module.exports = { home: home };

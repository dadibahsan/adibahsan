// notes-index.js — the notes index, "/notes/". SPEC.md §9.4.
//
// Rows of date, title and a one-line summary. Newest first.

'use strict';

const { escapeHtml } = require('./layout.js');

function notesIndex(site, notes) {
  const rows = notes.map(function (note) {
    return [
      '<li class="note-row">',
      '<time class="note-date" datetime="' + escapeHtml(note.date) + '">' + escapeHtml(note.date) + '</time>',
      '<span class="note-body">',
      '<a href="/notes/' + escapeHtml(note.slug) + '/">' + escapeHtml(note.title) + '</a>',
      note.summary ? '<span class="note-summary">' + escapeHtml(note.summary) + '</span>' : '',
      '</span>',
      '</li>',
    ].join('');
  });

  const body = [
    '<h1>Notes</h1>',
    notes.length
      ? '<ul class="note-list note-list-full">' + rows.join('') + '</ul>'
      // With no notes published, the page stays — the menu still points here —
      // and says so plainly, without suggesting anything is broken.
      : '<p class="notes-empty">Nothing here for now.</p>',
  ].join('\n');

  return {
    path: '/notes/',
    title: 'Notes',
    description: 'Scene breakdowns and notes by ' + site.name + '.',
    ogType: 'website',
    body: body,
  };
}

module.exports = { notesIndex: notesIndex };

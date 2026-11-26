/* FixCore - "Results from FixCore users" (index.html#results).
   Loads the results people shared from the app's Benchmark page.
   Everything from users is inserted with textContent, never as HTML.
   The section stays hidden until there is at least one result. */
(function () {
  'use strict';
  var section = document.getElementById('results');
  if (!section) return;
  var API = (section.getAttribute('data-api') || '').replace(/\/$/, '');
  var grid = document.getElementById('resultsGrid');
  var avg = document.getElementById('resultsAvg');
  var tabs = section.querySelectorAll('.results-tab');
  var NAMES = { fixcore21: 'FixCore 2.1', ultimate: 'FixCore Ultimate' };

  function el(tag, cls, text) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (text !== undefined) e.textContent = text;
    return e;
  }

  function card(b) {
    var c = el('div', 'results-card');
    var top = el('div', 'results-top');
    top.appendChild(el('span', 'results-who', b.name));
    top.appendChild(el('span', 'results-badge', NAMES[b.product] || b.product));
    c.appendChild(top);

    var score = el('div', 'results-score', b.scoreBefore + ' \u2192 ' + b.scoreAfter);
    score.appendChild(el('small', '', 'FixCore Score'));
    c.appendChild(score);

    if (b.headline && b.headline.length) {
      var chips = el('div', 'results-chips');
      b.headline.forEach(function (h) { chips.appendChild(el('span', 'results-chip', h)); });
      c.appendChild(chips);
    }
    if (b.text) c.appendChild(el('div', 'results-txt', b.text));

    var when = new Date(b.createdAt * 1000).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });
    c.appendChild(el('div', 'results-meta', (b.cpu ? b.cpu + ' \u00b7 ' : '') + when));
    return c;
  }

  function show(product, first) {
    tabs.forEach(function (t) { t.setAttribute('aria-pressed', String((t.getAttribute('data-product') || '') === product)); });
    fetch(API + '/api/benchmarks?limit=24' + (product ? '&product=' + encodeURIComponent(product) : ''))
      .then(function (r) { return r.ok ? r.json() : Promise.reject(new Error('bad status')); })
      .then(function (d) {
        if (first && !d.items.length) return;          // nothing shared yet: keep the section hidden
        section.hidden = false;
        grid.replaceChildren();
        avg.textContent = (d.avgScoreGain != null && d.count >= 3) ? 'Average score gain: +' + d.avgScoreGain + '%' : '';
        if (!d.items.length) { grid.appendChild(el('div', 'results-empty', 'No results shared for this app yet.')); return; }
        d.items.forEach(function (b) { grid.appendChild(card(b)); });
      })
      .catch(function () {
        if (first) return;                              // first load failed: stay hidden, no error on the front page
        grid.replaceChildren(el('div', 'results-empty', 'Couldn\u2019t load results right now.'));
      });
  }

  tabs.forEach(function (t) {
    t.addEventListener('click', function () { show(t.getAttribute('data-product') || '', false); });
  });
  show('', true);
})();

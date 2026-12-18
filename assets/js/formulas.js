/* ==========================================================================
   Math — renders the CSAT formula reference from window.MATH_DATA
   No dependencies beyond the data file. No storage, no scoring, no network:
   the page is a sheet of paper with a search box on it.

   Sections
     1. Small helpers
     2. Rendering the sheet (rail, chips, cards)
     3. Filters (topic, search, examples)
     4. Reading aids (copy, deep links, scrollspy, keys)
     5. Boot
   ========================================================================== */

(function () {
  'use strict';

  var DATA = window.MATH_DATA;
  if (!DATA || !DATA.topics) return;

  /* ---------------------------------------------------------------------- */
  /* 1. Helpers                                                             */
  /* ---------------------------------------------------------------------- */

  function el(tag, className, text) {
    var node = document.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined && text !== null) node.textContent = text;
    return node;
  }

  /* Every authored string is HTML (sup/sub are needed for exponents), so it
     goes in through innerHTML. The data file is ours; nothing from the URL,
     the DOM or storage ever reaches this path. */
  function html(node, markup) {
    node.innerHTML = markup;
    return node;
  }

  /* Plain-text version of an HTML fragment, for the search index only. */
  function plain(markup) {
    var probe = document.createElement('div');
    probe.innerHTML = markup;
    return (probe.textContent || '').replace(/\s+/g, ' ').toLowerCase();
  }

  function normalise(value) {
    return String(value || '')
      .toLowerCase()
      .replace(/\s+/g, ' ')
      .trim();
  }

  function slug(value) {
    return normalise(value)
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '');
  }

  /* ---------------------------------------------------------------------- */
  /* 2. Rendering                                                           */
  /* ---------------------------------------------------------------------- */

  var page = document.querySelector('[data-math-page]');
  var sheet = document.querySelector('[data-math-sheet]');
  var empty = document.querySelector('[data-math-empty]');
  var countOut = document.querySelector('[data-math-count]');
  var chipList = document.querySelector('[data-math-chips]');
  var railList = document.querySelector('[data-math-rail]');
  var searchWrap = document.querySelector('.math-search');
  var searchInput = document.querySelector('[data-math-search]');
  var clearButton = document.querySelector('[data-math-clear]');
  var exampleToggle = document.querySelector('[data-math-examples]');
  var printButton = document.querySelector('[data-math-print]');

  /* Index of every rendered card, so filtering never touches the DOM's
     structure again — it only flips a hidden flag. */
  var cards = [];
  var railLinks = {};
  var totalFormulas = 0;

  function buildExample(example) {
    var wrap = el('div', 'math-example');
    wrap.appendChild(el('span', 'math-example-label', 'Worked example'));
    wrap.appendChild(html(el('p', 'math-example-q'), example.q));

    var steps = el('ol', 'math-steps');
    (example.steps || []).forEach(function (step) {
      steps.appendChild(html(el('li'), step));
    });
    wrap.appendChild(steps);

    var answer = el('p', 'math-answer');
    answer.appendChild(el('span', '', 'Answer'));
    answer.appendChild(html(el('b'), example.answer));
    wrap.appendChild(answer);

    return wrap;
  }

  function copyText(item) {
    var probe = document.createElement('div');
    probe.innerHTML = item.formula;
    return item.name + '\n' + (probe.textContent || '').replace(/\s+/g, ' ').trim();
  }

  function buildCard(item, topic, id) {
    var card = el('article', 'math-card');
    card.id = id;

    var head = el('div', 'math-card-head');
    head.appendChild(el('h3', '', item.name));

    var actions = el('div', 'math-card-actions');

    var anchor = el('a', 'math-icon-btn', '#');
    anchor.href = '#' + id;
    anchor.setAttribute('aria-label', 'Link to ' + item.name);
    anchor.title = 'Link to this formula';
    actions.appendChild(anchor);

    var copy = el('button', 'math-icon-btn', 'Copy');
    copy.type = 'button';
    copy.setAttribute('aria-label', 'Copy ' + item.name);
    copy.title = 'Copy this formula';
    copy.addEventListener('click', function () {
      copyFormula(copy, copyText(item));
    });
    actions.appendChild(copy);

    head.appendChild(actions);
    card.appendChild(head);

    var formula = html(el('p', 'math-formula'), item.formula);
    card.appendChild(formula);
    if (item.note) card.appendChild(el('p', 'math-note', item.note));
    if (item.example) card.appendChild(buildExample(item.example));

    var haystack = normalise(
      [
        topic.title,
        item.name,
        plain(item.formula),
        item.note || '',
        item.example ? plain(item.example.q) : '',
        item.example ? plain((item.example.steps || []).join(' ')) : '',
        item.example ? plain(item.example.answer) : ''
      ].join(' ')
    );

    cards.push({ node: card, topic: topic.id, text: haystack, formula: plain(item.formula) });
    totalFormulas++;
    return card;
  }

  function buildTopic(topic) {
    var section = el('section', 'math-topic');
    section.id = topic.id;
    section.setAttribute('aria-labelledby', topic.id + '-heading');

    var head = el('div', 'math-topic-head');
    head.appendChild(el('span', 'eyebrow', topic.eyebrow));
    var heading = el('h2', '', topic.title);
    heading.id = topic.id + '-heading';
    head.appendChild(heading);
    head.appendChild(el('p', '', topic.blurb));
    section.appendChild(head);

    var grid = el('div', 'math-grid');
    topic.formulas.forEach(function (item) {
      grid.appendChild(buildCard(item, topic, topic.id + '/' + slug(item.name)));
    });
    section.appendChild(grid);

    return section;
  }

  function renderSheet() {
    var fragment = document.createDocumentFragment();
    DATA.topics.forEach(function (topic) {
      fragment.appendChild(buildTopic(topic));
    });
    sheet.appendChild(fragment);
  }

  function renderChips() {
    if (!chipList) return;
    var all = el('li');
    all.appendChild(makeChip('All topics', 'all'));
    chipList.appendChild(all);

    DATA.topics.forEach(function (topic) {
      var li = el('li');
      li.appendChild(makeChip(topic.title, topic.id));
      chipList.appendChild(li);
    });
  }

  function renderRail() {
    if (!railList) return;
    DATA.topics.forEach(function (topic) {
      var li = el('li');
      var link = el('a', 'math-rail-link');
      link.href = '#' + topic.id;
      link.appendChild(el('span', '', topic.title));
      link.appendChild(el('span', 'math-rail-count', String(topic.formulas.length)));
      link.addEventListener('click', function () {
        activeTopic = 'all';
        syncChips();
        applyFilters();
      });
      li.appendChild(link);
      railList.appendChild(li);
      railLinks[topic.id] = link;
    });
  }

  function makeChip(label, id) {
    var button = el('button', 'math-chip', label);
    button.type = 'button';
    button.setAttribute('data-topic-chip', id);
    button.setAttribute('aria-pressed', id === 'all' ? 'true' : 'false');
    button.addEventListener('click', function () {
      activeTopic = id;
      syncChips();
      applyFilters();
    });
    return button;
  }

  /* ---------------------------------------------------------------------- */
  /* 3. Filters                                                             */
  /* ---------------------------------------------------------------------- */

  var activeTopic = 'all';
  var query = '';

  function syncChips() {
    if (!chipList) return;
    var buttons = chipList.querySelectorAll('[data-topic-chip]');
    for (var i = 0; i < buttons.length; i++) {
      buttons[i].setAttribute(
        'aria-pressed',
        buttons[i].getAttribute('data-topic-chip') === activeTopic ? 'true' : 'false'
      );
    }
  }

  function applyFilters() {
    var shown = 0;

    cards.forEach(function (card) {
      var topicOk = activeTopic === 'all' || card.topic === activeTopic;
      var textOk = !query || card.text.indexOf(query) !== -1;
      var visible = topicOk && textOk;
      card.node.hidden = !visible;
      if (visible) shown++;
    });

    /* A topic heading is only worth showing if something under it survived. */
    DATA.topics.forEach(function (topic) {
      var section = document.getElementById(topic.id);
      if (!section) return;
      var count = 0;
      cards.forEach(function (card) {
        if (card.topic === topic.id && !card.node.hidden) count++;
      });
      section.hidden = count === 0;
      if (railLinks[topic.id]) railLinks[topic.id].parentNode.hidden = count === 0;
    });

    if (countOut) {
      countOut.textContent = shown === 0
        ? 'No formula matches'
        : shown === totalFormulas
          ? totalFormulas + ' formulas'
          : shown + ' of ' + totalFormulas + ' formulas';
    }
    if (empty) empty.hidden = shown !== 0;
    if (searchWrap) searchWrap.classList.toggle('is-filled', !!query);
    if (clearButton) clearButton.hidden = !query;
  }

  function setExamples(show) {
    page.classList.toggle('is-examples-hidden', !show);
    if (exampleToggle) {
      exampleToggle.setAttribute('aria-pressed', show ? 'true' : 'false');
      exampleToggle.textContent = show ? 'Hide worked examples' : 'Show worked examples';
    }
  }

  function setQuery(value) {
    if (!searchInput) return;
    searchInput.value = value;
    query = normalise(value);
    applyFilters();
  }

  /* ---------------------------------------------------------------------- */
  /* 4. Reading aids                                                        */
  /* ---------------------------------------------------------------------- */

  function copyFormula(button, text) {
    var done = function (ok) {
      button.textContent = ok ? 'Copied' : 'Press ⌘C';
      button.classList.toggle('is-done', ok);
      window.setTimeout(function () {
        button.textContent = 'Copy';
        button.classList.remove('is-done');
      }, 1600);
    };

    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(function () { done(true); },
        function () { done(false); });
      return;
    }

    /* Older browsers and http:// pages: a hidden textarea still works. */
    var box = el('textarea');
    box.value = text;
    box.setAttribute('readonly', '');
    box.style.cssText = 'position:fixed;top:-1000px;left:-1000px;';
    document.body.appendChild(box);
    box.select();
    var ok = false;
    try { ok = document.execCommand('copy'); } catch (e) { ok = false; }
    document.body.removeChild(box);
    done(ok);
  }

  /* Deep links: #topic opens a topic, #topic/formula-name opens the exact card. */
  function openHash() {
    var hash = location.hash.slice(1);
    if (!hash) return;
    var parts = hash.split('/');
    var section = document.getElementById(parts[0]);
    if (!section) return;

    if (parts.length === 1) {
      section.scrollIntoView({ block: 'start' });
      return;
    }

    var card = document.getElementById(hash);
    if (!card) {
      section.scrollIntoView({ block: 'start' });
      return;
    }
    card.scrollIntoView({ block: 'center' });
    card.classList.add('is-target');
    window.setTimeout(function () { card.classList.remove('is-target'); }, 2400);
  }

  /* Scrollspy: whichever topic's heading last passed under the sticky bar is
     the one the rail marks. Cheaper and steadier than an observer for a list
     this long. */
  function spy() {
    if (!railList) return;
    var sections = DATA.topics
      .map(function (topic) { return document.getElementById(topic.id); })
      .filter(Boolean);
    var line = 0;
    var current = null;

    function update() {
      var offset = window.scrollY + 180;
      var found = null;
      for (var i = 0; i < sections.length; i++) {
        if (sections[i].hidden) continue;
        if (sections[i].offsetTop <= offset) found = sections[i].id;
      }
      if (!found && sections.length) found = sections[0].id;
      if (found === current) return;
      current = found;
      Object.keys(railLinks).forEach(function (id) {
        if (id === current) railLinks[id].setAttribute('aria-current', 'true');
        else railLinks[id].removeAttribute('aria-current');
      });
    }

    function onScroll() {
      if (line) return;
      line = window.requestAnimationFrame(function () {
        line = 0;
        update();
      });
    }

    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    update();
  }

  /* ---------------------------------------------------------------------- */
  /* 5. Boot                                                                */
  /* ---------------------------------------------------------------------- */

  function boot() {
    if (!page || !sheet) return;

    renderSheet();
    renderChips();
    renderRail();
    applyFilters();

    var totalExamples = 0;
    DATA.topics.forEach(function (topic) {
      topic.formulas.forEach(function (item) {
        if (item.example) totalExamples++;
      });
    });
    var formulaOut = document.querySelector('[data-math-total-formulas]');
    var exampleOut = document.querySelector('[data-math-total-examples]');
    var topicOut = document.querySelector('[data-math-total-topics]');
    if (formulaOut) formulaOut.textContent = totalFormulas;
    if (exampleOut) exampleOut.textContent = totalExamples;
    if (topicOut) topicOut.textContent = DATA.topics.length;

    if (searchInput) {
      var timer = null;
      searchInput.addEventListener('input', function () {
        window.clearTimeout(timer);
        timer = window.setTimeout(function () {
          setQuery(searchInput.value);
        }, 90);
      });

      /* Escape clears the box without reaching for the mouse. */
      searchInput.addEventListener('keydown', function (event) {
        if (event.key === 'Escape') {
          event.preventDefault();
          setQuery('');
        }
      });
    }

    if (clearButton) {
      clearButton.addEventListener('click', function () {
        setQuery('');
        if (searchInput) searchInput.focus();
      });
    }

    if (exampleToggle) {
      setExamples(true);
      exampleToggle.addEventListener('click', function () {
        setExamples(page.classList.contains('is-examples-hidden'));
      });
    }

    if (printButton) {
      printButton.addEventListener('click', function () {
        window.print();
      });
    }

    /* Keys: "/" jumps to the search box, "t" flips the examples. */
    document.addEventListener('keydown', function (event) {
      if (event.metaKey || event.ctrlKey || event.altKey) return;
      var tag = (document.activeElement && document.activeElement.tagName) || '';
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;

      if (event.key === '/') {
        event.preventDefault();
        if (searchInput) searchInput.focus();
      } else if (event.key === 't' || event.key === 'T') {
        event.preventDefault();
        setExamples(page.classList.contains('is-examples-hidden'));
      }
    });

    window.addEventListener('hashchange', openHash);
    openHash();
    spy();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else {
    boot();
  }
})();

/* ==========================================================================
   Formulas — CSAT Maths
   Progressive enhancement over the prerendered sheet in formulas/index.html.

   The page works with no JavaScript: every topic, formula and worked example
   is in the HTML, the examples are <details>, and printing is plain CSS.
   This file adds search, confidence marks, flashcards, the quick quiz and
   deep links. All state stays in localStorage; nothing leaves the browser.

   Sections
     1. Helpers and storage
     2. Collecting the sheet
     3. Search and filters
     4. Rail, chips and scrollspy
     5. Copy and deep links
     6. Progress rings
     7. Revision mode (Leitner boxes)
     8. Quick quiz
     9. Print, dialogs, keyboard
    10. Boot
   ========================================================================== */

(function () {
  'use strict';

  /* ---------------------------------------------------------------------- */
  /* 1. Helpers and storage                                                 */
  /* ---------------------------------------------------------------------- */

  var STORE = 'cp_formulas_v1';
  var STORE_EXAMPLES = 'cp_formulas_examples';
  var BOX_DAYS = { 1: 1, 2: 3, 3: 7 };
  var STATUSES = ['new', 'learning', 'confident'];

  function $(sel, root) { return (root || document).querySelector(sel); }
  function $$(sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); }

  function el(tag, cls, text) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text !== undefined && text !== null) n.textContent = text;
    return n;
  }

  function plain(markup) {
    var probe = document.createElement('div');
    probe.innerHTML = markup || '';
    return (probe.textContent || '').replace(/\s+/g, ' ').trim();
  }

  function normalise(v) {
    return String(v || '').toLowerCase().replace(/[’']/g, '').replace(/\s+/g, ' ').trim();
  }

  function today() {
    var d = new Date();
    return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
  }

  function addDays(iso, days) {
    var d = new Date(iso + 'T00:00:00');
    d.setDate(d.getDate() + days);
    return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
  }

  function fmt(n) {
    if (typeof n !== 'number' || !isFinite(n)) return String(n);
    var rounded = Math.abs(n - Math.round(n)) < 1e-9 ? Math.round(n) : Math.round(n * 100) / 100;
    return rounded.toLocaleString('en-IN', { maximumFractionDigits: 2 });
  }

  var state = { status: {}, box: {}, due: {}, seen: {} };

  function loadState() {
    try {
      var raw = localStorage.getItem(STORE);
      if (!raw) return;
      var parsed = JSON.parse(raw);
      ['status', 'box', 'due', 'seen'].forEach(function (key) {
        if (parsed && typeof parsed[key] === 'object' && parsed[key]) state[key] = parsed[key];
      });
    } catch (e) { /* private mode, corrupted value: start fresh */ }
  }

  function saveState() {
    try { localStorage.setItem(STORE, JSON.stringify(state)); } catch (e) { /* ignore */ }
  }

  function statusOf(id) {
    var s = state.status[id];
    return STATUSES.indexOf(s) >= 0 ? s : 'new';
  }

  function setStatus(id, value) {
    state.status[id] = value;
    state.seen[id] = today();
    if (value !== 'confident' && !state.box[id]) state.box[id] = 1;
    saveState();
  }

  /* ---------------------------------------------------------------------- */
  /* 2. Collecting the sheet                                                */
  /* ---------------------------------------------------------------------- */

  var cards = [];
  var topics = [];
  var byId = {};

  function collect() {
    cards = $$('.fc').map(function (node) {
      var checks = (window.MATH_CHECKS && window.MATH_CHECKS.checks) || {};
      var check = checks[node.getAttribute('data-id')] || null;
      var titleEl = $('.fc-title', node);
      var formulaEl = $('.fc-formula', node);
      var answerEl = $('.fc-answer', node);
      var summaryEl = $('.fc-ex-q', node);
      var stepsEl = $('.fc-steps', node);
      var rec = {
        node: node,
        id: node.getAttribute('data-id'),
        topic: node.getAttribute('data-topic'),
        title: titleEl ? titleEl.textContent.trim() : '',
        formulaHtml: formulaEl ? formulaEl.innerHTML : '',
        formulaText: formulaEl ? formulaEl.textContent.trim() : '',
        answer: answerEl ? answerEl.textContent.replace(/^Answer\s*/, '').trim() : '',
        question: summaryEl ? summaryEl.textContent.trim() : '',
        steps: stepsEl ? $$('li', stepsEl).map(function (li) { return li.textContent.trim(); }) : [],
        tags: normalise(node.getAttribute('data-tags') || ''),
        when: ($('.fc-row--when .fc-row-text', node) || {}).textContent || '',
        diff: Number(node.getAttribute('data-diff') || 2),
        check: check,
        ex: $('.fc-ex', node)
      };
      rec.haystack = normalise([rec.title, rec.formulaText, rec.tags, rec.when, rec.question, rec.answer, rec.topic].join(' '));
      byId[rec.id] = rec;
      return rec;
    });

    topics = $$('[data-topic-section]').map(function (section) {
      return {
        id: section.id,
        node: section,
        title: (($('.topic-title', section) || {}).textContent || section.id).trim(),
        cards: cards.filter(function (c) { return c.topic === section.id; }),
        ring: $('[data-ring-fill]', section),
        ringNum: $('[data-topic-ring-num]', section),
        ringLabel: $('[data-topic-ring-label]', section),
        prio: section.getAttribute('data-prio')
      };
    });
  }

  /* ---------------------------------------------------------------------- */
  /* 3. Search and filters                                                  */
  /* ---------------------------------------------------------------------- */

  /* Words a student types that the formula text does not contain. Keyed by
     the formula id prefix so a synonym only lights up its own topic. */
  var SYNONYMS = {
    'ci': 'compound interest', 'si': 'simple interest', 'compound interest': 'compound interest',
    'interest on interest': 'compound interest ci-si',
    'pipes': 'pipes cisterns tank', 'cistern': 'pipes cisterns tank', 'tank': 'pipes cisterns',
    'tsd': 'time speed distance', 'relative speed': 'relative speed trains',
    'upstream': 'boats streams', 'downstream': 'boats streams', 'boat': 'boats streams',
    'hcf': 'hcf gcd', 'gcd': 'hcf gcd', 'lcm': 'lcm', 'lcm hcf': 'lcm hcf',
    'p&c': 'permutation combination', 'perm': 'permutation', 'comb': 'combination',
    'prob': 'probability', 'dice': 'probability', 'coin': 'probability',
    'cp': 'cost price', 'sp': 'selling price', 'mp': 'marked price',
    'discount': 'discount successive', 'markup': 'marked price markup',
    'alligation': 'alligation mixture', 'mixture': 'alligation mixture',
    'av': 'average', 'avg': 'average', 'mean': 'average mean',
    'ap': 'arithmetic progression ap', 'gp': 'geometric progression gp',
    'quadratic': 'quadratic roots', 'roots': 'quadratic roots',
    'menstruation': 'mensuration', 'volume': 'mensuration volume',
    'tsa': 'surface area', 'csa': 'surface area curved',
    'sector': 'sector arc segment circle', 'arc': 'sector arc',
    'trig': 'trigonometry ratios', 'sin': 'trigonometry ratios', 'cos': 'trigonometry ratios',
    'elevation': 'elevation depression', 'depression': 'elevation depression',
    'odd days': 'odd days calendar', 'calendar': 'odd days calendar',
    'clock': 'clock hands angle', 'hands': 'clock hands',
    'median': 'median grouped', 'mode': 'mode grouped', 'pie': 'pie chart',
    'di': 'data interpretation', 'speed': 'speed distance time',
    'work': 'work rate days', 'wages': 'wages work',
    'ratio': 'ratio proportion', 'proportion': 'ratio proportion',
    'percentage': 'percentage percent', 'percent': 'percentage',
    'profit': 'profit loss', 'loss': 'profit loss',
    'divisibility': 'divisibility tests', 'remainder': 'remainder cyclicity',
    'square': 'perfect square squares', 'cube': 'cubes perfect cube',
    'volume': 'volume mensuration', 'area': 'area plane figures',
    'slope': 'slope line', 'line': 'line slope equation', 'circle': 'circle equation'
  };

  var query = '';
  var topicFilter = null;
  var weakOnly = false;

  function expandQuery(q) {
    var words = normalise(q).split(' ').filter(Boolean);
    var extra = [];
    words.forEach(function (w) {
      if (SYNONYMS[w]) extra.push(SYNONYMS[w]);
    });
    /* also try the whole phrase */
    var whole = normalise(q);
    if (SYNONYMS[whole]) extra.push(SYNONYMS[whole]);
    return { words: words, extra: extra };
  }

  function fuzzyHit(needle, haystack) {
    if (haystack.indexOf(needle) >= 0) return true;
    /* subsequence match: "algn" finds "alligation" */
    var i = 0;
    for (var j = 0; j < haystack.length && i < needle.length; j++) {
      if (haystack[j] === needle[i]) i++;
    }
    return i === needle.length && needle.length > 2;
  }

  /* Short words ("ci", "ap", "sp") match as whole words, or they would hit
     "cyclicity" and "speed"; longer words match anywhere in the text. */
  function tokenHit(word, haystack) {
    if (word.length <= 3) {
      var safe = word.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      return new RegExp('\\b' + safe + '\\b').test(haystack);
    }
    return haystack.indexOf(word) >= 0;
  }

  function directHit(rec, terms) {
    if (!terms.words.length && !terms.extra.length) return true;
    if (terms.words.every(function (w) { return tokenHit(w, rec.haystack); })) return true;
    return terms.extra.some(function (phrase) {
      return phrase.split(' ').every(function (w) { return rec.haystack.indexOf(w) >= 0; });
    });
  }

  /* Fuzzy is the fallback, never the first answer: only when nothing matches
     literally does a near-miss ("alligaton" → "alligation") count. The
     subsequence has to sit inside one word and within three letters of it,
     so a stray "algn" cannot match half the sheet. */
  function looseHit(rec, terms) {
    if (!terms.words.length) return false;
    var tokens = rec.haystack.split(/[^a-z0-9]+/).filter(Boolean);
    return terms.words.every(function (w) {
      if (w.length < 4) return false;
      return tokens.some(function (t) {
        return Math.abs(t.length - w.length) <= 3 && fuzzyHit(w, t);
      });
    });
  }

  function highlight(rec, terms) {
    var target = $('.fc-title', rec.node);
    var original = rec.title;
    if (!terms.words.length) { target.textContent = original; return; }
    var frag = document.createDocumentFragment();
    var lower = original.toLowerCase();
    var marks = [];
    terms.words.forEach(function (w) {
      var at = lower.indexOf(w);
      if (at >= 0 && w.length > 1) marks.push([at, at + w.length]);
    });
    marks.sort(function (a, b) { return a[0] - b[0]; });
    var cursor = 0;
    marks.forEach(function (m) {
      if (m[0] < cursor) return;
      frag.appendChild(document.createTextNode(original.slice(cursor, m[0])));
      var mark = el('mark', null, original.slice(m[0], m[1]));
      frag.appendChild(mark);
      cursor = m[1];
    });
    frag.appendChild(document.createTextNode(original.slice(cursor)));
    target.textContent = '';
    target.appendChild(frag);
  }

  function applyFilters() {
    var terms = expandQuery(query);
    var shown = 0;
    var shownTopics = 0;

    /* Literal matches first; the fuzzy pass only runs if the literal pass
       finds nothing at all, so "compound interest" never returns 79 cards. */
    var literal = 0;
    if (terms.words.length || terms.extra.length) {
      cards.forEach(function (rec) {
        if (directHit(rec, terms)) literal++;
      });
    }
    var useLoose = (terms.words.length || terms.extra.length) && literal === 0;

    topics.forEach(function (topic) {
      var visibleInTopic = 0;
      topic.cards.forEach(function (rec) {
        var ok = useLoose ? looseHit(rec, terms) : directHit(rec, terms);
        if (weakOnly && statusOf(rec.id) !== 'learning') ok = false;
        if (topicFilter && rec.topic !== topicFilter) ok = false;
        rec.node.hidden = !ok;
        highlight(rec, terms);
        if (ok) { visibleInTopic++; shown++; }
      });
      var topicEmpty = visibleInTopic === 0;
      topic.node.hidden = topicEmpty;
      if (!topicEmpty) shownTopics++;
    });

    var countEl = $('[data-math-count]');
    if (countEl) {
      countEl.textContent = shown === cards.length
        ? cards.length + ' formulas'
        : shown + ' of ' + cards.length + ' formulas';
    }

    var empty = $('[data-math-empty]');
    if (empty) empty.hidden = shown > 0;

    var banner = $('[data-filter-banner]');
    if (banner) {
      banner.hidden = !(weakOnly || topicFilter);
      var label = $('[data-filter-label]', banner);
      if (label) {
        label.textContent = weakOnly
          ? 'formulas marked Learning'
          : (topicFilter ? 'one topic' : 'everything');
      }
    }

    var weakCount = cards.filter(function (c) { return statusOf(c.id) === 'learning'; }).length;
    $$('[data-weak-count]').forEach(function (n) { n.textContent = String(weakCount); });

    if (searchInput) searchInput.setAttribute('aria-expanded', shown > 0 && shown < cards.length ? 'true' : 'false');
    if (shownTopics === 0 && query) {
      /* keep the empty state visible rather than a blank page */
    }
    return shown;
  }

  function setQuery(value) {
    query = value || '';
    if (searchInput && searchInput.value !== query) searchInput.value = query;
    var clear = $('[data-math-clear]');
    if (clear) clear.hidden = !query;
    applyFilters();
  }

  /* ---------------------------------------------------------------------- */
  /* 4. Rail, chips and scrollspy                                           */
  /* ---------------------------------------------------------------------- */

  var railLinks = {};
  var chipButtons = {};

  function setActive(id) {
    Object.keys(railLinks).forEach(function (key) {
      var link = railLinks[key];
      if (key === id) link.setAttribute('aria-current', 'true');
      else link.removeAttribute('aria-current');
    });
    Object.keys(chipButtons).forEach(function (key) {
      var btn = chipButtons[key];
      if (key === id) btn.setAttribute('aria-current', 'true');
      else btn.removeAttribute('aria-current');
    });
  }

  function spy() {
    var sections = topics.map(function (t) { return t.node; }).filter(function (n) { return !n.hidden; });
    if (!sections.length) return;

    if (!('IntersectionObserver' in window)) return;

    var visible = {};
    var observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        visible[entry.target.id] = entry.isIntersecting ? entry.intersectionRatio : 0;
      });
      var best = null;
      var bestRatio = 0;
      Object.keys(visible).forEach(function (id) {
        if (visible[id] > bestRatio) { bestRatio = visible[id]; best = id; }
      });
      if (best) setActive(best);
    }, { rootMargin: '-15% 0px -60% 0px', threshold: [0, 0.15, 0.5, 1] });

    sections.forEach(function (node) { observer.observe(node); });
    window.__formulaSpy = observer;
  }

  function rebuildSpy() {
    if (window.__formulaSpy) window.__formulaSpy.disconnect();
    spy();
  }

  function scrollToTopic(id) {
    var topic = topics.filter(function (t) { return t.id === id; })[0];
    if (!topic) return;
    topicFilter = null;
    applyFilters();
    var top = topic.node.getBoundingClientRect().top + window.scrollY - 96;
    window.scrollTo({ top: top, behavior: prefersReduced() ? 'auto' : 'smooth' });
    setActive(id);
  }

  function prefersReduced() {
    return window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  }

  /* ---------------------------------------------------------------------- */
  /* 5. Copy and deep links                                                 */
  /* ---------------------------------------------------------------------- */

  function toLatex(text) {
    return text
      .replace(/×/g, ' \\times ')
      .replace(/÷/g, ' \\div ')
      .replace(/−/g, '-')
      .replace(/√\(([^)]+)\)/g, '\\sqrt{$1}')
      .replace(/√/g, '\\sqrt ')
      .replace(/½/g, '\\frac{1}{2}')
      .replace(/⅓/g, '\\frac{1}{3}')
      .replace(/⅔/g, '\\frac{2}{3}')
      .replace(/¼/g, '\\frac{1}{4}')
      .replace(/¾/g, '\\frac{3}{4}')
      .replace(/(\d+(?:\.\d+)?)\s*\/\s*(\d+(?:\.\d+)?)/g, '\\frac{$1}{$2}')
      .replace(/([A-Za-z0-9)\]}])\s*\^\s*\{?([A-Za-z0-9+\-]+)\}?/g, '$1^{$2}')
      .replace(/%/g, '\\%')
      .replace(/·/g, '\\cdot ')
      .replace(/≤/g, '\\le ')
      .replace(/≥/g, '\\ge ')
      .replace(/π/g, '\\pi ')
      .replace(/θ/g, '\\theta ')
      .replace(/σ/g, '\\sigma ')
      .replace(/Σ/g, '\\sum ')
      .replace(/\s+/g, ' ')
      .trim();
  }

  function copyText(text, button, doneLabel) {
    var label = button.querySelector('span');
    var original = label ? label.textContent : '';
    function done(ok) {
      if (!label) return;
      label.textContent = ok ? (doneLabel || 'Copied') : 'Copy failed';
      button.classList.toggle('is-done', ok);
      window.setTimeout(function () {
        label.textContent = original;
        button.classList.remove('is-done');
      }, 1600);
    }
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(function () { done(true); }, function () { done(false); });
      return;
    }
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

  function linkFor(rec) {
    return location.origin + location.pathname + '#' + rec.id;
  }

  function openHash() {
    var hash = decodeURIComponent(location.hash.slice(1));
    if (!hash) return;
    var rec = byId[hash];
    if (!rec) {
      var topic = topics.filter(function (t) { return t.id === hash; })[0];
      if (topic) scrollToTopic(hash);
      return;
    }
    /* make sure the card is not filtered out of view */
    if (rec.node.hidden) { setQuery(''); topicFilter = null; weakOnly = false; applyFilters(); }
    /* the sheet sets html{scroll-behavior:smooth}; a deep link should land
       at once rather than fly there, so switch it off for this jump */
    var root = document.documentElement;
    var was = root.style.scrollBehavior;
    root.style.scrollBehavior = 'auto';
    rec.node.scrollIntoView({ block: 'center' });
    root.style.scrollBehavior = was;
    rec.node.classList.add('is-target');
    if (rec.ex && !rec.ex.open) rec.ex.open = true;
    window.setTimeout(function () { rec.node.classList.remove('is-target'); }, 2400);
  }

  /* ---------------------------------------------------------------------- */
  /* 6. Progress rings                                                      */
  /* ---------------------------------------------------------------------- */

  var CIRC = 2 * Math.PI * 15.5;

  function paintRing(node, pct) {
    if (!node) return;
    node.style.strokeDasharray = CIRC.toFixed(2);
    node.style.strokeDashoffset = (CIRC * (1 - pct / 100)).toFixed(2);
  }

  function refreshProgress() {
    var confident = 0;
    topics.forEach(function (topic) {
      var done = 0;
      topic.cards.forEach(function (rec) {
        var s = statusOf(rec.id);
        rec.node.setAttribute('data-status', s);
        $$('.fc-status-btn', rec.node).forEach(function (btn) {
          btn.setAttribute('aria-pressed', String(btn.getAttribute('data-status') === s));
        });
        if (s === 'confident') { done++; confident++; }
      });
      var pct = topic.cards.length ? Math.round((done / topic.cards.length) * 100) : 0;
      paintRing(topic.ring, pct);
      if (topic.ringNum) topic.ringNum.textContent = pct + '%';
      if (topic.ringLabel) {
        topic.ringLabel.textContent = topic.cards.length + ' formulas · ' + done + ' confident';
      }
      topic.node.setAttribute('data-progress', pct >= 100 ? 'done' : pct > 0 ? 'part' : 'none');
    });

    var overall = cards.length ? Math.round((confident / cards.length) * 100) : 0;
    $$('[data-overall-pct]').forEach(function (n) { n.textContent = overall + '%'; });
    var railPct = $('[data-rail-pct]');
    if (railPct) railPct.textContent = overall + '%';
    var railConf = $('[data-rail-confident]');
    if (railConf) railConf.textContent = String(confident);
    paintRing($('[data-rail-ring]'), overall);
  }

  /* ---------------------------------------------------------------------- */
  /* 7. Revision mode                                                       */
  /* ---------------------------------------------------------------------- */

  var revision = { queue: [], index: 0, flipped: false };

  function dueCards() {
    var t = today();
    var due = cards.filter(function (rec) {
      var d = state.due[rec.id];
      return !d || d <= t;
    });
    /* Hard cards first: lower box, then unseen, then the rest */
    due.sort(function (a, b) {
      var ba = state.box[a.id] || 1;
      var bb = state.box[b.id] || 1;
      if (ba !== bb) return ba - bb;
      return (state.seen[a.id] || '').localeCompare(state.seen[b.id] || '');
    });
    return due;
  }

  function openRevision(filterTopic) {
    var pool = filterTopic ? cards.filter(function (c) { return c.topic === filterTopic; }) : cards;
    var t = today();
    revision.queue = pool.filter(function (rec) {
      var d = state.due[rec.id];
      return !d || d <= t;
    }).sort(function (a, b) {
      var ba = state.box[a.id] || 1, bb = state.box[b.id] || 1;
      if (ba !== bb) return ba - bb;
      return (state.seen[a.id] || '').localeCompare(state.seen[b.id] || '');
    });
    if (!revision.queue.length) revision.queue = pool.slice(0, 10);
    revision.index = 0;
    revision.flipped = false;
    renderCardFace();
    openDialog(revisionDialog);
    var face = $('[data-flashcard]');
    if (face) face.focus();
  }

  function renderCardFace() {
    var rec = revision.queue[revision.index];
    if (!rec) return;
    var topic = topics.filter(function (t) { return t.id === rec.topic; })[0];
    var set = function (sel, value) { var n = $(sel); if (n) n.textContent = value; };
    set('[data-rev-topic]', topic ? topic.title : rec.topic);
    set('[data-rev-title]', rec.title);
    var f = $('[data-rev-formula]');
    if (f) f.innerHTML = rec.formulaHtml;
    set('[data-rev-when]', rec.when ? 'When: ' + rec.when : '');
    set('[data-rev-q]', rec.question);
    set('[data-rev-answer]', rec.answer ? 'Answer: ' + rec.answer : '');
    set('[data-rev-position]', 'Card ' + (revision.index + 1) + ' of ' + revision.queue.length);
    set('[data-rev-queue]', dueCards().length + ' due today');
    set('[data-rev-box]', 'Box ' + (state.box[rec.id] || 1) + ' of 3');
    var card = $('[data-flashcard]');
    if (card) {
      card.classList.toggle('is-flipped', revision.flipped);
      card.setAttribute('aria-label', revision.flipped
        ? 'Answer side — press Space to see the prompt again'
        : 'Prompt side — press Space to reveal the formula');
    }
    var status = $('[data-rev-status]');
    if (status) status.textContent = statusOf(rec.id);
  }

  function flip() {
    revision.flipped = !revision.flipped;
    renderCardFace();
  }

  function step(delta) {
    if (!revision.queue.length) return;
    revision.index = (revision.index + delta + revision.queue.length) % revision.queue.length;
    revision.flipped = false;
    renderCardFace();
  }

  function grade(kind) {
    var rec = revision.queue[revision.index];
    if (!rec) return;
    var box = state.box[rec.id] || 1;
    if (kind === 'hard') {
      box = 1;
      setStatus(rec.id, 'learning');
    } else if (kind === 'ok') {
      box = Math.min(3, box + 1);
      setStatus(rec.id, box >= 3 ? 'confident' : 'learning');
    } else {
      box = 3;
      setStatus(rec.id, 'confident');
    }
    state.box[rec.id] = box;
    state.due[rec.id] = addDays(today(), BOX_DAYS[box] || 1);
    saveState();
    refreshProgress();
    applyFilters();
    step(1);
  }

  /* ---------------------------------------------------------------------- */
  /* 8. Quick quiz                                                          */
  /* ---------------------------------------------------------------------- */

  var quiz = { topic: null, questions: [], index: 0, answered: false };

  var HELPERS = {
    sqrt: Math.sqrt, gcd: function (a, b) { a = Math.abs(a); b = Math.abs(b); while (b) { var t = b; b = a % b; a = t; } return a; },
    comb: function (n, k) { if (k < 0 || k > n) return 0; var r = 1; for (var i = 1; i <= k; i++) r = r * (n - k + i) / i; return Math.round(r); },
    perm: function (n, k) { var r = 1; for (var i = 0; i < k; i++) r *= (n - i); return r; },
    factorial: function (n) { var r = 1; for (var i = 2; i <= n; i++) r *= i; return r; },
    log: Math.log, log10: Math.log10, log2: Math.log2,
    sind: function (d) { return Math.sin(d * Math.PI / 180); },
    cosd: function (d) { return Math.cos(d * Math.PI / 180); },
    tand: function (d) { return Math.tan(d * Math.PI / 180); },
    pi: Math.PI, e: Math.E, abs: Math.abs, min: Math.min, max: Math.max,
    round: Math.round, floor: Math.floor, ceil: Math.ceil
  };

  function evaluateCheck(check, inputs) {
    if (!check || !check.expr) return null;
    var src = String(check.expr)
      .replace(/\bmath\./g, '')
      .replace(/\band\b/g, '&&')
      .replace(/\bor\b/g, '||')
      .replace(/\bnot\b/g, '!')
      .replace(/\^/g, '**');
    var names = Object.keys(HELPERS).concat(Object.keys(inputs));
    var values = Object.keys(HELPERS).map(function (n) { return HELPERS[n]; })
      .concat(Object.keys(inputs).map(function (n) { return inputs[n]; }));
    try {
      /* eslint-disable no-new-func */
      var fn = new Function(names.join(','), '"use strict";return (' + src + ');');
      return fn.apply(null, values);
    } catch (e) {
      return null;
    }
  }

  function niceJitter(value) {
    if (typeof value !== 'number' || !isFinite(value) || value === 0) return value;
    var factor = 0.7 + Math.random() * 0.9;
    var next = value * factor;
    if (Math.abs(next) >= 20) next = Math.round(next);
    else if (Math.abs(next) >= 2) next = Math.round(next * 2) / 2;
    else next = Math.round(next * 100) / 100;
    return next === 0 ? value : next;
  }

  function makeQuestion(rec) {
    var check = rec.check;
    if (!check || !check.in || !check.expr) return null;
    if (typeof check.expect === 'boolean') return null;
    var inputs = {};
    var changed = false;
    Object.keys(check.in).forEach(function (key) {
      var v = check.in[key];
      var j = niceJitter(v);
      inputs[key] = j;
      if (j !== v) changed = true;
    });
    if (!changed) return null;
    var value = evaluateCheck(check, inputs);
    if (typeof value !== 'number' || !isFinite(value)) return null;
    var round = typeof check.round === 'number' ? check.round : (Math.abs(value) < 10 ? 2 : 0);
    value = Math.round(value * Math.pow(10, round)) / Math.pow(10, round);
    if (!isFinite(value)) return null;

    var variants = [value * 1.1, value * 0.9, value * 2, value / 2, value + 1, value - 1, value * 0.75];
    var options = [value];
    variants.forEach(function (v) {
      var candidate = Math.round(v * Math.pow(10, round)) / Math.pow(10, round);
      if (candidate <= 0) return;
      if (options.length < 4 && options.every(function (o) { return Math.abs(o - candidate) > 1e-9; })) {
        options.push(candidate);
      }
    });
    if (options.length < 4) return null;
    options.sort(function () { return Math.random() - 0.5; });

    var inputText = Object.keys(inputs).map(function (k) { return k + ' = ' + fmt(inputs[k]); }).join(', ');
    return {
      rec: rec,
      stem: 'Using the formula below, work out the ' +
        (check.unit && check.unit !== 'count' ? check.unit : 'value') +
        ' when ' + inputText + '.',
      formula: rec.formulaHtml,
      options: options,
      answer: value
    };
  }

  function startQuiz(topicId) {
    var topic = topics.filter(function (t) { return t.id === topicId; })[0];
    if (!topic) return;
    var pool = topic.cards.slice();
    var questions = [];
    var guard = 0;
    while (questions.length < 5 && guard < 200) {
      guard++;
      var rec = pool[Math.floor(Math.random() * pool.length)];
      var q = makeQuestion(rec);
      if (q) questions.push(q);
      if (guard > 60 && questions.length) break;
    }
    if (!questions.length) {
      toast('No quiz for this topic yet — its formulas have no numeric example.');
      return;
    }
    quiz = { topic: topic, questions: questions, index: 0, answered: false };
    var title = $('#quiz-title');
    if (title) title.textContent = 'Quick quiz — ' + topic.title;
    var tEl = $('[data-quiz-topic]');
    if (tEl) tEl.textContent = topic.title;
    var total = $('[data-quiz-total]');
    if (total) total.textContent = String(questions.length);
    renderQuestion();
    openDialog(quizDialog);
  }

  function renderQuestion() {
    var q = quiz.questions[quiz.index];
    if (!q) return;
    quiz.answered = false;
    var idx = $('[data-quiz-index]');
    if (idx) idx.textContent = String(quiz.index + 1);
    var stem = $('[data-quiz-question]');
    if (stem) stem.innerHTML = q.stem + '<span class="quiz-formula">' + q.formula + '</span>';
    var list = $('[data-quiz-options]');
    if (list) {
      list.innerHTML = '';
      q.options.forEach(function (value, i) {
        var li = el('li');
        var btn = el('button', 'quiz-option');
        btn.type = 'button';
        btn.setAttribute('data-value', String(value));
        btn.innerHTML = '<span class="quiz-option-key">' + 'ABCD'[i] + '</span> <span>' + fmt(value) + '</span>';
        btn.addEventListener('click', function () { answerQuiz(btn, value); });
        li.appendChild(btn);
        list.appendChild(li);
      });
    }
    var feedback = $('[data-quiz-feedback]');
    if (feedback) { feedback.textContent = ''; feedback.className = 'quiz-feedback'; }
    var next = $('[data-quiz-next]');
    if (next) { next.disabled = true; next.textContent = quiz.index === quiz.questions.length - 1 ? 'Finish' : 'Next'; }
  }

  function answerQuiz(button, value) {
    if (quiz.answered) return;
    quiz.answered = true;
    var q = quiz.questions[quiz.index];
    var right = Math.abs(value - q.answer) < 1e-9;
    $$('.quiz-option', $('[data-quiz-options]')).forEach(function (btn) {
      var v = Number(btn.getAttribute('data-value'));
      btn.disabled = true;
      if (Math.abs(v - q.answer) < 1e-9) btn.classList.add('is-right');
      else if (btn === button) btn.classList.add('is-wrong');
    });
    var feedback = $('[data-quiz-feedback]');
    if (feedback) {
      feedback.className = 'quiz-feedback ' + (right ? 'is-right' : 'is-wrong');
      feedback.textContent = right
        ? 'Correct — ' + fmt(q.answer) + ' ' + (q.rec.check.unit || '')
        : 'Not quite. The answer is ' + fmt(q.answer) + ' ' + (q.rec.check.unit || '') + '. ' +
          'Check the formula above and try the next one.';
    }
    if (!right) {
      setStatus(q.rec.id, 'learning');
      refreshProgress();
      applyFilters();
    }
    var next = $('[data-quiz-next]');
    if (next) next.disabled = false;
  }

  function nextQuestion() {
    if (quiz.index + 1 >= quiz.questions.length) {
      var feedback = $('[data-quiz-feedback]');
      if (feedback) {
        feedback.className = 'quiz-feedback is-right';
        feedback.textContent = 'Quiz done. Anything you missed is now in your weak list.';
      }
      var next = $('[data-quiz-next]');
      if (next) next.disabled = true;
      return;
    }
    quiz.index++;
    renderQuestion();
  }

  /* ---------------------------------------------------------------------- */
  /* 9. Print, dialogs, keyboard                                            */
  /* ---------------------------------------------------------------------- */

  var revisionDialog, quizDialog, topicsDialog, helpDialog, searchInput;

  function openDialog(dialog) {
    if (!dialog) return;
    if (typeof dialog.showModal === 'function') {
      if (!dialog.open) dialog.showModal();
    } else {
      dialog.setAttribute('open', '');
    }
    document.body.classList.add('has-dialog');
  }

  function closeDialog(dialog) {
    if (!dialog) return;
    if (typeof dialog.close === 'function') dialog.close();
    else dialog.removeAttribute('open');
    if (!document.querySelector('dialog[open]')) document.body.classList.remove('has-dialog');
  }

  function setExamples(show) {
    cards.forEach(function (rec) { if (rec.ex) rec.ex.open = show; });
    var toggle = $('[data-math-examples]');
    if (toggle) {
      toggle.textContent = show ? 'Hide examples' : 'Show examples';
      toggle.setAttribute('aria-pressed', String(show));
    }
    document.body.classList.toggle('examples-hidden', !show);
    try { localStorage.setItem(STORE_EXAMPLES, show ? '1' : '0'); } catch (e) {}
  }

  function printMode(mode) {
    document.body.classList.remove('print-formulas', 'print-examples', 'print-weak');
    document.body.classList.add(mode === 'examples' ? 'print-examples' : mode === 'weak' ? 'print-weak' : 'print-formulas');
    if (mode === 'examples') setExamples(true);
    if (mode === 'formulas') setExamples(false);
    if (mode === 'weak') { weakOnly = true; setQuery(''); }
    window.setTimeout(function () {
      window.print();
    }, 120);
  }

  var toastTimer = null;
  function toast(message) {
    var node = $('#formula-toast');
    if (!node) {
      node = el('div', 'formula-toast');
      node.id = 'formula-toast';
      node.setAttribute('role', 'status');
      document.body.appendChild(node);
    }
    node.textContent = message;
    node.classList.add('is-on');
    window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(function () { node.classList.remove('is-on'); }, 2600);
  }

  /* ---------------------------------------------------------------------- */
  /* 10. Boot                                                               */
  /* ---------------------------------------------------------------------- */

  function boot() {
    var page = $('[data-math-page]');
    if (!page) return;

    loadState();
    collect();
    searchInput = $('[data-math-search]');
    revisionDialog = $('[data-revision-dialog]');
    quizDialog = $('[data-quiz-dialog]');
    topicsDialog = $('[data-topics-dialog]');
    helpDialog = $('[data-help-dialog]');

    /* reveal everything that only works with JavaScript */
    $$('[data-enhance]').forEach(function (node) { node.hidden = false; });
    $$('.topic-quiz').forEach(function (btn) {
      btn.hidden = false;
      btn.addEventListener('click', function () {
        var section = btn.closest('[data-topic-section]');
        if (section) startQuiz(section.id);
      });
    });

    /* rail and chips */
    $$('.rail-link').forEach(function (link) {
      var id = link.getAttribute('href').slice(1);
      railLinks[id] = link;
      link.addEventListener('click', function (event) {
        event.preventDefault();
        scrollToTopic(id);
        history.replaceState(null, '', '#' + id);
      });
    });
    $$('[data-chip]').forEach(function (chip) {
      var id = chip.getAttribute('data-chip');
      chipButtons[id] = chip;
      chip.addEventListener('click', function () { scrollToTopic(id); });
    });

    /* topic picker list (mobile bottom sheet) */
    var sheetList = $('[data-topics-list]');
    if (sheetList) {
      topics.forEach(function (topic) {
        var li = el('li');
        var btn = el('button', 'topics-sheet-item');
        btn.type = 'button';
        btn.innerHTML = '<span>' + topic.title + '</span><span class="topics-sheet-count">' +
          topic.cards.length + '</span>';
        btn.addEventListener('click', function () {
          closeDialog(topicsDialog);
          scrollToTopic(topic.id);
        });
        li.appendChild(btn);
        sheetList.appendChild(li);
      });
    }
    var openTopics = $('[data-open-topics]');
    if (openTopics) openTopics.addEventListener('click', function () { openDialog(topicsDialog); });

    /* The confidence marks and copy actions are interactive only, so they are
       built here rather than shipped 158 times in the HTML. */
    var FOOT = '<div class="fc-status" role="group" aria-label="Mark your confidence">' +
      '<button type="button" class="fc-status-btn" data-status="new" aria-pressed="true">New</button>' +
      '<button type="button" class="fc-status-btn" data-status="learning" aria-pressed="false">Learning</button>' +
      '<button type="button" class="fc-status-btn" data-status="confident" aria-pressed="false">Confident</button>' +
      '</div>' +
      '<div class="fc-actions">' +
      '<button type="button" class="fc-act" data-copy="text">' +
      '<svg aria-hidden="true"><use href="#i-copy"></use></svg><span>Copy</span></button>' +
      '<button type="button" class="fc-act" data-copy="latex" aria-label="Copy this formula as LaTeX">' +
      '<svg aria-hidden="true"><use href="#i-latex"></use></svg><span>LaTeX</span></button>' +
      '<button type="button" class="fc-act" data-copy="link" aria-label="Copy a link to this formula">' +
      '<svg aria-hidden="true"><use href="#i-link"></use></svg><span>Link</span></button>' +
      '</div>';
    $$('[data-foot]').forEach(function (foot) {
      var card = foot.closest('.fc');
      foot.innerHTML = FOOT;
      var group = foot.querySelector('.fc-status');
      if (group && card) {
        var title = foot.closest('.fc').querySelector('.fc-title');
        group.setAttribute('aria-label', 'Mark your confidence in ' + (title ? title.textContent : 'this formula'));
      }
    });

    /* status buttons */
    $$('.fc-status-btn').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var card = btn.closest('.fc');
        if (!card) return;
        setStatus(card.getAttribute('data-id'), btn.getAttribute('data-status'));
        refreshProgress();
        applyFilters();
      });
    });

    /* copy buttons */
    $$('.fc-act').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var card = btn.closest('.fc');
        var rec = byId[card.getAttribute('data-id')];
        if (!rec) return;
        var kind = btn.getAttribute('data-copy');
        if (kind === 'latex') copyText(toLatex(rec.formulaText), btn, 'Copied');
        else if (kind === 'link') copyText(linkFor(rec), btn, 'Linked');
        else copyText(rec.formulaText, btn, 'Copied');
      });
    });

    /* search */
    if (searchInput) {
      var timer = null;
      searchInput.addEventListener('input', function () {
        window.clearTimeout(timer);
        timer = window.setTimeout(function () { setQuery(searchInput.value); }, 80);
      });
      searchInput.addEventListener('keydown', function (event) {
        if (event.key === 'Escape') { event.preventDefault(); setQuery(''); }
        if (event.key === 'Enter') {
          var first = cards.filter(function (c) { return !c.node.hidden; })[0];
          if (first) { searchInput.blur(); first.node.scrollIntoView({ block: 'center' }); }
        }
      });
    }
    var clear = $('[data-math-clear]');
    if (clear) clear.addEventListener('click', function () { setQuery(''); if (searchInput) searchInput.focus(); });

    $$('[data-suggest]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        setQuery(btn.getAttribute('data-suggest'));
        if (searchInput) searchInput.focus();
      });
    });

    /* examples toggle, restored from last visit */
    var toggle = $('[data-math-examples]');
    if (toggle) {
      toggle.addEventListener('click', function () {
        setExamples(!document.body.classList.contains('examples-hidden'));
      });
      var saved = null;
      try { saved = localStorage.getItem(STORE_EXAMPLES); } catch (e) {}
      setExamples(saved !== '0');
    }

    /* print menu */
    var printBtn = $('[data-print-menu]');
    var printPanel = $('[data-print-panel]');
    if (printBtn && printPanel) {
      printBtn.addEventListener('click', function () {
        var open = printPanel.hidden;
        printPanel.hidden = !open;
        printBtn.setAttribute('aria-expanded', String(open));
      });
      $$('[data-print]', printPanel).forEach(function (btn) {
        btn.addEventListener('click', function () {
          printPanel.hidden = true;
          printBtn.setAttribute('aria-expanded', 'false');
          printMode(btn.getAttribute('data-print'));
        });
      });
      document.addEventListener('click', function (event) {
        if (!printPanel.hidden && !printPanel.contains(event.target) && event.target !== printBtn) {
          printPanel.hidden = true;
          printBtn.setAttribute('aria-expanded', 'false');
        }
      });
    }
    var legacyPrint = $('[data-math-print]');
    if (legacyPrint) legacyPrint.addEventListener('click', function () { printMode('examples'); });

    /* filters */
    $$('[data-filter-weak]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        weakOnly = !weakOnly;
        topicFilter = null;
        setQuery('');
        applyFilters();
        toast(weakOnly ? 'Showing formulas marked Learning' : 'Showing every formula');
      });
    });
    $$('[data-filter-all]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        weakOnly = false;
        topicFilter = null;
        setQuery('');
        applyFilters();
      });
    });

    /* dialogs */
    $$('[data-open-revision]').forEach(function (btn) {
      btn.addEventListener('click', function () { openRevision(null); });
    });
    $$('[data-open-help]').forEach(function (btn) {
      btn.addEventListener('click', function () { openDialog(helpDialog); });
    });
    $$('[data-close-dialog]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        closeDialog(btn.closest('dialog'));
      });
    });
    $$('dialog').forEach(function (dialog) {
      dialog.addEventListener('click', function (event) {
        if (event.target === dialog) closeDialog(dialog);
      });
      dialog.addEventListener('close', function () {
        if (!document.querySelector('dialog[open]')) document.body.classList.remove('has-dialog');
      });
    });

    /* revision controls */
    var flash = $('[data-flashcard]');
    if (flash) flash.addEventListener('click', flip);
    var flipBtn = $('[data-rev-flip]');
    if (flipBtn) flipBtn.addEventListener('click', flip);
    var prevBtn = $('[data-rev-prev]');
    if (prevBtn) prevBtn.addEventListener('click', function () { step(-1); });
    var nextBtn = $('[data-rev-next]');
    if (nextBtn) nextBtn.addEventListener('click', function () { step(1); });
    $$('[data-grade]').forEach(function (btn) {
      btn.addEventListener('click', function () { grade(btn.getAttribute('data-grade')); });
    });

    /* quiz controls */
    var quizNext = $('[data-quiz-next]');
    if (quizNext) quizNext.addEventListener('click', nextQuestion);
    var quizClose = $('[data-quiz-close]');
    if (quizClose) quizClose.addEventListener('click', function () { closeDialog(quizDialog); });

    /* keyboard */
    document.addEventListener('keydown', function (event) {
      if (event.metaKey || event.ctrlKey || event.altKey) return;
      var tag = (document.activeElement && document.activeElement.tagName) || '';
      var typing = tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT';

      if (revisionDialog && revisionDialog.open) {
        if (event.key === ' ' || event.key === 'Spacebar') { event.preventDefault(); flip(); return; }
        if (event.key === 'ArrowRight') { event.preventDefault(); step(1); return; }
        if (event.key === 'ArrowLeft') { event.preventDefault(); step(-1); return; }
        if (event.key === '1') { event.preventDefault(); grade('hard'); return; }
        if (event.key === '2') { event.preventDefault(); grade('ok'); return; }
        if (event.key === '3') { event.preventDefault(); grade('easy'); return; }
        return;
      }
      if (typing) return;
      if (event.key === '/') {
        event.preventDefault();
        if (searchInput) searchInput.focus();
      } else if (event.key === 'Escape') {
        setQuery('');
        closeDialog(document.querySelector('dialog[open]'));
      } else if (event.key === 't' || event.key === 'T') {
        event.preventDefault();
        setExamples(document.body.classList.contains('examples-hidden'));
      } else if (event.key === 'r' || event.key === 'R') {
        event.preventDefault();
        openRevision(null);
      } else if (event.key === '?') {
        event.preventDefault();
        openDialog(helpDialog);
      }
    });

    window.addEventListener('hashchange', openHash);
    window.addEventListener('load', function () { window.setTimeout(openHash, 60); });

    refreshProgress();
    applyFilters();
    spy();
    openHash();

    /* the sheet is long: keep the rail honest after a filter changes layout */
    var resizeTimer = null;
    window.addEventListener('resize', function () {
      window.clearTimeout(resizeTimer);
      resizeTimer = window.setTimeout(rebuildSpy, 250);
    });

    document.body.classList.add('js-ready');
    var updated = $('[data-updated]');
    if (updated && window.MATH_CHECKS && window.MATH_CHECKS.updated) {
      updated.textContent = window.MATH_CHECKS.updated;
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else {
    boot();
  }
})();

/* ==========================================================================
   app.js — CSAT Maths practice engine
   Loads the chapter manifest once, then fetches question chunks of 250 as the
   session walks through them, so a 5,000-question chapter costs one small
   request rather than a 5 MB download.

   Session shape:
     items[i] = { ch, pos, q? }        pos = 0-based position inside the chapter
     answers[i] = 0..3                 keyed by session position, not question id
   ========================================================================== */

(function () {
  'use strict';

  var $ = function (id) { return document.getElementById(id); };

  function esc(s) {
    return window.StudyMD ? window.StudyMD.escapeHtml(s == null ? '' : s) : String(s == null ? '' : s);
  }

  function md(s) {
    return window.StudyMD ? window.StudyMD.render(s || '') : esc(s);
  }

  /* Option text renders inline: a <p> wrapper would break the option row. */
  function mdi(s) {
    return window.StudyMD ? window.StudyMD.renderInline(s || '') : esc(s);
  }

  var STATE_KEY = 'math_state';
  var MARK_CORRECT = 2.5;
  var MARK_WRONG = -0.83;
  var QUALIFY_PCT = 33;
  var MOCK_MINUTES = 120;
  var MAX_SESSION = 200;
  var MAX_REVIEW_CARDS = 60;

  var MAN = null;
  var CH = {};
  var CHUNK = 250;
  var chapterCumulative = null;
  var cache = {};
  var session = null;
  var lastResult = null;
  var timerId = null;
  var renderToken = 0;
  var reviewFilter = 'wrong';

  /* ---------------------------------------------------------------- state */

  function defaultState() {
    return { attempts: [], chapterStats: {}, wrong: [], bookmarks: [] };
  }

  function readState() {
    try {
      var raw = window.localStorage.getItem(STATE_KEY);
      var s = raw ? JSON.parse(raw) : null;
      if (!s || typeof s !== 'object') return defaultState();
      if (!Array.isArray(s.attempts)) s.attempts = [];
      if (!Array.isArray(s.wrong)) s.wrong = [];
      if (!Array.isArray(s.bookmarks)) s.bookmarks = [];
      if (!s.chapterStats || typeof s.chapterStats !== 'object') s.chapterStats = {};
      return s;
    } catch (e) {
      return defaultState();
    }
  }

  function writeState(s) {
    try {
      window.localStorage.setItem(STATE_KEY, JSON.stringify(s));
    } catch (e) {
      /* Private mode or a full quota: the session still works, it just forgets */
    }
  }

  /* ----------------------------------------------------------- data access */

  function loadChunk(ch, k) {
    var key = ch + '-' + k;
    if (cache[key]) return cache[key];
    var url = 'data/' + CH[ch].chunks[k - 1];
    var p = fetch(url, { cache: 'force-cache' }).then(function (r) {
      if (!r.ok) throw new Error('Could not load ' + url + ' (' + r.status + ')');
      return r.json();
    });
    cache[key] = p;
    p.catch(function () { delete cache[key]; });
    return p;
  }

  function getByPos(ch, pos) {
    var k = Math.floor(pos / CHUNK) + 1;
    return loadChunk(ch, k).then(function (arr) {
      return arr[pos - (k - 1) * CHUNK];
    });
  }

  function ensure(i) {
    var it = session.items[i];
    if (it.q) return Promise.resolve(it.q);
    return getByPos(it.ch, it.pos).then(function (q) {
      it.q = q;
      return q;
    });
  }

  /* The manifest carries the answer key of every question as a digit string,
     so a session can be graded without downloading the questions it skipped. */
  function keyAt(i) {
    var it = session.items[i];
    if (it.q && typeof it.q.a === 'number') return it.q.a;
    var ans = CH[it.ch].ans;
    return ans ? ans.charCodeAt(it.pos) - 48 : null;
  }

  function chapterName(ch) {
    return CH[ch] ? CH[ch].name : 'Chapter ' + ch;
  }

  /* ------------------------------------------------------------- sessions */

  function shuffle(arr) {
    for (var i = arr.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1));
      var t = arr[i]; arr[i] = arr[j]; arr[j] = t;
    }
    return arr;
  }

  function samplePositions(count, n) {
    var pool = [];
    for (var i = 0; i < count; i++) pool.push(i);
    return shuffle(pool).slice(0, n).sort(function (a, b) { return a - b; });
  }

  function weightedChapter() {
    var r = Math.random() * MAN.total;
    for (var i = 0; i < chapterCumulative.length; i++) {
      if (r < chapterCumulative[i].cum) return chapterCumulative[i].num;
    }
    return MAN.chapters[0].num;
  }

  function beginSession(cfg) {
    if (!cfg.items.length) {
      toast('Nothing to practise there yet.');
      return;
    }
    session = {
      mode: cfg.mode,
      label: cfg.label,
      items: cfg.items,
      answers: {},
      flagged: {},
      index: 0,
      negative: cfg.negative,
      instant: cfg.instant,
      limitSec: cfg.limitSec || 0,
      startedAt: Date.now(),
      elapsed: 0
    };

    $('view-lobby').hidden = true;
    $('view-results').hidden = true;
    $('view-quiz').hidden = false;
    document.body.classList.remove('is-results');
    document.body.classList.add('in-session');
    $('mode-label').textContent = cfg.label;
    $('timer-track').hidden = !cfg.limitSec;
    window.scrollTo({ top: 0, behavior: 'smooth' });

    renderQuestion();
    startTimer();
  }

  function startChapter(num, count) {
    var c = CH[num];
    var n = Math.min(count, c.count, MAX_SESSION);
    beginSession({
      mode: 'chapter',
      label: c.name,
      items: samplePositions(c.count, n).map(function (p) { return { ch: num, pos: p }; }),
      negative: $('neg-marking').checked,
      instant: $('instant').checked
    });
  }

  function startMixed(count, instant, negative) {
    var items = [];
    var seen = {};
    var guard = 0;
    while (items.length < count && guard < count * 60) {
      guard++;
      var num = weightedChapter();
      var pos = Math.floor(Math.random() * CH[num].count);
      var key = num + ':' + pos;
      if (seen[key]) continue;
      seen[key] = 1;
      items.push({ ch: num, pos: pos });
    }
    beginSession({ mode: 'mixed', label: 'Mixed practice', items: items, negative: negative, instant: instant });
  }

  function startMock(paper) {
    var pick = paper || (1 + Math.floor(Math.random() * 12));
    toast('Loading mock paper ' + pick + '…');
    fetch('data/mocks/mock-' + pick + '.json')
      .then(function (r) {
        if (!r.ok) throw new Error('Mock paper ' + pick + ' is not available.');
        return r.json();
      })
      .then(function (data) {
        var items = data.questions.map(function (q) { return { ch: q.ch, pos: q.pos, q: q }; });
        beginSession({
          mode: 'mock',
          label: 'Mock paper ' + pick,
          items: items,
          negative: $('neg-marking').checked,
          instant: $('instant').checked,
          limitSec: MOCK_MINUTES * 60
        });
      })
      .catch(function (e) { toast(e.message); });
  }

  function startWrong() {
    var st = readState();
    if (!st.wrong.length) { toast('No wrong answers saved yet.'); return; }
    var refs = shuffle(st.wrong.slice()).slice(0, 50);
    beginSession({
      mode: 'wrong',
      label: 'Wrong answers',
      items: refs.map(function (r) { return { ch: r.ch, pos: r.pos }; }),
      negative: $('neg-marking').checked,
      instant: $('instant').checked
    });
  }

  /* ---------------------------------------------------------------- timer */

  function fmt(sec) {
    var s = Math.max(0, sec);
    var m = Math.floor(s / 60);
    var r = s % 60;
    return (m < 10 ? '0' : '') + m + ':' + (r < 10 ? '0' : '') + r;
  }

  function startTimer() {
    stopTimer();
    tick();
    timerId = window.setInterval(tick, 1000);
  }

  function stopTimer() {
    if (timerId) { window.clearInterval(timerId); timerId = null; }
  }

  function tick() {
    if (!session) return;
    var elapsed = Math.floor((Date.now() - session.startedAt) / 1000);
    session.elapsed = elapsed;
    var el = $('quiz-timer');
    if (!el) return;

    if (session.limitSec) {
      var left = session.limitSec - elapsed;
      el.textContent = fmt(left);
      el.classList.toggle('is-urgent', left <= 300);
      var fill = $('timer-fill');
      if (fill) fill.style.width = Math.max(0, (left / session.limitSec) * 100) + '%';
      if (left <= 0) submitSession(true);
    } else {
      el.textContent = fmt(elapsed);
    }
  }

  /* ------------------------------------------------------------- rendering */

  function renderQuestion() {
    if (!session) return;
    var i = session.index;
    var token = ++renderToken;

    var meta = $('q-meta');
    var body = $('q-body');
    var opts = $('q-options');
    var fb = $('q-feedback');

    fb.hidden = true;
    fb.textContent = '';
    opts.innerHTML = '';
    meta.innerHTML = '<span class="tag">Loading…</span>';
    body.innerHTML = '<div class="q-skeleton" aria-hidden="true"><span></span><span></span><span></span></div>';

    $('progress-text').textContent = 'Question ' + (i + 1) + ' of ' + session.items.length;
    $('quiz-progress').style.width = ((i + 1) / session.items.length) * 100 + '%';
    $('prev-btn').disabled = i === 0;
    $('next-btn').textContent = i === session.items.length - 1 ? 'Finish & review →' : 'Next (N) →';
    renderPalette();

    ensure(i)
      .then(function (q) {
        if (token !== renderToken || !session) return;
        paintQuestion(q);
      })
      .catch(function (e) {
        if (token !== renderToken) return;
        meta.innerHTML = '';
        body.innerHTML = '<p class="muted">' + esc(e.message) + '</p>';
      });
  }

  function paintQuestion(q) {
    var i = session.index;
    var chosen = session.answers[i];

    $('q-meta').innerHTML =
      '<span class="tag tag--sky">' + esc(chapterName(q.ch)) + '</span>' +
      '<span class="tag">Q' + esc(q.pos != null ? q.pos + 1 : q.n) + '</span>' +
      '<span class="tag tag--' + (q.d === 'hard' ? 'danger' : q.d === 'easy' ? 'success' : 'accent') + '">' +
        esc(q.d.charAt(0).toUpperCase() + q.d.slice(1)) + '</span>';

    $('q-body').innerHTML = '<div class="md q-stem">' + md(q.q) + '</div>';

    var revealed = session.instant && chosen != null;
    var html = (q.o || []).map(function (text, idx) {
      var cls = 'option-btn';
      if (chosen === idx) cls += ' is-selected';
      if (revealed) {
        if (idx === q.a) cls += ' is-correct';
        else if (idx === chosen) cls += ' is-wrong';
      }
      return (
        '<button type="button" class="' + cls + '" data-opt="' + idx + '" role="radio" ' +
        'aria-checked="' + (chosen === idx) + '">' +
        '<span class="option-key">' + 'ABCDE'.charAt(idx) + '</span>' +
        '<span class="option-text">' + mdi(text) + '</span>' +
        '</button>'
      );
    }).join('');
    $('q-options').innerHTML = html;

    var fb = $('q-feedback');
    if (revealed) {
      fb.hidden = false;
      var right = chosen === q.a;
      fb.className = 'q-feedback ' + (right ? 'is-correct' : 'is-wrong');
      fb.textContent = right
        ? 'Correct — key ' + 'ABCDE'.charAt(q.a) + '.'
        : 'Not quite. Key is ' + 'ABCDE'.charAt(q.a) + '.';
    } else {
      fb.hidden = true;
    }

    var flagged = !!session.flagged[i];
    var flagBtn = $('flag-btn');
    flagBtn.classList.toggle('is-flagged-on', flagged);
    flagBtn.setAttribute('aria-pressed', String(flagged));
    flagBtn.textContent = flagged ? '⚑ Flagged' : '⚑ Flag for review';

    var st = readState();
    var bmKey = q.ch + ':' + (q.pos != null ? q.pos : q.n);
    var bookmarked = st.bookmarks.some(function (b) {
      return b.ch === q.ch && (b.pos != null ? b.pos : b.n) === (q.pos != null ? q.pos : q.n);
    });
    var bmBtn = $('bookmark-btn');
    bmBtn.classList.toggle('is-bm-on', bookmarked);
    bmBtn.setAttribute('aria-pressed', String(bookmarked));
    bmBtn.textContent = bookmarked ? '★ Bookmarked' : '☆ Bookmark';
  }

  function renderPalette() {
    var grid = $('palette');
    if (!grid) return;
    var answered = Object.keys(session.answers).length;
    $('palette-summary').textContent = answered + ' / ' + session.items.length + ' answered';

    var html = '';
    for (var i = 0; i < session.items.length; i++) {
      var cls = ['palette-btn'];
      if (session.answers[i] != null) cls.push('is-answered');
      if (session.flagged[i]) cls.push('is-flagged');
      if (i === session.index) cls.push('is-current');
      html += '<button type="button" class="' + cls.join(' ') + '" data-jump="' + i + '" ' +
        'aria-label="Go to question ' + (i + 1) + '">' + (i + 1) + '</button>';
    }
    grid.innerHTML = html;
  }

  function selectOption(idx) {
    if (!session) return;
    session.answers[session.index] = idx;
    var q = session.items[session.index].q;
    if (q) paintQuestion(q);
    else renderQuestion();
    renderPalette();
  }

  function go(delta) {
    if (!session) return;
    var next = session.index + delta;
    if (next < 0) return;
    if (next >= session.items.length) { submitSession(false); return; }
    session.index = next;
    renderQuestion();
  }

  /* --------------------------------------------------------------- scoring */

  function submitSession(auto) {
    if (!session) return;
    if (!auto) {
      var unanswered = session.items.length - Object.keys(session.answers).length;
      if (unanswered > 0 && !window.confirm(unanswered + ' question(s) are still unanswered. Submit anyway?')) return;
    }
    stopTimer();

    var correct = 0, wrong = 0, skipped = 0;
    var records = [];
    var perChapter = {};

    session.items.forEach(function (it, i) {
      var given = session.answers[i];
      var key = keyAt(i);
      var outcome = given == null ? 'skipped' : given === key ? 'correct' : 'wrong';
      if (outcome === 'correct') correct++;
      else if (outcome === 'wrong') wrong++;
      else skipped++;

      records.push({ i: i, ch: it.ch, pos: it.pos, given: given, key: key, outcome: outcome });

      var pc = perChapter[it.ch] || (perChapter[it.ch] = { attempted: 0, correct: 0, total: 0 });
      pc.total++;
      if (outcome !== 'skipped') pc.attempted++;
      if (outcome === 'correct') pc.correct++;
    });

    var score = correct * MARK_CORRECT + (session.negative ? wrong * MARK_WRONG : 0);
    score = Math.round(score * 100) / 100;
    var maxScore = session.items.length * MARK_CORRECT;
    var attempted = correct + wrong;
    var accuracy = attempted ? Math.round((correct / attempted) * 100) : 0;
    var pct = maxScore ? Math.max(0, (score / maxScore) * 100) : 0;

    lastResult = {
      mode: session.mode,
      label: session.label,
      total: session.items.length,
      correct: correct,
      wrong: wrong,
      skipped: skipped,
      score: score,
      maxScore: maxScore,
      accuracy: accuracy,
      pct: pct,
      elapsed: session.elapsed,
      records: records,
      perChapter: perChapter,
      negative: session.negative
    };

    saveResult(lastResult);
    showResults();
  }

  function saveResult(r) {
    var st = readState();
    st.attempts.unshift({
      date: Date.now(),
      mode: r.mode,
      label: r.label,
      total: r.total,
      correct: r.correct,
      wrong: r.wrong,
      skipped: r.skipped,
      score: r.score,
      maxScore: r.maxScore,
      accuracy: r.accuracy,
      elapsed: r.elapsed
    });
    st.attempts = st.attempts.slice(0, 20);

    Object.keys(r.perChapter).forEach(function (ch) {
      var add = r.perChapter[ch];
      var s = st.chapterStats[ch] || (st.chapterStats[ch] = { attempted: 0, correct: 0 });
      s.attempted += add.attempted;
      s.correct += add.correct;
    });

    r.records.forEach(function (rec) {
      var idx = -1;
      for (var k = 0; k < st.wrong.length; k++) {
        if (st.wrong[k].ch === rec.ch && st.wrong[k].pos === rec.pos) { idx = k; break; }
      }
      if (rec.outcome === 'wrong') {
        if (idx === -1) st.wrong.unshift({ ch: rec.ch, pos: rec.pos });
      } else if (rec.outcome === 'correct' && idx !== -1) {
        st.wrong.splice(idx, 1);
      }
    });
    st.wrong = st.wrong.slice(0, 400);

    writeState(st);
    refreshLobby();
  }

  /* --------------------------------------------------------------- results */

  function showResults() {
    if (!lastResult) return;
    var r = lastResult;

    $('view-quiz').hidden = true;
    $('view-lobby').hidden = true;
    $('view-results').hidden = false;
    document.body.classList.remove('in-session');
    document.body.classList.add('is-results');
    $('results-title').textContent = r.label + ' — ' + r.total + ' questions';
    window.scrollTo({ top: 0, behavior: 'smooth' });

    var radius = 58;
    var circumference = 2 * Math.PI * radius;
    var offset = circumference * (1 - Math.max(0, Math.min(1, r.pct / 100)));
    var qualifies = r.pct >= QUALIFY_PCT;

    $('score-hero').innerHTML =
      '<div class="score-ring" aria-hidden="true">' +
        '<svg viewBox="0 0 132 132">' +
          '<circle class="score-ring-track" cx="66" cy="66" r="' + radius + '"></circle>' +
          '<circle class="score-ring-fill" cx="66" cy="66" r="' + radius + '" ' +
            'stroke-dasharray="' + circumference.toFixed(1) + '" ' +
            'stroke-dashoffset="' + offset.toFixed(1) + '"></circle>' +
        '</svg>' +
        '<span class="score-ring-value">' + Math.round(r.pct) + '%</span>' +
      '</div>' +
      '<div class="score-copy">' +
        '<p class="eyebrow">' + (qualifies ? 'Above the qualifying line' : 'Below the qualifying line') + '</p>' +
        '<p class="score-figure"><strong>' + r.score + '</strong> / ' + r.maxScore + ' marks</p>' +
        '<p class="score-sub">' + r.correct + ' correct · ' + r.wrong + ' wrong · ' + r.skipped +
          ' skipped · ' + r.accuracy + '% accuracy · CSAT qualifies at ' + QUALIFY_PCT + '%</p>' +
      '</div>';

    var avgSec = r.correct + r.wrong ? Math.round(r.elapsed / (r.correct + r.wrong)) : 0;

    $('kpis').innerHTML =
      '<article class="card kpi-card">' +
        '<span class="kpi-label">Score</span>' +
        '<span class="kpi-value">' + r.score + ' / ' + r.maxScore + '</span>' +
        '<span class="kpi-sub">' + r.correct + ' correct · ' + r.wrong + ' wrong</span>' +
      '</article>' +
      '<article class="card kpi-card">' +
        '<span class="kpi-label">Accuracy</span>' +
        '<span class="kpi-value">' + r.accuracy + '%</span>' +
        '<span class="kpi-sub">On the ' + (r.correct + r.wrong) + ' you attempted</span>' +
      '</article>' +
      '<article class="card kpi-card">' +
        '<span class="kpi-label">Time / question</span>' +
        '<span class="kpi-value">' + avgSec + 's</span>' +
        '<span class="kpi-sub">Total time ' + fmt(r.elapsed) + '</span>' +
      '</article>' +
      '<article class="card kpi-card">' +
        '<span class="kpi-label">Skipped</span>' +
        '<span class="kpi-value">' + r.skipped + '</span>' +
        '<span class="kpi-sub">' + (r.negative ? 'Negative marking on' : 'Negative marking off') + '</span>' +
      '</article>';

    var bars = Object.keys(r.perChapter).map(function (ch) {
      var s = r.perChapter[ch];
      return {
        name: chapterName(Number(ch)),
        pct: s.total ? Math.round((s.correct / s.total) * 100) : 0,
        label: s.correct + ' / ' + s.total + ' right'
      };
    }).sort(function (a, b) { return a.pct - b.pct; });

    $('topic-chart').innerHTML = bars.map(function (b) {
      return (
        '<div class="subject-bar-row">' +
          '<div class="subject-bar-head"><span>' + esc(b.name) + '</span>' +
          '<span class="muted">' + esc(b.label) + '</span></div>' +
          '<div class="subject-bar-track"><span class="subject-bar-fill" style="width:' + b.pct + '%"></span></div>' +
        '</div>'
      );
    }).join('');

    renderReview(reviewFilter);
  }

  function renderReview(filter) {
    if (!lastResult) return;
    reviewFilter = filter;
    var list = $('review-list');
    var recs = lastResult.records.filter(function (rec) {
      if (filter === 'all') return true;
      if (filter === 'skipped') return rec.outcome === 'skipped';
      return rec.outcome === 'wrong';
    });

    if (!recs.length) {
      list.innerHTML = '<p class="muted">Nothing in this filter — ' +
        (filter === 'wrong' ? 'no wrong answers in this session.' : 'nothing to show.') + '</p>';
      return;
    }

    var shown = recs.slice(0, MAX_REVIEW_CARDS);
    list.innerHTML = '<p class="muted small-meta">Showing ' + shown.length + ' of ' + recs.length + '</p>' +
      shown.map(function (rec, n) { return '<div id="review-slot-' + n + '"></div>'; }).join('');

    shown.forEach(function (rec, n) {
      ensure(rec.i).then(function (q) {
        var slot = document.getElementById('review-slot-' + n);
        if (!slot) return;
        var badge = rec.outcome === 'correct'
          ? '<span class="tag tag--success">Correct</span>'
          : rec.outcome === 'wrong'
            ? '<span class="tag tag--danger">Wrong</span>'
            : '<span class="tag tag--warning">Skipped</span>';

        var opts = (q.o || []).map(function (text, idx) {
          var cls = 'review-opt';
          if (idx === q.a) cls += ' is-right-key';
          else if (idx === rec.given && rec.outcome === 'wrong') cls += ' is-user-wrong';
          return '<li class="' + cls + '"><strong>' + 'ABCDE'.charAt(idx) + '.</strong> ' + mdi(text) + '</li>';
        }).join('');

        slot.innerHTML =
          '<article class="card review-card is-' + rec.outcome + '">' +
            '<div class="q-meta-row">' + badge +
              '<span class="tag tag--sky">' + esc(chapterName(q.ch)) + '</span>' +
              '<span class="tag">Q' + esc(q.pos != null ? q.pos + 1 : q.n) + '</span>' +
              '<span class="tag tag--' + (q.d === 'hard' ? 'danger' : q.d === 'easy' ? 'success' : 'accent') + '">' +
                esc(q.d.charAt(0).toUpperCase() + q.d.slice(1)) + '</span>' +
            '</div>' +
            '<div class="md q-stem" style="margin-top:0.5rem">' + md(q.q) + '</div>' +
            '<ul class="review-options">' + opts + '</ul>' +
          '</article>';
      });
    });
  }

  /* ------------------------------------------------------------------ lobby */

  function refreshLobby() {
    var st = readState();

    var n = st.attempts.length;
    var badge = $('attempt-badge');
    if (badge) badge.textContent = String(n);

    var accEl = $('accuracy-list');
    if (accEl) {
      var rows = Object.keys(st.chapterStats).map(function (ch) {
        var s = st.chapterStats[ch];
        return {
          name: chapterName(Number(ch)),
          attempted: s.attempted,
          correct: s.correct,
          pct: s.attempted ? Math.round((s.correct / s.attempted) * 100) : 0
        };
      }).filter(function (r) { return r.attempted > 0; });

      rows.sort(function (a, b) { return b.attempted - a.attempted; });

      accEl.innerHTML = rows.length
        ? rows.slice(0, 8).map(function (r) {
            return '<div class="accuracy-row"><span>' + esc(r.name) + '</span>' +
              '<span class="tag">' + r.correct + '/' + r.attempted + ' (' + r.pct + '%)</span></div>';
          }).join('')
        : '<p class="muted">Finish a session and your per-chapter accuracy lands here.</p>';
    }

    var attEl = $('attempts-list');
    if (attEl) {
      attEl.innerHTML = st.attempts.length
        ? st.attempts.slice(0, 6).map(function (a) {
            var d = a.date ? new Date(a.date).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' }) : '';
            return '<div class="attempt-row"><span><strong>' + esc(a.label) + '</strong> · ' + esc(d) +
              ' · ' + a.accuracy + '%</span>' +
              '<span class="tag tag--accent">' + a.score + ' / ' + a.maxScore + '</span></div>';
          }).join('')
        : '<p class="muted">No saved attempts yet.</p>';
    }

    var retry = $('retry-wrong');
    if (retry) retry.disabled = !st.wrong.length;
    var retry2 = $('retry-wrong-2');
    if (retry2) retry2.disabled = !st.wrong.length;
  }

  /* Deep links from the formula sheet: index.html?chapter=4,7&from=formulas
     preselects the first of those chapters and says where the visit came
     from, so "Practice this topic" lands on a filled-in setup card rather
     than an empty one. */
  function applyQuery() {
    var params = new URLSearchParams(location.search);
    var raw = params.get('chapter');
    if (!raw) return;
    var wanted = raw.split(',').map(function (n) { return Number(n); }).filter(function (n) { return CH[n]; });
    if (!wanted.length) return;

    var sel = $('chapter-select');
    if (sel) {
      sel.value = String(wanted[0]);
      updateMatchCount();
    }

    var setup = document.querySelector('.setup-card') || $('chapter-select');
    if (setup) setup.scrollIntoView({ block: 'center', behavior: 'auto' });

    var host = document.querySelector('.setup-card');
    if (!host) return;
    var note = document.createElement('p');
    note.className = 'deep-link-note';
    note.setAttribute('role', 'status');
    var names = wanted.map(function (n) { return CH[n].name; });
    note.textContent = 'From the formula sheet: ' + names.join(' · ') +
      '. The chapter is filled in below — set a length and start.' +
      (wanted.length > 1 ? ' The other chapters are in the dropdown.' : '');
    note.style.cssText = 'margin:0 0 14px;padding:10px 12px;border:1px solid var(--accent-border);' +
      'border-radius:10px;background:var(--accent-soft);color:var(--ink-secondary);' +
      'font:500 13px/1.5 Inter,system-ui,sans-serif;';
    host.insertBefore(note, host.firstChild);
  }

  function buildChapterSelect() {
    var sel = $('chapter-select');
    sel.innerHTML = MAN.chapters.map(function (c) {
      return '<option value="' + c.num + '">' + esc(c.name) + ' — ' + c.count.toLocaleString('en-IN') + '</option>';
    }).join('');
  }

  function buildChapterGrid() {
    var grid = $('chapter-grid');
    var st = readState();

    grid.innerHTML = MAN.chapters.map(function (c) {
      var s = st.chapterStats[c.num];
      var pct = s && s.attempted ? Math.round((s.correct / s.attempted) * 100) : 0;
      var tag = c.cat === 'Advance' ? 'advance' : 'arithmetic';
      return (
        '<button type="button" class="chapter-card" data-chapter="' + c.num + '">' +
          '<span class="chapter-card-top">' +
            '<span class="chapter-badge">' + (c.num < 10 ? '0' + c.num : c.num) + '</span>' +
            '<span class="chapter-tag chapter-tag--' + tag + '">' + esc(c.cat) + '</span>' +
          '</span>' +
          '<span class="chapter-card-name">' + esc(c.name) + '</span>' +
          '<span class="chapter-card-foot">' +
            '<span class="chapter-card-count">' + c.count.toLocaleString('en-IN') + ' questions</span>' +
            '<span class="chapter-card-go">Start <span aria-hidden="true">→</span></span>' +
          '</span>' +
          (pct ? '<span class="chapter-card-bar" aria-hidden="true"><span style="width:' + pct + '%"></span></span>' +
            '<span class="chapter-card-score">' + pct + '% right so far</span>' : '') +
        '</button>'
      );
    }).join('');
  }

  function currentMode() {
    var tab = document.querySelector('#mode-tabs .tab-btn[aria-selected="true"]');
    return tab ? tab.getAttribute('data-mode') : 'chapter';
  }

  function setMode(mode) {
    var desc = $('mode-desc');
    var chapterField = document.querySelector('[data-field="chapter"]');
    var countField = document.querySelector('[data-field="count"]');
    var paperField = document.querySelector('[data-field="paper"]');
    var chapters = $('chapters');

    Array.prototype.forEach.call(document.querySelectorAll('#mode-tabs .tab-btn'), function (b) {
      var on = b.getAttribute('data-mode') === mode;
      b.setAttribute('aria-selected', String(on));
      b.classList.toggle('is-active', on);
    });

    chapterField.hidden = mode !== 'chapter';
    countField.hidden = mode === 'mock';
    paperField.hidden = mode !== 'mock';
    chapters.hidden = mode !== 'chapter';

    if (mode === 'chapter') {
      desc.textContent = 'Pick a chapter and a length. Questions come in random order from the ' +
        'whole chapter, so two sessions on the same chapter rarely repeat. You get the stem, ' +
        'the options and the key — no worked solution.';
      $('start-btn').textContent = 'Start chapter';
      updateMatchCount();
    } else if (mode === 'mixed') {
      desc.textContent = 'Questions drawn across all ' + MAN.chapters.length + ' chapters, weighted by how ' +
        'large each chapter is — the closest thing to the paper itself without the clock.';
      $('start-btn').textContent = 'Start mixed set';
      updateMatchCount();
    } else {
      desc.textContent = 'A full-length paper: 80 questions in 120 minutes, sampled across every ' +
        'chapter in the proportions the bank holds them. The clock submits for you at zero.';
      $('start-btn').textContent = 'Start mock';
      $('match-count').textContent = '80 questions · 120 minutes';
    }
  }

  function updateMatchCount() {
    var mode = currentMode();
    var el = $('match-count');
    if (!el) return;
    if (mode === 'mock') { el.textContent = '80 questions · 120 minutes'; return; }
    if (mode === 'chapter') {
      var c = CH[Number($('chapter-select').value)];
      var want = Math.min(Number($('count-select').value), c.count, MAX_SESSION);
      el.textContent = want.toLocaleString('en-IN') + ' of ' + c.count.toLocaleString('en-IN') + ' in this chapter';
    } else {
      el.textContent = Number($('count-select').value) + ' questions from all chapters';
    }
  }

  /* ------------------------------------------------------------------- ui */

  var toastTimer = null;
  function toast(message) {
    var el = document.getElementById('math-toast');
    if (!el) {
      el = document.createElement('div');
      el.id = 'math-toast';
      el.setAttribute('role', 'status');
      el.style.cssText = 'position:fixed;left:50%;bottom:24px;transform:translateX(-50%);z-index:99;' +
        'padding:10px 16px;border-radius:10px;font:600 13px/1.4 Inter,sans-serif;' +
        'background:#141413;color:#fff;box-shadow:0 6px 24px rgba(0,0,0,.25);max-width:90vw;';
      document.body.appendChild(el);
    }
    el.textContent = message;
    el.style.opacity = '1';
    window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(function () { el.style.opacity = '0'; }, 2600);
  }

  function backToLobby() {
    stopTimer();
    session = null;
    document.body.classList.remove('in-session');
    document.body.classList.remove('is-results');
    $('view-quiz').hidden = true;
    $('view-results').hidden = true;
    $('view-lobby').hidden = false;
    buildChapterGrid();
    refreshLobby();
  }

  /* ------------------------------------------------------------------ wire */

  function wire() {
    document.querySelectorAll('#mode-tabs .tab-btn').forEach(function (btn) {
      btn.addEventListener('click', function () { setMode(btn.getAttribute('data-mode')); });
    });

    $('chapter-select').addEventListener('change', updateMatchCount);
    $('count-select').addEventListener('change', updateMatchCount);

    $('start-btn').addEventListener('click', function () {
      var mode = currentMode();
      if (mode === 'chapter') startChapter(Number($('chapter-select').value), Number($('count-select').value));
      else if (mode === 'mixed') startMixed(Number($('count-select').value), $('instant').checked, $('neg-marking').checked);
      else startMock(Number($('paper-select').value));
    });

    $('chapter-grid').addEventListener('click', function (e) {
      var card = e.target.closest('[data-chapter]');
      if (!card) return;
      var num = Number(card.getAttribute('data-chapter'));
      $('chapter-select').value = String(num);
      startChapter(num, Number($('count-select').value));
    });

    $('q-options').addEventListener('click', function (e) {
      var btn = e.target.closest('[data-opt]');
      if (!btn) return;
      selectOption(Number(btn.getAttribute('data-opt')));
    });

    $('palette').addEventListener('click', function (e) {
      var btn = e.target.closest('[data-jump]');
      if (!btn || !session) return;
      session.index = Number(btn.getAttribute('data-jump'));
      renderQuestion();
    });

    $('clear-choice').addEventListener('click', function () {
      if (!session) return;
      delete session.answers[session.index];
      renderQuestion();
    });

    $('flag-btn').addEventListener('click', function () {
      if (!session) return;
      var i = session.index;
      if (session.flagged[i]) delete session.flagged[i];
      else session.flagged[i] = true;
      renderQuestion();
    });

    $('bookmark-btn').addEventListener('click', function () {
      if (!session) return;
      var q = session.items[session.index].q;
      if (!q) return;
      var st = readState();
      var at = -1;
      var ref = q.pos != null ? q.pos : q.n;
      for (var k = 0; k < st.bookmarks.length; k++) {
        var b = st.bookmarks[k];
        if (b.ch === q.ch && (b.pos != null ? b.pos : b.n) === ref) { at = k; break; }
      }
      if (at === -1) st.bookmarks.unshift({ ch: q.ch, pos: ref });
      else st.bookmarks.splice(at, 1);
      writeState(st);
      paintQuestion(q);
    });

    $('prev-btn').addEventListener('click', function () { go(-1); });
    $('next-btn').addEventListener('click', function () { go(1); });
    $('submit-btn').addEventListener('click', function () { submitSession(false); });
    $('exit-btn').addEventListener('click', function () {
      if (window.confirm('Leave this session? Progress in it will not be saved.')) backToLobby();
    });

    $('back-btn').addEventListener('click', backToLobby);
    $('retry-wrong').addEventListener('click', startWrong);
    $('retry-wrong-2').addEventListener('click', function () {
      if (!lastResult) return;
      var refs = lastResult.records.filter(function (r) { return r.outcome === 'wrong'; });
      if (!refs.length) { toast('No wrong answers in that session.'); return; }
      beginSession({
        mode: 'wrong',
        label: 'Wrong answers',
        items: refs.map(function (r) { return { ch: r.ch, pos: r.pos }; }),
        negative: lastResult.negative,
        instant: $('instant').checked
      });
    });

    $('clear-progress').addEventListener('click', function () {
      if (!window.confirm('Clear all saved attempts, chapter accuracy and wrong-answer history from this browser?')) return;
      writeState(defaultState());
      buildChapterGrid();
      refreshLobby();
      toast('Progress cleared.');
    });

    document.querySelectorAll('[data-review]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        document.querySelectorAll('[data-review]').forEach(function (b) {
          var on = b === btn;
          b.classList.toggle('is-active', on);
          b.setAttribute('aria-pressed', String(on));
        });
        renderReview(btn.getAttribute('data-review'));
      });
    });

    document.addEventListener('keydown', function (e) {
      if (!session || $('view-quiz').hidden) return;
      var tag = (e.target.tagName || '').toLowerCase();
      if (tag === 'input' || tag === 'select' || tag === 'textarea' || e.metaKey || e.ctrlKey || e.altKey) return;

      var k = e.key.toLowerCase();
      if (k === 'a' || k === 'b' || k === 'c' || k === 'd' || k === 'e') {
        e.preventDefault();
        selectOption('abcde'.indexOf(k));
      } else if (k === '1' || k === '2' || k === '3' || k === '4') {
        e.preventDefault();
        selectOption(Number(k) - 1);
      } else if (k === 'n' || k === 'arrowright' || k === 'enter') {
        e.preventDefault();
        go(1);
      } else if (k === 'p' || k === 'arrowleft') {
        e.preventDefault();
        go(-1);
      } else if (k === 'f') {
        e.preventDefault();
        $('flag-btn').click();
      }
    });
  }

  /* ------------------------------------------------------------------ boot */

  function boot() {
    fetch('data/manifest.json')
      .then(function (r) {
        if (!r.ok) throw new Error('The question index did not load (' + r.status + ').');
        return r.json();
      })
      .then(function (man) {
        MAN = man;
        CHUNK = man.chunkSize || 250;
        man.chapters.forEach(function (c) { CH[c.num] = c; });

        var cum = 0;
        chapterCumulative = man.chapters.map(function (c) {
          cum += c.count;
          return { num: c.num, cum: cum };
        });

        $('total-badge').textContent = man.total.toLocaleString('en-IN');
        $('chapter-badge').textContent = String(man.chapters.length);

        buildChapterSelect();
        buildChapterGrid();
        buildPaperSelect();
        wire();
        setMode('chapter');
        refreshLobby();
        applyQuery();
      })
      .catch(function (e) {
        var desc = $('mode-desc');
        if (desc) desc.textContent = 'The question bank could not be loaded: ' + e.message;
      });
  }

  function buildPaperSelect() {
    var sel = $('paper-select');
    var html = '<option value="0">Random paper</option>';
    for (var i = 1; i <= 12; i++) html += '<option value="' + i + '">Paper ' + i + '</option>';
    sel.innerHTML = html;
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();

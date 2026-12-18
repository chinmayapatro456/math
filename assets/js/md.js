/* ==========================================================================
   md.js — a small Markdown renderer for question stems, options and notes.
   Covers exactly what the question bank uses: paragraphs, bold, italics,
   inline code, links, images, ordered and unordered lists, tables and rules.
   No dependencies, no LaTeX: the source already uses Unicode maths.
   ========================================================================== */

(function (global) {
  'use strict';

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function inline(text) {
    var s = text;

    /* Images first, so a link pattern cannot swallow them. */
    s = s.replace(/!\[([^\]]*)\]\(([^)\s]+)\)/g, function (m, alt, src) {
      return (
        '<img src="' + src + '" alt="' + (alt || 'Figure for this question') +
        '" loading="lazy" decoding="async">'
      );
    });

    s = s.replace(/\[([^\]]+)\]\(([^)\s]+)\)/g, function (m, label, href) {
      return '<a href="' + href + '" target="_blank" rel="noopener noreferrer">' + label + '</a>';
    });

    s = s.replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>');
    s = s.replace(/(^|[^*])\*([^*\n]+)\*/g, '$1<em>$2</em>');
    s = s.replace(/`([^`]+)`/g, '<code>$1</code>');

    return s;
  }

  function isTableRow(line) {
    return /^\s*\|/.test(line);
  }

  function isRule(line) {
    return /^\s*(-{3,}|\*{3,}|_{3,})\s*$/.test(line);
  }

  function render(markdown) {
    if (!markdown) return '';

    var lines = escapeHtml(markdown).replace(/\r\n?/g, '\n').split('\n');
    var out = [];
    var i = 0;

    while (i < lines.length) {
      var line = lines[i];

      if (!line.trim()) { i++; continue; }

      if (isRule(line)) { out.push('<hr>'); i++; continue; }

      /* Table: a header row, a separator row, then body rows. */
      if (isTableRow(line) && i + 1 < lines.length && /^\s*\|[\s:|-]+\|?\s*$/.test(lines[i + 1])) {
        var rows = [];
        var header = lines[i];
        i += 2;
        while (i < lines.length && isTableRow(lines[i])) { rows.push(lines[i]); i++; }

        function cells(row) {
          return row.replace(/^\s*\|/, '').replace(/\|\s*$/, '').split('|');
        }

        var html = '<table><thead><tr>';
        cells(header).forEach(function (c) { html += '<th>' + inline(c.trim()) + '</th>'; });
        html += '</tr></thead><tbody>';
        rows.forEach(function (r) {
          html += '<tr>';
          cells(r).forEach(function (c) { html += '<td>' + inline(c.trim()) + '</td>'; });
          html += '</tr>';
        });
        html += '</tbody></table>';
        out.push(html);
        continue;
      }

      /* Lists — some stems arrive as bulleted or numbered items. */
      var bullet = /^\s*[-*+]\s+(.*)$/;
      var numbered = /^\s*\d+[.)]\s+(.*)$/;

      if (bullet.test(line) || numbered.test(line)) {
        var ordered = numbered.test(line);
        var pattern = ordered ? numbered : bullet;
        var items = [];
        while (i < lines.length && pattern.test(lines[i])) {
          items.push('<li>' + inline(lines[i].replace(pattern, '$1')) + '</li>');
          i++;
          /* A blank line inside a list is skipped, not the end of the list. */
          if (i < lines.length && !lines[i].trim() && i + 1 < lines.length && pattern.test(lines[i + 1])) i++;
        }
        out.push('<' + (ordered ? 'ol' : 'ul') + '>' + items.join('') + '</' + (ordered ? 'ol' : 'ul') + '>');
        continue;
      }

      /* Heading — rarely present, but a stray #### should not print as text. */
      var heading = /^\s*(#{1,6})\s+(.*)$/.exec(line);
      if (heading) {
        var level = Math.min(6, heading[1].length + 2);
        out.push('<h' + level + '>' + inline(heading[2]) + '</h' + level + '>');
        i++;
        continue;
      }

      /* Paragraph: line breaks inside it are kept, as the author wrote them. */
      var para = [];
      while (
        i < lines.length &&
        lines[i].trim() &&
        !isRule(lines[i]) &&
        !bullet.test(lines[i]) &&
        !numbered.test(lines[i]) &&
        !/^\s*(#{1,6})\s+/.test(lines[i]) &&
        !isTableRow(lines[i])
      ) {
        para.push(inline(lines[i].trim()));
        i++;
      }
      if (para.length) {
        out.push('<p>' + para.join('<br>') + '</p>');
      } else {
        /* A line that no branch claimed — a lone table pipe, say. Print it as
           text and move on, or the outer loop would never advance. */
        out.push('<p>' + inline(lines[i].replace(/^\s*\|\s*/, '')) + '</p>');
        i++;
      }
    }

    return out.join('');
  }

  /* Inline only — for option text, where a wrapping <p> would break the row. */
  function renderInline(text) {
    if (!text) return '';
    return inline(escapeHtml(text)).replace(/\n+/g, ' ');
  }

  global.StudyMD = { render: render, renderInline: renderInline, escapeHtml: escapeHtml };
})(window);

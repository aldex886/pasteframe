'use strict';

function intervals(input, length, multiple) {
  if (!input.trim()) return [];
  const pieces = multiple ? input.split(',') : [input];
  return pieces.map(piece => {
    const match = /^\s*(\d+)\s*(?:-\s*(\d+))?\s*$/.exec(piece);
    const start = Number(match?.[1]);
    const end = Number(match?.[2] ?? start);
    if (!(1 <= start && start <= end && end <= length)) {
      const label = multiple ? 'Highlight' : 'Crop';
      throw new Error(label + ' must use lines 1–' + length + ' in ascending ranges.');
    }
    return [start, end];
  });
}

function selectLines(code, crop, highlight) {
  if (code.length > 100000) throw new Error('Limit the source to 100,000 characters.');
  if (!code.trim()) throw new Error('Paste a snippet in Source.');
  const lines = code.replace(/\r\n?/g, '\n').split('\n');
  const [first, last] = intervals(crop, lines.length, false)[0] || [1, lines.length];
  const ranges = intervals(highlight, lines.length, true);
  if (last - first >= 100) throw new Error('Crop to 100 lines or fewer.');
  return lines.slice(first - 1, last).map((line, index) => {
    const number = first + index;
    const text = line.replace(/\t/g, '  ');
    if (text.length > 300) throw new Error('Shorten line ' + number + ' to 300 characters.');
    return {number, text, focus: ranges.some(([a,b]) => a <= number && number <= b)};
  });
}

// Small language-agnostic lexer. Preserve all text, including whitespace.
function tokenize(line) {
  const pattern = /(\/\/.*|#.*)|("(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'|`(?:\\.|[^`\\])*`)|(\b(?:function|const|let|var|def|if|else|for|of|in|while|async|await|class|return|import|export|from|new|true|false|null|None|try|except|throw|break|continue|yield|as|fn|pub|struct|match|type|interface|package|func)\b)|(\b\d+(?:\.\d+)?\b)|(\b[A-Za-z_$][\w$]*(?=\())/g;
  let cursor = 0;
  const tokens = [];
  for (const match of line.matchAll(pattern)) {
    if (match.index > cursor) tokens.push([line.slice(cursor, match.index), 0]);
    tokens.push([match[0], match.findIndex((text, i) => i > 0 && text !== undefined)]);
    cursor = match.index + match[0].length;
  }
  if (cursor < line.length) tokens.push([line.slice(cursor), 0]);
  return tokens;
}

if (typeof module !== 'undefined') module.exports = {selectLines, tokenize};

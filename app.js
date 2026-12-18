'use strict';

const el = id => document.getElementById(id);
const canvas = el('preview');
const ctx = canvas.getContext('2d');
const sample = el('code').value;
const themes = {
  Ember: ['#ffd086', '#ff855e', '#ec486d'],
  Tide: ['#bdffdc', '#50d4c2', '#26749d'],
  Iris: ['#ffe4f9', '#be9cff', '#6556ee'],
  Paper: ['#f4f3eb', '#dedad0', '#b9b7ad']
};

function render() {
  const font = +el('font').value;
  const pad = +el('pad').value;
  el('fontValue').textContent = font + ' px';
  el('padValue').textContent = pad + ' px';
  const lines = selectLines(el('code').value, el('crop').value, el('focusLines').value);
  const source = el('code').value.split('\n');
  el('plain').value = lines.map(row => source[row.number - 1]).join('\n');
  el('excerpt').querySelector('summary').textContent = 'Text for readers · ' +
    (lines.length === 1 ? 'line ' + lines[0].number : 'lines ' + lines[0].number + '–' + lines.at(-1).number);
  const numbers = el('numbers').checked;
  const theme = document.querySelector('input[name=theme]:checked').value;
  const paper = theme === 'Paper';
  const palette = paper
    ? ['#202432','#566c66','#14784b','#963792','#ab421d','#1450bc']
    : ['#f2f1f6','#a1a5b8','#b3e99b','#f8a5cd','#ffc881','#82d8fb'];
  const title = el('title').value;
  const mono = font + 'px ui-monospace, Menlo, Consolas, monospace';
  const small = '500 14px system-ui, sans-serif';
  const leading = Math.ceil(font * 1.55);
  const gutter = numbers ? font * (1.4 + String(lines.at(-1).number).length * .65) : 0;
  const edge = 25;
  const header = 52;
  const widthOf = text => ctx.measureText(text).width;
  ctx.font = small;
  const titleWidth = widthOf(title) + 180;
  ctx.font = mono;
  for (const row of lines) {
    row.tokens = tokenize(row.text).map(([text, style]) => [text, style, widthOf(text)]);
    row.width = row.tokens.reduce((sum, token) => sum + token[2], 0);
  }
  const w = Math.ceil(Math.max(320, titleWidth, Math.max(...lines.map(r => r.width)) + 2*edge + gutter));
  const h = header + 30 + leading * lines.length;
  const width = 2 * (w + 2*pad);
  const height = 2 * (h + 2*pad);
  if (width > 8192 || height > 8192 || width * height > 16000000) {
    throw new Error('Image too large. Reduce font size or crop to fewer lines.');
  }
  canvas.width = width;
  canvas.height = height;
  ctx.scale(2, 2);
  const backdrop = ctx.createLinearGradient(0, 0, width/2, height/2);
  themes[theme].forEach((c, i) => backdrop.addColorStop(i/2, c));
  ctx.fillStyle = backdrop;
  ctx.fillRect(0, 0, width/2, height/2);
  ctx.translate(pad, pad);
  ctx.shadowColor = '#14112344';
  ctx.shadowBlur = pad;
  ctx.shadowOffsetY = pad * .38;
  ctx.fillStyle = paper ? '#fffefa' : '#191923';
  ctx.beginPath();
  ctx.roundRect(0, 0, w, h, pad ? 15 : 0);
  ctx.fill();
  ctx.shadowColor = 'transparent';
  ['#ff706a','#ffca65','#5acd8e'].forEach((color,i) => {
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.arc(23 + 18*i, 26, 5.5, 0, Math.PI*2);
    ctx.fill();
  });
  ctx.textBaseline = 'middle';
  ctx.textAlign = 'center';
  ctx.fillStyle = palette[1];
  ctx.font = small;
  ctx.fillText(title, w/2, header/2);
  ctx.fillStyle = paper ? '#13132118' : '#ffffff18';
  ctx.fillRect(0, header, w, 1);
  ctx.font = mono;
  lines.forEach((row, i) => {
    const y = header + 14 + leading * i;
    if (row.focus) {
      ctx.fillStyle = paper ? '#fff0cb' : '#343447';
      ctx.fillRect(0, y, w, leading);
      ctx.fillStyle = paper ? '#d97311' : '#ffca65';
      ctx.fillRect(0, y, 4, leading);
    }
    let x = edge + gutter;
    if (numbers) {
      ctx.textAlign = 'right';
      ctx.fillStyle = palette[1];
      ctx.fillText(String(row.number), x - font*1.35, y + leading/2);
    }
    ctx.textAlign = 'left';
    for (const [text, style, advance] of row.tokens) {
      ctx.fillStyle = palette[style];
      ctx.fillText(text, x, y + leading/2);
      x += advance;
    }
  });
  el('size').textContent = width + ' × ' + height + ' px · 2×';
}

function status(message, failed = false) {
  el('status').textContent = message;
  el('status').classList.toggle('error', failed);
}

function refresh() {
  try {
    render();
    el('excerpt').hidden = false;
    canvas.hidden = el('copy').disabled = el('download').disabled = false;
    status('Ready');
  } catch (error) {
    canvas.hidden = el('copy').disabled = el('download').disabled = true;
    el('excerpt').hidden = true;
    el('plain').value = '';
    el('size').textContent = '';
    status(error.message, true);
  }
}

function png() {
  return new Promise((resolve, reject) => canvas.toBlob(blob =>
    blob ? resolve(blob) : reject(new Error('Failed to encode PNG.')), 'image/png'));
}

el('download').onclick = async () => {
  try {
    const link = document.createElement('a');
    link.download = 'pasteframe.png';
    link.href = URL.createObjectURL(await png());
    link.click();
    setTimeout(() => URL.revokeObjectURL(link.href), 30000);
    status('PNG prepared');
  } catch (error) { status(error.message, true); }
};
el('copy').onclick = async () => {
  try {
    await navigator.clipboard.write([new ClipboardItem({'image/png': png()})]);
    status('Image copied');
  } catch { status('Clipboard unavailable. Use Download PNG.', true); }
};
el('copyText').onclick = async () => {
  try {
    await navigator.clipboard.writeText(el('plain').value);
    status('Visible code copied');
  } catch {
    el('plain').select();
    status('Copy the selected code manually.', true);
  }
};
function resetSource(example) {
  el('code').value = example ? sample : '';
  el('focusLines').value = example ? '6-7' : '';
  el('title').value = example ? 'group-by.js' : '';
  el('crop').value = '';
  refresh();
}
el('clear').onclick = () => { resetSource(false); el('code').focus(); };
el('sample').onclick = () => resetSource(true);
// Read the selection before the browser collapses it on replacement.
let replacingSample = false;
el('code').onbeforeinput = ({target}) => {
  replacingSample = target.selectionStart === 0 &&
    target.selectionEnd === sample.length && target.value === sample;
};
el('code').oninput = () => {
  if (!replacingSample) return;
  replacingSample = false;
  el('crop').value = '';
  if (el('title').value === 'group-by.js') el('title').value = '';
  if (el('focusLines').value === '6-7') el('focusLines').value = '';
};
document.addEventListener('input', refresh);
refresh();

'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const { selectLines, tokenize } = require('./frame.js');

test('cropping keeps original line numbers and focus', () => {
  assert.deepEqual(selectLines('a\nb\nc\nd\ne', '2-4', '1-2,4'), [
    {number: 2, text:'b', focus:true},
    {number: 3, text:'c', focus:false},
    {number: 4, text:'d', focus:true}
  ]);
});
test('normalizes line endings and tabs', () => {
  assert.deepEqual(selectLines('a\r\n\tb\rc', '', '').map(r => r.text), ['a','  b','c']);
});
test('preserves blank lines and Unicode', () => {
  assert.deepEqual(selectLines('λ\n\n🐝', '', '').map(r => r.text), ['λ','','🐝']);
});
test('supports a single original line', () => {
  assert.deepEqual(selectLines('x\ny', '2', ' 2 '), [{number:2, text:'y', focus:true}]);
});
test('rejects reversed, malformed and out-of-range crops', () => {
  for (const crop of ['0','1-0','2-1','2-3','1,2','1.5','4-']) {
    assert.throws(() => selectLines('a\nb', crop, ''), /Crop/);
  }
});
test('rejects invalid highlights', () => {
  assert.throws(() => selectLines('x', '', '1,'), /Highlight/);
});
test('handles overlong input while allowing small crops', () => {
  const long = 'a\n'.repeat(101);
  assert.throws(() => selectLines(long, '', ''), /100 lines/);
  assert.equal(selectLines(long, '3-7', '').length, 5);
  assert.throws(() => selectLines('z'.repeat(301), '', ''), /Shorten/);
  assert.throws(() => selectLines('z'.repeat(100001), '', ''), /100,000/);
});
test('empty input fails clearly', () => {
  assert.throws(() => selectLines('   ', '', ''), /Paste/);
});
test('styling is lossless for punctuation and markup', () => {
  for (const line of ['',' <div>ok</div> ', 'const π = 3.14', 'var s = "//"; // 🍑', 'say("it works")']) {
    assert.equal(tokenize(line).map(t => t[0]).join(''), line);
  }
});
test('comment syntax inside quoted strings is preserved', () => {
  assert.deepEqual(tokenize('"//" // hi'), [['"//"',2],[' ',0],['// hi',1]]);
});

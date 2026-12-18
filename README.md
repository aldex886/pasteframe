# Pasteframe

Turn a code snippet into a PNG for a pull request, a talk or a tutorial. Crop to the lines you want and keep the original line numbers so reviewers can find them.

[Open Pasteframe](https://aldex886.github.io/pasteframe/) · [Download ZIP](https://github.com/aldex886/pasteframe/archive/refs/heads/main.zip)

![The groupBy loop on lines 4–8. Lines 6–7 create a group if needed and append the item.](example.png)

```js
  for (const item of items) {
    const name = key(item)
    if (!groups.has(name)) groups.set(name, [])
    groups.get(name).push(item)
  }
```

## Try it

1. Start with the built-in JavaScript example. In **Crop to lines**, enter `4-8` to isolate the loop.
2. Set **Highlight lines** to `6-7`. The numbers still refer to the original source.
3. Choose Ember, Tide, Iris or Paper. Adjust font size, padding, window title and line numbers.
4. Use **Copy image** to paste into a document or **Download PNG** to save a 2× image. Clipboard support depends on the browser and its permissions.
5. Expand **Text for readers** and choose **Copy code**. Paste it next to the image so readers can try the example. It preserves tabs and skips line numbers and everything outside the crop.

Use **Clear** to start a new snippet. Review your exported image before sharing. The tool does not redact secrets.

## Offline use

Unzip the download and open `index.html` in a modern browser. Rendering uses the browser's Canvas API and installed fonts. No package installation, build step, analytics or remote code processing. Code is drawn as text and never executed.

## Limits

- One continuous crop per image. Highlight any combination of individual lines or inclusive ranges.
- Lightweight token coloring for common code patterns. Complex syntax and multiline strings may be colored imperfectly.
- Tabs expand to two spaces. Source is limited to 100,000 UTF-16 code units and the visible crop to 100 lines of up to 300 units each.
- The image must fit within 8,192 pixels on each side and 16 megapixels overall. Reduce the font size or narrow the crop for large snippets.

## Development

Run `node --test frame.test.js` with Node.js 18 or newer. Then open the page, check that the original numbers survive a crop, and verify the PNG on your target browser. No dependencies.

MIT licensed.

// widont — prevent typographic widows in headings and paragraphs.
// Replaces the last space in rendered text with a non-breaking space so the
// final word doesn't sit alone on a line.
//
// Originally written as a jQuery/CoffeeScript plugin for
// discardedlies.com circa 2007. Rewritten for modern browsers.

document.addEventListener('DOMContentLoaded', () => {
  const selectors = [
    'article h1',
    'main > h1',
    'article h2',
    'main h2',
    'article h3',
    'article p',
    'main content p',
    '.post-title',
  ]

  function replaceLastTextSpace(el) {
    const walker = document.createTreeWalker(
      el,
      NodeFilter.SHOW_TEXT,
      {
        acceptNode(node) {
          return node.nodeValue && node.nodeValue.trim()
            ? NodeFilter.FILTER_ACCEPT
            : NodeFilter.FILTER_REJECT
        },
      }
    )

    const textNodes = []
    let node
    while ((node = walker.nextNode())) {
      textNodes.push(node)
    }

    for (let i = textNodes.length - 1; i >= 0; i -= 1) {
      const text = textNodes[i].nodeValue
      const spaceIndex = text.lastIndexOf(' ')
      if (spaceIndex > 0) {
        // A browser also breaks after a hyphen, so "three-word sentence" could
        // still split as "three-" / "word sentence". An inline-block moves to
        // the next line whole when it fits, and wraps normally when it doesn't.
        // Without the max-width, it is never narrower than its longest word, even
        // with overflow-wrap: break-word, and runs off a very narrow screen.
        const tailStart = text.lastIndexOf(' ', spaceIndex - 1) + 1
        const tail = text.substring(tailStart)
        if (/\w-\w/.test(tail)) {
          const keep = document.createElement('span')
          keep.style.display = 'inline-block'
          keep.style.maxWidth = '100%'
          keep.textContent = tail
          textNodes[i].nodeValue = text.substring(0, tailStart)
          textNodes[i].after(keep)
          return
        }
        textNodes[i].nodeValue =
          text.substring(0, spaceIndex) + '\u00a0' + text.substring(spaceIndex + 1)
        return
      }
    }
  }

  for (const el of document.querySelectorAll(selectors.join(', '))) {
    replaceLastTextSpace(el)
  }
})

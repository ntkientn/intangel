// Góc nhìn: quote and article
/* ---------- Read ---------- */
function nextCycleIndex(total, cycle, current) {
  if (total <= 1) return { idx: 0, cycle: [0] };
  const all = Array.from({ length: total }, (_, i) => i);
  let seen = [...new Set([...cycle, current])].filter((i) => i >= 0 && i < total);
  let pool = all.filter((i) => !seen.includes(i));
  if (!pool.length) { seen = [current]; pool = all.filter((i) => i !== current); }
  const idx = pool[Math.floor(Math.random() * pool.length)];
  return { idx, cycle: [...seen, idx] };
}

// Plain text to layout: first block = lead, "title + lines" = section, "•"/"1." = list.
function renderArticleBody(text) {
  const el = (tag, content, cls = '') => Object.assign(document.createElement(tag), { textContent: content, className: cls });
  const isItem = (line) => /^(•|\d\.)\s/.test(line);
  const nodes = [];
  text.split('\n\n').forEach((block, i) => {
    let lines = block.split('\n');
    if (i === 0) return nodes.push(el('p', block, 'article-lead'));
    if (/^(Làm ngay|Do now):/.test(block)) return nodes.push(el('p', block, 'article-action'));
    if (lines.length > 1 && !isItem(lines[0]) && !/[.:?!]$/.test(lines[0])) {
      nodes.push(el('h2', lines[0]));
      lines = lines.slice(1);
    }
    if (lines.every(isItem)) {
      const list = el(/^\d/.test(lines[0]) ? 'ol' : 'ul', '');
      lines.forEach((line) => list.append(el('li', line.replace(/^(•|\d\.)\s/, ''))));
      nodes.push(list);
    } else nodes.push(el('p', lines.join('\n')));
  });
  document.getElementById('readArticleBody').replaceChildren(...nodes);
}

function renderRead() {
  const q = state.quotes[state.quoteIndex] || state.quotes[0];
  document.getElementById('readQuoteText').textContent = q ? loc(q) : '';

  const a = state.articles[state.articleIndex] || state.articles[0];
  const img = document.getElementById('readArticleImage');
  img.hidden = !a?.image;
  if (a?.image) {
    img.onerror = () => { img.onerror = null; img.src = 'images/placeholder.svg'; };
    img.src = a.image;
  }
  document.getElementById('readArticleTitle').textContent = a ? loc(a.title) : '';
  document.getElementById('readArticleTag').textContent = a?.tag ? loc(a.tag) : '';
  renderArticleBody(a ? loc(a.body) : '');
}

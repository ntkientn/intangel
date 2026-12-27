// Templates: one JSON file each in templates/, listed in templates/index.json.
async function loadTemplates() {
  const files = await (await fetch('templates/index.json')).json();
  const loaded = await Promise.all(files.map(async (file) => {
    try {
      const tpl = await (await fetch(`templates/${encodeURIComponent(file)}`)).json();
      if (!tpl.id || !Array.isArray(tpl.phases)) throw new Error('missing id or phases');
      return { ...tpl, file };
    } catch (err) {
      console.error(`Template skipped: ${file}`, err); // one bad file must not break the app
      return null;
    }
  }));
  const ok = loaded.filter(Boolean);
  if (!ok.length) throw new Error('No template could be loaded');
  return ok;
}

const templateLabel = (tpl) => `${loc(tpl.name)}${tpl.version ? ` · v${tpl.version}` : ''}`;

// Structure preview: every phase and group with its item count.
function renderTemplatePreview() {
  const file = document.getElementById('createTemplate').value;
  const tpl = state.templates.find((x) => x.file === file) || state.templates[0];
  document.getElementById('templatePreview').innerHTML = structureHtml(tpl.phases, tpl.version);
}

function structureHtml(phases, version, clickable = false) {
  const count = (sections) => sections.reduce((sum, s) => sum + s.questions.length, 0);
  const groups = phases.flatMap((p) => p.sections);
  const row = (p, s) => {
    const inner = `<span>${esc(loc(s.title))}</span><b>${s.questions.length}</b>`;
    return clickable ? `<li><button class="preview-go" data-go-p="${p.id}" data-go-s="${s.id}">${inner}</button></li>` : `<li>${inner}</li>`;
  };
  return `
    <p class="preview-total">${version ? `v${esc(version)} · ` : ''}${phases.length} phases · ${groups.length} ${t('groupCount')} · ${count(groups)} ${t('questions')}</p>
    ${phases.map((p) => `
      <div class="preview-phase"><span>${esc(loc(p.title))}</span><span>${p.sections.length} ${t('groupCount')} · ${count(p.sections)} ${t('questions')}</span></div>
      <ul>${p.sections.map((s) => row(p, s)).join('')}</ul>`).join('')}`;
}

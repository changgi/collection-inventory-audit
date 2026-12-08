import {
  parseTable, guessColumns, auditInventory, fmt, toCSV, FINDING_COLUMNS, LEVEL_LABEL,
} from './audit.js';

const $ = (sel, root = document) => root.querySelector(sel);
const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];

const COL_KEYS = [
  ['category', '#col-category'],
  ['id', '#col-id'],
  ['title', '#col-title'],
  ['span', '#col-span'],
  ['count', '#col-count'],
  ['extra', '#col-extra'],
  ['note', '#col-note'],
];

const state = { table: null, mapping: null, result: null, level: 'all', query: '' };

function note(el, text, bad = false) {
  el.textContent = text;
  el.classList.toggle('bad', bad);
}

function esc(s) {
  return String(s ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
}

/* ── 표·열 ──────────────────────────────────────────────────────────────── */
function readTable() {
  const text = $('#inv-input').value;
  if (!text.trim()) return null;
  return parseTable(text);
}

function fillColumns(table) {
  const header = table ? table.header : [];
  for (const [, sel] of COL_KEYS) {
    const el = $(sel);
    const keep = el.value;
    el.innerHTML = '<option value="-1">없음</option>' +
      header.map((h, i) => `<option value="${i}">${esc(h)}</option>`).join('');
    if ([...el.options].some((o) => o.value === keep)) el.value = keep;
  }
}

function applyMapping(mapping) {
  for (const [key, sel] of COL_KEYS) $(sel).value = String(mapping[key] ?? -1);
}

function currentMapping() {
  const m = {};
  for (const [key, sel] of COL_KEYS) m[key] = Number($(sel).value);
  return m;
}

function describeMapping(mapping, header) {
  const name = (i) => (i >= 0 && header[i] ? header[i] : '없음');
  return `분류 <b>${esc(name(mapping.category))}</b> · 제목 <b>${esc(name(mapping.title))}</b> · 수량 <b>${esc(name(mapping.count))}</b> · 연도 <b>${esc(name(mapping.span))}</b>`;
}

/* ── 진단 ───────────────────────────────────────────────────────────────── */
function runAudit({ quiet = false } = {}) {
  const el = $('#audit-note');
  const table = readTable();
  if (!table || !table.rows.length) {
    note(el, '표를 먼저 붙여넣으세요.', true);
    return;
  }
  state.table = table;
  if (!state.mapping) {
    state.mapping = guessColumns(table.header);
    fillColumns(table);
    applyMapping(state.mapping);
  }
  const mapping = currentMapping();
  state.mapping = mapping;
  $('#column-note').innerHTML = describeMapping(mapping, table.header);

  if (mapping.count < 0) {
    note(el, '수량(기록건) 열을 지정해야 합계를 대조할 수 있습니다.', true);
    return;
  }

  const result = auditInventory(table, mapping, {
    declared: { count: $('#declared-count').value, extra: $('#declared-extra').value },
    currentYear: new Date().getFullYear(),
  });
  state.result = result;
  state.level = 'all';
  state.query = '';
  $$('.chip[data-level]').forEach((c) => c.setAttribute('aria-pressed', String(c.dataset.level === 'all')));
  $('#find-search').value = '';
  renderResult();
  if (!quiet) {
    const diff = result.totals.diffCount;
    note(el, `${result.totals.rows}행을 다시 더해 확인 항목 ${result.findings.length}개를 찾았습니다.` +
      (diff == null ? '' : ` 합계 차이 ${diff > 0 ? '+' : ''}${fmt(diff)}.`));
  }
}

function renderResult() {
  const r = state.result;
  if (!r) return;
  $('#score').textContent = r.score.toFixed(0);
  const grade = $('#grade');
  grade.textContent = r.grade;
  grade.className = 'badge ' + (r.score >= 95 ? 'ok' : r.score >= 85 ? 'info' : r.score >= 70 ? 'med' : 'high');
  $('#score-bar').style.width = `${r.score}%`;
  $('#score-note').textContent = r.score >= 95
    ? '높은 항목이 없습니다. 표기 관행만 한 번 더 보세요.'
    : `높은 항목 ${r.tally.high} · 중간 ${r.tally.med} — 위에서부터 원문을 확인하세요.`;

  $('#kpi-rows').textContent = fmt(r.totals.rows);
  $('#kpi-count').textContent = fmt(r.totals.count);
  $('#kpi-diff').textContent = r.totals.diffCount == null ? '—'
    : (r.totals.diffCount > 0 ? '+' : '') + fmt(r.totals.diffCount);
  $('#kpi-findings').textContent = fmt(r.findings.length);

  $('#t-high').textContent = r.tally.high;
  $('#t-med').textContent = r.tally.med;
  $('#t-low').textContent = r.tally.low;
  $('#t-info').textContent = r.tally.info;

  $('#c-all').textContent = r.findings.length;
  $('#c-high').textContent = r.tally.high;
  $('#c-med').textContent = r.tally.med;
  $('#c-low').textContent = r.tally.low + r.tally.info;

  renderFindings();
  renderAxis();
  renderVariants();
}

function renderFindings() {
  const r = state.result;
  const box = $('#findings');
  const rows = r.findings.filter((f) => {
    if (state.level === 'high' && f.level !== 'high') return false;
    if (state.level === 'med' && f.level !== 'med') return false;
    if (state.level === 'low' && f.level !== 'low' && f.level !== 'info') return false;
    if (state.query) {
      const hay = `${f.title} ${f.detail}`.toLowerCase();
      if (!hay.includes(state.query.toLowerCase())) return false;
    }
    return true;
  });
  if (!rows.length) {
    box.innerHTML = '<div class="finding info"><span class="badge info">없음</span><div><h3>해당하는 항목이 없습니다</h3><p>필터를 바꾸거나 다른 말로 찾아보세요.</p></div></div>';
    return;
  }
  const label = { high: 'high', med: 'med', low: 'low', info: 'info' };
  box.innerHTML = rows.map((f) => (
    `<div class="finding ${label[f.level]}">` +
      `<span class="badge ${label[f.level]}">${LEVEL_LABEL[f.level]}</span>` +
      `<div><h3>${esc(f.title)}</h3><p>${esc(f.detail)}</p>` +
      (f.rows.length ? `<div class="rows">${f.rows.map((n) => `${n}행`).join(' · ')}</div>` : '') +
      '</div></div>'
  )).join('');
}

function renderAxis() {
  const r = state.result;
  const total = r.totals.count || 1;
  const body = $('#axis-body');
  if (!r.axis.length) {
    body.innerHTML = '<tr><td colspan="5" class="empty">분류 열을 지정하면 분포가 나옵니다.</td></tr>';
    return;
  }
  body.innerHTML = r.axis.map((a) => {
    const pct = Math.round((a.count / total) * 1000) / 10;
    return '<tr>' +
      `<td>${esc(a.category)}</td>` +
      `<td class="num">${a.series}</td>` +
      `<td class="num right">${fmt(a.count)}</td>` +
      `<td class="num right">${fmt(a.extra)}</td>` +
      `<td><div class="bar__track" style="min-width:120px"><i style="width:${Math.min(100, pct)}%"></i></div><span class="bar__val">${pct}%</span></td>` +
    '</tr>';
  }).join('') +
  `<tr class="group"><td>합계</td><td class="num">${r.totals.rows}</td><td class="num right">${fmt(r.totals.count)}</td><td class="num right">${fmt(r.totals.extra)}</td><td>100%</td></tr>`;
}

function renderVariants() {
  const r = state.result;
  const box = $('#variant-box');
  const list = $('#variants');
  if (!r.variants.length) {
    box.hidden = true;
    return;
  }
  box.hidden = false;
  list.innerHTML = r.variants.map((v) => (
    '<div class="variant">' +
      `<h3>${esc(v.key.slice(0, 40) || '—')}</h3>` +
      `<ul>${v.titles.map((t) => `<li>${esc(t)}</li>`).join('')}</ul>` +
      `<div class="rows">${v.rows.map((n) => `${n}행`).join(' · ')}</div>` +
    '</div>'
  )).join('');
}

/* ── 내보내기 ───────────────────────────────────────────────────────────── */
function download(name, text, type) {
  const blob = new Blob([text], { type });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = name;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

async function copy(text, okText) {
  try {
    await navigator.clipboard.writeText(text);
    note($('#export-note'), okText || '클립보드에 복사했습니다.');
  } catch (e) {
    const ta = document.createElement('textarea');
    ta.value = text;
    document.body.appendChild(ta);
    ta.select();
    try { document.execCommand('copy'); note($('#export-note'), okText || '클립보드에 복사했습니다.'); }
    catch (err) { note($('#export-note'), '복사가 막혔습니다. CSV 내보내기를 사용하세요.', true); }
    ta.remove();
  }
}

function findingRows() {
  return state.result.findings.map((f) => ({
    levelLabel: LEVEL_LABEL[f.level],
    title: f.title,
    detail: f.detail,
    rowsLabel: f.rows.join(', '),
  }));
}

function markdown() {
  const r = state.result;
  const lines = [];
  lines.push('# 소장현황 대장 진단 조서', '');
  lines.push(`- 진단 점수: **${r.score} (${r.grade})** — 높음 ${r.tally.high} · 중간 ${r.tally.med} · 낮음 ${r.tally.low} · 참고 ${r.tally.info}`);
  lines.push(`- 행: ${fmt(r.totals.rows)} · 기록건 합계: ${fmt(r.totals.count)}` +
    (r.totals.declaredCount == null ? '' : ` · 공표 총계: ${fmt(r.totals.declaredCount)} · 차이: ${r.totals.diffCount > 0 ? '+' : ''}${fmt(r.totals.diffCount)}`));
  if (r.totals.declaredExtra != null) lines.push(`- 사진 합계: ${fmt(r.totals.extra)} · 공표 총계: ${fmt(r.totals.declaredExtra)} · 차이: ${r.totals.diffExtra > 0 ? '+' : ''}${fmt(r.totals.diffExtra)}`);
  lines.push('', '## 분류별 분포', '', '| 분류 | 계열 | 기록건 | 사진 |', '|---|---:|---:|---:|');
  r.axis.forEach((a) => lines.push(`| ${a.category} | ${a.series} | ${fmt(a.count)} | ${fmt(a.extra)} |`));
  lines.push('', '## 확인 항목', '');
  r.findings.forEach((f) => {
    lines.push(`### [${LEVEL_LABEL[f.level]}] ${f.title}`);
    lines.push(f.detail);
    if (f.rows.length) lines.push(`해당 행: ${f.rows.join(', ')}`);
    lines.push('');
  });
  lines.push('---', '진단: Inventory Audit · 브라우저 안에서만 처리(서버 전송 없음). 자동 판정은 원문 대조를 대신하지 않습니다.');
  return lines.join('\n');
}

function summary() {
  const r = state.result;
  const d = r.totals.diffCount;
  return [
    `소장현황 진단 — ${fmt(r.totals.rows)}행 · 기록건 ${fmt(r.totals.count)}` + (d == null ? '' : ` · 공표 총계 차이 ${d > 0 ? '+' : ''}${fmt(d)}`),
    `점수 ${r.score}(${r.grade}) · 높음 ${r.tally.high} · 중간 ${r.tally.med} · 낮음 ${r.tally.low} · 참고 ${r.tally.info}`,
    r.findings.slice(0, 5).map((f) => `[${LEVEL_LABEL[f.level]}] ${f.title}`).join(' / ') || '확인 항목 없음',
    '처리: 브라우저 안에서만(서버 전송 없음) · Inventory Audit',
  ].join('\n');
}

/* ── 샘플 ───────────────────────────────────────────────────────────────── */
async function loadSample(kind) {
  const el = $('#audit-note');
  const file = kind === 'seoul' ? 'data/sample-seoul.csv' : 'data/sample-broken.csv';
  const declared = kind === 'seoul' ? ['9263', '98777'] : ['1142', '19063'];
  try {
    const res = await fetch(file, { cache: 'no-store' });
    if (!res.ok) throw new Error(String(res.status));
    $('#inv-input').value = await res.text();
    $('#declared-count').value = declared[0];
    $('#declared-extra').value = declared[1];
    state.mapping = null;
    fillColumns(readTable());
    runAudit();
    document.querySelector('#input').scrollIntoView({ behavior: 'smooth', block: 'start' });
  } catch (e) {
    note(el, '샘플을 불러오지 못했습니다. 파일을 직접 열어 주세요(정적 서버 필요).', true);
  }
}

/* ── 연결 ───────────────────────────────────────────────────────────────── */
function bind() {
  $('#load-seoul').addEventListener('click', () => loadSample('seoul'));
  $('#load-broken').addEventListener('click', () => loadSample('broken'));
  $('#clear-table').addEventListener('click', () => {
    $('#inv-input').value = '';
    $('#declared-count').value = '';
    $('#declared-extra').value = '';
    state.result = null;
    note($('#audit-note'), '');
  });
  $('#run-audit').addEventListener('click', () => runAudit());
  $('#inv-input').addEventListener('input', () => {
    state.mapping = null;
    fillColumns(readTable());
    $('#column-note').textContent = '열을 읽으면 자동으로 알아봅니다.';
  });
  for (const [, sel] of COL_KEYS) {
    $(sel).addEventListener('change', () => {
      state.mapping = currentMapping();
      if (state.result) runAudit({ quiet: true });
    });
  }
  for (const id of ['#declared-count', '#declared-extra']) {
    $(id).addEventListener('change', () => { if (state.result) runAudit({ quiet: true }); });
  }
  $$('.chip[data-level]').forEach((chip) => chip.addEventListener('click', () => {
    state.level = chip.dataset.level;
    $$('.chip[data-level]').forEach((c) => c.setAttribute('aria-pressed', String(c === chip)));
    if (state.result) renderFindings();
  }));
  $('#find-search').addEventListener('input', (e) => {
    state.query = e.target.value.trim();
    if (state.result) renderFindings();
  });
  $('#file-input').addEventListener('change', async (e) => {
    const file = e.target.files && e.target.files[0];
    if (!file) return;
    try {
      $('#inv-input').value = await file.text();
      state.mapping = null;
      fillColumns(readTable());
      runAudit();
    } catch (err) {
      note($('#audit-note'), '파일을 읽지 못했습니다.', true);
    }
    e.target.value = '';
  });

  $('#exp-csv').addEventListener('click', () => {
    if (!state.result) return note($('#export-note'), '먼저 진단해 주세요.', true);
    download('소장현황_확인목록.csv', toCSV(findingRows(), FINDING_COLUMNS), 'text/csv;charset=utf-8');
    note($('#export-note'), '확인 목록 CSV를 내려받았습니다(UTF-8 BOM).');
  });
  $('#exp-md').addEventListener('click', () => {
    if (!state.result) return note($('#export-note'), '먼저 진단해 주세요.', true);
    download('소장현황_진단조서.md', markdown(), 'text/markdown;charset=utf-8');
    note($('#export-note'), '진단 조서 Markdown을 내려받았습니다.');
  });
  $('#exp-summary').addEventListener('click', () => {
    if (!state.result) return note($('#export-note'), '먼저 진단해 주세요.', true);
    copy(summary());
  });
  $('#exp-print').addEventListener('click', () => window.print());
}

fillColumns(null);
bind();

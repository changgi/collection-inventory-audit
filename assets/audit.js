/* 소장현황 대장 진단 엔진 — 붙여넣은 구성표를 축별로 다시 더하고, 표기 편차·중복·결측·
 * 기간 이상을 찾아 「확인 필요」 목록으로 만든다. 의존 0, 브라우저와 Node 에서 같은 코드.
 *
 * 원본: 2026-08-19 세션의 컬렉션 진단 절차(구성표 전수 전사 → 합계 재계산 → 같은 대상의
 * 다른 표기 수집 → 편향 측정 → 부재 역산). 그 절차에서 기계적으로 판정할 수 있는 단계를
 * 규칙으로 옮기고, 판정할 수 없는 것은 「확인 필요」로 남긴다.
 */

export const COLUMN_HINTS = {
  category: ['분류', '주제', '계열', '대분류'],
  id: ['시리즈id', '시리즈', 'id', '식별', '번호', '코드'],
  title: ['제목', '명칭', '시리즈명', '기록물명'],
  span: ['연도', '시기', '연대', '기간', '생산연도'],
  count: ['기록건', '건수', '수량', '점수', '개수', '총계'],
  extra: ['사진', '장수', '쪽수', '면수', '매수'],
  note: ['비고', '주기', '메모', '비고란'],
};

export const COUNT_UNITS = '점|건|장|매|쪽|면|개|권|부|종';
const DASH = '[\\-\u2010\u2011\u2012\u2013\u2014\u2015\uff0d]';
const TILDE = '[~\u223c\u301c\uff5e\uffde]';

export function parseCSV(text) {
  const rows = [];
  let row = [];
  let cell = '';
  let quoted = false;
  const s = String(text || '').replace(/^\ufeff/, '');
  for (let i = 0; i < s.length; i++) {
    const ch = s[i];
    if (quoted) {
      if (ch === '"') {
        if (s[i + 1] === '"') {
          cell += '"';
          i++;
        } else quoted = false;
      } else cell += ch;
    } else if (ch === '"') quoted = true;
    else if (ch === ',') {
      row.push(cell);
      cell = '';
    } else if (ch === '\n' || ch === '\r') {
      if (ch === '\r' && s[i + 1] === '\n') i++;
      row.push(cell);
      cell = '';
      if (row.some((c) => c.trim())) rows.push(row);
      row = [];
    } else cell += ch;
  }
  row.push(cell);
  if (row.some((c) => c.trim())) rows.push(row);
  return rows;
}

export function detectDelimiter(text) {
  const lines = String(text || '').split(/\r?\n/).filter((l) => l.trim());
  if (!lines.length) return ',';
  const sample = lines.slice(0, 10);
  const tabs = sample.reduce((n, l) => n + (l.match(/\t/g) || []).length, 0);
  if (tabs) return '\t';
  const pipes = sample.reduce((n, l) => n + (l.match(/\|/g) || []).length, 0);
  if (pipes >= sample.length) return '|';
  return ',';
}

export function parseTable(text, { delimiter = 'auto' } = {}) {
  const raw = String(text || '').replace(/^\ufeff/, '');
  const delim = delimiter === 'auto' ? detectDelimiter(raw) : delimiter;
  const rows = delim === ',' ? parseCSV(raw) : raw
    .split(/\r?\n/)
    .filter((l) => l.trim())
    .map((l) => l.split(delim).map((c) => c.trim()));
  const header = (rows.shift() || []).map((h, i) => h.trim() || `열${i + 1}`);
  return { delimiter: delim, header, rows: rows.map((r) => r.map((c) => String(c ?? '').trim())) };
}

function hintScore(header, keys) {
  const h = header.toLowerCase().replace(/\s+/g, '');
  for (const k of keys) if (h.includes(k.toLowerCase())) return true;
  return false;
}

export function guessColumns(header) {
  const out = {};
  const taken = new Set();
  for (const [key, hints] of Object.entries(COLUMN_HINTS)) {
    const idx = header.findIndex((h, i) => !taken.has(i) && hintScore(h, hints));
    if (idx >= 0) {
      out[key] = idx;
      taken.add(idx);
    } else out[key] = -1;
  }
  return out;
}

/* ── 값 해석 ────────────────────────────────────────────────────────────── */

export function parseCount(value) {
  const raw = String(value == null ? '' : value).trim();
  if (!raw || /^[-–—]$/.test(raw) || /미상|없음|불명/.test(raw)) {
    return { value: null, raw, flag: 'empty' };
  }
  const cleaned = raw.replace(/[, ]/g, '').replace(new RegExp(`(${COUNT_UNITS})$`), '');
  const approx = /약|내외|여|정도/.test(raw);
  const range = cleaned.match(new RegExp(`^(\\d+)${TILDE}${DASH}?(\\d+)$`));
  if (range) {
    const a = Number(range[1]);
    const b = Number(range[2]);
    return { value: Math.max(a, b), raw, range: [Math.min(a, b), Math.max(a, b)], flag: 'range', approx };
  }
  const num = cleaned.match(new RegExp(`^[^0-9]*${DASH}?(\\d+)`));
  if (!num) return { value: null, raw, flag: 'unparsed' };
  return { value: Number(num[1]), raw, flag: approx ? 'approx' : 'ok', approx };
}

export function parseSpan(value, { currentYear = new Date().getFullYear() } = {}) {
  const raw = String(value == null ? '' : value).trim();
  if (!raw || /미상|불명|없음/.test(raw)) return { raw, start: null, end: null, flag: 'empty' };
  const years = (raw.match(/(1[5-9]\d{2}|20\d{2})/g) || []).map(Number);
  if (!years.length) return { raw, start: null, end: null, flag: 'unparsed' };
  const open = new RegExp(`${TILDE}${DASH}?\\s*$`).test(raw) || /부터|이후/.test(raw);
  const start = years[0];
  const end = years.length > 1 ? years[years.length - 1] : start;
  let flag = 'ok';
  if (open) flag = 'open';
  else if (end < start) flag = 'reversed';
  else if (end > currentYear) flag = 'future';
  else if (years.length === 1 && new RegExp(`${TILDE}`).test(raw)) flag = 'single';
  return { raw, start, end, flag, open };
}

/* ── 표기 정규화 ────────────────────────────────────────────────────────── */

export function titleKey(title) {
  return String(title)
    .normalize('NFKC')
    .toLowerCase()
    .replace(/\([^)]*\)|\[[^\]]*\]/g, '')
    .replace(/[\s\u00b7\u2027\u30fb\u318d.,·:;'"“”‘’]/g, '')
    .replace(/(서울시|서울특별시|시정|관련|일반|등)$/g, '')
    .trim();
}

export function listVariants(rows, getTitle) {
  const map = new Map();
  rows.forEach((row, i) => {
    const title = String(getTitle(row) || '').trim();
    if (!title) return;
    const key = titleKey(title);
    if (!key) return;
    if (!map.has(key)) map.set(key, []);
    map.get(key).push({ row: i + 1, title });
  });
  const groups = [];
  for (const [key, items] of map) {
    const uniq = [...new Set(items.map((x) => x.title))];
    if (uniq.length > 1) groups.push({ key, titles: uniq, rows: items.map((x) => x.row) });
  }
  return groups;
}

export function levenshtein(a, b, cap = 3) {
  const s = String(a);
  const t = String(b);
  if (s === t) return 0;
  if (Math.abs(s.length - t.length) > cap) return cap + 1;
  let prev = Array.from({ length: t.length + 1 }, (_, i) => i);
  for (let i = 1; i <= s.length; i++) {
    const cur = [i];
    let best = i;
    for (let j = 1; j <= t.length; j++) {
      const cost = s[i - 1] === t[j - 1] ? 0 : 1;
      cur[j] = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + cost);
      if (cur[j] < best) best = cur[j];
    }
    if (best > cap) return cap + 1;
    prev = cur;
  }
  return prev[t.length];
}

function quantile(sorted, q) {
  if (!sorted.length) return 0;
  const pos = (sorted.length - 1) * q;
  const lo = Math.floor(pos);
  const hi = Math.ceil(pos);
  if (lo === hi) return sorted[lo];
  return sorted[lo] + (sorted[hi] - sorted[lo]) * (pos - lo);
}

/* ── 진단 ──────────────────────────────────────────────────────────────── */

const LEVEL_WEIGHT = { high: 8, med: 3, low: 1, info: 0 };
export const LEVEL_LABEL = { high: '높음', med: '중간', low: '낮음', info: '참고' };

export function auditInventory(table, mapping, options = {}) {
  const { declared = {}, currentYear = new Date().getFullYear(), nearDistance = 2 } = options;
  const col = (row, key) => (mapping[key] >= 0 ? String(row[mapping[key]] ?? '').trim() : '');
  const findings = [];
  const add = (level, title, detail, rows = []) => findings.push({ level, title, detail, rows });

  const parsed = table.rows.map((row, i) => {
    const count = parseCount(col(row, 'count'));
    const extra = parseCount(col(row, 'extra'));
    const span = parseSpan(col(row, 'span'), { currentYear });
    return { row: i + 1, category: col(row, 'category'), id: col(row, 'id'), title: col(row, 'title'), note: col(row, 'note'), count, extra, span, cells: row };
  });

  /* 1. 결측 */
  const missingTitle = parsed.filter((r) => !r.title).map((r) => r.row);
  const missingCount = parsed.filter((r) => r.count.value == null && r.count.flag !== 'range').map((r) => r.row);
  const missingCategory = parsed.filter((r) => mapping.category >= 0 && !r.category).map((r) => r.row);
  if (missingTitle.length) add('high', '제목이 빈 행', `${missingTitle.length}개 행 — 제목이 없으면 축별 합계에서 빠집니다.`, missingTitle.slice(0, 20));
  if (missingCount.length) add('med', '수량을 읽지 못한 행', `${missingCount.length}개 행 — 빈칸·「-」·글자 표기. 합계 대조에서 제외됩니다.`, missingCount.slice(0, 20));
  if (missingCategory.length) add('low', '분류가 빈 행', `${missingCategory.length}개 행 — 축별 분포의 「미분류」로 셉니다.`, missingCategory.slice(0, 20));

  /* 2. 중복 */
  const byId = new Map();
  parsed.forEach((r) => {
    if (!r.id) return;
    const key = r.id.toLowerCase();
    if (!byId.has(key)) byId.set(key, []);
    byId.get(key).push(r);
  });
  const dupIds = [...byId.values()].filter((g) => g.length > 1);
  if (dupIds.length) {
    add('high', '식별번호 중복', `번호 ${dupIds.length}개가 두 번 이상 나옵니다 — 같은 계열을 두 번 세었는지 확인하세요.`,
      dupIds.flatMap((g) => g.map((r) => r.row)).slice(0, 20));
  }
  const byTitle = new Map();
  parsed.forEach((r) => {
    const key = r.title.trim().toLowerCase();
    if (!key) return;
    if (!byTitle.has(key)) byTitle.set(key, []);
    byTitle.get(key).push(r);
  });
  const dupTitles = [...byTitle.values()].filter((g) => g.length > 1 && new Set(g.map((r) => r.id)).size > 1);
  if (dupTitles.length) {
    add('med', '같은 제목이 다른 번호로', `${dupTitles.length}건 — 제목이 완전히 같은 행이 서로 다른 번호로 들어 있습니다.`,
      dupTitles.flatMap((g) => g.map((r) => r.row)).slice(0, 20));
  }

  /* 3. 표기 편차 */
  const variants = listVariants(table.rows, (row) => (mapping.title >= 0 ? row[mapping.title] : ''));
  if (variants.length) {
    add('med', '같은 대상의 다른 표기', `${variants.length}묶음 — 가운뎃점·띄어쓰기·괄호 주석만 다른 제목입니다. 검색·통계에서 따로 잡힙니다.`,
      variants.flatMap((g) => g.rows).slice(0, 20));
  }

  /* 4. 오타 후보 — 표기 편차로 묶이지 않은 제목끼리 */
  const titles = [...new Set(parsed.map((r) => r.title).filter(Boolean))];
  const near = [];
  for (let i = 0; i < titles.length; i++) {
    for (let j = i + 1; j < titles.length; j++) {
      const a = titleKey(titles[i]);
      const b = titleKey(titles[j]);
      if (!a || !b || a === b) continue;
      const d = levenshtein(a, b, nearDistance);
      if (d > 0 && d <= nearDistance) near.push({ a: titles[i], b: titles[j], distance: d });
    }
  }
  if (near.length) add('low', '한두 글자 차이 제목', `${near.length}쌍 — 오타·약어일 수 있습니다.`, []);

  /* 5. 기간 이상 */
  const reversed = parsed.filter((r) => r.span.flag === 'reversed').map((r) => r.row);
  const future = parsed.filter((r) => r.span.flag === 'future').map((r) => r.row);
  const openEnd = parsed.filter((r) => r.span.flag === 'open').map((r) => r.row);
  const unparsedSpan = parsed.filter((r) => r.span.flag === 'unparsed').map((r) => r.row);
  if (reversed.length) add('med', '끝 연도가 시작보다 앞', `${reversed.length}개 행 — 원문 표기를 확인하세요.`, reversed.slice(0, 20));
  if (future.length) add('med', '기준 연도 이후', `${future.length}개 행 — 아직 생산되지 않은 연도입니다.`, future.slice(0, 20));
  if (openEnd.length) add('low', '끝이 열린 기간', `${openEnd.length}개 행 — 「1958~」 형태. 연대 분포에서 시작 연도로만 셉니다.`, openEnd.slice(0, 20));
  if (unparsedSpan.length) add('low', '기간을 읽지 못한 행', `${unparsedSpan.length}개 행`, unparsedSpan.slice(0, 20));

  /* 6. 수량 표기 */
  const rangeCounts = parsed.filter((r) => r.count.flag === 'range');
  const approxCounts = parsed.filter((r) => r.count.approx);
  const unparsedCounts = parsed.filter((r) => r.count.flag === 'unparsed');
  if (rangeCounts.length) add('info', '범위로 적힌 수량', `${rangeCounts.length}개 행 — 「1~86」처럼 범위면 큰 값을 씁니다. 합계 대조에서 확인하세요.`, rangeCounts.map((r) => r.row).slice(0, 20));
  if (approxCounts.length) add('info', '어림 수량', `${approxCounts.length}개 행 — 「약 40」 표기`, approxCounts.map((r) => r.row).slice(0, 20));
  if (unparsedCounts.length) add('med', '수량 형식 이상', `${unparsedCounts.length}개 행 — 숫자가 아닌 표기`, unparsedCounts.map((r) => r.row).slice(0, 20));

  /* 7. 합계 */
  const sumCount = parsed.reduce((n, r) => n + (r.count.value || 0), 0);
  const sumExtra = parsed.reduce((n, r) => n + (r.extra.value || 0), 0);
  const declaredCount = declared.count === '' || declared.count == null ? null : Number(String(declared.count).replace(/[^\d.-]/g, ''));
  const declaredExtra = declared.extra === '' || declared.extra == null ? null : Number(String(declared.extra).replace(/[^\d.-]/g, ''));
  const diffCount = declaredCount == null || Number.isNaN(declaredCount) ? null : sumCount - declaredCount;
  const diffExtra = declaredExtra == null || Number.isNaN(declaredExtra) ? null : sumExtra - declaredExtra;
  if (diffCount != null && diffCount !== 0) {
    add('high', '수량 합계 불일치', `행 합계 ${fmt(sumCount)} vs 공표 총계 ${fmt(declaredCount)} — 차이 ${diffCount > 0 ? '+' : ''}${fmt(diffCount)}.`, []);
  }
  if (diffExtra != null && diffExtra !== 0) {
    add('high', '부가 수량 합계 불일치', `행 합계 ${fmt(sumExtra)} vs 공표 총계 ${fmt(declaredExtra)} — 차이 ${diffExtra > 0 ? '+' : ''}${fmt(diffExtra)}.`, []);
  }

  /* 8. 축별 분포 · 극단값 */
  const axis = new Map();
  parsed.forEach((r) => {
    const key = r.category || '미분류';
    if (!axis.has(key)) axis.set(key, { category: key, series: 0, count: 0, extra: 0 });
    const a = axis.get(key);
    a.series += 1;
    a.count += r.count.value || 0;
    a.extra += r.extra.value || 0;
  });
  const axisRows = [...axis.values()].sort((a, b) => b.count - a.count);

  const counts = parsed.map((r) => r.count.value).filter((v) => typeof v === 'number' && v > 0).sort((a, b) => a - b);
  let outliers = [];
  if (counts.length >= 8) {
    const q1 = quantile(counts, 0.25);
    const q3 = quantile(counts, 0.75);
    const iqr = q3 - q1;
    const hi = q3 + 3 * iqr;
    outliers = parsed.filter((r) => typeof r.count.value === 'number' && r.count.value > hi).map((r) => ({ row: r.row, title: r.title, value: r.count.value, threshold: hi }));
    if (outliers.length) add('info', '수량이 유난히 큰 행', `${outliers.length}개 행 — 상한 ${fmt(Math.round(hi))} 초과. 계열 분리 여부를 확인하세요.`, outliers.map((o) => o.row));
  }

  /* 9. 식별번호 형식 */
  const ids = parsed.map((r) => r.id).filter(Boolean);
  const shapes = new Map();
  ids.forEach((id) => {
    const shape = id.replace(/\d+/g, '#');
    if (!shapes.has(shape)) shapes.set(shape, []);
    shapes.get(shape).push(id);
  });
  if (shapes.size > 1) {
    const minor = [...shapes.entries()].sort((a, b) => a[1].length - b[1].length)[0];
    add('low', '식별번호 형식이 섞여 있음', `${shapes.size}가지 형식 — 가장 적은 형식 「${minor[0]}」 ${minor[1].length}건.`, []);
  }

  /* 점수 */
  const tally = { high: 0, med: 0, low: 0, info: 0 };
  findings.forEach((f) => { tally[f.level] += 1; });
  const penalty = findings.reduce((n, f) => n + LEVEL_WEIGHT[f.level], 0);
  const score = Math.max(30, 100 - penalty);
  const grade = score >= 95 ? 'A+' : score >= 85 ? 'A' : score >= 70 ? 'B' : 'C';

  return {
    findings,
    tally,
    score,
    grade,
    parsed,
    axis: axisRows,
    totals: {
      rows: parsed.length,
      count: sumCount,
      extra: sumExtra,
      declaredCount,
      declaredExtra,
      diffCount,
      diffExtra,
      categories: axisRows.length,
      spanFrom: parsed.reduce((v, r) => (r.span.start && (v == null || r.span.start < v) ? r.span.start : v), null),
      spanTo: parsed.reduce((v, r) => (r.span.end && (v == null || r.span.end > v) ? r.span.end : v), null),
    },
    variants,
    near: near.slice(0, 40),
    outliers,
  };
}

export function fmt(n) {
  if (n == null || Number.isNaN(n)) return '—';
  return Number(n).toLocaleString('ko-KR');
}

export function toCSV(rows, columns) {
  const q = (v) => {
    const s = String(v ?? '');
    return /[",\n\r]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
  };
  return '\ufeff' + [columns.map((c) => c.label), ...rows.map((r) => columns.map((c) => r[c.key]))]
    .map((line) => line.map(q).join(','))
    .join('\r\n') + '\r\n';
}

export const FINDING_COLUMNS = [
  { key: 'levelLabel', label: '수준' },
  { key: 'title', label: '항목' },
  { key: 'detail', label: '내용' },
  { key: 'rowsLabel', label: '해당 행' },
];

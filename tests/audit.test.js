import { describe, it, expect } from 'vitest';
import fs from 'node:fs';
import {
  parseTable, parseCount, parseSpan, guessColumns, titleKey, listVariants,
  levenshtein, auditInventory, fmt, toCSV, FINDING_COLUMNS, detectDelimiter,
} from '../assets/audit.js';

const broken = fs.readFileSync(new URL('../data/sample-broken.csv', import.meta.url), 'utf8');
const seoul = fs.readFileSync(new URL('../data/sample-seoul.csv', import.meta.url), 'utf8');

function run(csv, declared = {}) {
  const table = parseTable(csv);
  const mapping = guessColumns(table.header);
  return auditInventory(table, mapping, { declared, currentYear: 2026 });
}

describe('표 읽기', () => {
  it('쉼표 CSV 를 읽고 머리글을 잡는다', () => {
    const t = parseTable('a,b\n1,2');
    expect(t.header).toEqual(['a', 'b']);
    expect(t.rows).toEqual([['1', '2']]);
  });

  it('탭을 자동으로 알아본다', () => {
    expect(detectDelimiter('a\tb\n1\t2')).toBe('\t');
  });

  it('따옴표 안의 쉼표를 지킨다', () => {
    const t = parseTable('a,b\n"1,2",3');
    expect(t.rows[0]).toEqual(['1,2', '3']);
  });

  it('열 이름으로 의미를 잡는다', () => {
    const m = guessColumns(['분류', '시리즈ID', '시리즈 제목', '연도', '기록건', '사진', '비고']);
    expect(m.category).toBe(0);
    expect(m.id).toBe(1);
    expect(m.title).toBe(2);
    expect(m.span).toBe(3);
    expect(m.count).toBe(4);
    expect(m.extra).toBe(5);
    expect(m.note).toBe(6);
  });
});

describe('수량 해석', () => {
  it('쉼표·단위를 걷어낸다', () => {
    expect(parseCount('1,234점').value).toBe(1234);
    expect(parseCount('88건').value).toBe(88);
  });

  it('범위는 큰 값을 쓰고 범위로 표시한다', () => {
    const r = parseCount('1~86');
    expect(r.value).toBe(86);
    expect(r.flag).toBe('range');
    expect(r.range).toEqual([1, 86]);
  });

  it('빈칸·대시는 결측', () => {
    expect(parseCount('').flag).toBe('empty');
    expect(parseCount('-').flag).toBe('empty');
    expect(parseCount('미상').flag).toBe('empty');
  });

  it('어림 표기를 표시한다', () => {
    const r = parseCount('약 150');
    expect(r.value).toBe(150);
    expect(r.approx).toBe(true);
  });

  it('숫자가 아니면 unparsed', () => {
    expect(parseCount('여러 건').flag).toBe('unparsed');
  });
});

describe('기간 해석', () => {
  it('범위를 시작·끝으로 나눈다', () => {
    const r = parseSpan('1958~1989');
    expect(r.start).toBe(1958);
    expect(r.end).toBe(1989);
    expect(r.flag).toBe('ok');
  });

  it('역순을 잡는다', () => {
    expect(parseSpan('1989~1957').flag).toBe('reversed');
  });

  it('기준 연도 이후를 잡는다', () => {
    expect(parseSpan('1958~2027', { currentYear: 2026 }).flag).toBe('future');
  });

  it('끝이 열린 기간을 잡는다', () => {
    expect(parseSpan('1958~', { currentYear: 2026 }).flag).toBe('open');
  });

  it('한 연도만 있으면 그 해로 본다', () => {
    const r = parseSpan('1964');
    expect(r.start).toBe(1964);
    expect(r.end).toBe(1964);
  });
});

describe('표기 정규화', () => {
  it('가운뎃점·띄어쓰기·괄호를 걷어낸 키가 같다', () => {
    expect(titleKey('문화·체육·관광 : 문화예술')).toBe(titleKey('문화.체육.관광 : 문화예술'));
  });

  it('다른 표기를 한 묶음으로 모은다', () => {
    const groups = listVariants(
      [['문화·체육·관광 : 문화예술'], ['문화.체육.관광 : 문화예술']],
      (r) => r[0],
    );
    expect(groups).toHaveLength(1);
    expect(groups[0].titles).toHaveLength(2);
  });

  it('편집거리는 한 글자를 센다', () => {
    expect(levenshtein('환경녹지조성', '환경녹지조성')).toBe(0);
    expect(levenshtein('문화예술', '문화예슬')).toBe(1);
  });
});

describe('진단 — 합성 결함 표', () => {
  const r = run(broken, { count: '1142', extra: '19063' });

  it('12행을 읽는다', () => {
    expect(r.totals.rows).toBe(12);
  });

  it('수량 합계와 공표 총계의 차이 −2 를 잡는다', () => {
    expect(r.totals.count).toBe(1140);
    expect(r.totals.diffCount).toBe(-2);
    expect(r.findings.some((f) => f.title === '수량 합계 불일치' && f.level === 'high')).toBe(true);
  });

  it('식별번호 중복을 잡는다', () => {
    expect(r.findings.some((f) => f.title === '식별번호 중복' && f.rows.includes(2) && f.rows.includes(3))).toBe(true);
  });

  it('역순 기간과 미래 연도를 잡는다', () => {
    expect(r.findings.some((f) => f.title === '끝 연도가 시작보다 앞')).toBe(true);
    expect(r.findings.some((f) => f.title === '기준 연도 이후')).toBe(true);
  });

  it('빈 제목·빈 수량을 잡는다', () => {
    expect(r.findings.some((f) => f.title === '제목이 빈 행' && f.level === 'high')).toBe(true);
    expect(r.findings.some((f) => f.title === '수량을 읽지 못한 행')).toBe(true);
  });

  it('같은 대상의 다른 표기를 잡는다', () => {
    expect(r.findings.some((f) => f.title === '같은 대상의 다른 표기')).toBe(true);
    expect(r.variants.length).toBeGreaterThan(0);
  });

  it('범위·어림 표기를 참고로 남긴다', () => {
    expect(r.findings.some((f) => f.title === '범위로 적힌 수량')).toBe(true);
    expect(r.findings.some((f) => f.title === '어림 수량')).toBe(true);
  });

  it('축별 분포를 만든다', () => {
    expect(r.axis.length).toBeGreaterThan(3);
    expect(r.axis.reduce((n, a) => n + a.count, 0)).toBe(1140);
  });

  it('점수와 등급을 낸다', () => {
    expect(r.score).toBeLessThan(90);
    expect(['A+', 'A', 'B', 'C']).toContain(r.grade);
    expect(r.tally.high).toBeGreaterThan(0);
  });
});

describe('진단 — 공개 55계열 표', () => {
  const r = run(seoul, { count: '9263', extra: '98777' });

  it('55계열·9,263건·98,777장을 읽는다', () => {
    expect(r.totals.rows).toBe(55);
    expect(r.totals.count).toBe(9263);
    expect(r.totals.extra).toBe(98777);
  });

  it('합계 불일치가 없다', () => {
    expect(r.totals.diffCount).toBe(0);
    expect(r.totals.diffExtra).toBe(0);
    expect(r.findings.some((f) => f.level === 'high')).toBe(false);
  });

  it('기간 전체 범위를 계산한다', () => {
    expect(r.totals.spanFrom).toBe(1957);
    expect(r.totals.spanTo).toBe(1989);
  });
});

describe('내보내기', () => {
  it('CSV 는 BOM 으로 시작한다', () => {
    const out = toCSV([{ a: 1 }], [{ key: 'a', label: '값' }]);
    expect(out.charCodeAt(0)).toBe(0xfeff);
  });

  it('천 단위를 한국식으로 찍는다', () => {
    expect(fmt(9263)).toBe('9,263');
    expect(fmt(null)).toBe('—');
  });

  it('발견 항목 내보내기 열이 4개다', () => {
    expect(FINDING_COLUMNS.map((c) => c.key)).toEqual(['levelLabel', 'title', 'detail', 'rowsLabel']);
  });
});

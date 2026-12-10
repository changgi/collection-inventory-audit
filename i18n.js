/*!
 * i18n.template.js v2.1 — KO/EN bilingual overlay, zero network requests.
 *
 *   <script src="./i18n.js" data-base="ko" data-slot=".topbar__inner" data-theme="light" defer></script>
 *
 * Language resolution, highest priority first:
 *   1. URL            ?lang=ko | ?lang=en      (explicit; remembered for this browser)
 *   2. localStorage   i18n-lang                (the visitor pressed KO | EN)
 *   3. automatic      timezone Asia/Seoul or navigator.language "ko*" → ko, else en
 * Search/preview bots are left on the base language so the Korean original stays indexed.
 *
 * The KO/EN control sits in the header (data-slot); on ≤640px, or inside a header that
 * has backdrop-filter/transform, it moves to <body> as a fixed 44×44 pill (a fixed child
 * of a filtered element would be positioned by that element, not the viewport).
 * <html lang> and data-lang are set synchronously so hub-nav.js (which watches them)
 * follows without extra wiring.
 *
 * Dictionary keys are Korean strings exactly as rendered; values are the English edition.
 * Inline markup (<em>, <b>, <a>) is allowed in values.
 */
(function () {
  'use strict';

  var DICT = {
"0 전송": "0 sent",
"01 — 입력": "01 — input",
"02 — 결과": "02 — result",
"03 — 축별 분포": "03 — distribution",
"04 — 규칙": "04 — rules",
"2행 · 3행 확인": "rows 2 · 3 to check",
"7종": "7 checks",
"CSV · TSV · 머리글 필수": "CSV · TSV · header required",
"GitHub 저장소": "GitHub repository",
"Inventory Audit 홈": "Inventory Audit home",
"MIT 라이선스": "MIT licence",
"© 2026 송창기 · MIT License · 개인정보 처리 없음(no server)": "© 2026 Song Chang-gi · MIT License · no personal data processed (no server)",
"· 외부 CDN 0 · 정적 페이지": "· zero external CDN · static page",
"가운뎃점·띄어쓰기·괄호 주석만 다른 제목입니다. 검색과 통계에서 따로 잡히므로 한 가지로 맞추는 것이 좋습니다.": "Titles that differ only in middle dots, spacing or bracketed notes. Search and statistics catch them separately, so one spelling is better.",
"같은 대상, 다른 표기": "Same subject, different spelling",
"같은 대상의 다른 표기": "Notation variants",
"같은 대상의 다른 표기 — 문화·체육·관광 / 문화.체육.관광": "Notation variant — 문화·체육·관광 / 문화.체육.관광",
"같은 제목이 다른 번호로": "Same title, different number",
"결과": "Result",
"결과만 인쇄": "print the result only",
"계열": "Series",
"공개 55계열로 체험하기": "Try the public 55-series table",
"공백·가운뎃점·괄호 주석을 걷어낸 키로 제목을 묶습니다. 같은 키에 다른 제목이 둘 이상이면 「같은 대상의 다른 표기」로 올립니다.": "Titles are grouped by a key stripped of spaces, middle dots and bracketed notes. Two or more different titles under one key become a “notation variant”.",
"공표 총계(기록건)": "Published total (items)",
"공표 총계(사진)": "Published total (photos)",
"공표 총계와 차이": "vs published total",
"구성표를 그대로 붙여넣으세요": "Paste the inventory as it is",
"규칙": "Rules",
"기간·중복": "Spans and duplicates",
"기간을 읽지 못한 행": "Rows with an unreadable span",
"기계가 확정할 수 있는 것만 판정합니다. 표기 관행처럼 사람이 정할 일은 「확인」으로 남깁니다.": "It judges only what a machine can settle. Matters of local convention stay as “check”.",
"기록건": "Items",
"기록건 합계": "item total",
"기준 연도 이후": "Span after the current year",
"끝 연도가 시작보다 앞": "Span ends before it starts",
"끝 연도가 시작보다 앞서거나 기준 연도 뒤면 표시합니다. 같은 식별번호가 두 번 나오면 합계가 두 번 더해졌을 수 있으므로 가장 먼저 확인할 항목으로 둡니다.": "A span ending before it starts, or after the current year, is flagged. A repeated series ID may mean a double count, so it is placed first.",
"끝이 열린 기간": "Open-ended span",
"낮음": "Low",
"낮음·참고": "Low · info",
"내 표 넣기": "Use my own table",
"높은 항목이 없습니다. 표기 관행만 한 번 더 보세요.": "No high items. Worth one more look at spelling conventions.",
"높음": "High",
"높음 3": "high 3",
"대기": "Waiting",
"더한 값이 다르면, 목록이 먼저 말해줍니다": "If the sum is off,<br><em>the inventory</em> speaks first",
"만든 사람": "Made by",
"먼저 진단해 주세요.": "Run the check first.",
"무엇을 다시 더하고, 무엇은 단정하지 않는가": "What it recounts, and what it will not decide",
"바닥글 링크": "Footer links",
"버전": "Version",
"범위로 적힌 수량": "Counts written as a range",
"보고에 붙일 4줄": "four lines for a report",
"복사가 막혔습니다. CSV 내보내기를 사용하세요.": "Copying was blocked. Use the CSV export instead.",
"부가 수량 합계 불일치": "Extra-count total mismatch",
"분류": "Category",
"분류,시리즈ID,시리즈 제목,연도,기록건,사진 공공행정,HB-SR01,공공행정 : 시정 주요 회의,1958~1989,120,1200": "category,series ID,title,years,items,photos\nPublicAdmin,HB-SR01,City affairs meetings,1958~1989,120,1200",
"분류가 빈 행": "Rows without a category",
"분류별 계열 수·기록건·사진 수와 비중": "Series, items and photos per category, with share",
"분류별로 다시 더한 값입니다. 합계가 맞아도 한 축에 지나치게 몰려 있으면 목록의 균형을 따로 봐야 합니다.": "Recounted by category. Even with matching totals, an inventory piled into one axis needs a separate look at its balance.",
"붙여넣은 글자는 서버로 가지 않습니다.": "Pasted text is never sent to a server.",
"비고": "Note",
"비우기": "Clear",
"비중": "Share",
"사용 안내": "How to use",
"사진": "Photos",
"사진·부가 수량": "Photos / extra count",
"샘플을 불러오거나 표를 붙여넣고 「진단하기」를 누르세요.": "Load a sample or paste a table, then press “Run the check”.",
"샘플을 불러오지 못했습니다. 파일을 직접 열어 주세요(정적 서버 필요).": "Could not load the sample. Open the file directly — a static server is required.",
"소스": "Source",
"소장현황 구성표": "Collection inventory",
"소장현황 구성표를 붙여넣으면 축별로 다시 더해 공표 총계와 대조하고, 같은 대상의 다른 표기·중복·빈칸·기간 이상을 확인 목록으로 돌려줍니다. 확인은 사람이, 계산은 도구가.": "Paste a collection inventory and it is added up again axis by axis against the published totals, with notation variants, duplicates, blanks and impossible date spans returned as a list to check. People confirm; the tool counts.",
"소장현황 구성표의 합계 재계산·표기 편차·중복·기간 이상을 브라우저 안에서 점검합니다. 자동 판정은 원문 대조를 대신하지 않습니다.": "Totals, notation variants, duplicates and impossible spans checked inside the browser. Automated findings do not replace reading the original.",
"소장현황 대장 진단": "collection inventory check",
"소장현황에는 비공개 기록의 제목이 들어갈 수 있습니다. 이 도구는 파일을 올리지 않고, 붙여넣은 글자를 네트워크로 보내지 않으며, 결과도 내보내기 전까지 이 탭에만 둡니다.": "An inventory can carry titles of closed records. This tool uploads nothing, never sends pasted text over the network, and keeps the result in this tab until you export it.",
"수량 합계 불일치": "Item total mismatch",
"수량 합계 불일치 — 1,140 vs 1,142 (차이 −2)": "Total mismatch — 1,140 vs 1,142 (diff −2)",
"수량 형식 이상": "Counts in an odd format",
"수량(기록건) 열을 지정해야 합계를 대조할 수 있습니다.": "Choose the items column so the total can be checked.",
"수량을 읽지 못한 행": "Rows with an unreadable count",
"수량이 유난히 큰 행": "Unusually large counts",
"수준 필터": "Level filter",
"시리즈 ID": "Series ID",
"식별번호 중복": "Duplicate series IDs",
"식별번호 중복 — HB-SR02 두 번": "Duplicate ID — HB-SR02 twice",
"식별번호 형식이 섞여 있음": "Mixed series-ID formats",
"아직 진단하지 않았습니다": "Nothing checked yet",
"어디에 몰려 있는가": "Where the weight sits",
"어림 수량": "Approximate counts",
"엑셀에서 셀 범위를 복사하거나 CSV를 열면 열 이름으로 의미를 알아봅니다. 공표 총계를 적어 두면 행 합계와 바로 대조합니다.": "Copy a cell range in Excel or open a CSV and the column names tell it what each column means. Enter the published totals and the row sums are checked against them at once.",
"연도": "Years",
"열 직접 지정": "Set columns manually",
"열을 읽으면 자동으로 알아봅니다.": "Columns are recognised once the table is read.",
"요약 복사": "Copy summary",
"이 도구는 브라우저에서 표를 계산합니다. JavaScript를 켜 주세요.": "This tool computes the table in your browser. Please enable JavaScript.",
"인쇄 / PDF": "Print / PDF",
"자동 점검 항목": "automatic checks",
"전체": "All",
"점검 규칙": "Check rules",
"점수는 참고값입니다. 높은 항목부터 원문 표기를 확인하세요. 판정할 수 없는 것은 「참고」로만 남깁니다.": "The score is a guide. Start with the high items and check the original text. What cannot be judged stays as info only.",
"제목": "Title",
"제목이 빈 행": "Rows without a title",
"주요 섹션": "Main sections",
"중간": "Medium",
"중간 4": "medium 4",
"진단": "Check",
"진단 결과": "Audit result",
"진단 결과 예시": "Example audit result",
"진단 점수": "audit score",
"진단 조서 Markdown": "Audit note (Markdown)",
"진단 조서 Markdown을 내려받았습니다.": "Audit note downloaded as Markdown.",
"진단하기": "Run the check",
"진단하면 분류별 분포가 여기에 나옵니다": "Run the check to see the distribution here",
"진단하면 분류별 분포가 여기에 나옵니다.": "Run the check to see the distribution here.",
"진단할 소장현황 표": "Inventory table to check",
"진단할 표로 바로 가기": "Skip to the table",
"참고": "Info",
"축별 분포": "Distribution",
"축별 재계산 · 공표 총계 대조": "axis recount · published-total check",
"클립보드에 복사했습니다.": "Copied to the clipboard.",
"파일 선택": "Choose file",
"파일을 읽지 못했습니다.": "Could not read the file.",
"표가 브라우저를 떠나지 않음": "the table never leaves the browser",
"표기 편차": "Notation variants",
"표를 넣고 진단하면 점수와 등급이 나옵니다.": "Add a table and run the check to see the score and grade.",
"표를 먼저 붙여넣으세요.": "Paste a table first.",
"필터를 바꾸거나 다른 말로 찾아보세요.": "Change the filter or try another word.",
"한두 글자 차이 제목": "Titles one or two letters apart",
"합계": "Totals",
"합계 재계산": "Recounting the totals",
"합계 차이": "difference",
"합계·분포·발견 항목": "totals, distribution, findings",
"합성 결함 표": "Synthetic flawed table",
"합성 예시 · 12행": "synthetic · 12 rows",
"항목 찾기": "Find an item",
"항목·내용·해당 행": "item, detail, rows",
"해당하는 항목이 없습니다": "No matching items",
"행": "rows",
"행의 수량을 모두 더해 공표 총계와 비교합니다. 「1~86」은 86으로, 「약 150」은 150으로 읽고, 읽지 못한 값은 합계에서 빼되 따로 표시합니다.": "Every row's count is added and compared with the published total. “1~86” reads as 86 and “about 150” as 150; values it cannot read are left out of the sum and listed separately.",
"확인 목록 CSV": "Checklist CSV",
"확인 목록 CSV를 내려받았습니다(UTF-8 BOM).": "Checklist CSV downloaded (UTF-8 BOM).",
"확인 항목": "items to check",
"확인할 것만 모았습니다": "Only what needs checking",
"없음": "none",
"제목": "title",
"수량": "count",
"연도": "year",
"분류": "category",
"해당하는 항목이 없습니다": "Nothing to show",
"확인 항목 없음": "nothing to check",
"· 제목": "· title",
"· 수량": "· count",
"· 연도": "· year",
"시리즈 제목": "Series title",
"시리즈ID": "Series ID"
};
  var RULES = [["(\\d+)행을 다시 더해 확인 항목 (\\d+)개를 찾았습니다\\.", "g", "Recounted $1 rows · $2 items to check"], ["합계 차이 ([+\\-]?[\\d,]+)\\.", "g", "Total difference $1."], ["높은 항목 (\\d+) · 중간 (\\d+) — 위에서부터 원문을 확인하세요\\.", "g", "$1 high · $2 medium — check the originals from the top."], ["(\\d+)개 행 — 제목이 없으면 축별 합계에서 빠집니다\\.", "g", "Rows affected: $1 — without a title they drop out of every subtotal."], ["(\\d+)개 행 — 빈칸·「-」·글자 표기\\. 합계 대조에서 제외됩니다\\.", "g", "Rows affected: $1 — blank, dash or text. Left out of the total check."], ["(\\d+)개 행 — 축별 분포의 「미분류」로 셉니다\\.", "g", "Rows affected: $1 — counted as “uncategorised”."], ["번호 (\\d+)개가 두 번 이상 나옵니다 — 같은 계열을 두 번 세었는지 확인하세요\\.", "g", "Repeated numbers: $1 — check whether a series was counted twice."], ["(\\d+)건 — 제목이 완전히 같은 행이 서로 다른 번호로 들어 있습니다\\.", "g", "Rows affected: $1 — the same title sits under different numbers."], ["(\\d+)묶음 — 가운뎃점·띄어쓰기·괄호 주석만 다른 제목입니다\\. 검색·통계에서 따로 잡힙니다\\.", "g", "Groups: $1 — titles differing only in dots, spacing or bracketed notes."], ["(\\d+)쌍 — 오타·약어일 수 있습니다\\.", "g", "Pairs: $1 — possibly typos or abbreviations."], ["(\\d+)개 행 — 원문 표기를 확인하세요\\.", "g", "Rows affected: $1 — check the text as written."], ["(\\d+)개 행 — 아직 생산되지 않은 연도입니다\\.", "g", "Rows affected: $1 — a year that has not happened yet."], ["(\\d+)개 행 — 「1958~」 형태\\. 연대 분포에서 시작 연도로만 셉니다\\.", "g", "Rows affected: $1 — an open end (1958~), counted by its start year only."], ["(\\d+)개 행 — 「1~86」처럼 범위면 큰 값을 씁니다\\. 합계 대조에서 확인하세요\\.", "g", "Rows affected: $1 — a range like 1~86 uses the larger value."], ["(\\d+)개 행 — 「약 40」 표기", "g", "Rows affected: $1 — “about 40” style"], ["(\\d+)개 행 — 숫자가 아닌 표기", "g", "Rows affected: $1 — not a number"], ["행 합계 ([\\d,]+) vs 공표 총계 ([\\d,]+) — 차이 ([+\\-−]?[\\d,]+)\\.", "g", "Row sum $1 vs published total $2 — difference $3."], ["(\\d+)개 행 — 상한 ([\\d,]+) 초과\\. 계열 분리 여부를 확인하세요\\.", "g", "Rows affected: $1 — above the upper bound $2."], ["(\\d+)가지 형식 — 가장 적은 형식 「([^」]*)」 (\\d+)건\\.", "g", "Formats: $1 — the rarest is “$2” with $3 items."], ["(\\d+)행", "g", "Row $1"]];
  var TITLE_EN = "Inventory Audit — collection inventory check";
  var META_EN = {"description": "Paste a collection inventory and the tool adds it up again, compares it with the published totals and returns notation variants, duplicates, blanks and impossible date spans as a list to check. The table never leaves the browser.", "og:title": "If the sum is off, the inventory speaks first", "og:description": "Recount · published-total check · notation variants · duplicates · impossible spans. Turn a pasted table into a list to check. Nothing is sent.", "twitter:title": "Inventory Audit — collection inventory check", "twitter:description": "Recount a collection inventory, compare it with published totals and surface notation, duplicate and date-span problems."};
  var SITE_CSS = "";

  var KO = /[\uac00-\ud7af]/;
  var KO_G = /[\uac00-\ud7af]/g;
  var LS_KEY = 'i18n-lang';
  var BOT = /bot|crawl|spider|slurp|bingpreview|facebookexternalhit|embedly|pinterest|kakaotalk|telegrambot|whatsapp|discordbot/i;

  var script = document.currentScript || document.querySelector('script[src*="i18n.js"]');
  var ds = (script && script.dataset) || {};
  var slotSel = ds.slot || '';
  var baseLang = (ds.base || 'ko').toLowerCase().slice(0, 2) === 'en' ? 'en' : 'ko';
  if (ds.key) LS_KEY = ds.key;

  var params = null;
  try { params = new URLSearchParams(location.search); } catch (e) { params = null; }

  function paramLang() {
    try {
      var v = String((params && params.get('lang')) || '').toLowerCase();
      return v === 'en' || v === 'ko' ? v : '';
    } catch (e) { return ''; }
  }

  function storedLang() {
    try {
      var v = String(localStorage.getItem(LS_KEY) || '').toLowerCase();
      return v === 'en' || v === 'ko' ? v : '';
    } catch (e) { return ''; }
  }

  function remember(lang) {
    try { localStorage.setItem(LS_KEY, lang); } catch (e) { /* private mode */ }
  }

  function autoLang() {
    try {
      if (BOT.test(navigator.userAgent || '')) return baseLang;
      var tz = '';
      try { tz = Intl.DateTimeFormat().resolvedOptions().timeZone || ''; } catch (e) { tz = ''; }
      var nav = String(navigator.language || navigator.userLanguage || '').toLowerCase();
      if (tz === 'Asia/Seoul' || nav.indexOf('ko') === 0) return 'ko';
      return 'en';
    } catch (e) { return baseLang; }
  }

  var qLang = paramLang();
  var lang, source;
  if (qLang) {
    lang = qLang;
    source = 'url';
    remember(lang);          // a shared ?lang=en link keeps its language on later pages
  } else {
    var s = storedLang();
    if (s) { lang = s; source = 'stored'; }
    else { lang = autoLang(); source = 'auto'; }
  }
  var isEN = lang === 'en';

  /* 계열 내비(hub-nav.js)가 실행 순서와 무관하게 같은 언어를 보도록 즉시 동기화한다. */
  try {
    document.documentElement.lang = lang;
    document.documentElement.setAttribute('data-lang', lang);
    document.documentElement.setAttribute('data-i18n-source', source);
  } catch (e) { /* noop */ }

  function norm(s) { return String(s == null ? '' : s).replace(/\s+/g, ' ').trim(); }

  function lookup(s) {
    var k = norm(s);
    if (!k || !KO.test(k)) return null;
    return Object.prototype.hasOwnProperty.call(DICT, k) ? DICT[k] : null;
  }

  /* Dynamic strings (counts, dates, numbers) — an ordered rule list per site. */
  /* 억원 → KRW with a readable magnitude (437억원 → KRW 43.7bn, 74,000억원 → KRW 7.4tn). */
  function eok(n) {
    if (!isFinite(n)) return null;
    var v, u;
    if (n >= 10000) { v = n / 10000; u = 'tn'; }
    else if (n >= 10) { v = n / 10; u = 'bn'; }
    else { v = n * 100; u = 'm'; }
    var d = v >= 100 ? 0 : 1;
    return 'KRW ' + v.toFixed(d).replace(/\.0$/, '') + u;
  }

  function ruleify(s) {
    if (!KO.test(s)) return null;
    var out = s;
    for (var i = 0; i < RULES.length; i++) {
      var r = RULES[i], fmt = r[3] || '';
      try {
        if (fmt === 'eok') {
          out = out.replace(new RegExp(r[0], r[1] || 'g'), function (m, g1) {
            var t = eok(parseFloat(String(g1).replace(/,/g, '')));
            return t == null ? m : t;
          });
        } else {
          out = out.replace(new RegExp(r[0], r[1] || 'g'), r[2]);
        }
      } catch (e) { /* noop */ }
    }
    /* Accept a partial rule pass when most of the Korean is gone — the echo of a
       user's own query (?q=진료기록부) legitimately stays in Korean. */
    if (out === s) return null;
    var before = (s.match(KO_G) || []).length, after = (out.match(KO_G) || []).length;
    return !after || after <= before * 0.4 ? out : null;
  }

  var ATTRS = ['placeholder', 'aria-label', 'title', 'alt', 'aria-description'];

  function applyAttrs(root) {
    var els = root.querySelectorAll('[placeholder],[aria-label],[title],[alt],[aria-description]');
    for (var i = 0; i < els.length; i++) {
      var el = els[i], tag = (el.tagName || '').toLowerCase();
      if (tag === 'script' || tag === 'style') continue;
      for (var j = 0; j < ATTRS.length; j++) {
        var a = ATTRS[j], v = el.getAttribute(a);
        if (!v || !KO.test(v)) continue;
        var t = lookup(v) || ruleify(v);
        if (t != null) el.setAttribute(a, t);
      }
    }
  }

  /* A text node inside <pre>/<code> can hold several lines; translate line by line so the
     terminal layout and its indentation survive. */
  function applyLines(n) {
    var raw = n.nodeValue;
    if (raw.indexOf('\n') < 0) return null;
    var lines = raw.split('\n'), hit = false;
    for (var i = 0; i < lines.length; i++) {
      var m = lines[i].match(/^(\s*)([\s\S]*?)(\s*)$/);
      if (!m || !KO.test(m[2])) continue;
      var t = lookup(m[2]) || ruleify(m[2]);
      if (t != null) { lines[i] = m[1] + t + m[3]; hit = true; }
    }
    return hit ? lines.join('\n') : null;
  }

  function applyTextNodes(root) {
    var walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, null);
    var jobs = [], n, t, r;
    while ((n = walker.nextNode())) {
      if (!n.nodeValue || !KO.test(n.nodeValue)) continue;
      var parent = (n.parentNode && n.parentNode.nodeName || '').toLowerCase();
      if (parent === 'script' || parent === 'style') continue;   /* JS/CSS 문자열은 건드리지 않는다 */
      t = lookup(n.nodeValue);
      if (t != null) { jobs.push([n, t, 1]); continue; }
      var pl = applyLines(n);
      if (pl != null) { jobs.push([n, pl, 0]); continue; }
      r = ruleify(n.nodeValue);
      if (r != null) jobs.push([n, r, 0]);
    }
    for (var i = 0; i < jobs.length; i++) {
      if (!jobs[i][2]) { jobs[i][0].nodeValue = jobs[i][1]; continue; }
      var raw = jobs[i][0].nodeValue;
      var lead = (raw.match(/^\s*/) || [''])[0];
      var trail = (raw.match(/\s*$/) || [''])[0];
      jobs[i][0].nodeValue = lead + jobs[i][1] + trail;
    }
  }

  /* Block pass: a sentence split by inline markup (<b>, <br>, <em>) is matched whole.
     Only an element that holds Korean in its *own* text nodes qualifies — a decorative
     container (<div class="ph"><span class="dots">…</span><b>실측 규모</b></div>) whose
     Korean sits inside styled children keeps its structure; the child is translated by
     the text-node pass instead. Interactive or media descendants are never replaced
     unless the EN edition carries its own <a>/<button> markup. */
  var BLOCK_SEL = 'h1,h2,h3,h4,h5,h6,p,li,td,th,summary,figcaption,dt,dd,blockquote,caption,label,div,strong,em,b,small';
  var GUARD = 'a,button,input,select,textarea,img,svg,video,iframe,audio,[role="button"],[onclick]';

  function ownText(el) {
    var s = '';
    for (var n = el.firstChild; n; n = n.nextSibling) {
      if (n.nodeType === 3) s += n.nodeValue;
    }
    return s;
  }

  function applyBlocks(root) {
    var els = root.querySelectorAll(BLOCK_SEL);
    for (var i = 0; i < els.length; i++) {
      var el = els[i];
      if (!el.children.length) continue;
      if (!KO.test(ownText(el))) continue;
      if (!KO.test(el.textContent)) continue;
      var t = lookup(el.innerText) || lookup(el.textContent);
      if (t == null) continue;
      if (el.querySelector(GUARD) && t.indexOf('<a ') === -1 && t.indexOf('<button') === -1) continue;
      el.innerHTML = t;
    }
  }

  function setMeta() {
    if (!isEN) return;
    if (TITLE_EN && document.title !== TITLE_EN) document.title = TITLE_EN;
    for (var k in META_EN) {
      if (!Object.prototype.hasOwnProperty.call(META_EN, k)) continue;
      var el = document.querySelector('meta[name="' + k + '"],meta[property="' + k + '"]');
      if (el) el.setAttribute('content', META_EN[k]);
    }
  }

  var applying = false;
  function applyAll() {
    if (applying) return;
    applying = true;
    try {
      if (document.body) {
        applyBlocks(document.body);
        applyTextNodes(document.body);
        applyAttrs(document.body);
      }
      setMeta();
    } finally { applying = false; }
  }

  /* ── KO/EN control — header slot, fixed pill as fallback ─────────────────── */
  var CSS = '' +
    '.ls{--ls-line:rgba(127,127,127,.42);--ls-hover:rgba(127,127,127,.14);--ls-on:rgba(127,127,127,.20);' +
    '--ls-ink:#0f172a;color:var(--ls-ink);' +
    'display:inline-flex;align-items:center;gap:0;flex:0 0 auto;padding:2px;border:1px solid var(--ls-line);' +
    'border-radius:999px;font:800 12px/1 ui-sans-serif,system-ui,-apple-system,"Segoe UI",Roboto,"Apple SD Gothic Neo","Malgun Gothic",sans-serif;' +
    'letter-spacing:.04em;vertical-align:middle}' +
    '.ls[data-ink="light"]{--ls-ink:#f5f7fa;--ls-line:rgba(255,255,255,.46);--ls-hover:rgba(255,255,255,.16);--ls-on:rgba(255,255,255,.24)}' +
    '.ls a{display:inline-flex;align-items:center;justify-content:center;min-width:44px;min-height:44px;padding:0 10px;' +
    'border-radius:999px;color:var(--ls-ink);text-decoration:none;transition:background-color .18s,color .18s}' +
    '.ls a:hover{background:var(--ls-hover)}' +
    '.ls a:focus-visible{outline:2px solid currentColor;outline-offset:2px}' +
    '.ls a[aria-current="true"]{background:var(--ls-on);text-decoration:underline;text-underline-offset:3px;text-decoration-thickness:2px}' +
    '.ls-sep{width:1px;height:14px;background:var(--ls-line)}' +
    '.ls .ls-d{display:contents}' +
    '.ls .ls-m{display:none}' +
    '@media (max-width:640px){.ls .ls-d{display:none}.ls .ls-m{display:inline-flex}}' +
    /* 떠 있는 필: backdrop-filter/transform 이 걸린 헤더 안에서는 position:fixed 의 기준이
       그 헤더가 되므로 body 로 옮겨 단다. 어두운 판 위에서도 4.5:1 이 넘는 밝은 잉크. */
    '.ls[data-placed="float"]{position:fixed;left:12px;bottom:calc(12px + env(safe-area-inset-bottom));z-index:2147483000;' +
    '--ls-ink:#f8fafc;--ls-line:rgba(255,255,255,.46);--ls-hover:rgba(255,255,255,.16);--ls-on:rgba(255,255,255,.24);' +
    'background:rgba(18,22,30,.92);-webkit-backdrop-filter:blur(12px);backdrop-filter:blur(12px);' +
    'box-shadow:0 6px 22px rgba(0,0,0,.28)}' +
    '.ls[data-placed="float"] a{min-width:44px;min-height:44px}' +
    '#ls-fixed{position:fixed;left:12px;bottom:calc(12px + env(safe-area-inset-bottom));z-index:2147483000;' +
    'background:rgba(18,22,30,.92);color:#f8fafc;--ls-ink:#f8fafc;--ls-line:rgba(255,255,255,.46);' +
    '--ls-hover:rgba(255,255,255,.16);--ls-on:rgba(255,255,255,.24);' +
    '-webkit-backdrop-filter:blur(12px);backdrop-filter:blur(12px);box-shadow:0 6px 22px rgba(0,0,0,.28)}' +
    '#ls-fixed a{min-width:44px;min-height:44px}' +
    '#ls-fixed[data-inv="1"]{background:rgba(255,255,255,.94);color:#0f172a;--ls-ink:#0f172a;' +
    '--ls-line:rgba(15,23,42,.20);--ls-hover:rgba(15,23,42,.06);--ls-on:rgba(15,23,42,.12)}' +
    '@media print{.ls,#ls-fixed{display:none}}';

  function hrefFor(target) {
    var u;
    try { u = new URL(location.href); } catch (e) {
      return target === 'en' ? '?lang=en' : '?lang=ko';
    }
    u.searchParams.set('lang', target);   /* KO 쪽도 lang=ko 로 못 박아 공유·재방문에 같은 언어가 뜨게 */
    return u.pathname + (u.search || '') + u.hash;
  }

  function esc(s) { return String(s).replace(/"/g, '%22').replace(/</g, '%3C'); }

  function buildSwitch() {
    if (document.getElementById('ls-fixed') || document.querySelector('.ls')) return;
    var st = document.createElement('style');
    st.textContent = CSS + SITE_CSS;
    document.head.appendChild(st);

    var box = document.createElement('div');
    box.className = 'ls';
    box.setAttribute('data-ink', ds.ink || 'dark');
    box.setAttribute('role', 'group');
    box.setAttribute('aria-label', isEN ? 'Language' : 'Language / 언어');
    box.innerHTML =
      '<span class="ls-d">' +
      '<a href="' + esc(hrefFor('ko')) + '" lang="ko" hreflang="ko" data-set="ko"' + (isEN ? '' : ' aria-current="true"') + '>KO</a>' +
      '<span class="ls-sep" aria-hidden="true"></span>' +
      '<a href="' + esc(hrefFor('en')) + '" lang="en" hreflang="en" data-set="en"' + (isEN ? ' aria-current="true"' : '') + '>EN</a>' +
      '</span>' +
      '<a class="ls-m" href="' + esc(hrefFor(isEN ? 'ko' : 'en')) + '" lang="' + (isEN ? 'ko' : 'en') + '"' +
      ' data-set="' + (isEN ? 'ko' : 'en') + '" hreflang="' + (isEN ? 'ko' : 'en') + '"' +
      ' aria-label="' + (isEN ? 'View in Korean' : 'View in English') + '">' +
      (isEN ? 'KO' : 'EN') + '</a>';

    /* 토글 클릭 = 수동 선택 → localStorage 에 남겨 다음 페이지·재방문에도 유지. */
    box.addEventListener('click', function (e) {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      var a = e.target;
      while (a && a !== box && !(a.getAttribute && a.getAttribute('data-set'))) a = a.parentNode;
      if (a && a !== box) remember(a.getAttribute('data-set'));
    });

    var host = null;
    if (slotSel) {
      try { host = document.querySelector(slotSel); } catch (e) { host = null; }
    }

    function narrow() {
      try { return window.matchMedia('(max-width:640px)').matches; } catch (e) { return false; }
    }
    /* 헤더에 backdrop-filter 가 있으면 fixed 자식이 뷰포트가 아니라 그 헤더 기준으로
       놓인다 → body 로 옮긴다(transform 은 애니메이션 중인 헤더까지 끌어내지 않도록 보지 않는다). */
    function filtered(el) {
      try {
        var cs = window.getComputedStyle(el);
        var v = cs.backdropFilter || cs.webkitBackdropFilter || '';
        return !!v && v !== 'none';
      } catch (e) { return false; }
    }
    function place() {
      if (!host) {
        box.id = 'ls-fixed';
        box.setAttribute('data-placed', 'float');
        if (box.parentNode !== document.body) document.body.appendChild(box);
        return;
      }
      var float = narrow() || filtered(host);
      var target = float ? document.body : host;
      if (box.parentNode !== target) target.appendChild(box);
      box.setAttribute('data-placed', float ? 'float' : 'header');
    }
    place();
    if (window.matchMedia) {
      try {
        var mq = window.matchMedia('(max-width:640px)');
        if (mq.addEventListener) mq.addEventListener('change', place);
        else if (mq.addListener) mq.addListener(place);
      } catch (e) { /* noop */ }
    }
    window.addEventListener('resize', place, { passive: true });
  }

  function start() {
    if (isEN) applyAll();
    buildSwitch();
    if (!isEN) return;
    // dynamic content (React views, hub-nav, tab panels) — re-apply as it appears
    var pending = false;
    var obs = new MutationObserver(function () {
      if (pending) return;
      pending = true;
      setTimeout(function () { pending = false; applyAll(); }, 60);
    });
    obs.observe(document.body, { childList: true, subtree: true, characterData: true });
  }

  function boot() {
    var delay = Number(ds.delay || 0);
    if (ds.when === 'load') setTimeout(start, delay || 150);
    else start();
  }
  if (document.readyState === 'complete') boot();
  else if (ds.when === 'load') window.addEventListener('load', boot);
  else if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();

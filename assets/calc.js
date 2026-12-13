/* 공통 계산 도우미 — tools.hrhw-lv.com */
(function (global) {
  'use strict';

  var CALC = {};

  // 10원 미만 절사 (실무 관행)
  CALC.floor10 = function (n) {
    if (!isFinite(n)) return 0;
    return Math.floor(n / 10) * 10;
  };
  CALC.floor1 = function (n) {
    if (!isFinite(n)) return 0;
    return Math.floor(n);
  };
  CALC.round1 = function (n) {
    if (!isFinite(n)) return 0;
    return Math.round(n);
  };

  // 숫자 → "1,234,567"
  CALC.num = function (n) {
    if (!isFinite(n)) return '0';
    return Math.round(n).toLocaleString('ko-KR');
  };

  // 숫자 → "1억 2,000만원" 형태 (요약용)
  CALC.won = function (n) {
    n = Math.round(n || 0);
    var sign = n < 0 ? '-' : '';
    n = Math.abs(n);
    var eok = Math.floor(n / 100000000);
    var man = Math.floor((n % 100000000) / 10000);
    var won = n % 10000;
    var parts = [];
    if (eok) parts.push(eok.toLocaleString('ko-KR') + '억');
    if (man) parts.push(man.toLocaleString('ko-KR') + '만');
    if (won || parts.length === 0) parts.push(won.toLocaleString('ko-KR') + '원');
    return sign + parts.join(' ');
  };

  // 입력 문자열 → 숫자 (콤마·공백·원·만원 제거)
  CALC.parse = function (raw) {
    if (typeof raw === 'number') return isFinite(raw) ? raw : 0;
    if (!raw) return 0;
    var s = String(raw).replace(/,/g, '').replace(/\s/g, '').replace(/원|만원|만|%/g, '');
    var v = parseFloat(s);
    return isFinite(v) ? v : 0;
  };

  // 만원 단위 입력 → 원
  CALC.manwonToWon = function (raw) {
    return CALC.parse(raw) * 10000;
  };

  // 숫자 입력칸에 콤마 자동 삽입
  CALC.bindComma = function (el, onChange) {
    if (!el) return;
    el.addEventListener('input', function () {
      var digits = el.value.replace(/[^0-9.]/g, '');
      var parts = digits.split('.');
      var intPart = parts[0].replace(/^0+(?=\d)/, '');
      var out = intPart.replace(/\B(?=(\d{3})+(?!\d))/g, ',');
      if (parts.length > 1) out += '.' + parts[1].slice(0, 2);
      el.value = out;
      if (typeof onChange === 'function') onChange();
    });
  };

  // 오류 표시 + 결과 비우기 (잘못된 입력으로 이전 결과가 남는 것을 막음)
  CALC.fail = function (errEl, msg) {
    CALC.showError(errEl, msg);
    var scope = errEl && errEl.closest ? errEl.closest('.calc-wrap') : null;
    if (!scope) return;
    var r = scope.querySelector('.result');
    if (!r) return;
    var big = r.querySelector('.big');
    if (big) big.textContent = '—';
    var sub = r.querySelector('.sub');
    if (sub) sub.textContent = '입력값을 확인하세요';
    var vals = r.querySelectorAll('.v');
    for (var i = 0; i < vals.length; i++) vals[i].textContent = '—';
  };

  // 오류 표시
  CALC.showError = function (el, msg) {
    if (!el) return;
    if (msg) {
      el.textContent = msg;
      el.classList.add('show');
    } else {
      el.textContent = '';
      el.classList.remove('show');
    }
  };

  // ── 주휴수당 (근로기준법 제55조·제18조③, 시행령 제30조①) ──
  // o = { wage, hoursPerDay, daysPerWeek, attended }
  CALC.weeklyHoliday = function (o) {
    var wage = o.wage || 0;
    var weeklyHours = (o.hoursPerDay || 0) * (o.daysPerWeek || 0);
    var over15 = weeklyHours >= 15;
    var attended = o.attended !== false;
    var holidayHours = weeklyHours >= 40 ? 8 : weeklyHours / 40 * 8;
    if (holidayHours > 8) holidayHours = 8;
    var eligible = weeklyHours > 0 && over15 && attended;
    var holidayPay = eligible ? Math.round(holidayHours * wage) : 0;
    var workPay = Math.round(weeklyHours * wage);
    var weekTotal = workPay + holidayPay;
    var WEEKS_PER_MONTH = 365 / 7 / 12; // 4.3452…
    var monthlyHoliday = Math.round(holidayPay * WEEKS_PER_MONTH);
    var monthlyTotal = Math.round(weekTotal * WEEKS_PER_MONTH);
    var reason = '';
    if (weeklyHours <= 0) reason = 'empty';
    else if (!over15) reason = 'under15';
    else if (!attended) reason = 'absent';
    return {
      weeklyHours: weeklyHours,
      holidayHours: holidayHours,
      holidayPay: holidayPay,
      workPay: workPay,
      weekTotal: weekTotal,
      monthlyHoliday: monthlyHoliday,
      monthlyTotal: monthlyTotal,
      eligible: eligible,
      reason: reason,
      includedWage: weeklyHours > 0 ? Math.round(wage * (weeklyHours + holidayHours) / weeklyHours) : 0
    };
  };

  // ── 연말정산 환급액 (소득세법·조세특례제한법, 2026년 귀속 기준) ──
  // o = { grossAnnual, family, childCard, childCredit, creditCard, checkCard, pension, rent, prepaid }
  // prepaid: null이면 간이세액표 근사로 자동 추정
  CALC.yearEndTax = function (o) {
    var RATE = { pension: 0.0475, health: 0.03595, ltc: 0.1314, employ: 0.009 };
    var PEN_MIN = 410000, PEN_MAX = 6590000;
    var gross = o.grossAnnual || 0;
    var family = o.family || 1;
    var childCard = o.childCard || 0;
    var childCreditN = o.childCredit || 0;
    var creditCard = o.creditCard || 0;
    var checkCard = o.checkCard || 0;
    var pensionPaid = o.pension || 0;
    var rentPaid = o.rent || 0;

    if (gross <= 0) return null;

    function laborDeduction(t) {
      var d;
      if (t <= 5000000) d = t * 0.7;
      else if (t <= 15000000) d = 3500000 + (t - 5000000) * 0.4;
      else if (t <= 45000000) d = 7500000 + (t - 15000000) * 0.15;
      else if (t <= 100000000) d = 12000000 + (t - 45000000) * 0.05;
      else d = 14750000 + (t - 100000000) * 0.02;
      return Math.min(d, 20000000);
    }

    var BRACKETS = [
      { up: 14000000, rate: 0.06, cut: 0 },
      { up: 50000000, rate: 0.15, cut: 1260000 },
      { up: 88000000, rate: 0.24, cut: 5760000 },
      { up: 150000000, rate: 0.35, cut: 15440000 },
      { up: 300000000, rate: 0.38, cut: 19940000 },
      { up: 500000000, rate: 0.40, cut: 25940000 },
      { up: 1000000000, rate: 0.42, cut: 35940000 },
      { up: Infinity, rate: 0.45, cut: 65940000 }
    ];
    function bracketOf(base) {
      for (var i = 0; i < BRACKETS.length; i++) if (base <= BRACKETS[i].up) return BRACKETS[i];
      return BRACKETS[BRACKETS.length - 1];
    }
    function creditLimit(t) {
      if (t <= 33000000) return 740000;
      if (t <= 70000000) return Math.max(660000, 740000 - (t - 33000000) * 0.008);
      if (t <= 120000000) return Math.max(500000, 660000 - (t - 70000000) * 0.5);
      return Math.max(200000, 500000 - (t - 120000000) * 0.5);
    }

    // 4대보험료 근로자 부담분 (월, 10원 미만 절사) — 부동소수 오차 보정
    function f10(n) { return Math.floor(n / 10 + 1e-9) * 10; }
    var m = gross / 12;
    var penBase = Math.min(Math.max(m, PEN_MIN), PEN_MAX);
    var pen = f10(penBase * RATE.pension);
    var health = f10(m * RATE.health);
    var ltc = f10(health * RATE.ltc);
    var emp = f10(m * RATE.employ);
    var insMonthly = pen + health + ltc + emp;
    var insAnnual = insMonthly * 12;
    var basic = 1500000 * family;

    // 신용카드 등 소득공제 (조특법 제126조의2 ②⑩⑪)
    var cardLimit;
    if (gross <= 70000000) cardLimit = 3000000 + (childCard >= 2 ? 1000000 : childCard === 1 ? 500000 : 0);
    else cardLimit = 2500000 + (childCard >= 2 ? 500000 : childCard === 1 ? 250000 : 0);
    var threshold = gross * 0.25;
    var cardRaw = Math.max(0, Math.round(creditCard * 0.15 + checkCard * 0.30 - threshold * 0.15));
    var cardDed = Math.min(cardRaw, cardLimit);

    // 자녀세액공제 (소득세법 제59조의2, 1명 25만·2명 55만·3명 이상 55만+1명당 40만)
    var childTaxCredit = 0;
    if (childCreditN === 1) childTaxCredit = 250000;
    else if (childCreditN === 2) childTaxCredit = 550000;
    else if (childCreditN >= 3) childTaxCredit = 550000 + (childCreditN - 2) * 400000;

    function solve(opt) {
      var ded = basic + insAnnual + (opt.card ? cardDed : 0);
      var labDed = laborDeduction(gross);
      var income = gross - labDed;
      var dedApplied = Math.min(ded, income);
      var taxBase = Math.max(0, Math.floor(income - dedApplied));
      var b = bracketOf(taxBase);
      var grossTax = Math.max(0, Math.floor(taxBase * b.rate - b.cut));
      var laborCredit = Math.min(
        grossTax <= 1300000 ? grossTax * 0.55 : 715000 + (grossTax - 1300000) * 0.3,
        creditLimit(gross)
      );
      var childCredit = opt.child ? childTaxCredit : 0;
      var pensionCredit = opt.pension ? Math.floor(Math.min(pensionPaid, 9000000) * (gross <= 55000000 ? 0.15 : 0.12)) : 0;
      var rentCredit = (opt.rent && gross <= 80000000)
        ? Math.floor(Math.min(rentPaid, 10000000) * (gross <= 55000000 ? 0.17 : 0.15))
        : 0;
      var totalCredit = Math.floor(laborCredit) + childCredit + pensionCredit + rentCredit;
      var appliedCredit = Math.min(totalCredit, grossTax);
      var decided = Math.max(0, Math.floor(grossTax - appliedCredit));
      return {
        ded: ded, dedApplied: dedApplied, income: income, laborDed: labDed, taxBase: taxBase,
        rate: b.rate, cut: b.cut, grossTax: grossTax,
        laborCredit: Math.floor(laborCredit), childCredit: childCredit,
        pensionCredit: pensionCredit, rentCredit: rentCredit,
        totalCredit: totalCredit, appliedCredit: appliedCredit, decided: decided
      };
    }

    var actual = solve({ card: true, child: true, pension: true, rent: true });
    var base = solve({ card: false, child: false, pension: false, rent: false });
    var auto = (o.prepaid === null || o.prepaid === undefined);
    var prepaid = auto ? base.decided : Math.max(0, o.prepaid);
    var diff = prepaid - actual.decided;

    return {
      insurance: { pension: pen, health: health, ltc: ltc, employ: emp, monthly: insMonthly, annual: insAnnual },
      basic: basic,
      cardRaw: cardRaw, cardDed: cardDed, cardLimit: cardLimit, threshold: threshold,
      childTaxCredit: childTaxCredit,
      actual: actual, base: base,
      prepaid: prepaid, prepaidAuto: auto,
      diff: diff, refund: diff > 0 ? diff : 0, extra: diff < 0 ? -diff : 0,
      localTax: Math.floor(actual.decided * 0.1),
      refundWithLocal: Math.floor(Math.abs(diff) * 1.1)
    };
  };

  // ── 공통: 10원 미만 절사·원 단위 반올림 (부동소수 오차 보정) ──
  CALC.floor10e = function (n) {
    return isFinite(n) ? Math.floor(n / 10 + 1e-9) * 10 : 0;
  };
  CALC.round0 = function (n) {
    return isFinite(n) ? Math.floor(n + 0.5) : 0;
  };

  // ── 원천징수 2.2% 판별 (소득세법 §129①3 개정안, 지급일 기준) ──
  // 2026-12 ~ 2027-12 공휴일 (우주항공청 2027년 월력요항, 2026-06-29)
  CALC.HOLIDAYS = {
    '2026-12-25': 1, '2027-01-01': 1,
    '2027-02-06': 1, '2027-02-07': 1, '2027-02-08': 1, '2027-02-09': 1,
    '2027-03-01': 1, '2027-05-01': 1, '2027-05-03': 1, '2027-05-05': 1, '2027-05-13': 1,
    '2027-06-06': 1, '2027-07-17': 1, '2027-07-19': 1, '2027-08-15': 1, '2027-08-16': 1,
    '2027-09-14': 1, '2027-09-15': 1, '2027-09-16': 1, '2027-10-03': 1, '2027-10-04': 1,
    '2027-10-09': 1, '2027-10-11': 1, '2027-12-25': 1, '2027-12-27': 1
  };
  CALC.ymd = function (d) {
    var m = d.getMonth() + 1, dd = d.getDate();
    return d.getFullYear() + '-' + (m < 10 ? '0' + m : m) + '-' + (dd < 10 ? '0' + dd : dd);
  };
  CALC.addMonths = function (d, n) {
    var y = d.getFullYear(), m = d.getMonth() + n, last = new Date(y, m + 1, 0).getDate();
    return new Date(y, m, Math.min(d.getDate(), last));
  };
  CALC.nextBiz = function (d) {
    var x = new Date(d.getTime());
    while (x.getDay() === 0 || x.getDay() === 6 || CALC.HOLIDAYS[CALC.ymd(x)]) x.setDate(x.getDate() + 1);
    return x;
  };
  CALC.whDue = function (pay) {
    var t = CALC.addMonths(pay, 1);
    return {
      tax: CALC.nextBiz(new Date(t.getFullYear(), t.getMonth(), 10)),
      simple: CALC.nextBiz(new Date(t.getFullYear(), t.getMonth() + 1, 0)),
      doc: CALC.nextBiz(new Date(pay.getFullYear() + 1, 2, 10)),
      income: CALC.nextBiz(new Date(pay.getFullYear() + 1, 4, 31)),
      legalTax: new Date(t.getFullYear(), t.getMonth(), 10),
      legalSimple: new Date(t.getFullYear(), t.getMonth() + 1, 0),
      legalDoc: new Date(pay.getFullYear() + 1, 2, 10),
      legalIncome: new Date(pay.getFullYear() + 1, 4, 31)
    };
  };
  // 직군 코드 → 세율(%). 11~15=3% 고정, 20=20%, 0·90=지급일 기준 3%→2%
  CALC.whRate = function (type, pay) {
    if (type === 11 || type === 12 || type === 13 || type === 14 || type === 15) return 3;
    if (type === 20) return 20;
    if (type !== 0 && type !== 90) return null;
    return pay.getTime() >= new Date(2027, 0, 1).getTime() ? 2 : 3;
  };
  CALC.withholding = function (o) {
    var p = CALC.whRate(o.type, o.pay);
    if (p === null) return { na: true };
    var raw = o.amount * p / 100;
    var tax = o.roundWon ? CALC.round0(raw) : CALC.floor10e(raw);
    var local = o.roundWon ? CALC.round0(tax * 0.1) : CALC.floor10e(tax * 0.1);
    var exempt = false;
    if (o.small && tax < 1000) { tax = 0; local = 0; exempt = true; }
    return { pct: p, tax: tax, local: local, total: tax + local,
             net: o.amount - tax - local, exempt: exempt };
  };
  CALC.solveGross = function (net, o) {
    var p = CALC.whRate(o.type, o.pay), i;
    if (p === null || !(net > 0)) return { gross: 0, alts: [] };
    var rate = p * 1.1 / 100;
    var opt = function (amount) {
      return CALC.withholding({ amount: amount, type: o.type, pay: o.pay, roundWon: o.roundWon, small: o.small });
    };
    var lo = Math.max(1, Math.floor(net)), hi = Math.ceil(net / (1 - rate)) + 10000, guard = 0;
    while (opt(hi).net < net && guard++ < 50) hi += 10000;
    while (lo < hi) {
      var mid = Math.floor((lo + hi) / 2);
      if (opt(mid).net >= net) hi = mid; else lo = mid + 1;
    }
    var alts = [];
    for (i = lo + 1; i <= lo + 2500 && alts.length < 4; i++) if (opt(i).net === net) alts.push(i);
    return { gross: lo, alts: alts };
  };

  // ── 상품명·금지어·마진 (스마트스토어·쿠팡) ──
  CALC.BANNED = [
    { t: '최저가', lv: 'A', b: '표시광고법 §3①1, 네이버·쿠팡 상품명 금지', alt: '판매가 19,900원' },
    { t: '1위', lv: 'A', b: '표시광고법 §3①1·§5', alt: '판매량 근거 수치' },
    { t: '완판', lv: 'A', b: '표시광고법 §3①1', alt: '재고 수량' },
    { t: '역대급', lv: 'A', b: '표시광고법 §3①1', alt: '—' },
    { t: '유일', lv: 'A', b: '표시광고법 §3①1·§5', alt: '—' },
    { t: '100%', lv: 'A', b: '표시광고법 §5(실증 대상)', alt: '시험성적서 수치' },
    { t: '부작용 없음', lv: 'A', b: '표시광고법 §3①1', alt: '—' },
    { t: '완전 제거', lv: 'A', b: '표시광고법 §3①1', alt: '먼지 99% 제거(시험 기준)' },
    { t: '치료', lv: 'A', b: '표시광고법 §3①1, 의료법 §56', alt: '—' },
    { t: '항암', lv: 'A', b: '표시광고법 §3①1', alt: '—' },
    { t: '면역력 강화', lv: 'A', b: '식품표시광고법 §8', alt: '—' },
    { t: '무료배송', lv: 'A', b: '네이버·쿠팡 상품명 금지', alt: '배송비 2,500원' },
    { t: '특가', lv: 'A', b: '네이버·쿠팡 상품명 금지', alt: '—' },
    { t: '할인', lv: 'A', b: '네이버·쿠팡 상품명 금지', alt: '—' },
    { t: '한정수량', lv: 'A', b: '쿠팡 상품명 금지', alt: '재고 30개' },
    { t: '1+1', lv: 'A', b: '쿠팡 상품명 금지', alt: '2개입' },
    { t: '당일출고', lv: 'A', b: '네이버·쿠팡 상품명 금지', alt: '평일 14시 이전 결제' },
    { t: '오늘만', lv: 'A', b: '쿠팡 상품명 금지', alt: '—' },
    { t: '마감', lv: 'A', b: '쿠팡 상품명 금지(기간 문구)', alt: '—' },
    { t: '품절임박', lv: 'A', b: '쿠팡 상품명 금지', alt: '—' },
    { t: '인증', lv: 'B', b: '표시광고법 §5, 상품정보고시 Ⅱ-6', alt: 'KC 인증번호 R-2024-1234567' },
    { t: '특허', lv: 'B', b: '표시광고법 §5', alt: '특허 제10-1234567호' },
    { t: '시험완료', lv: 'B', b: '표시광고법 §5', alt: '시험성적서 번호' },
    { t: '임상', lv: 'B', b: '표시광고법 §5', alt: '임상시험 등록번호' },
    { t: '살균 99.9', lv: 'B', b: '표시광고법 §5', alt: '시험 조건 병기' },
    { t: '항균', lv: 'B', b: '표시광고법 §5', alt: '시험성적서 수치' },
    { t: '저자극', lv: 'B', b: '표시광고법 §5', alt: '피부자극 시험 결과' },
    { t: '정품', lv: 'B', b: '상표권·표시광고법 §3①2', alt: '제조사 공식 유통' },
    { t: '공식', lv: 'B', b: '상표권', alt: '브랜드명' },
    { t: '본사직영', lv: 'B', b: '표시광고법 §3①2', alt: '판매자 상호' },
    { t: '국내산', lv: 'B', b: '농수산물 원산지표시법, 표시광고법 §5', alt: '원산지: 대한민국' },
    { t: '무독성', lv: 'B', b: '표시광고법 §5', alt: '시험성적서 수치' },
    { t: '강력한', lv: 'C', b: '주관 표현', alt: '흡입력 12,000Pa' },
    { t: '최고급', lv: 'C', b: '주관 표현', alt: '소재·등급 표기' },
    { t: '프리미엄', lv: 'C', b: '주관 표현', alt: '—' },
    { t: '명품', lv: 'C', b: '주관 표현', alt: '브랜드명' },
    { t: '타사 대비', lv: 'C', b: '표시광고법 §3①3(부당 비교)', alt: '자사 기준 표' },
    { t: '보다 우수', lv: 'C', b: '표시광고법 §3①3', alt: '수치 비교' },
    { t: '업계 최초', lv: 'C', b: '표시광고법 §5', alt: '출시일·근거' },
    { t: '대박', lv: 'C', b: '주관 표현', alt: '—' }
  ];
  CALC.BANNED_SPECIAL = ['!', '@', '#', '$', '%', '^', '*', '_', '=', '[', ']', '{', '}', '|', '~', '<', '>'];
  CALC.bannedHits = function (s) {
    var out = [], i;
    for (i = 0; i < CALC.BANNED.length; i++) {
      if (s.indexOf(CALC.BANNED[i].t) >= 0) out.push(CALC.BANNED[i]);
    }
    return out;
  };
  CALC.gradeOf = function (s) {
    var hits = CALC.bannedHits(s || ''), i, a = false, b = false;
    for (i = 0; i < hits.length; i++) {
      if (hits[i].lv === 'A') a = true;
      if (hits[i].lv === 'B') b = true;
    }
    return a ? 'A' : (b ? 'B' : (hits.length ? 'C' : ''));
  };
  CALC.checkTitle = function (s, ch) {
    s = s || '';
    var L = s.length, st, i;
    if (ch === 'naver' || ch === 'both') st = L <= 50 ? 'PASS' : (L <= 100 ? '주의' : 'FAIL');
    else if (ch === 'coupang') st = L <= 80 ? 'PASS' : (L <= 100 ? '주의' : (L <= 120 ? '경고' : 'FAIL'));
    else st = L <= 80 ? 'PASS' : (L <= 100 ? '주의' : 'FAIL');
    var hits = CALC.bannedHits(s);
    var sp = [];
    for (i = 0; i < CALC.BANNED_SPECIAL.length; i++) {
      if (s.indexOf(CALC.BANNED_SPECIAL[i]) >= 0) sp.push(CALC.BANNED_SPECIAL[i]);
    }
    var words = s.split(/[\s,]+/).filter(function (w) { return w.length >= 2; });
    var rep = words.filter(function (w, k) {
      return words.indexOf(w) === k && words.filter(function (x) { return x === w; }).length >= 3;
    });
    var lv = hits.some(function (h) { return h.lv === 'A'; }) ? 'A'
           : hits.some(function (h) { return h.lv === 'B'; }) ? 'B'
           : hits.length ? 'C' : '';
    var order = { 'PASS': 0, '주의': 1, '경고': 2, 'FAIL': 3 }, verdict = st;
    if (lv === 'A' || rep.length || (sp.length && ch !== 'naver')) verdict = 'FAIL';
    else if ((lv === 'B' || lv === 'C') && order[st] < 1) verdict = '주의';
    return { len: L, state: st, verdict: verdict, hits: hits, specials: sp, repeats: rep };
  };
  CALC.margin = function (o) {
    var r0 = CALC.round0, iv = function (x) { return x - r0(x / 1.1); };
    var supply = r0(o.price / 1.1), fee = r0(o.price * o.feeRate);
    var profit = supply - (o.cost - iv(o.cost)) - (fee - iv(fee))
               - (o.ship - iv(o.ship)) - (o.ad - iv(o.ad));
    return { supply: supply, vatOut: o.price - supply, fee: fee,
             vatIn: iv(o.cost) + iv(fee) + iv(o.ship) + iv(o.ad),
             profit: profit, rate: supply ? profit / supply : 0 };
  };
  CALC.bepPrice = function (o) {
    var p = Math.ceil((o.cost + o.ship + o.ad) / (1 - o.feeRate)), i, m;
    for (i = Math.max(1, p - 45); i <= p + 60; i++) {
      m = CALC.margin({ price: i, cost: o.cost, ship: o.ship, ad: o.ad, feeRate: o.feeRate });
      if (m.profit >= 0) return { price: i, profit: m.profit };
    }
    return null;
  };
  CALC.priceForRate = function (o) {
    var denom = 1 - o.feeRate - o.target;
    if (denom <= 0) return null;
    var p = Math.ceil((o.cost + o.ship + o.ad) / denom), i, m;
    for (i = Math.max(1, p - 45); i <= p + 200; i++) {
      m = CALC.margin({ price: i, cost: o.cost, ship: o.ship, ad: o.ad, feeRate: o.feeRate });
      if (m.rate >= o.target) return { price: i, profit: m.profit, rate: m.rate };
    }
    return null;
  };

  // ── 중고거래 미수령·파손 회수비용 (민사소송 등 인지법 §2①·§2②·§7②·§7④·§16①) ──
  // 100원 미만 버림 (§2②). 결과가 1,000원 미만이면 1,000원.
  CALC.floor100 = function (n) {
    if (!isFinite(n)) return 0;
    return Math.floor(n / 100 + 1e-9) * 100;
  };
  // 전자소송 10분의 9, 1원 미만 버림 (§16①)
  CALC.elec9 = function (n) {
    if (!isFinite(n)) return 0;
    return Math.floor(n * 0.9 + 1e-9);
  };
  // 소장 인지 — 4구간 (§2①)
  CALC.stampFull = function (a) {
    var v;
    if (!(a > 0)) return 0;
    if (a < 1e7) v = a * 50 / 1e4;
    else if (a < 1e8) v = a * 45 / 1e4 + 5000;
    else if (a < 1e9) v = a * 40 / 1e4 + 55000;
    else v = a * 35 / 1e4 + 555000;
    v = CALC.floor100(v);
    return v < 1000 ? 1000 : v;
  };
  // 지급명령 인지 — 소장 인지의 1/10 (§7②), 단수는 §2② 준용(§7④)
  CALC.stampPayment = function (a) {
    var v = CALC.floor100(CALC.stampFull(a) / 10);
    return v < 1000 ? 1000 : v;
  };
  // o = { amt, proc:'payment'|'small', elec:0|1, cert:0|4200|6270, rate:10~100, debtors:1|2 }
  CALC.claimCost = function (o) {
    var amt = o.amt || 0;
    var stamp = CALC.stampFull(amt);
    var pay = CALC.stampPayment(amt);
    var feeP = o.proc === 'payment' ? pay : stamp;
    var feeE = CALC.elec9(feeP);
    var trips = o.proc === 'payment' ? 6 : 10;
    // 송달료 1회 5,640원 (2026-07-01~), 당사자 (1 + 채무자 수)
    var dely = 5640 * (1 + (o.debtors || 1)) * trips;
    var fee = o.elec ? feeE : feeP;
    var cert = o.cert || 0;
    var total = fee + dely + cert;
    var verdict = (amt > 0 && total * 10 <= amt) ? '권장'
                : (amt > 0 && total * 5 <= amt) ? '조건부' : '비우선';
    var extraFee = 0, extraDely = 0;
    if (o.proc === 'payment') {
      extraFee = (o.elec ? CALC.elec9(stamp) : stamp) - fee;
      extraDely = 5640 * (1 + (o.debtors || 1)) * 4;
    }
    var rate = o.rate || 50;
    return {
      stamp: stamp, feePaper: feeP, feeElec: feeE, fee: fee, cert: cert,
      dely: dely, trips: trips, total: total,
      ratio: amt > 0 ? Math.round(total / amt * 1000) / 10 : 0,
      verdict: verdict,
      bep: amt > 0 ? Math.round(total / (rate / 100)) : 0,
      extraFee: extraFee, extraDely: extraDely
    };
  };
  // o = { role:'buyer'|'seller', kind:'goods'|'loan'|'impersonate'|'unknown',
  //       time:'sent'|'not_sent'|'frozen', payer:boolean }
  CALC.freezeJudge = function (o) {
    var refund = { goods: 'EXCLUDED', loan: 'INCLUDED',
                   impersonate: 'INCLUDED', unknown: 'UNKNOWN' }[o.kind];
    var path;
    if (o.role === 'seller' && o.time === 'frozen') path = 'SELLER_FROZEN';
    else if (o.time === 'not_sent') path = 'PRE_TXN';
    else if (o.kind === 'loan' || o.kind === 'impersonate') path = 'REFUND_ACT';
    else if (o.time === 'sent') path = 'NEW_PHISHING_67';
    else path = 'NONE';
    return {
      refund: refund, path: path,
      days: path === 'NEW_PHISHING_67' ? 67 : 0,
      warn: (o.payer && path === 'SELLER_FROZEN') ? 'PAYER_MISMATCH' : ''
    };
  };
  // 플랫폼별 분쟁 기한 (앱 화면이 우선)
  CALC.deadlineInfo = function () {
    return [
      ['당근마켓', '거래 확정 전까지 보류', '48시간 자동 확정 · 분쟁 15일', '앱 내 분쟁 신고 후 경찰 신고'],
      ['번개장터', '구매확정 전까지 보류', '구매확정 전 이의 · 분쟁 조정 요청', '안전결제 정산 보류 안내'],
      ['중고나라', '거래 전 상대 확인', '취소 2일 · 분쟁 7영업일', '운영진 신고 → 관할 경찰서'],
      ['네이버·카카오페이', '결제 전 계좌 대조', '이체 후 취소 불가', '금융기관·112 신고']
    ];
  };

  // ── 품목별 광고 문구 리스크 (식약처 4법·직업안정법) ──
  // lv: 40 = L1(형사·고액 행정처분), 20 = L2(행정처분), 8 = L3(표시·주의)
  CALC.AD_RULES = {
    food: [
      { c: 'F01', lv: 40, re: /(치료|완치|항암|당뇨|혈압|질환)/, basis: '식품표시광고법 §8①1', alt: '건강한 식생활의 일부로' },
      { c: 'F02', lv: 40, re: /(약과 ?같은|처방 ?없이|먹는 ?약)/, basis: '식품표시광고법 §8①2', alt: '일상 식품으로' },
      { c: 'F03', lv: 40, re: /(의사|약사|한의사|교수)[^.。!?\n]{0,8}(추천|보증|인정)/, basis: '식품표시광고법 §8①11', alt: '전문가 보증 문구 삭제' },
      { c: 'F04', lv: 40, re: /(AI ?(의사|약사|전문가)|가상 ?(의사|약사|전문가))/, basis: '식품표시광고법 §8①11', alt: '제품 정보를 직접 안내' },
      { c: 'F05', lv: 20, re: /(건강기능식품|기능성|면역력)/, basis: '식품표시광고법 §8①3', alt: '균형 잡힌 한 끼' },
      { c: 'F06', lv: 20, re: /(100%|완벽|부작용 ?없|즉시|무조건|전혀 ?없)/, basis: '식품표시광고법 §8①4', alt: '개인에 따라 다를 수 있습니다' },
      { c: 'F07', lv: 8, re: /(전후|비포|체험단|후기)/, basis: '식품표시광고법 §8①5', alt: '섭취 경험담(개인차 있음)' }
    ],
    cosmetic: [
      { c: 'C01', lv: 40, re: /(여드름 ?치료|탈모 ?치료|재생|치료)/, basis: '화장품법 §13①', alt: '피부를 촉촉하게' },
      { c: 'C02', lv: 40, re: /(피부과 ?전문의|의사|약사)[^.。!?\n]{0,8}(추천|보증)/, basis: '화장품법 §13①4', alt: '전문가 보증 문구 삭제' },
      { c: 'C03', lv: 40, re: /AI ?(피부과|의사|전문가)/, basis: '화장품법 §13①4', alt: 'AI 인물 삭제' },
      { c: 'C04', lv: 20, re: /(주름 ?개선|미백|자외선 ?차단)/, basis: '화장품법 §4·기능성고시', alt: '기능성 화장품 심사 여부 확인 후 표기' },
      { c: 'C05', lv: 20, re: /(100%|무자극|부작용 ?없|독성 ?없)/, basis: '화장품법 §13①(과장)', alt: '순한 사용감' },
      { c: 'C06', lv: 8, re: /(천연|유기농)/, basis: '화장품법 §13①(근거 필요)', alt: '천연 유래 성분(인증 번호 표기)' }
    ],
    device: [
      { c: 'D01', lv: 40, re: /(암 ?치료|완치|치료 ?효과|질병 ?예방)/, basis: '의료기기법 §24①', alt: '허가된 사용 목적 범위 내에서' },
      { c: 'D02', lv: 40, re: /(전문의|의사|교수)[^.。!?\n]{0,8}(추천|보증)/, basis: '의료기기법 §24②3', alt: '전문가 보증 문구 삭제' },
      { c: 'D03', lv: 40, re: /AI ?(의사|전문의|전문가)/, basis: '의료기기법 §24②3', alt: 'AI 전문가 삭제' },
      { c: 'D04', lv: 40, re: /(미허가|허가 ?받지|미인증)/, basis: '의료기기법 §24·§25', alt: '허가 번호 표기' },
      { c: 'D05', lv: 20, re: /(인증|1위)/, basis: '의료기기법 §24①(과장)', alt: '인증 번호·평가 근거 표기' },
      { c: 'D06', lv: 20, re: /(부작용 ?없|100% ?안전|무해)/, basis: '의료기기법 §24①(거짓)', alt: '사용 전 설명서 확인' },
      { c: 'D07', lv: 8, re: /(누구나|어린이도|임산부도)/, basis: '의료기기법 §24①(대상 오인)', alt: '사용 대상·금기 확인' }
    ],
    drug: [
      { c: 'M01', lv: 40, re: /(특효|만병통치|부작용 ?없|완치)/, basis: '약사법(과대광고)', alt: '허가된 효능·효과만 표기' },
      { c: 'M02', lv: 40, re: /((약사|의사)[^.。!?\n]{0,8}(추천|보증)|AI ?약사)/, basis: '약사법(전문가 보증)', alt: '보증 문구 삭제' },
      { c: 'M03', lv: 20, re: /(타사|경쟁)[^.。!?\n]{0,8}(보다|우수)/, basis: '약사법(비교·비방)', alt: '비교 표현 삭제' },
      { c: 'M04', lv: 8, re: /(건강식품|영양제)/, basis: '약사법(일반식품 오인)', alt: '의약품입니다' },
      { c: 'M05', lv: 20, re: /(처방전 ?없이|약국 ?없이)/, basis: '약사법(구입 경로 오인)', alt: '의사·약사와 상담' }
    ],
    job: [
      { c: 'J01', lv: 40, re: /(월 ?[0-9,]+만 ?원 ?보장|억대 ?연봉|고수익 ?보장|누구나 ?가능)/, basis: '직업안정법 §34①', alt: '급여: 회사 내규에 따름(면접 시 안내)' },
      { c: 'J02', lv: 40, re: /(부업 ?알선|수강생 ?모집|물품 ?판매 ?알선|투자 ?권유)/, basis: '직업안정법 시행령 §34', alt: '모집·알선 문구 삭제' },
      { c: 'J03', lv: 20, re: /(익명|사서함|업체명 ?없|대표 ?없)/, basis: '직업안정법 시행령 §34', alt: '상호·대표자·사업자등록번호 표기' },
      { c: 'J04', lv: 20, re: /(남성 ?만|여성 ?만|[0-9]{2}세 ?이상 ?만|나이 ?무관|주부 ?환영|학생 ?환영)/, basis: '직업안정법·남녀고용평등법', alt: '성별·연령 조건 삭제' },
      { c: 'J05', lv: 8, re: /(4대보험 ?없|3\.3%|프리랜서|계약직 ?가능)/, basis: '직업안정법 §34(근로조건 명시)', alt: '고용형태·4대보험 가입 여부 명시' }
    ]
  };
  CALC.scanCopy = function (cat, text) {
    var all = CALC.AD_RULES;
    var rules = (cat === 'all')
      ? all.food.concat(all.cosmetic, all.device, all.drug, all.job)
      : (all[cat] || []);
    var hits = [], score = 0, top = 0, hard = false, l1 = 0, l2 = 0, l3 = 0;
    for (var i = 0; i < rules.length; i++) {
      var r = rules[i];
      if (!r.re.test(text)) continue;
      hits.push(r);
      score += r.lv;
      if (r.lv > top) top = r.lv;
      if (r.lv === 40) l1++; else if (r.lv === 20) l2++; else l3++;
      if (r.c === 'F04' || r.c === 'C03' || r.c === 'D03') hard = true;
    }
    score = Math.min(100, score);
    var verdict = (top >= 40 || hard) ? '게시 중지'
                : (top === 20) ? '보완 필요'
                : (top === 8) ? '주의' : '통과';
    return { hits: hits, score: score, verdict: verdict, hardBlock: hard,
             count: { l1: l1, l2: l2, l3: l3, total: hits.length } };
  };
  // 검출 구간 강조 — HTML 이스케이프 후 규칙 정규식만 치환(사용자 정규식 실행 없음)
  CALC.hl = function (text, hits) {
    var esc = String(text).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
    for (var i = 0; i < hits.length; i++) {
      var lv = hits[i].lv === 40 ? 'l3' : (hits[i].lv === 20 ? 'l2' : 'l1');
      esc = esc.replace(new RegExp(hits[i].re.source, 'g'), function (m) {
        return '<mark class="scan-hit ' + lv + '">' + m + '</mark>';
      });
    }
    return esc;
  };

  global.CALC = CALC;
})(window);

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

  global.CALC = CALC;
})(window);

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

  global.CALC = CALC;
})(window);

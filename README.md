# 생활 계산기 (tools.hrhw-lv.com)

직장인·자영업자·세입자를 위한 무료 계산기 7종을 정적 HTML로 제공하는 사이트입니다.

## 구성
- `/` — 계산기 허브
- `/calculators/salary.html` — 연봉·월급 실수령액 (2026년 4대보험·근로소득세)
- `/calculators/weekly-holiday.html` — 주휴수당 (2026년 최저시급 10,320원, 주 15시간 요건)
- `/calculators/year-end-tax.html` — 연말정산 환급액 (2026년 귀속, 카드·연금계좌·월세 공제)
- `/calculators/severance.html` — 퇴직금 (근로기준법 1일 평균임금)
- `/calculators/loan.html` — 대출 이자 (원리금균등·원금균등·만기일시)
- `/calculators/vat-margin.html` — 부가세·마진율·간이과세
- `/calculators/rent-conversion.html` — 전월세 전환율·중개보수
- `/assets/style.css`, `/assets/calc.js` — 공용 스타일과 계산 도우미(주휴수당 `CALC.weeklyHoliday`, 연말정산 `CALC.yearEndTax` 포함)

## 운영 메모
- 호스팅: GitHub Pages (branch `main`, root), 커스텀 도메인 `tools.hrhw-lv.com`
- DNS: 가비아 `CNAME tools → hrhwabba.github.io.`
- 광고: Google AdSense `ca-pub-9571680296345219` (하단 단위 8635777028)
- 검색: `sitemap.xml`, `robots.txt`, IndexNow 키 `22a13526fe0d1ea4b21a565234eb85bd`
- Search Console: HTML 태그 `rdKUUbniwfz6T7Qu24JqPL7slPKa-SV8PjS1WD-lwNM`, 파일 `googlead3848d169fe2070.html`

## 요율 갱신 시
`calculators/salary.html`의 `RATE` 객체와 근로소득공제·세율·근로소득세액공제 함수,
`calculators/rent-conversion.html`의 `CAP`, `calculators/vat-margin.html`의 간이과세 부가가치율 표를 함께 고칩니다.

- 최저임금이 바뀌면 `calculators/weekly-holiday.html`의 기본 시급과 예시 표를 고칩니다.
- 세법(소득세법 제47조·제59조의2·제59조의3, 조세특례제한법 제126조의2·제95조의2)이 바뀌면 `assets/calc.js`의 `CALC.yearEndTax` 안 상수(카드 한도·공제율·자녀 공제액)를 고칩니다.

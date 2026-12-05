# 생활 계산기 (tools.hrhw-lv.com)

직장인·자영업자·세입자를 위한 무료 계산기 5종을 정적 HTML로 제공하는 사이트입니다.

## 구성
- `/` — 계산기 허브
- `/calculators/salary.html` — 연봉·월급 실수령액 (2026년 4대보험·근로소득세)
- `/calculators/severance.html` — 퇴직금 (근로기준법 1일 평균임금)
- `/calculators/loan.html` — 대출 이자 (원리금균등·원금균등·만기일시)
- `/calculators/vat-margin.html` — 부가세·마진율·간이과세
- `/calculators/rent-conversion.html` — 전월세 전환율·중개보수
- `/assets/style.css`, `/assets/calc.js` — 공용 스타일과 계산 도우미

## 운영 메모
- 호스팅: GitHub Pages (branch `main`, root), 커스텀 도메인 `tools.hrhw-lv.com`
- DNS: 가비아 `CNAME tools → hrhwabba.github.io.`
- 광고: Google AdSense `ca-pub-9571680296345219` (하단 단위 8635777028)
- 검색: `sitemap.xml`, `robots.txt`, IndexNow 키 `22a13526fe0d1ea4b21a565234eb85bd`
- Search Console: HTML 태그 `rdKUUbniwfz6T7Qu24JqPL7slPKa-SV8PjS1WD-lwNM`, 파일 `googlead3848d169fe2070.html`

## 요율 갱신 시
`calculators/salary.html`의 `RATE` 객체와 근로소득공제·세율·근로소득세액공제 함수,
`calculators/rent-conversion.html`의 `CAP`, `calculators/vat-margin.html`의 간이과세 부가가치율 표를 함께 고칩니다.

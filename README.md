# 생활 계산기 (tools.hrhw-lv.com)

직장인·자영업자·세입자를 위한 무료 계산기·진단기 41종을 정적 HTML로 제공하는 사이트입니다.

## 구성
- `/` — 계산기 허브
- `/calculators/salary.html` — 연봉·월급 실수령액 (2026년 4대보험·근로소득세)
- `/calculators/weekly-holiday.html` — 주휴수당 (2026년 최저시급 10,320원, 주 15시간 요건)
- `/calculators/year-end-tax.html` — 연말정산 환급액 (2026년 귀속, 카드·연금계좌·월세 공제)
- `/calculators/severance.html` — 퇴직금 (근로기준법 1일 평균임금)
- `/calculators/unemployment.html` — 실업급여·구직급여 (2026년 상한 68,100원·하한 66,048원, 소정급여일수)
- `/calculators/withholding-33.html` — 3.3% 원천징수·실수령액 (소득세 3%+지방소득세 0.3%, 소액부징수)
- `/calculators/simplified-vat.html` — 간이과세자 부가세 (업종 부가율 15~40%, 4,800만원 면제, 카드 1.3%)
- `/calculators/loan.html` — 대출 이자 (원리금균등·원금균등·만기일시)
- `/calculators/vat-margin.html` — 부가세·마진율·간이과세
- `/calculators/rent-conversion.html` — 전월세 전환율·중개보수
- `/calculators/live-commerce-refund-2026.html` — SNS·라방 환불 1분 진단기 (전자상거래법 제17조·제18조, 판매자 요청 문자 초안)
- `/calculators/privacy-leak-emergency-2026.html` — 개인정보 유출 응급처치 진단기 (여신거래·계좌개설 안심차단, 엠세이퍼, 30분 순서표)
- `/calculators/condensation-mold-notice-2026.html` — 결로·곰팡이 책임 판별·집주인 통지 문자 (민법 제623조·제634조)
- `/calculators/pt-gifticon-refund-2026.html` — PT 위약금 정산·만료 기프티콘 90% 환급 (체육시설법 제22조, 신유형 상품권 표준약관)
- `/calculators/leasehold-registration-order-2027.html` — 임차권등기명령 비용·7단계 (인지 2,000원, 송달료 5,640원×3회, 등록면허세 7,200원)
- `/calculators/lease-dispute-check-2027.html` — 월세 연체 해지·갱신거절·원상복구 판별 (주택 2기·상가 3기, 환산보증금 기준)
- `/calculators/policy-fund-fit-2027.html` — 소상공인 정책자금 자격 진단 (2027 상반기, 9개 자금·신용점수)
- `/calculators/card-refund-check-2026.html` — 카드 연회비 일할 환불·불공정 약관 판별 (공정위 2026-12-10 약관 30선)
- `/calculators/debt-relief-fit-2027.html` — 채무조정·새출발기금·소상공인 대환대출 자격 진단 (2027 Q1)
- `/calculators/flight-delay-claim-2026.html` — 항공 지연·결항 보상금·여행자보험 판별 (소비자분쟁해결기준·몬트리올·EU261)
- `/calculators/silson5-refinance-2027.html` — 실손 5세대 전환 손익·대환대출 손익분기 판독 (2027)
- `/calculators/academy-refund-edu-tax-2027.html` — 학원비·교습비 반환·교육비 세액공제 판별 (학원법 별표 4, 교육비 15%·300만, 카드 중복공제)
- `/calculators/commercial-keymoney-2027.html` — 상가 권리금 회수 6개월 타임라인·원상복구 감가 판독 (임대차보호법 제10조의4, 3년 시효)
- `/calculators/family-loan-gift-tax-2027.html` — 가족 간 차용증 적정이자 4.6%·무이자 한도·증여세 판별 (원천징수 27.5%, 혼인·출산 공제 1.5억)
- `/calculators/severance-irp-unemployment-2027.html` — 퇴직금 재계산(통상임금 vs 평균임금)·IRP 퇴직소득세·2027 구직급여 판별
- `/calculators/seller-tax-audit-2027.html` — 셀러 적격증빙 2%·접대비 3만원/20만원·해명안내문 손익·업무용승용차 한도 판독 (소득세법 §81의6, 국기법 §48②)
- `/calculators/traffic-industrial-claim-2027.html` — 교통사고 합의금·산재 휴업급여 유불리 판독 (자보 표준약관, 호프만 240, 산재급여 공제 순서)
- `/calculators/incorporation-salary-dividend-2027.html` — 1인 사업자 vs 법인전환 세후 실수령 판독 (대표 급여·배당 믹스, 배당가산 11%, 성실신고 20%, 업무용차 2027 한도)
- `/calculators/freelance-receivables-claim-2027.html` — 외주 용역 미수금 지급명령 인지대·지연손해금·독소조항 판독 (지연손해금 4종, 인지 1/10·전자 9/10, 위약벌·저작권 귀속)
- `/contact.html`, `/terms.html`, `/disclaimer.html`, `/privacy.html`, `/about.html` — 문의·약관·면책·개인정보·소개
- `/assets/og/` — 페이지별 1200×630 공유 이미지(og:image)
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

## 빌드
공통 부분(내비게이션·푸터·og:image·정책 페이지·sitemap)은 `work/build/tools_site.py`에서 만듭니다.

    python3 work/build/tools_site.py          # 정책 페이지·새 계산기·공통 영역 갱신
    python3 work/build/tools_site.py --patch  # 기존 페이지의 내비·푸터·og만 갱신

새 계산기 본문은 `work/build/tools_p_unemployment.py`, `tools_p_withholding.py`,
`tools_p_simplified_vat.py`에 있습니다. 요율이 바뀌면 각 파일의 상수와 표를 함께 고칩니다.

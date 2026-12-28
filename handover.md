# Water Systems Bench 인수인계

이 파일은 **현재 상태만** 적는다. 작업할 때마다 맨 아래 "작업 기록"에 한 항목을 추가하고, 위쪽 현재 상태를 실제와 맞게 고친다.
Codex가 2026-07-29 ~ 2026-12-01에 남긴 원본 기록은 손대지 않고 `docs/handover-history-codex.md`로 옮겼다. 과거 결정의 근거나 수치를 찾을 때만 본다.

## 고정 정보

- 도메인: https://watersystemsbench.com (GitHub Pages + Cloudflare, `CNAME`)
- 저장소: https://github.com/canghun13/watersystemsbench, 기본 브랜치 `main`
- 연락처: canghun13@naver.com
- GA4: `G-7FB08YPX7C` (모든 공개 페이지에 1회)
- 언어/대상: 영어, 전 세계
- 스택: 정적 HTML/CSS/바닐라 JS. 빌드 도구 없음, 의존성 없음 (Node 20+로 생성·검증만)

## 사용자가 정한 규칙 (반드시 지킨다)

1. **홈 하단 디렉토리 배지 영역은 수정·삭제·이동·리팩터링하지 않는다.** KittyLaunch, SellWithBoost, Twelve Tools, Findly, BoostDomainRating 5개. 사용자가 직접 등록·관리한다. `tools-qa/qa.mjs`가 마크업을 그대로 검사한다.
2. **주간 리뷰용 GSC·GA4·Bing 보고서(6개)는 사용자가 직접 준다.** 따로 물어보지 말고, 받은 파일만 읽기 전용으로 쓴다. 원본은 커밋하지 않는다.
3. **고칠 것이 있으면 묻지 말고 고친다.** 결과만 짧게 보고한다. (2026-12-23 사용자 지시)
4. **공격적 확장 전략을 유지한다.** 롱테일 키워드를 활용하고, 수익화 관점으로 우선순위를 정하고, 신규 전에 기존 페이지와 중복을 확인한다. 할 것이 정말 없으면 안 해도 되지만 전략 자체를 바꾸지 않는다. 색인은 사용자가 준 자료로만 판단한다. 대시보드·시각화 자료는 만들지 않는다. (2026-12-23 사용자 지시)
5. 작업이 끝날 때마다 이 파일을 갱신하고 `main`에 push한다.

## Codex가 쓰던 관행 (사용자 규칙으로 확인된 것은 아님)

필요하면 따르되 절대 규칙으로 취급하지 않는다: 공개 변경 전 `docs/`에 계약 문서 작성, 점수표(검색30/순위20/가치20/공백15/ROI15)와 Gate A–G, 자동화(예약 작업) 만들지 않기, QA 중 GA 요청 차단, 과거 QA 결과 JSON 덮어쓰지 않기.

## 현재 상태 (2026-12-28 기준)

- 공개 페이지 122개: 기본 7 (홈, Tools/Guides/Reference 목록, About, Contact, Privacy), 시스템 허브 10, 도구 63, 가이드 22, 레퍼런스 20
- 워크플로 10개: Pumps·Pressure·Pipe / Wells·Storage·Rainwater / Irrigation·Sprinkler / Water Treatment·Quality / Greywater Reuse / Vehicle Wash Reclaim / Metal Finishing Rinse Water / Monitoring Well Sampling / Water Laboratory QA / Rainfall Records
- 모든 페이지: 자기 자신을 가리키는 canonical, `index,follow`, 고유 title·description, JSON-LD, 빵부스러기. `robots.txt`는 전체 허용, `sitemap.xml` 122개 = 실제 페이지와 일치.
- 배포 제외 경계: `_config.yml`의 `exclude`로 `docs/`, `tools-qa/`, `handover.md`, `README.md`, `package*.json`은 사이트에 올라가지 않는다.

## 사이트 구조와 수정 방법

**HTML을 직접 고치지 않는다.** 모든 공개 HTML·`sitemap.xml`·`robots.txt`는 생성기 출력이다.

- 생성기: `tools-qa/generate-site.mjs` (+ `water-laboratory-content.mjs`, `rainfall-records-content.mjs`, `matrix-spike-batch-content.mjs`, `long-tail-content.mjs`, `pressure-storage-content.mjs`, `page-tables.mjs`)
  - 페이지 목록은 파일 끝의 `pages` 배열. 도구는 `toolData`, 가이드는 `guideData`, 레퍼런스는 `referenceData`.
  - 페이지를 고치면 그 페이지의 `dateModified`(도구는 `modified`, 레퍼런스는 `modified`)와 화면 표시용 `reviewed`도 같이 올린다. sitemap `lastmod`가 여기서 나온다.
  - title이 65자를 넘으면 `documentTitle()`이 " | Water Systems Bench"를 자동으로 뗀다.
- 계산 엔진: `assets/js/tools/*.js` (각 파일이 `compute...` 함수를 export, 화면 코드는 같은 파일 아래쪽). 공통: `assets/js/form-utils.js`, `assets/js/unit-conversions.js`.
- 도구 페이지 본문: "Inputs" 목록은 생성기의 `toolInputs()`가 폼에서 자동으로 만든다. "How to interpret the result"는 `tools-qa/tool-page-notes.mjs`에 도구별로 쓴다(없으면 생성이 실패한다). 수질 실험실·강우 도구는 각자의 content 파일에 있다. 엔진의 기준값이나 판정 문구를 바꾸면 이 설명도 같이 고친다.
- 도구 페이지의 기본 검토일은 생성기의 `toolReviewed`/`toolModified`다. 일부 페이지만 고쳤을 때는 `latest` 집합과 `reviewedOn`/`modifiedOn`이 그 페이지 날짜만 올린다. 다음에 또 일부만 고치면 여기에 날짜 단계를 하나 더 둔다.
- 페이지별 조회표는 `tools-qa/page-tables.mjs`에 slug로 넣는다(값은 코드로 계산). 관련 링크 추가는 `pressure-storage-content.mjs`의 `extraRelated`에 넣으면 중복 없이 붙는다.
- 단위가 시간당 값이면 라벨에 "per hour"를 쓴다. `rainfall` 단위 표시는 mm/in로만 나오기 때문이다.
- `404.html`도 생성기가 만든다. noindex이고 sitemap에 넣지 않는다.
- 페이지를 추가하면 개수를 같이 올린다: 생성기의 `pages.length`, `qa.mjs`, `publish-boundary-qa.mjs`, `navigation-qa.mjs`, `analytics-qa.mjs`, README, `llms.txt`(수동 파일).
- 결과 표는 반드시 `<div class="table-scroll" role="region" tabindex="0" ...>`로 감싸고, 해당 도구의 `.result-panel`에 `minWidth = "0"`을 준다. 안 그러면 모바일에서 페이지 전체가 가로로 넓어진다.

## 작업 순서

```bash
npm run generate            # 생성 후 git diff로 의도한 파일만 바뀌었는지 확인
npm run verify:calculations # 계산 검증 (현재 1078개)
npm run qa                  # 공개 경계·GA4·정적·내비게이션 (122페이지)
```

- 생성기를 손대지 않은 깨끗한 상태에서 `npm run generate`를 돌리면 diff가 0이어야 한다.
- 브라우저 확인: 저장소의 `npm run qa:browser`(`rainfall-records-browser-qa.mjs`, 112페이지×5폭)는 외부 배지 이미지를 불러와야 통과한다. Claude 작업 환경에서는 외부 사이트 접속이 막혀 이 러너가 홈 배지에서 실패한다. 대신 Playwright(Python)+`/usr/bin/google-chrome`로 122페이지를 390/1280px에서 열고, 63개 도구의 계산 버튼을 기본값으로 눌러 가로 넘침·오류를 확인한다.
- Claude 환경에서는 셸로 watersystemsbench.com에 접속할 수 없다. 라이브 확인은 클라우드 브라우저나 WebFetch, 배포 확인은 GitHub Actions 페이지(`pages-build-deployment`)로 한다.
- 커밋 → `git push origin main` → Actions 배포 성공 확인 → 라이브에서 바뀐 페이지 확인.

## 지켜볼 것

1. **자동 접속을 막거나 시간 초과가 난 출처 4곳**(NC State, RSC, YourHome, waterquality.gov.au)은 검색 결과나 저장본으로 문서가 있는 것을 확인하고 유지했다. `docs/external-links.md` 참고.
2. **공개 제외 URL의 503은 종결.** 2026-11-24에 Codex가 GitHub/Varnish 응답으로 관찰했고, 12-01 재점검과 2026-12-23 점검(5개 주소)에서는 모두 404였다. 공개 페이지에는 영향이 없다. 저장소에서 고칠 것은 없다.
3. **Cloudflare 설정 화면은 계정 로그인이 필요해 보지 못했다.** 밖에서 본 동작은 정상이다(2026-12-23): `http://www` 주소가 경로와 쿼리를 유지한 채 `https://watersystemsbench.com`으로 이동, `robots.txt`가 저장소 내용 그대로, 배포가 2분 안에 반영.
4. 비슷한 주제의 페이지(절감 계산기 3개, RO 계산기 3개, 저압 도구-가이드 2쌍)는 **합치지 않고 역할을 나눴다.** 입력 단위와 업종이 달라서다. 주간 보고서에서 같은 검색어에 두 페이지가 번갈아 나오면 그때 통합을 다시 검토한다.
5. `docs/`의 나머지 문서는 Codex 시절 기록이다. 현재 상태의 기준은 이 파일이다.

## 다음 주간 리뷰에서 볼 것

- **미색인 15개 + 미발견 1개가 다시 크롤링됐는지.** 12-28 자료에서 전부 마지막 크롤링이 7~11월, 즉 12-23 개편 **이전**이다. 12-28에 고유 계산표와 내부 링크를 넣었다. 새 크롤링 뒤에도 미색인이면 그때 통합·개편을 검토한다. 크롤링 전에는 다시 손대지 않는다.
  - pump-short-cycling-analyzer(11-15), vehicle-wash-reclaim-savings-calculator(11-15), ro-production-demand-planner(10-05), guides/complete-well-water-system-planning(09-27), reclaim-buffer-tank-simulator(08-11), greywater-supply-calculator(08-09), guides/read-water-test-report(08-01), sprinkler-low-pressure-troubleshooter(08-01), guides/measure-irrigation-flow-pressure(07-31), well-yield-demand-checker(07-31), pump-curve-duty-point-comparator(07-30), reference/hazen-williams-c-values(07-30), water-softener-sizing-calculator(07-30), irrigation-runtime-water-depth-planner(07-30), rainwater-tank-days-of-supply-simulator(07-29)
  - 발견됨·미크롤링: ro-recovery-reject-water-calculator
- 12-28 신규 4개(VFD 탱크, 부스터 압력용기, 저장탱크 크기표, HDPE 마찰손실표)의 색인·노출. 저장탱크 크기표와 storage-tank-sizing-planner, HDPE 표와 pipe-friction-loss-calculator가 같은 검색어에서 번갈아 나오는지.
- 12-23 신규는 이미 노출 시작: baffling factors 12회(평균 7.7위), drawdown chart 7회, casing volume 3회, HP-to-flow 2회. 순위가 유지되는지.
- GA4 직접 유입의 싱가포르 비중(381명 중 131명)은 사람이 아닐 가능성이 크다. 성과 판단은 검색 유입으로 한다.
- 다음 후보: 염소 투입 세부 롱테일(우물·탱크 부피별 표, GSC 305노출·평균 41위), HDPE 표의 미국 규격(IPS DR) 판, 부스터 펌프 대수 제어. 욕실 수별 압력탱크 단독 페이지는 경쟁이 많아 만들지 않고 압력탱크 계산기에 절을 넣었다.

## 작업 기록

### 2026-12-23 — Claude 인수 후 첫 정비

- 시작: `main` `c168eb0`(2026-12-01, Codex 마지막 커밋), 라이브와 동일 확인.
- **모바일 버그 수정**: Pump Operating Cost Comparator에서 390px로 계산하면 결과 표 때문에 페이지가 479px로 넓어지던 문제. 결과 표를 스크롤 영역으로 감싸고 결과 패널 최소폭을 0으로. 같은 구조였던 Pump Curve Comparator 결과 표도 같이 처리.
- **계산 수정**
  - 압력↔수두 환산: 표 머리글은 20 °C 기준인데 psi 행만 4 °C 값이었다. 1 psi = 0.7043 m / 2.311 ft, 10 psi = 7.04 m, 50 psi = 35.22 m 등으로 수정 (두 레퍼런스 페이지). 100 kPa = 33.52 ft로 반올림 정정.
  - NPSH 증기압: Magnus 근사(100 °C에서 +2.6% 오차) → IAPWS-IF97 포화압 식. `saturationPressureKPa()`를 `unit-conversions.js`에 추가, 검증 기대값 3개를 독립 계산값으로 교체.
- **얇은 레퍼런스 보강**: 유량·압력·부피 환산(영국 갤런, ft³, acre-foot, MPa, atm, 예제), 압력·수두(온도별 밀도표, 게이지 높이 예제, 흔한 실수), Hazen–Williams C(SI/US 식, C 민감도 표, 현장 시험으로 C 역산 예제), 배관 내경(1¼·2½·6 in 추가, 스케줄 차이 예제, 다른 재질 안내). 모든 예제 수치는 Python으로 따로 계산해 확인.
- **중복 정리**: Pumps 허브가 다른 클러스터 도구·가이드·레퍼런스까지 전부(카드 89개) 보여 Tools/Guides 목록 페이지와 겹치던 것을 자기 클러스터(도구 9, 가이드 3, 레퍼런스 5)만 보이게 바꾸고, 나머지 9개 허브로 가는 링크 문단으로 대체.
- **메타데이터**: 65자 넘는 title 17개에서 사이트명 꼬리 제거, 160자 넘는 description 3개 단축. About 페이지의 워크플로 목록을 6개 → 10개로 갱신.
- 날짜: 수정한 레퍼런스 4개, Pumps 허브, About의 lastmod를 2026-12-23으로.
- 확인: `generate` 재현, 계산 1021개, `qa` 112페이지 통과. 브라우저 224회 렌더(112×390/1280) + 도구 59개 계산 실행에서 가로 넘침·스크립트 오류 0.
- 기록 정리: 이 파일을 새로 쓰고 Codex 원본은 `docs/handover-history-codex.md`로 이동. README의 현재 상태 문단도 다시 씀.

### 2026-12-23 (2차) — 남은 항목 전부 처리

- **도구 설명 중복 제거**: 도구 51개가 "입력"과 "결과 해석"에 똑같은 문단을 쓰고 있었다. 입력 목록은 폼에서 자동 생성, 해석은 도구마다 실제 판정 기준에 맞춰 새로 작성. 수질 실험실 4개와 강우 4개도 공통 문단을 개별 내용으로 교체. 고유 문장 비율이 가장 낮은 페이지가 45% → 65%.
- **비슷한 페이지 구분**: 절감 계산기 3개와 RO 계산기 3개에 "어떤 도구를 쓸지" 안내와 상호 링크. 저압 도구와 가이드도 서로 역할을 명시.
- **가이드 5개 보강**: 저수압 진단, 스프링클러 저압, 저장 탱크, 세차 계량, 압력탱크에 판단표와 계산표 추가. 숫자는 따로 계산해 확인.
- **화면 수정**: 점적관수·강수율 계산기에서 선택한 모드에 필요한 칸만 표시(전에는 안 쓰는 칸이 비어 있어도 오류). 유량 시험의 반복 측정값이 미국 단위에서도 L/min로 나오던 것 수정. 강수율·침투율 라벨에 "per hour", 이미터 유량 라벨에 L/h 명시.
- **홈 화면 숫자**: 도구 55 / 가이드 21 / 레퍼런스 13으로 남아 있던 것을 실제 개수(59/22/14)로. 이제 자동 계산.
- **외부 링크**: 죽은 링크 2개 교체(SFPUC 그레이워터 매뉴얼 → Marin County 사본, DOE PSAT 매뉴얼 → DOE 펌프 시스템 소스북). 이전된 주소 2개 갱신(Hunter, Thermo Fisher).
- **404 페이지** 추가. 전에는 GitHub 기본 오류 화면이 나왔다.
- 붙어 있던 글자(`are1,2`, `gives96%` 등) 정리.
- 확인: 계산 검증 8개 스크립트, `qa` 112페이지, 390/1280px 렌더링과 도구 59개 계산, 모드 전환·초기화 동작.

### 2026-12-23 (3차) — 출처 6곳, 503, 도메인 동작

- USACE 매뉴얼 링크를 EPA EPANET 2.2 매뉴얼로, USGS 링크를 같은 문서의 usgs.gov 페이지로, RSC 논문을 DOI로 교체.
- **Hazen–Williams C값 표 수정**: 기존 표가 EPA 표와 달랐다(플라스틱 145–150 → 140–150, 강관 130–145 → 140–150, 시멘트 라이닝 140–150 → 콘크리트 라이닝 120–140). 출처가 없던 "오래된 관 80–130"은 빼고 현장 측정을 안내.
- 503과 도메인 동작 점검 결과는 위 "지켜볼 것"에 정리.

### 2026-12-23 (4차) — 주간 리뷰, 롱테일 확장 6페이지

- 자료: GSC 실적·색인, GA4(11-25~12-22), Bing 검색어 890개·페이지 70개.
- **근거와 결정** (Bing 검색어에 같은 의도가 반복된 것만 선택, 기존 112페이지와 중복 확인)
  - `/tools/pressure-tank-precharge-drawdown-calculator/`: "25/45 pre charge", "tank draw down calculator" 등. 일반 크기 계산기는 경쟁 사이트가 많아, 잘못 충전된 탱크(과충전 포함)를 점검하는 쪽으로 차별화.
  - `/tools/borehole-pump-hp-to-flow-calculator/`: "7.5 hp borehole pump discharge", "11.5 kw ... 210 metres" 등. 기존 플래너(유량→펌프)의 반대 방향. 효율 범위와 관정 산출량 한계를 함께 판정.
  - `/reference/pressure-tank-drawdown-chart/`, `/reference/well-casing-volume-chart/`, `/reference/water-test-report-abbreviations/`, `/reference/baffling-factors-contact-time/`.
- **보강**: 펌프 곡선 가이드(Bing 103노출 0클릭)에 "duty point 뜻 / 찾는 법 / 위치별 의미" 추가. 관련 기존 페이지 9곳에서 신규로 내부 링크. 허브 3개 갱신.
- 신규 내용은 `tools-qa/long-tail-content.mjs`, 검증은 `verify-long-tail.mjs`(32개). 표 숫자는 계산 함수에서 생성. Amtrol 공개 수치와 6% 이내로 일치.
- 확인: `qa` 118페이지, 계산 검증 9개 스크립트, 390/1280px 236회 렌더와 도구 61개 계산에서 문제 0.

### 2026-12-28 — 주간 리뷰, 신규 4페이지와 미색인 페이지 보강

- 자료: GSC 최근 28일(~12-26) 클릭 20 / 노출 2,432, 직전 28일 23 / 1,411. 미색인 "크롤링됨" 15개로 12-15 이후 변화 없음.
- 신규: `/tools/vfd-constant-pressure-tank-calculator/`, `/tools/booster-pump-pressure-vessel-calculator/`, `/reference/water-storage-tank-size-chart/`, `/reference/hdpe-pipe-friction-loss-chart/`. 기존 압력탱크 계산기는 VFD를 제외한다고 적혀 있어 겹치지 않는다.
- 차별점: VFD는 작은 누수에서 펌프가 다시 켜지는 간격, 부스터는 기존 용기로 생기는 시간당 기동 횟수를 거꾸로 계산, HDPE는 실제 내경 기준.
- 보강: 미색인 15개와 RO 회수율에 페이지별 표·설명, 압력탱크 계산기에 "펌프 유량만 알 때" 표, 여과 계산기에 직경별 역세 유량표.
- 내부 링크: 노출이 있는 페이지에서 신규·미색인 페이지로 연결(`extraRelated`).
- 홈: 첫 버튼을 압력탱크 계산으로 바꾸고 자주 쓰는 도구 6개 구역 추가. 배지 영역은 그대로.
- 검증: QA 4종, 계산 1078개(`verify-pressure-storage.mjs` 25개 추가), 122페이지 × 390/1280px 오류 0.

# Sodam's Project Archive

<p align="center"><img src="public/assets/branding/logo.png" width="300" alt="Sodam's Project Archive 로고" /></p>

Nintendo DS·DSi 에뮬레이터·커스텀 빌드와 GBA 한국어화 패치, AI 작업 도구의 배포 정보, 설치 방법, 호환성 주의사항과 SHA-256을 한곳에서 확인하는 정적 프로젝트 자료실입니다.

- 공개 사이트: <https://gimoxagros.github.io/project-portal/>
- 저장소: <https://github.com/GimoXagros/project-portal>
- 제작자: [GimoXagros](https://github.com/GimoXagros)

현재 등록 프로젝트는 GameYob Custom `v0.5.14`, GBARunner3 Custom 정식 `custom-v0.2.3`, NitroSwan Custom 정식 `v0.7.7-custom.r13`, 테일즈 오브 더 월드 나리키리 던전2 정식 `v1.2`, 테일즈 오브 더 월드 나리키리 던전3 정식 `v1.4`, AI Work Skills `v2026.12.14.1` 및 디지몬 테이머즈 배틀 스피릿 Ver. 1.5 GBA 팬 포팅판 정식 `v1.0.5` (미국판·유럽판 원본 지원)까지 일곱 개입니다. 기본 정보는 정적 JSON이 기준이며 프로젝트 정보와 웹 패처는 GitHub API에 의존하지 않습니다. GBARunner3와 NitroSwan의 기본 선택은 최신 정식판입니다. GBARunner3의 다운로드 목록에는 공개 중인 정식판 11개가 있으며, 배포가 끝난 후보판은 변경 이력에서 확인할 수 있습니다.

2026-10-30에 나리키리2·3의 최신 프리릴리즈와 기존 웹 패처 버전을 확인하고 갱신했습니다. 검증 범위는 [갱신 기록](QA_RELEASE_REFRESH_20261030.md)을 확인하세요. 2026-09-29에는 GBARunner3·NitroSwan을 갱신했습니다. 한글화 진행 현황은 사용자 요청으로 홈페이지에서 제거했습니다. 구현·진행 데이터·검사는 [백업 태그](https://github.com/GimoXagros/project-portal/tree/codex/backup-korean-progress-20260929)에 보존되어 있습니다. 복원할 때에는 해당 태그의 진행 현황 관련 변경만 선택적으로 적용하고 이후의 릴리스와 제보 기능 갱신을 유지해야 합니다.

## 기술 스택

- Vite 8 + React 19 + JSX
- JSON 기반 콘텐츠
- 반응형 CSS와 OS 설정 기반 라이트/다크 테마
- hash route 프로젝트 상세 주소 (`#/project/gameyob` 형식)
- GitHub Pages 및 공식 GitHub Actions 배포 구성

`vite.config.js`의 `base: './'` 설정으로 저장소 하위 경로에서 정적 자산을 상대 경로로 읽습니다.

## 제보 운영과 프로젝트 등록

제보 기능은 현재 GitHub Pages와 저장소를 유지합니다. 홈의 `#reports`에서 프로젝트를 선택하거나 각 상세 페이지의 제보 영역으로 이동할 수 있습니다. 웹 양식에서 제목·종류·버전·환경·내용·재현 순서·수정 의견을 작성하면 GitHub 이슈 작성 화면에 전달합니다. 실제 접수는 GitHub 로그인 후 최종 등록 시 이루어집니다. 긴 내용은 복사 후 직접 붙여 넣는 대안을 제공하며 비밀글·익명 등록은 제공하지 않습니다. 스크린샷과 후속 댓글은 GitHub에서 추가합니다.

`현황 불러오기`는 선택한 저장소의 공개 이슈 API를 읽으며 최근 업데이트된 최대 100개 항목에서 PR을 제외합니다. 더 오래된 기록이 있으면 부분 집계임을 표시합니다. 조회 실패를 0건으로 표시하지 않고 GitHub 원본 링크와 재시도를 제공합니다. 콘텐츠·릴리스·패처는 API 장애와 관계없이 정적 데이터로 제공됩니다. 브라우저에 토큰이나 인증 정보를 저장하지 않습니다.

GameYob·GBARunner3·NitroSwan도 Issues를 활성화하여 모든 프로젝트의 제보와 처리 현황이 각 프로젝트 저장소로 직접 연결됩니다. 웹페이지 자체 제보는 포털 저장소에 접수합니다. 향후 이슈를 사용할 수 없는 프로젝트는 `reportRepository`를 포털 저장소로 지정하는 대안을 지원하며 웹 양식의 프로젝트 식별 주석으로 현황을 구분합니다. 신규 프로젝트도 이슈 활성화 여부를 확인합니다.

관리자는 열린 이슈에 `confirmed`, `triaged`, `in-progress`, `status:confirmed`, `확인`, `확인됨`, `진행중` 등의 라벨로 확인 상태를 표시할 수 있습니다. GitHub의 완료 사유(`completed`)로 닫으면 해결, 기타 닫힘은 종료로 분류합니다. 응원·사용 후기도 공개 이슈로 받습니다. 제보 종류는 제목·본문에 기록하며 관리자 권한이 필요한 라벨·담당자를 URL로 지정하지 않습니다.

AI Work Skills의 버전별 변경 사항과 다운로드 파일은 프로젝트 상세 화면에서 확인할 수 있습니다.

### 프로젝트 등록·배포 규칙

- 한국어화 패치는 웹 패처로만 제공합니다. 패치 파일 다운로드 탭·링크는 추가하지 않습니다.
- 새 한글 패치 등록 시 검증된 BPS와 입력·패치·출력 SHA-256/크기를 `webPatcher.versions`에 함께 등록해야 합니다.
- 그 외 배포 프로젝트는 `downloadVersions`에 공개 정식판·프리릴리즈를 기록하고 공통 버전 선택 상자로 제공합니다. 기본 선택은 프로젝트의 현재 버전입니다.
- 던전2의 정식 주소는 `#/project/gba-narikiri2-kor`입니다. 이전 상세·업데이트 주소는 새 주소로 이동합니다.
- 자동 검사는 위 규칙 누락과 버전별 파일 정보 불일치를 거부합니다. 자세한 작업 규칙은 [AGENTS.md](AGENTS.md)를 따릅니다.

## 공개 릴리스 자동 반영

[Sync bilingual releases](https://github.com/GimoXagros/project-portal/actions/workflows/sync-releases.yml)는 매일 한국 시간 오전 6시 17분에 GitHub Actions에서 실행됩니다. 개인 PC나 번역 API 키가 필요 없습니다. 수동 실행 시 ‘Rebuild the current releases for testing without publishing’을 선택하면 현재 버전을 다시 구성하고 검사한 뒤 저장소 변경과 배포는 생략합니다.

- `npm run releases:scan`은 등록된 저장소의 전체 공개 목록과 포털을 대조합니다. 종료 코드 0은 차이 없음, 2는 차이 발견, 1은 조회 실패입니다. 초안은 제외하며, 변경이 없으면 새 커밋을 만들지 않습니다.
- `npm run releases:sync`는 빠진 버전의 공개 본문에서 주요 문장을 추립니다. 한국어와 영어가 함께 있으면 원문을 우선하고, 한쪽만 있으면 실행 환경 안에서 Argos 번역 패키지로 번역하고 표시를 붙입니다. 자동 번역은 고유명사와 기술 용어에 오류가 있을 수 있습니다. 원문은 각 항목의 GitHub 링크에서 확인하세요. 기존 글과 블로그 연결은 유지합니다.
- 로컬 재현 시 워크플로에 지정된 Python 3.12 패키지를 설치하고 `PORTAL_TRANSLATIONS`에 임시 디렉터리를 지정합니다. 번역 파일은 SHA-256 검증 후에만 사용합니다.
- ZIP·NDS 파일은 공식 URL과 실제 크기·SHA-256을 확인합니다. 소스만 공개된 버전은 기록만 추가하고 기본 다운로드는 유지합니다. 한글 패치와 디지몬 포팅은 BPS만 등록합니다. 원본 종류와 크기, 패치 명령·CRC, 결과 크기와 공식 결과 SHA-256을 대조합니다. 서버에 ROM을 보내지 않습니다. 실제 결과 ROM의 SHA-256은 사용자가 웹패처를 실행할 때 브라우저에서 검사합니다.
- `npm run check:publish`는 전체 목록과 번역, 테스트, 원격 파일, 코드, 빌드 및 1440px·390px Chrome 화면을 확인합니다. 검증에 실패하면 자동 커밋을 중단합니다. 기존 파일 삭제·교체, 새로운 원본이나 지원하지 않는 패키지 형식은 실행 기록을 확인한 뒤 검토해 주세요.
- 검증을 통과한 데이터와 BPS만 main에 커밋하고 Pages 배포를 요청합니다. 배포 워크플로가 다시 검사한 뒤 공개하며, 배포 후 `npm run test:pages -- --live`로 공개 사이트의 언어 전환과 버전 선택을 확인합니다.

## 로컬 실행과 검증

GitHub Actions는 Node.js 22를 사용합니다. 로컬에서도 Vite 8의 요구 조건에 맞는 Node.js 22.12 이상을 사용하세요.

```bash
npm ci
npm run dev
npm run lint
npm run validate:data
npm run verify:releases
npm test
npm run build
npm run preview
```

빌드 결과는 `dist/`에 생성됩니다. 설치 이후 `validate:data`, `test`, `lint`, `build`는 오프라인으로 실행할 수 있습니다.

- `npm run validate:data`: id, 실제 달력 날짜, 정식·프리릴리즈 채널과 최신 changelog의 버전·URL·날짜 일치, 릴리스 정책과 고정 사유, 고정 태그 다운로드 URL, 중복 파일명, 바이트 크기 형식, SHA-256, 이미지와 영상 참조를 정적으로 검사합니다.
- `npm run verify:releases`: **네트워크가 필요**합니다. GitHub `/releases/latest`로 최신 정식 릴리스를, 공개 릴리스 목록으로 최신 프리릴리즈를 조회해 날짜·URL·자산명·크기·digest를 비교합니다. 파일을 다운로드하거나 JSON을 자동 수정하지 않습니다.
- `npm run check`: 정적 검증 → test → 원격 검증 → lint → build 순서로 전체 검사합니다. 각 단계와 build는 한 번만 수행합니다.
- `npm test`: 날짜, 최신 릴리스 누락·고정 정책·정적 검증·원격 오류 처리, 실제 JSX의 빈 데이터 렌더링, reduced-motion 정적 규칙을 외부 API 호출 없이 테스트합니다.

나리키리2의 기본 웹 패치는 **v1.2 정식판 (8MiB)**, 나리키리3은 **v1.4 정식판 (16MiB)**입니다. 나리키리2 v1.1a부터 v1.1g까지의 수정은 [v1.2에 통합](https://github.com/GimoXagros/gba-narikiri2-kor/blob/main/docs/V12_PACKAGE.md#v11a)했습니다. 일곱 시험판은 업데이트 기록과 개발 노트만 남겼습니다. v1.1, v1.0과 v0.9부터 v0.9d까지는 계속 선택할 수 있습니다. 나리키리3은 v1.4·v1.3·v1.2와 시험판 v1.1a를 제공합니다. v1.4에 통합된 v1.3a~v1.3c는 변경 기록만 남겨 두었습니다.

[RomPatcher.js](https://github.com/marcrobledo/RomPatcher.js) v3.2.1의 BPS 모듈을 사용합니다. 최신 버전은 수정하지 않은 일본판 AN9J(2편)·B3TJ(3편) 원본에 직접 적용하며 구버전은 선택한 버전의 입력 조건을 따릅니다. 버전을 바꾸면 이전 입력과 결과를 폐기합니다. 원본은 서버로 전송하지 않고 브라우저 메모리에서만 처리하며 원본·내장 패치·결과의 크기와 SHA-256이 모두 일치해야 결과 저장 링크를 만듭니다. 출처·권리 고지는 [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md)에 보존합니다.

원격 검증은 선택적으로 `GITHUB_TOKEN`을 사용합니다. 토큰과 내부 전송 오류 원문은 로그에 출력하지 않습니다. 요청은 한 번에 하나씩, 요청·응답 본문 읽기를 포함해 15초 제한이며 네트워크/서버 오류는 최대 세 번 시도합니다. `RELEASE_NOT_FOUND`(404), `RATE_LIMIT`(호출 제한), `API_SERVER`(5xx), `TIMEOUT`, `NETWORK`, `INVALID_RESPONSE`, `API_ACCESS`를 데이터 불일치와 구분하고 실패 시 종료 코드 1을 반환합니다. GitHub가 digest를 제공하지 않으면 SHA 원격 비교 생략을 명시하며 로컬 형식은 계속 검사합니다. 장애나 호출 제한도 배포를 중단하므로 원인을 확인한 뒤 재실행하세요.

대표 배포의 `releasePolicy`는 `latest-stable`(생략 시 기본값), `latest-prerelease`, `pinned` 또는 `pinned-prerelease`입니다. 정식판과 별도로 시험판을 병행할 때는 선택적인 `prerelease` 객체에 프리릴리즈 정책을 사용합니다. 최신 정책에서 구성 태그가 실제 최신 채널 태그와 다르면 각각 `LATEST_RELEASE_DRIFT` 또는 `LATEST_PRERELEASE_DRIFT`로 실패합니다. draft는 항상 거부하고 정식·프리릴리즈 표식이 서로 바뀐 경우도 실패합니다. 의도적으로 이전 버전을 유지하는 `pinned` 계열 정책에는 비어 있지 않은 `pinReason`이 필요합니다. 검증기는 버전을 자동 선택하거나 데이터를 수정하지 않습니다.

홈 화면의 검색 목록과 최근 업데이트는 빌드할 때 `vite.config.js`가 프로젝트와 변경 이력 JSON에서 추려 냅니다. 상세 정보와 전체 변경 이력은 각 화면을 처음 열 때 불러옵니다. 웹 패처가 있는 프로젝트에서만 패처 화면을 불러오며, RomPatcher.js 엔진은 패치 적용 시 처음 실행합니다.

날짜는 API `published_at`의 YYYY-MM-DD 부분(UTC 기준)을 보존합니다. 화면에서 다시 시간대 변환하지 않습니다. Hero는 유효한 `lastUpdated`의 최댓값을 계산하고 타임라인도 날짜로 정렬하므로 프로젝트 배열 순서에 의존하지 않습니다. 나리키리2 v1.2의 공개일은 **2026-12-27**입니다.

## 폴더 구조

```text
project-portal/
├─ .github/workflows/deploy.yml
├─ assets-source/projects/       # 출처 보존용 원본 로고 PNG
├─ public/
│  ├─ assets/projects/           # 공개 로고 WebP / 사용자 제공 원본 PNG
│  └─ ...                        # 404, favicon, OG, robots, sitemap
├─ scripts/
│  ├─ validate-data.mjs         # 오프라인 정합성 검사
│  ├─ verify-releases.mjs       # 빌드 전 GitHub API 비교
│  ├─ release-utils.mjs         # 저장소/태그/자산 URL 검사
│  └─ tests/                   # 릴리스·빈 UI·날짜 회귀 테스트
├─ src/
│  ├─ components/
│  ├─ data/
│  │  ├─ site.json
│  │  ├─ projects.json
│  │  ├─ changelogs/
│  │  │  ├─ PROJECT_ID.json      # 프로젝트별 독립 업데이트 기록
│  │  │  └─ index.js             # Vite 정적 자동 로딩과 조회 함수
│  │  └─ faq.json
│  ├─ hooks/useReveal.js        # once IntersectionObserver
│  ├─ styles/motion.css        # 모션 토큰과 reduced-motion
│  └─ utils/                   # projectMeta.js, dates.js
├─ index.html
├─ package.json
└─ vite.config.js
```

## 콘텐츠 수정

- 사이트명, 부제, 제작자, GitHub와 공개 URL: `src/data/site.json`
- 프로젝트: `src/data/projects.json`
- 릴리스 타임라인: `src/data/changelogs/PROJECT_ID.json`
- FAQ: `src/data/faq.json`
- 정적 SEO: `index.html`, `public/robots.txt`, `public/sitemap.xml`

사이트 URL을 바꿀 때 `site.json`, 정적 SEO 세 파일, `public/404.html`의 홈 링크를 함께 변경한 뒤 `npm run validate:data`와 `npm run build`를 실행하세요. 404의 홈 링크는 잘못된 중첩 경로에서도 복귀할 수 있도록 공개 URL을 사용합니다. SEO 값은 JavaScript 실행 전 크롤러가 읽어야 하므로 정적 HTML에도 명시합니다.

## 새 프로젝트 추가

`src/data/projects.json` 배열에 객체 하나를 추가합니다. 아래는 다운로드가 있는 에뮬레이터의 구조 예시입니다. 예시 URL·파일 크기·해시·이미지는 실제 배포 정보로 바꿔야 합니다. 한국어 패치는 이 예시의 다운로드 항목 대신 `webPatcher.versions`를 사용합니다.

```json
{
  "id": "lowercase-safe-id",
  "demo": false,
  "title": "프로젝트명",
  "titleOriginal": "원제 또는 태그명",
  "subtitle": "한 줄 설명",
  "description": "검증된 프로젝트 소개",
  "type": "emulator",
  "platform": [
    "Nintendo DS"
  ],
  "status": "released",
  "version": "v1.0.0",
  "releasePolicy": "latest-stable",
  "releaseDate": "2026-09-01",
  "lastUpdated": "2026-09-01",
  "repository": "https://github.com/OWNER/REPOSITORY",
  "releaseUrl": "https://github.com/OWNER/REPOSITORY/releases/tag/v1.0.0",
  "issuesUrl": "https://github.com/OWNER/REPOSITORY/issues",
  "upstream": {
    "name": "UPSTREAM_OWNER/REPOSITORY",
    "url": "https://github.com/UPSTREAM_OWNER/REPOSITORY"
  },
  "coverImage": "",
  "coverTone": "ember",
  "branding": {
    "logo": "assets/projects/lowercase-safe-id/logo.webp",
    "logoAlt": "프로젝트명 로고",
    "width": 960,
    "height": 960,
    "accent": "#177a72",
    "accentSoft": "#d9efe6",
    "accentDark": "#76d2c7"
  },
  "screenshots": [],
  "features": [
    "확인된 특징"
  ],
  "scope": [
    "작업 범위"
  ],
  "requirements": [
    "필수 환경"
  ],
  "compatibility": [
    "검증된 범위와 제한"
  ],
  "installGuide": [
    "첫 번째 단계",
    "두 번째 단계"
  ],
  "notes": [
    "주의사항"
  ],
  "credits": [
    {
      "role": "원본 / Upstream",
      "name": "UPSTREAM_OWNER/REPOSITORY",
      "url": "https://github.com/UPSTREAM_OWNER/REPOSITORY"
    },
    {
      "role": "커스텀 저장소 및 추가 작업",
      "name": "OWNER/REPOSITORY",
      "url": "https://github.com/OWNER/REPOSITORY"
    }
  ],
  "license": "저장소 조건 확인",
  "tags": [
    "태그"
  ],
  "featured": false,
  "downloadEnabled": true,
  "downloads": [
    {
      "label": "배포 파일",
      "filename": "release.zip",
      "size": "123456 bytes",
      "url": "https://github.com/OWNER/REPOSITORY/releases/download/v1.0.0/release.zip",
      "sha256": "0000000000000000000000000000000000000000000000000000000000000000"
    }
  ],
  "downloadVersions": [
    {
      "version": "v1.0.0",
      "releaseDate": "2026-09-01",
      "releaseUrl": "https://github.com/OWNER/REPOSITORY/releases/tag/v1.0.0",
      "releasePolicy": "pinned",
      "pinReason": "사용자가 선택할 수 있는 공개 릴리스 기록",
      "downloads": [
        {
          "label": "배포 파일",
          "filename": "release.zip",
          "size": "123456 bytes",
          "url": "https://github.com/OWNER/REPOSITORY/releases/download/v1.0.0/release.zip",
          "sha256": "0000000000000000000000000000000000000000000000000000000000000000"
        }
      ]
    }
  ]
}
```

지원 `type`은 `korean-patch`, `emulator`, `port`, `tool`, `translation`, `utility`, `other`이며 이 사이트에서 `utility`는 “호환 계층”으로 표시합니다. 매일 06:17(한국 시간)에 실행되는 릴리스 동기화에서 GitHub 저장소와 공개 릴리스를 확인하고 프로젝트 상태(`status`)를 갱신합니다. 상태만 바뀌어도 검증 후 다시 배포합니다.

- GitHub가 보관 처리한 저장소는 보관됨(`archived`)으로 표시합니다.
- 공개 정식판이 하나라도 있으면 정식 배포(`released`)입니다. 더 최근에 시험판이 나와도 유지합니다.
- 공개 시험판만 있으면 시험 배포(`beta`), 공개 릴리스가 없으면 개발 중(`work-in-progress`)입니다. 초안은 제외합니다.

버전 선택기의 기본 버전과 개별 릴리스의 시험판 표시에는 기존 `releasePolicy`와 버전별 정보를 사용합니다. 기존 배포 파일이 사라진 경우에는 자동 배포를 중단하고 확인합니다.

프로젝트 배열을 비우면 빈 상태 안내가 표시됩니다. 프로젝트는 하나의 목록에 표시하며 `featured` 항목을 먼저 정렬하고 추천 표식을 붙입니다. 스크린샷, 해시, 설치 안내가 없으면 대응 블록도 렌더링하지 않습니다.

새 프로젝트는 다음 세 가지를 추가하면 됩니다.

1. `src/data/projects.json` 프로젝트 항목
2. `src/data/changelogs/PROJECT_ID.json`
3. `public/assets/projects/PROJECT_ID/` 로고 자산

## 릴리스 갱신 절차

1. 프로젝트의 `releasePolicy`를 확인합니다. `latest-stable`은 GitHub `/releases/latest`, `latest-prerelease`는 공개 릴리스 목록에서 가장 최근 프리릴리즈를 조회합니다. 현재 기록된 `/releases/tags/{tag}`도 대조하고 노트와 Assets, 검증 범위·알려진 문제를 확인합니다.
2. `version`, `releaseDate`, `lastUpdated`, `releaseUrl`을 갱신합니다.
3. 각 자산의 `filename`, 바이트 단위 `size`, 고정 태그 `url`, `sha256`을 갱신합니다. 다운로드 프로젝트는 `downloadVersions`, 한국어 패치는 `webPatcher.versions`에 이전 버전도 보존하고 `prerelease` 표식을 실제 공개 채널과 맞춥니다.
4. 릴리스 노트에서 확인되는 변경만 프로젝트 설명과 `src/data/changelogs/PROJECT_ID.json`에 반영합니다.
5. Upstream과 커스텀 저장소 Credits 링크가 여전히 구분되는지 확인합니다.
6. `npm run check`를 실행합니다(테스트 포함). `pinned` 정책은 실제 고정 사유가 있을 때만 사용합니다. 배포 전 데스크톱·모바일에서 탐색과 버전 선택을 확인하고 새 한국어 패치는 실제 입력으로 적용한 결과의 크기·SHA-256도 확인합니다.

여러 파일은 `downloads` 배열에 각각 추가하고 버전 선택은 `downloadVersions`로 구성합니다. 분할 파일은 다운로드 항목 아래 `parts` 배열로 표현할 수 있습니다. 한글 패치는 `webPatcher`만 제공하고 `sourceInstall: true`인 프로젝트는 저장소 설치로 안내합니다. 그 외 프로젝트에서 다운로드 URL이 없으면 배포 준비 상태로 표시합니다. URL을 추측해 만들지 않습니다.

Windows에서 SHA-256은 다음 명령으로 확인할 수 있습니다.

```powershell
Get-FileHash .\release.zip -Algorithm SHA256
```

## 로고와 이미지 추가

사용 권리를 확인한 이미지를 `public/images/projects/<id>/` 아래에 두고 `coverImage` 또는 `screenshots[].src`에 `images/projects/<id>/파일명.webp`처럼 기록합니다. 실제 파일이 없으면 검증이 실패합니다. 게임 이미지와 스크린샷을 임의로 수집하거나 프로젝트 자체 저작물로 표시하지 않습니다.

이번 나리키리 항목은 사용자가 직접 제출하고 사용을 요청한 PNG를 예외적으로 프로젝트 식별 이미지로 연결했습니다. 원본을 재인코딩·자르기·생성형 편집하지 않았습니다. 이는 공식 프로젝트 로고나 권리자의 승인을 뜻하지 않으며 별도 이용 허락·라이선스는 제출되지 않았습니다. 이미지는 도구의 MIT 라이선스 적용 대상이 아닙니다. 공개 이용에 관한 권리 확인 책임과 출처는 [ASSET_SOURCES.md](ASSET_SOURCES.md)에 분리해 기록합니다.

프로젝트 로고는 `public/assets/projects/<id>/logo.webp`에 두고 `branding.logo`로 연결합니다. 비율과 투명도를 유지하고 `logoAlt`, `width`, `height`를 반드시 기록합니다. 원본 출처와 최적화 결과는 [ASSET_SOURCES.md](ASSET_SOURCES.md)에 남깁니다. 외부 서버 장애·추적·GitHub 호출 제한과 Pages 하위 경로 문제를 피하기 위해 이미지 hotlink는 사용하지 않습니다. 모든 로컬 자산은 `assetUrl()`이 `import.meta.env.BASE_URL`을 붙여 해석합니다.

## 프로젝트별 업데이트 기록

지원 주소:

- `#/updates` — 프로젝트별 업데이트 기록 선택
- `#/updates/gameyob`
- `#/updates/gbarunner3`
- `#/updates/nitroswan`
- `#/updates/gba-narikiri2-kor`
- `#/updates/gba-narikiri3-kor`
- `#/updates/ai-work-skills`

각 JSON은 `projectId`, `displayName`, `entries`를 가지며 `entries`는 최신순입니다. 타임라인에는 다운로드 목록에서 빠진 과거 버전도 표시할 수 있습니다. `src/data/changelogs/index.js`가 `import.meta.glob`으로 정적 자동 로딩하고 `getProjectChangelog`, `getLatestProjectUpdate`, `getAllLatestUpdates`를 제공합니다. 업데이트 기록은 정적 JSON에서 읽으며 제보 현황만 사용자의 조회 요청 시 GitHub API를 사용합니다.

새 GameYob Custom 릴리스를 기록할 때는 `src/data/changelogs/gameyob.json`의 `entries` 맨 앞에 다음 형식으로 추가합니다.

```json
{
  "id": "gameyob-v0-6-0-ko",
  "version": "v0.6.0-ko",
  "date": "2026-09-15",
  "title": "GameYob Custom v0.6.0-ko",
  "summary": "릴리스 노트에서 확인한 한 줄 요약",
  "changes": ["확인된 변경 사항"],
  "releaseUrl": "https://github.com/OWNER/REPOSITORY/releases/tag/TAG",
  "status": "release"
}
```

추가 후 `npm run validate:data`와 `npm run build`를 실행합니다. 과거 버전이나 확인하지 않은 성능·호환성 변경을 추측해서 넣지 않습니다.

## Upstream Credits 원칙

커스텀 포크는 원본 프로젝트처럼 표현하지 않습니다. 상세 화면의 Credits와 다운로드 아래 외부 링크에서 “원본 / Upstream”과 “커스텀 저장소 및 추가 작업”을 분리합니다. 라이선스는 저장소와 개별 구성요소의 조건을 확인하며 확인되지 않은 단일 라이선스를 새로 선언하지 않습니다.

## Open Graph 제한

프로젝트 상세는 `#/project/<id>` hash route를 사용합니다. URL fragment는 HTTP 요청과 소셜 크롤러에 전달되지 않으므로 현재 Open Graph는 사이트 전체에 공통인 미리보기 한 장만 제공합니다. 프로젝트별 미리보기를 지원한다고 간주하면 안 됩니다. 프로젝트별 OG가 필요하면 향후 정적 상세 HTML 또는 프리렌더링 구조로 전환해야 합니다.

## 티스토리 개발 기록 자동 연결

1. 한국어 글은 티스토리 **개발 기록** 카테고리에 공개합니다. 제목에는 한글을 넣고, 본문에는 포털에 등록된 해당 버전의 GitHub 릴리스 주소(`releaseUrl`)를 링크합니다.
2. 영문판도 같은 카테고리에 공개하고 `en-of-한국어글번호` 태그를 하나 붙입니다. 예를 들어 한국어 글이 66번이면 영문판 태그는 `en-of-66`입니다. 영문판 글 번호는 자동으로 확인합니다.
3. GitHub Actions의 **Sync development notes**는 매주 월요일 오전 9시 23분(한국 시간)에 [티스토리 공개 RSS](https://gimoxagros.tistory.com/rss)를 확인합니다. 새 링크가 있으면 해당 버전의 변경 기록에 저장하고 Pages 검증과 배포를 실행합니다. 바로 확인하려면 Actions에서 **Run workflow**를 누릅니다.

티스토리 연결부터 응답을 모두 읽을 때까지 한 번에 최대 25초를 기다립니다. 연결 시간이 초과되거나 일시적인 서버 오류가 발생하면 최대 두 번 더 시도합니다. 끝내 RSS를 읽지 못하면 기존 링크를 그대로 두고 작업을 실패로 표시합니다.

홈과 업데이트 목록에는 각 최신 버전의 글만 표시합니다. 이전 글은 해당 버전의 기록에 남습니다. 번역이 아직 없으면 원문의 언어를 표시합니다. 원문이 RSS에서 빠진 뒤에도 포털에 연결돼 있다면 나중에 공개한 번역을 추가할 수 있습니다.

기존 링크를 덮어쓰지 않습니다. 여러 릴리스를 다룬 원문, 중복된 번역 태그 등 연결이 모호하거나 RSS에서 이미 빠진 미등록 글은 `src/data/changelogs/<프로젝트 ID>.json`의 해당 버전에 `devNoteUrl`과 `devNoteEnUrl`을 직접 지정할 수 있습니다. 로컬에서 `node scripts/sync-dev-notes.mjs`를 실행하면 배포 없이 변경 사항을 검토할 수 있습니다.

한 버전에 글이 여러 편이면 `src/data/relatedNotes.json`에서 해당 업데이트의 `id` 아래에 추가합니다. 프로젝트를 가로지르는 기록은 `general`, 포털 소개 글은 `portal`에 둡니다. `ko`와 `en`은 링크 제목입니다. 영문 본문이 없으면 영어 화면에 (Korean)을 표시하고, 나중에 번역 태그가 RSS에 나타나면 영문 주소를 자동으로 저장합니다.

## GitHub Pages 배포

저장소 생성과 GitHub Pages 공개 배포가 완료된 사이트입니다. `.github/workflows/deploy.yml`은 `main` push 또는 수동 `workflow_dispatch` 시 실행됩니다.

1. **Settings → Pages → Build and deployment → Source**가 **GitHub Actions**인지 확인합니다.
2. 작업 브랜치에서 변경을 검토하고 PR을 `main`에 병합합니다.
3. 워크플로가 `npm ci` → `validate:data` → `npm test` → `verify:releases` → `lint` → `build`를 수행합니다. 원격 검증에만 `${{ github.token }}`을 `GITHUB_TOKEN`으로 전달합니다.
4. 공식 Pages Actions로 `dist/`를 업로드하고 `github-pages` 환경에 배포합니다. `pages: write`, `id-token: write`, concurrency와 이전 실행 취소 설정을 유지합니다.

작업 브랜치 push만으로 공개 사이트가 바뀌지는 않습니다. 원격 검증에 실패한 경우 로그에서 데이터 불일치와 네트워크 오류를 구분하여 해결해야 합니다. 검사를 무조건 성공시키는 우회는 하지 않습니다. GitHub API는 **빌드 전 검증**과 사용자가 요청한 제보 현황 조회에 사용됩니다. 프로젝트 정보·업데이트·웹 패처의 기준은 번들에 포함된 정적 JSON입니다.

## 접근성과 가벼운 모션

`src/styles/motion.css`는 반응형 스타일 뒤에 불러옵니다. `--motion-fast`(160ms), `--motion-base`(420ms), `--motion-slow`(680ms)와 easing 토큰을 사용하며 새 애니메이션 라이브러리는 없습니다.

- `useReveal`은 IntersectionObserver 초기화 후에만 `motion-ready`를 부여합니다. 기본 콘텐츠는 보이며 **화면에 진입한 요소에만** 유한 애니메이션을 붙입니다. 한 번 등장한 DOM 노드는 다시 숨기지 않습니다. 카드 지연은 70ms씩 최대 350ms입니다. 필터로 새로 추가된 카드만 관찰하고 기존 페이지는 재실행하지 않습니다.
- Hero 텍스트·카드·통계는 60~70ms 간격으로 등장합니다. 데스크톱 포인터 환경에서만 ARCHIVE 카드가 10초 주기로 5px 움직이고 배경이 미세하게 이동합니다. 모바일 장식은 줄였습니다.
- 카드의 hover/focus-within, 테마 아이콘, 240ms hash 페이지 전환, native FAQ 답변에 짧은 효과를 적용합니다. FAQ 높이를 고정하지 않습니다.
- 헤더의 스크롤 진행은 passive listener와 requestAnimationFrame으로 CSS 변수만 갱신합니다. 스크롤마다 앱 상태를 갱신하지 않으며 이벤트·observer는 정리합니다.
- 모바일 메뉴는 닫힘 효과 중에도 `inert`로 포커스 진입을 막습니다. Escape, 바깥 클릭, 메뉴 선택, route 변경으로 닫히며 Escape는 메뉴 버튼으로 포커스를 돌려줍니다. 홈 scroll spy와 업데이트 route의 `aria-current`를 구분합니다.
- 검색 개수는 단일 `aria-live="polite"` 상태이고 필터는 `aria-pressed`를 제공합니다. 초기화 후 검색창 포커스를 유지합니다. skip link는 hash route를 바꾸지 않고 본문으로 이동합니다.
- OS 테마를 따르되 명시적으로 고른 테마만 저장합니다. HTML의 초기 테마 스크립트로 첫 화면 번쩍임을 줄입니다.

`prefers-reduced-motion: reduce`에서는 등장·반복·페이지 전환·메뉴·FAQ·테마 회전과 smooth scroll을 모두 제거합니다. observer가 없거나 오류가 나도 콘텐츠는 숨겨지지 않습니다. JavaScript 자체를 끈 경우 React 검색/상세 화면 대신 `noscript` 안내와 저장소 링크가 표시됩니다(서버 렌더링 사이트는 아닙니다).

상시 `will-change`, 높이/위치의 프레임 애니메이션, 큰 blur 애니메이션, 패럴랙스, WebGL, 자동 재생 영상은 사용하지 않습니다. 로고의 크기 예약과 비동기 디코딩·지연 로딩도 유지합니다.

## 공개 전 체크리스트

- [ ] 프로젝트명, 종류, 플랫폼, 상태, 최신 버전과 날짜
- [ ] 커스텀 저장소, Upstream, 고정 태그 Releases URL
- [ ] 다운로드 자산명, 실제 바이트 크기, HTTPS URL
- [ ] 각 배포 파일의 64자리 SHA-256
- [ ] 지원 기기, 런처, 실기 검증 범위와 제한
- [ ] 설치 방법과 필요한 합법적 사용자 준비물
- [ ] Upstream Credits와 라이선스 조건
- [ ] 사용 권리를 확인한 스크린샷과 alt
- [ ] ROM, BIOS, 저작권 게임 데이터, 펌웨어와 키가 배포에 포함되지 않았는지 확인

## 배포 원칙

이 포털은 원본 ROM, 게임 데이터, BIOS, 펌웨어, 암호화 키를 배포하지 않습니다. 사용자는 필요한 데이터를 합법적으로 직접 준비해야 하며 각 게임·플랫폼·상표의 권리는 해당 권리자에게 있습니다.

2026-09-13 갱신: 나리키리 던전2의 외부 링크를 `GimoXagros/gba-narikiri2-kor`로 이전했습니다. 정식 페이지 ID는 `gba-narikiri2-kor`로 변경했으며 기존 `narikiri2-save-compat` 주소는 새 주소로 이동합니다. 작업 중 공개된 v0.9d의 일본어 원본용 BPS를 웹 패처에 반영했습니다. 이전 테스트판과 공개 v0.9d의 결과 해시는 다르므로 공개 매니페스트를 기준으로 검증합니다. 나리키리 던전3은 공개 v1.1a 웹 패처와 적용 안내를 제공합니다. 두 프로젝트의 새 로고는 고정 커밋의 원본 파일을 그대로 사용합니다.

## 이전 콘텐츠 갱신 기록

다음은 당시 버전의 갱신 기록입니다. 현재 배포 버전과 적용 방법은 위의 최신 안내를 확인하세요.

2026-09-09 갱신은 v0.9c PC 도구 수정 공개 검증판을 반영합니다. PC 적용기의 안전한 파일 저장·manifest 검사와 검증 기록을 보완했으며 게임 ROM/BPS는 v0.9b와 동일해 재패치가 필요하지 않습니다.

2026-09-07 콘텐츠 갱신은 나리키리 프로젝트를 FFR BETA3(071102) 기반 **2차 한국어화 패치 v0.9b 공개 검증판**으로 전환하고 네 프로젝트의 GitHub Releases 이력을 최초 공개 지점부터 모두 연결합니다. v0.9b는 BETA3의 기존 EEPROM 저장 코드를 유지하므로 v0.5 저장 복구를 별도로 적용하지 않습니다. 원본 ROM과 생성 ROM은 배포하지 않으며 각 릴리스의 미검증 범위와 알려진 제한은 상세 화면에 함께 기록합니다. 이전 검증 근거는 [2026-09-05 갱신 기록](QA_RELEASE_REFRESH_20260905.md)과 [나리키리 등록 기록](QA_RELEASE_REFRESH_20260903.md)을 확인하세요.

디자인은 따뜻한 종이색과 차콜을 바탕으로 둥근 수집 카드, 인덱스 탭, 메모 라벨과 점선 기록장을 조합한 “작은 레트로 게임 작업실 + 수집 노트” 콘셉트입니다.

## 블로그 통합 검색

포털과 티스토리는 같은 검색 목록을 사용합니다. ‘블로그’에서 모든 공개 글을 찾거나 언어와 추천 여부로 좁힐 수 있습니다. 제목, 분류, 태그, 연결된 프로젝트 이름은 브라우저 안에서 검색합니다. 본문은 하단의 티스토리 검색 링크에서 찾을 수 있습니다.

GitHub Actions의 **Sync public blog search**가 매시 13분과 43분에 공개 목록의 모든 페이지를 확인합니다. 목록이 불완전하거나 수집 중 페이지가 바뀌면 기존 파일을 유지합니다. 변경된 경우에만 `src/data/blogPosts.json`을 갱신하고 Pages 배포를 요청합니다. 예약 실행과 배포 시간에 따라 반영이 늦어질 수 있습니다. 필요하면 같은 워크플로의 Run workflow로 바로 확인할 수 있습니다.

로컬에서는 `python -B -m unittest discover -s scripts/tests -p "test_blog_search.py"`로 수집기를 검사하고 `python scripts/sync_blog_search.py`로 공개 목록을 갱신합니다. 추천 글 편집은 기존 `src/data/reading.json`에서 계속 관리합니다.

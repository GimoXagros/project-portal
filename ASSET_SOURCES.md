# 프로젝트 로고 출처

## 아카이브 브랜드 자산 (2026-09-19)

- 사용자가 직접 제공한 `logo.png`, `ICO.png`, `ICO_64x64.png`, `ICO.ico`, `ICO_rev.1.png`, `ICO_rev.1.ico` 원본 6종을 `public/assets/branding/`에 수정 없이 보관합니다.
- `logo.png`: 홈 대표 로고, 저장소 README, 소셜 공유 이미지.
- `ICO_rev.1.png` (256×256): 헤더·푸터 아이콘, PNG 파비콘 및 터치 아이콘. `ICO_rev.1.ico`: 브라우저 ICO 파비콘.
- 기존 `ICO.png`, `ICO_64x64.png`, `ICO.ico`는 비교·재사용 가능한 원본으로 보관하지만, 현재 사이트에는 사용하지 않습니다.
- 제공 자산을 프로젝트·블로그에 사용하는 사용자 요청에 따라 반영했습니다. 별도 재배포 라이선스는 부여하거나 추정하지 않습니다.

사이트는 외부 이미지 hotlink를 사용하지 않습니다. 기존 세 프로젝트 원본은 출처 보존용으로 `assets-source/`에 저장하고, 공개 화면에서는 투명도를 유지한 lossless WebP 파생 파일을 사용합니다. 사용자 제공 나리키리 식별 이미지는 아래와 같이 원본 PNG를 그대로 사용합니다.

## GameYob

- 원본 저장소: <https://github.com/GimoXagros/GameYob>
- 브랜치: `master`
- 원본 파일: `logo.png`
- 확인 commit SHA: `ab334e79999fd4010dfad173793f05bdd7fe86bb`
- 원본 blob SHA: `1bc2690f744678480fb6168d60af9cdf9af3ed59`
- 출처 보존 파일: `assets-source/projects/gameyob/logo.png`
- 사이트 표시 파일: `public/assets/projects/gameyob/logo.webp`
- 최적화: RGBA PNG 1254×1254, 1,695,314 bytes → lossless RGBA WebP 960×960, 551,722 bytes
- Credits: 원본/Upstream `Stewmath/GameYob`, 커스텀 저장소 및 추가 작업 `GimoXagros/GameYob`
- 라이선스: 원본 저장소의 고지 확인

## GBARunner3

- 원본 저장소: <https://github.com/GimoXagros/GBARunner3>
- 브랜치: `develop`
- 원본 파일: `logo.png`
- 확인 commit SHA: `853179ffc5b9c669aa4f70ba2f207a7302905fb3`
- 원본 blob SHA: `cb100954c638eeacda2aaf21f2c26326d91defa0`
- 출처 보존 파일: `assets-source/projects/gbarunner3/logo.png`
- 사이트 표시 파일: `public/assets/projects/gbarunner3/logo.webp`
- 최적화: RGBA PNG 1254×1254, 1,471,685 bytes → lossless RGBA WebP 960×960, 552,076 bytes
- Credits: 원본/Upstream `Gericom/GBARunner3`, 커스텀 저장소 및 추가 작업 `GimoXagros/GBARunner3`
- 라이선스: 원본 저장소의 고지 확인

## NitroSwan

- 원본 저장소: <https://github.com/GimoXagros/NitroSwan>
- 브랜치: `main`
- 원본 파일: `logo.png`
- 확인 commit SHA: `d19a87b3bb0303efa2b907d75e77e977eaabed77`
- 원본 blob SHA: `ab59e8602b0ca2aed9e6f757eea816dfebabe120`
- 출처 보존 파일: `assets-source/projects/nitroswan/logo.png`
- 사이트 표시 파일: `public/assets/projects/nitroswan/logo.webp`
- 최적화: RGBA PNG 512×512, 38,554 bytes → lossless RGBA WebP 512×512, 16,326 bytes
- Credits: 원본/Upstream `FluBBaOfWard/NitroSwan`, 커스텀 저장소 및 추가 작업 `GimoXagros/NitroSwan`
- 라이선스: 원본 저장소의 고지 확인

## 나리키리 던전 2 저장 호환 복구

- 이미지 성격: 사용자가 카드·상세 페이지의 로고 겸 식별 이미지로 지정한 그림
- 공개 경로: `public/assets/projects/narikiri2-save-compat/logo.png`
- 제출 정보: 2026-09-06, 사용자 제공 파일 `logo.png` (별도 원격 출처 URL·공개 이용 라이선스 미제출)
- 형식·크기: PNG, 1254×1254, 1,983,722 bytes
- SHA-256: `34044684d6dd3fd8dea0418964be3992787679237293f8180090bb32763288a3`
- 처리: 사용자가 현재 제공한 원본 바이트를 그대로 복사. 자르기·리사이즈·재인코딩·생성형 편집 없음.
- 대체 텍스트: 사용자 제공 『테일즈 오브 더 월드: 나리키리 던전 2』 프로젝트 식별 이미지
- 라이선스 경계: 복구 도구의 MIT 라이선스는 이 이미지에 적용되지 않습니다.
- 공식 관계: 원 게임 권리자의 승인·제휴 또는 공식 프로젝트임을 의미하지 않습니다. 이미지에 포함된 원 게임 저작물·상표의 권리는 해당 권리자에게 있습니다.

## 갱신 원칙

로고를 교체할 때는 지정 브랜치의 파일과 commit/blob SHA를 다시 확인합니다. 원본은 파괴적으로 수정하지 않으며, 공개 파생 파일도 비율·투명도·색상을 유지합니다. `projects.json`의 `branding.logo`, 크기와 대체 텍스트를 함께 갱신한 뒤 `npm run validate:data`와 `npm run build`를 실행합니다.

## 2026-09-13 나리키리 로고 갱신

두 저장소의 logo.png 원본을 변형 없이 사용합니다. 과거 파일은 이력으로 보존하며 새 파일명으로 캐시를 구분합니다.

- 던전2 출처: https://github.com/GimoXagros/gba-narikiri2-kor/blob/bcbb558f434d917526438e4643387354151d7faa/logo.png
- 던전2 blob: `1d7b894450eef253625eb3ae9d0c93473649b81b`
- 표시: `public/assets/projects/narikiri2-save-compat/logo-20260913.png` · 1254×1254 · 1897543 bytes
- SHA-256: `a6d33ce289482f8c5adbb3afc1672a34c1a4a3cfbb30a437c8d864ad7cd1cf0f`
- 던전3 출처: https://github.com/GimoXagros/gba-narikiri3-kor/blob/a7f8c69abf40f4a87fa4ee05edf05d93b7ba319a/logo.png
- 던전3 blob: `f45f4ed3a6b88bd709ab2ce97de8732505831646`
- 표시: `public/assets/projects/gba-narikiri3-kor/logo-20260913.png` · 1254×1254 · 1992674 bytes
- SHA-256: `925a32f439347150a5f1633849ee7daeb44cbc5e3abcbb61a2fd9dbe6aeee1ae`
- Xagros 제공 식별 이미지이며 원 게임·원본 도안 권리는 각 권리자에게 있습니다. 도구의 MIT 라이선스는 이미지에 적용되지 않습니다.

## AI Work Skills

- 원본: https://github.com/GimoXagros/ai-work-skills/blob/v2026.09.14.2/logo.png
- 확인 태그: `v2026.09.14.2`
- 원본 blob SHA: `27233433e2d10709226833628453bca0fa99fd4d`
- 표시 파일: `public/assets/projects/ai-work-skills/logo.png` (원본 PNG, 1254×1254, 1,739,479 bytes)
- 출처: GimoXagros/ai-work-skills. 로고를 프로젝트 식별 목적으로 사용하며 저장소 고지를 따릅니다.

## 디지몬 테이머즈 배틀 스피릿 Ver. 1.5

표지와 스크린샷 세 장은 [팬 포팅 저장소의 공개 README](https://github.com/GimoXagros/gba-dbs1.5-porting/tree/86e3aeec94149f0efba5a13e487e294d5f47e4c2)에서 가져왔습니다. 원작 게임과 캐릭터의 권리는 각 권리자에게 있습니다.

D-ARK 대전 결과, 열차 스테이지, 우승 시상대 화면은 [v1.0.4의 공식 스크린샷](https://github.com/GimoXagros/gba-dbs1.5-porting/tree/v1.0.4/docs/screenshots)에서 가져왔습니다.

v1.0.5 언어 비교 화면은 미국판·유럽판 패치가 공통으로 생성하는 게임에서 캡처했습니다. [v1.0.5 배포 기록](https://github.com/GimoXagros/gba-dbs1.5-porting/releases/tag/v1.0.5)

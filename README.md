# zohijin-k.github.io

[조이진의 포트폴리오](https://zohijin-k.github.io/) · [국문 CV](files/cv-ko.pdf) · [English CV](files/cv-en.pdf)

## 대표 프로젝트

| 사례 | 구현과 검증 |
| --- | --- |
| [전북 청년정책 신청·심사](https://zohijin-k.github.io/#docai) | [판독이 불확실한 값의 처리와 독립 합성 평가](https://github.com/zohijin-k/26-2-capstone/blob/main/handoff/28-document-cause-quality-and-independent-evaluation.md) |
| [MAPI](https://zohijin-k.github.io/#mapi) | [수동·예약 점검의 중복 요청 제어](https://github.com/zohijin-k/MAPI/pull/3) |
| [EAAI](https://zohijin-k.github.io/#eaai) | [품목명과 입력 업종이 충돌하는 사례](https://github.com/zohijin-k/EAAI/pull/11) |

## 로컬 실행과 폴더 구성

빌드 없이 `index.html`을 브라우저에서 엽니다. GitHub Pages는 저장소 루트의 경로를 사용합니다.

- `index.html`은 홈, 프로필, 프로젝트 목록, 연락처의 HTML과 파일 로드 순서를 담습니다.
- `projects/catalog.js`에서 노출 순서를 정합니다. 각 프로젝트의 제목, 역할, 근거 링크, 상세 설명은 `projects/<ID>.js`에 있습니다. 비노출 자료는 `archive.js`에 보관하고 페이지에서 불러오지 않습니다.
- `scripts/`에는 목록, 상세, 이미지 확대, 화면 전환, 표지와 홈 슬라이드 코드가 있습니다. 루트의 `contact-glass.js`는 연락처 창의 유리 굴절을, `scripts/glass-buttons.js`는 떠 있는 버튼의 굴절을 담당합니다.
- `styles/`에는 공통 스타일, 프로젝트, 메뉴·프로필, 홈·연락처 스타일이 있습니다.
- `img/`와 `img/thumbs/`에는 원본과 축소 이미지를, `fonts/`에는 글꼴과 라이선스를 둡니다. CV와 예시 보고서는 `files/`에 있습니다.

## 변경 확인

`node .github/tests/content.mjs`로 스크립트 문법, 상세 이미지, 프로젝트별 저장소 링크와 CV 경로를 검사합니다. 브라우저 검사는 Playwright와 Chrome을 사용합니다. `PLAYWRIGHT_MODULE`에 Playwright의 `index.mjs` 절대 경로를 지정하고 `node .github/tests/pages.mjs`를 실행합니다. CI에서도 두 검사를 실행합니다.

### 콘텐츠 수정 시

- 카드 이미지에 작은 버전을 추가하려면 `img/thumbs/원본이름-너비.webp`로 저장하고 `scripts/list.js`의 `THUMB_WIDTHS`에 너비를 등록합니다. 등록하지 않은 카드는 원본을 표시합니다.
- 상세 갤러리 이미지의 가로·세로 픽셀 수를 `scripts/detail.js`의 `GALLERY_SIZES`에 적으면 로딩 중에도 이미지 자리가 유지됩니다.
- 글꼴은 현재 페이지의 문자와 기본 영문·숫자·기호만 포함합니다. 새 문자는 기기의 기본 글꼴로 표시될 수 있습니다. 글꼴을 갱신할 때는 [Noto Sans KR](https://github.com/google/fonts/tree/main/ofl/notosanskr)과 [JetBrains Mono](https://github.com/google/fonts/tree/main/ofl/jetbrainsmono)의 가변 글꼴 원본에서 FontTools로 문자를 추출하고 WOFF2로 저장합니다.

### 텍스트 버전 갱신

사이트 화면은 자바스크립트로 그리므로, 자바스크립트를 실행하지 않는 AI 에이전트와 크롤러가 읽을 텍스트를 따로 제공합니다. `projects/`나 프로필을 고친 뒤 `node build-text.mjs`를 실행하면 [`llms.txt`](llms.txt), `text/<ID>.txt`, `index.html`의 `noscript` 목록과 구조화 데이터(JSON-LD)가 함께 바뀝니다. CI는 텍스트가 화면과 다르거나 빠진 문장이 있으면 실패합니다.

### 국문·영문 CV 갱신

`build.py`의 국문·영문 내용을 수정한 뒤 Python 3.10 이상 가상환경에서 실행합니다. 루트의 기존 PDF 주소도 유지하도록 각 파일에 하드 링크를 만듭니다. Git으로 새로 내려받으면 두 경로가 별도 파일로 저장되므로 갱신할 때 아래 반복문도 실행합니다.

```sh
python3 -m pip install playwright fonttools brotli
python3 -m playwright install chromium
python3 build.py files
for pdf in files/cv-ko.pdf files/cv-en.pdf; do
  name=${pdf##*/}
  [ "$pdf" -ef "$name" ] || ln -f "$pdf" "$name"
done
```

설치된 Chrome을 쓰려면 Chromium 설치를 생략하고 `python3 build.py files --channel chrome`으로 생성합니다. 배포 전에는 각 PDF가 A4 두 쪽에 맞는지, 프로젝트와 저장소 링크가 열리는지 확인합니다.

<sub>Cat icon: [Twemoji](https://github.com/jdecked/twemoji) (CC-BY 4.0)</sub>

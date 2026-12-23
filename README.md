# zohijin-k.github.io

조이진 포트폴리오 사이트. 빌드 없이 GitHub Pages로 배포되는 정적 사이트입니다.

- `index.html` 페이지 전체 (홈, 소개, 프로젝트, 연락처, 상세 페이지)
- `img/` 홈 사진과 프로젝트 스크린샷 원본, 최적화한 AVIF 및 WebP 파일
- `img/thumbs/` 홈 및 프로젝트 목록용 작은 이미지
- `fonts/` Noto Sans KR 및 JetBrains Mono의 WOFF2 파일과 각 글꼴의 라이선스
- `files/` CV PDF (국문, 영문)

배포할 때는 `index.html`과 `img/`, `fonts/`, `files/`를 같은 경로에 둡니다.

### 콘텐츠 수정 시

- 카드 이미지에 작은 버전을 추가하려면 `img/thumbs/원본이름-너비.webp`로 저장하고 `index.html`의 `THUMB_WIDTHS`에 너비를 등록합니다. 등록하지 않은 카드는 원본을 표시합니다.
- 상세 갤러리 이미지의 가로·세로 픽셀 수를 `GALLERY_SIZES`에 적으면 로딩 중에도 이미지 자리가 유지됩니다.
- 글꼴은 현재 페이지의 문자와 기본 영문·숫자·기호만 포함합니다. 새 문자는 기기의 기본 글꼴로 표시될 수 있습니다. 글꼴을 갱신할 때는 [Noto Sans KR](https://github.com/google/fonts/tree/main/ofl/notosanskr)과 [JetBrains Mono](https://github.com/google/fonts/tree/main/ofl/jetbrainsmono)의 가변 글꼴 원본에서 FontTools로 문자를 추출하고 WOFF2로 저장합니다.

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

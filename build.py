"""Render both two-page CVs from the same HTML layout using Python Playwright."""
import argparse
from html import escape
from pathlib import Path
from tempfile import TemporaryDirectory

from fontTools.ttLib import TTFont
from fontTools.varLib.instancer import instantiateVariableFont
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parent
SITE = "https://zohijin-k.github.io/"
GITHUB = "https://github.com/zohijin-k"
EMAIL = "se1106@jbnu.ac.kr"

# Website route, repository, stack. Keep the routes in sync with index.html.
PROJECTS = {
    "docai": ("26-2-capstone", "Python · FastAPI · PP-OCRv5 · ONNX Runtime · PyMuPDF · React"),
    "mapi": ("MAPI", "Java 21 · Spring Boot · PostgreSQL · Testcontainers · Docker Compose"),
    "eaai": ("EAAI", "Python · FastAPI · React · TypeScript · OpenRouter"),
    "stepnav": ("StepNav", "Python · Node.js · JavaScript · Playwright"),
    "tripick": ("tripick", "React Native · NestJS · PostgreSQL · Prisma · TourAPI"),
}

KO = dict(
    name='조이진',
    role='백엔드 · AI 서비스 개발자',
    location='전주, 대한민국',
    summary='전북특별자치도와 협력해 두 청년지원사업의 신청·심사 시스템을 구축했습니다. 심사 담당자가 OCR 판독값을 원본과 대조하는 화면을 설계하고, 개인 프로젝트로 웹과 API를 따로 점검하는 도구를 만들었습니다.',
    education=['전북대학교', '컴퓨터인공지능학부', '2024년 입학', '2028년 8월 졸업 예정'],
    sections=['연락처', '학력', '핵심 기술', '주요 프로젝트', '주요 수상', '프로젝트 링크', '기타 프로젝트'],
    skills=['백엔드', '데이터베이스', '문서 처리', 'AI 서비스', '테스트 · 배포', '웹 · 모바일'],
    projects={
        "docai": (
            '전북 청년정책 신청·심사 시스템', '팀 프로젝트 · OCR 엔진 개발 및 시스템 통합 주도', '2026.08 – 2026.12',
            '실제 서류 148건 검증, 잘못된 자동 통과 0건',
            '서류를 직접 채점해 시스템 판정과 대조했습니다. 표본에는 담당자 검토로 넘긴 사례도 포함했습니다.', [
                'PP-OCRv5로 신청 서류를 읽고 사업별 심사 기준과 연결했습니다. PDF 화면과 텍스트가 다르면 해당 값을 자동 채점에서 제외했습니다.',
                '근거가 명확할 때만 부적합으로 분류했습니다. 판독이 불확실하면 심사를 보류하고 담당자가 신청서와 증빙 원본을 한 화면에서 대조하도록 했습니다.',
                '보완 서류를 제출하면 변경된 파일만 다시 읽고, 서류 검증 결과와 재심사 결과를 한 트랜잭션에 저장했습니다.',
            ]),
        "mapi": (
            'MAPI · 웹 및 API 모니터링', '개인 프로젝트 · 설계, 개발 및 로컬 운영', '2026',
            'API 지연 발견 · 웹 369ms, 상태 API 3,117ms',
            'EAAI의 웹과 상태 API가 모두 HTTP 200을 반환했을 때 두 경로의 응답 시간을 따로 측정했습니다.', [
                '웹과 API 경로 23개 중 17개를 자동 점검하고 HTTP 상태, 응답 시간, 본문 검사 결과에 따라 다음 조치를 안내했습니다.',
                '수동 요청과 예약 실행에 공통 호출 한도를 적용했습니다. PostgreSQL에 실행 권한과 만료 시각을 기록해 중복 실행을 막고 외부 API 호출 전에 잠금을 해제했습니다.',
                'GitHub Actions에서 Testcontainers로 PostgreSQL 통합 테스트를 실행해 동시 실행, 호출 한도, 재시도 정책을 검증했습니다.',
            ]),
        "eaai": (
            'EAAI · 수출 후보국 분석', '개인 프로젝트 · 설계 및 개발', '2026',
            '모의 장애에서 분석당 외부 호출 119회에서 3회로 감소',
            'HTTP 500 오류가 발생한 페이지에서 조회를 멈추고 재시도를 제한했습니다.', [
                '분석마다 K-SURE 자료를 고정해 캐시가 갱신돼도 모든 국가에 같은 시점의 위험 등급을 적용했습니다.',
                '화면과 PDF에 국가별 출처를 표시하고, LLM이 근거 없는 숫자나 후보 밖 국가를 제시하면 해당 문구를 교체했습니다.',
            ]),
        "stepnav": (
            'StepNav · 전국 복지·청년정책 탐색', '개인 프로젝트 · 기획 및 개발', '2026',
            '공공 API 4곳의 정책을 검색 항목 16,983건으로 정리',
            '공개 대상 17,491건 중 같은 사업 508쌍을 묶고 지역이나 기간이 다른 사업은 구분했습니다.', [
                '원자료 20,162건의 날짜와 기관명을 표준화하고 원문을 추적할 수 있도록 출처와 정책 번호를 함께 저장했습니다.',
                '지역과 필요한 지원을 고르면 대상, 기간, 제출 서류, 신청 방법을 차례로 확인할 수 있게 했습니다.',
            ]),
        "tripick": (
            'TRIPICK · 전주 여행 코스 추천', '팀 프로젝트 · 앱, 웹, 백엔드 개발 및 출시 담당', '2026',
            'Android 앱을 원스토어에 출시',
            '앱과 웹, 백엔드를 개발하고 팀원이 구현한 GPS 방문 판정을 리뷰에 반영했습니다.', [
                '방문 비율에 따라 리뷰에 가중치를 주고 체험 기록과 코스 제작자의 리뷰는 평점에서 제외했습니다.',
                'TourAPI 요청에 법정동 코드를 적용해 두 곳만 조회되던 문제를 해결하고 전주 관광지와 문화시설 125곳을 확인했습니다.',
            ]),
    },
    awards=[
        ('전북특별자치도지사 표창', '전북청년 함께 두배적금 사업 신청 프로그램 개발'),
        ('최우수상 · 채움', '오픈소스 SW 아이디어 해커톤 캠프', '전북대학교 AI대학장상'),
        ('우수상 · EAAI', '산업통상부 공공데이터 활용 아이디어 공모전', '한국무역보험공사 사장상'),
        ('장려상 · 전북 청년정책', 'SW캡스톤디자인 경진대회'),
    ],
    other=[
        ('Aquadex', '등록 응답이 끊긴 뒤 재시도해도 표본이 중복 저장되지 않도록 하고 수정한 내용을 확인할 수 있게 했습니다.'),
        ('SYNE', '차량 신호로 음악을 합성하고 재생을 다시 눌러도 두 곡이 겹치지 않게 했습니다.'),
        ('SpeakUp', '영어 교정 시 근삿값이 사라지는 문제를 고치고 회귀 검사에 수량 표현 50건을 추가했습니다.'),
        ('Simbly', '화면 갱신 간격을 측정해 30Hz 모의 화면에서 60fps가 저장되던 문제를 해결했습니다.'),
    ],
)

EN = dict(
    name='Ijin Jo',
    role='Backend Developer · AI Applications',
    location='Jeonju, South Korea',
    summary='I built review software for two youth programs with the Jeonbuk provincial government. I designed a screen to check OCR results against source documents and built a separate tool to monitor websites and APIs.',
    education=['Jeonbuk National University', 'B.S. in Computer Science and Artificial Intelligence', 'Enrolled in 2024', 'Expected Aug 2028'],
    sections=['Contact', 'Education', 'Core skills', 'Selected projects', 'Selected awards', 'Project links', 'Other projects'],
    skills=['Backend', 'Databases', 'Document processing', 'AI applications', 'Testing & deployment', 'Web & mobile'],
    projects={
        "docai": (
            'Jeonbuk Youth Benefits · Application Review', 'Team project · Led OCR development and system integration', 'Aug – Dec 2026',
            'No incorrect auto-approvals across 148 documents',
            'I checked automatic approvals against my manual review of real documents. The sample included cases referred to staff.', [
                'Built an OCR engine with PP-OCRv5 and mapped extracted fields to each program’s rules. Excluded values from automatic scoring when the PDF text layer differed from the rendered page.',
                'Required clear evidence to mark an applicant ineligible. For uncertain readings, reviewers could compare the application and original documents side by side.',
                'Reprocessed only the files applicants replaced and saved the document checks and revised decision in one database transaction.',
            ]),
        "mapi": (
            'MAPI · Website and API Monitoring', 'Solo project · Design, development and local deployment', '2026',
            'Detected an API delay · Web 369 ms, health API 3,117 ms',
            'Both EAAI endpoints returned HTTP 200. Timing them separately revealed an API delay that a page check alone would have missed.', [
                'Automated checks for 17 of 23 endpoints. Recommended next steps based on HTTP status, response time and response body checks.',
                'Shared a request quota across manual and scheduled checks. Used PostgreSQL leases to prevent duplicate runs and released database locks before calling external APIs.',
                'Ran PostgreSQL integration tests with Testcontainers in GitHub Actions to verify concurrency controls, request limits and retries.',
            ]),
        "eaai": (
            'EAAI · Export Market Analysis', 'Solo project · Design and development', '2026',
            'Cut calls per analysis from 119 to 3 in a simulated outage',
            'Stopped pagination after an HTTP 500 error and capped retries.', [
                'Used one K-SURE snapshot per analysis to keep risk grades consistent across countries during cache updates.',
                'Cited sources by country in the dashboard and PDF. Rewrote AI output that included unsupported figures or countries outside the shortlist.',
            ]),
        "stepnav": (
            'StepNav · Public Benefits Finder', 'Solo project · Product design and development', '2026',
            'Built a searchable index of 16,983 listings',
            'Merged 508 duplicate pairs among 17,491 eligible records. Kept programs with different dates or regions separate.', [
                'Standardized dates and agency names in 20,162 records from four public APIs. Stored source IDs so users could find the original notices.',
                'Built location and keyword search with a checklist for eligibility, dates, documents and application steps.',
            ]),
        "tripick": (
            'TRIPICK · Jeonju Walking Routes', 'Team project · App, web and backend development', '2026',
            'Released the Android app on ONE store',
            'I built the app, website and backend. A teammate handled GPS verification.', [
                'Weighted reviews by the share of stops verified by GPS. Excluded demo visits and ratings by route creators.',
                'Fixed a TourAPI query that returned only two places. Switching to district codes returned 125 attractions and cultural venues in Jeonju.',
            ]),
    },
    awards=[
        ('Governor’s Commendation', 'Jeonbuk State', 'Youth Double Savings application system'),
        ('Grand Prize · CHAEUM', 'Open Source SW Idea Hackathon Camp', 'Dean’s Award, JBNU College of AI'),
        ('Excellence Award · EAAI', 'MOTIE Public Data Idea Contest', 'K-SURE CEO Award'),
        ('Encouragement Award', 'JBNU SW Capstone Design Competition', 'Youth benefits application system'),
    ],
    other=[
        ('Aquadex', 'Prevented duplicate records and lost edits when retrying a save.'),
        ('SYNE', 'Prevented overlapping tracks on restart after an audio stall.'),
        ('SpeakUp', 'Added 50 tests to preserve estimates in English corrections.'),
        ('Simbly', 'Blocked 60 fps readings on a simulated 30 Hz display.'),
    ],
)

SKILLS = [
    "Java · Spring Boot\nPython · FastAPI\nNode.js · NestJS",
    "PostgreSQL · SQLite",
    "PP-OCRv5 · ONNX Runtime\nPyMuPDF",
    "LangGraph · OpenAI API",
    "JUnit · Testcontainers\nGitHub Actions\nDocker Compose",
    "TypeScript · React\nReact Native · Kotlin",
]

CSS = """
@page{size:A4;margin:0}
:root{--brand:#24589b;--ink:#14243a;--text:#263447;--soft:#4b5f75;--line:#cdd9e6;--wash:#f3f7fb}
*{box-sizing:border-box;margin:0;padding:0}
body{width:210mm;font:400 10.5pt/1.55 CV,"Apple SD Gothic Neo",sans-serif;color:var(--text);
  letter-spacing:-.012em;-webkit-print-color-adjust:exact;print-color-adjust:exact}
:lang(ko){word-break:keep-all}
.sheet{height:296.8mm;break-after:page;display:grid;grid-template-rows:auto minmax(0,1fr);
  grid-template-columns:59mm minmax(0,1fr);column-gap:8mm;padding:12mm 11mm 0}
.sheet:last-child{break-after:auto}
a{color:var(--brand);text-decoration:none}
h1,h2,h3,b,strong{color:var(--ink)}
header{position:relative;grid-column:1/-1;display:flex;justify-content:space-between;align-items:center;
  padding-bottom:6mm;border-bottom:1.25pt solid var(--ink)}
h1{font-size:31pt;line-height:1.16;letter-spacing:-.045em;font-weight:800}
.role{margin-top:2.1mm;font-size:14pt;font-weight:600;line-height:1.36;letter-spacing:-.025em}
.contact{display:grid;grid-template-columns:1fr auto;column-gap:4mm;font-size:9.5pt;line-height:1.62;align-items:center}
.contact span{font-size:8.6pt;color:var(--soft)}
.contact a{font-weight:550}
.contact .place{color:var(--text)}
aside,main{min-width:0;min-height:0}
aside{background:var(--wash);padding:7mm 5.1mm 0;margin-bottom:12mm;font-size:9.8pt;line-height:1.64}
aside section+section{border-top:1px solid var(--line);padding-top:6mm;margin-top:7mm}
h2{font-size:13.2pt;line-height:1.3;letter-spacing:-.02em;color:var(--brand);font-weight:700}
aside h2{font-size:11.7pt;margin-bottom:4.5mm}
aside p+p{margin-top:5.3mm}
aside b{display:block;font-weight:650;margin-bottom:.7mm}
aside .dates{color:var(--soft);margin-top:2mm}
.skills p+p{margin-top:6.5mm}
aside .more{display:block;margin-top:4mm;font-weight:550}
.links a{display:block;width:fit-content;margin-top:5.2mm;font-weight:550}
.links .more{margin-top:5mm}
main{padding-top:7mm}
.summary{margin:0 0 6mm;font-size:10.6pt;line-height:1.65;text-wrap:pretty}
article{padding-top:4mm}
article+article{border-top:1px solid var(--line);margin-top:6mm;padding-top:6mm}
.title,.byline{display:flex;align-items:baseline;justify-content:space-between;gap:2mm}
h3{font-weight:700;font-size:13.6pt;line-height:1.35;letter-spacing:-.025em}
h3 a{color:var(--ink)}
.title span{font-size:9pt;color:var(--soft);white-space:nowrap}
.byline{font-size:9.5pt;font-weight:550;margin-top:1.4mm;line-height:1.45}
.byline a{font-size:9pt;white-space:nowrap}
.stack{font-size:8.9pt;color:var(--soft);margin-top:.7mm;line-height:1.45}
.result{margin:4mm 0 3.5mm;border-left:2pt solid #4986cc;padding-left:3.5mm}
.result strong{display:block;letter-spacing:-.018em;color:#194f92;font-size:11.3pt;font-weight:700;line-height:1.4;margin-bottom:.8mm}
.result p{font-size:10.1pt;line-height:1.54;text-wrap:pretty}
ul{margin-left:4.2mm}
li{padding-left:.3mm;text-wrap:pretty}
li+li{margin-top:2.6mm}
li::marker{color:#486482;font-size:.8em}
.second header{padding-bottom:4mm;font-size:10pt;color:var(--soft)}
.second header strong{font-weight:700;font-size:13pt}
.second main{padding-top:0;font-size:9.8pt;line-height:1.5}
.second article{padding-top:4.5mm}
.second article+article{margin-top:4mm;padding-top:4mm}
.second h3{font-size:12.7pt}
.second .byline{margin-top:.9mm;font-size:9.1pt}
.second .result{margin:2.4mm 0 1.6mm;border:0;padding:0;font-size:9.8pt;line-height:1.5}
.second .result strong{font-size:10.2pt;display:block;margin:0 0 .6mm}
.second li+li{margin-top:1.4mm}
.other{margin-top:4mm;border-top:1px solid var(--line);padding-top:3.5mm}
.other h2{font-size:11.5pt;margin-bottom:2.5mm}
.other p{display:grid;grid-template-columns:19mm 1fr;gap:2mm;font-size:9.2pt;line-height:1.45}
.other p+p{margin-top:1.4mm}
.other a{font-weight:650}
html[lang=en] main{font-size:10.3pt;line-height:1.53}
html[lang=en] h3{font-size:12.6pt}
html[lang=en] .byline{font-size:9pt}
html[lang=en] .second main{font-size:10pt;line-height:1.53}
html[lang=en] .second article+article{padding-top:5mm;margin-top:5mm}
html[lang=en] .second li+li{margin-top:1.8mm}
.second aside p span{display:block;text-wrap:balance}
.sheet{position:relative}
.sheet footer{position:absolute;right:11mm;bottom:11mm;font-size:9pt;color:var(--soft);letter-spacing:.045em}
.second .result{text-wrap:pretty}
html[lang=ko] .skills p+p{margin-top:7.5mm}
html[lang=ko] .second aside p+p{margin-top:7mm}
html[lang=ko] .second .links a{margin-top:6.5mm}
html[lang=ko] .summary{line-height:1.62}
html[lang=ko] .sheet:first-child li+li{margin-top:3.2mm}
html[lang=en] .other p{font-size:9.1pt;margin-top:2.3mm}
html[lang=en] .summary{font-size:10.3pt;line-height:1.52}
html[lang=en] aside{font-size:9.5pt}
html[lang=en] aside b{font-size:9.6pt}

"""


def anchor(url, text, css=""):
    return f'<a href="{escape(url)}" class="{css}">{escape(text)}</a>'


def render(lang, data, font_css):
    ko = lang == 'ko'
    _, education, skills, selected, awards, links, others = data["sections"]
    name = escape(data["name"])
    school, degree, enrolled, expected = map(escape, data["education"])
    skill_list = "".join(
        f'<p><b>{escape(label)}</b>{escape(value).replace(chr(10), "<br>")}</p>'
        for label, value in zip(data["skills"], SKILLS, strict=True)
    )
    award_list = "".join(
        f'<p><b>{escape(prize)}</b>{"".join(f"<span>{escape(line)}</span>" for line in details)}</p>'
        for prize, *details in data["awards"]
    )
    demos = [
        ("https://eaai-one.vercel.app/", "EAAI 데모" if ko else "EAAI demo"),
        ("https://stepnav-public-sources.vercel.app/", "StepNav 데모" if ko else "StepNav demo"),
        ("https://onesto.re/0001008195", "TRIPICK 원스토어" if ko else "TRIPICK on ONE store"),
    ]
    demo_links = "".join(anchor(url, label + " ↗") for url, label in demos)

    def project(route):
        repo, stack = PROJECTS[route]
        title, role, dates, metric, note, items = data["projects"][route]
        points = "".join(f'<li>{escape(x)}</li>' for x in items)
        detail = f'<p>{escape(note)}</p>' if route in ('docai', 'mapi') else escape(note)
        return f"""
        <article>
          <div class="title"><h3>{anchor(SITE + '#' + route, title)}</h3><span>{dates}</span></div>
          <div class="byline"><span>{escape(role)}</span>{anchor(GITHUB + '/' + repo, 'GitHub ↗')}</div>
          <p class="stack">{escape(stack)}</p>
          <div class="result"><strong>{escape(metric)}</strong>{detail}</div>
          <ul>{points}</ul>
        </article>"""

    other_list = "".join(
        f'<p>{anchor(SITE + "#" + key, label)}<span>{escape(note)}</span></p>'
        for key, (label, note) in zip(
            ("aquadex", "syne", "speakup", "simbly"), data["other"], strict=True
        )
    )
    return f"""<!doctype html>
<html lang="{lang}"><head><meta charset="utf-8"><title>{name} | CV</title>
<style>{font_css}{CSS}</style></head><body>
<div class="sheet">
  <header>
    <div><h1>{name}</h1><p class="role">{escape(data['role'])}</p></div>
    <div class="contact">
      <span>Email</span>{anchor('mailto:' + EMAIL, EMAIL)}
      <span>GitHub</span>{anchor(GITHUB, 'github.com/zohijin-k')}
      <span>Portfolio</span>{anchor(SITE, 'zohijin-k.github.io')}
      <span>Location</span><div class="place">{escape(data['location'])}</div>
    </div>
  </header>
  <aside>
    <section><h2>{education}</h2><p><b>{school}</b>{degree}</p>
      <p class="dates">{enrolled}<br>{expected}</p></section>
    <section class="skills"><h2>{skills}</h2>{skill_list}</section>
  </aside>
  <main>
    <p class="summary">{escape(data['summary'])}</p>
    <h2>{selected}</h2>
    {project('docai')}{project('mapi')}
  </main>
  <footer>1 / 2</footer>
</div>
<div class="sheet second">
  <header><strong>{name}</strong><span>{selected}</span></header>
  <aside>
    <section><h2>{awards} · 2026</h2>{award_list}
      {anchor(SITE + '#awards', '수상 전체 보기 ↗' if ko else 'All awards ↗', 'more')}
    </section>
    <section class="links"><h2>{links}</h2>
      {demo_links}
      {anchor(SITE + '#projects', '프로젝트 전체 보기 ↗' if ko else 'All projects ↗', 'more')}
    </section>
  </aside>
  <main>
    {project('eaai')}{project('stepnav')}{project('tripick')}
    <section class="other"><h2>{others}</h2>{other_list}</section>
  </main>
  <footer>2 / 2</footer>
</div></body></html>"""


def font_styles(directory):
    # Give Chromium static TrueType faces so PDF readers can extract Korean text.
    rules = []
    with TTFont(ROOT / "fonts" / "noto-sans-kr.woff2") as source:
        for weight in (400, 550, 600, 650, 700, 800):
            face = instantiateVariableFont(source, {"wght": weight})
            face.flavor = None
            path = directory / f"CV-{weight}.ttf"
            face["name"].setName(f"NotoSansKR-{weight}", 6, 3, 1, 0x409)
            face.save(path)
            rules.append(f'@font-face{{font-family:CV;src:url("{path.as_uri()}") '
                         f'format("truetype");font-weight:{weight}}}')
    return "\n".join(rules)


def build(output, channel=None):
    output.mkdir(parents=True, exist_ok=True)
    with TemporaryDirectory() as temp, sync_playwright() as pw:
        font_css = font_styles(Path(temp))
        browser = pw.chromium.launch(channel=channel)
        for lang, data in (("ko", KO), ("en", EN)):
            html = Path(temp) / f"cv-{lang}.html"
            html.write_text(render(lang, data, font_css), encoding="utf-8")
            page = browser.new_page()
            page.emulate_media(media="print")
            page.goto(html.as_uri())
            page.evaluate("document.fonts.ready")
            margins = page.evaluate("""() => {
              if (![...document.fonts].some(f => f.status === 'loaded')) throw Error('Missing CV font');
              return [...document.querySelectorAll('aside, main')].map(el => {
                if (el.scrollWidth > el.clientWidth + 1) throw Error('Horizontal overflow');
                return Math.floor(el.getBoundingClientRect().bottom -
                    el.lastElementChild.getBoundingClientRect().bottom);
              });
            }""")
            print(lang, "bottom margins (px)", margins)
            if min(margins) < 28:
                raise ValueError(f"Insufficient bottom margin in {lang} CV")
            page.pdf(path=output / f"cv-{lang}.pdf", prefer_css_page_size=True,
                     print_background=True, tagged=True)
            page.close()
        browser.close()


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("output", type=Path)
    parser.add_argument("--channel", help="Use an installed Chromium channel, e.g. chrome")
    args = parser.parse_args()
    build(args.output, args.channel)

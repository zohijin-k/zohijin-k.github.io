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
    name="조이진", role="백엔드 · AI 서비스 개발자", location="전주, 대한민국",
    summary="전북특별자치도와 협력해 두 청년지원사업의 신청·심사 시스템을 개발했습니다. "
            "심사 담당자를 위한 OCR 검토 화면을 설계하고, "
            "개인 프로젝트로는 웹과 API의 상태를 구분하는 모니터링 도구를 만들었습니다.",
    education=["전북대학교", "컴퓨터인공지능학부", "2024년 입학", "2028년 8월 졸업 예정"],
    sections=["연락처", "학력", "핵심 기술", "주요 프로젝트", "주요 수상", "프로젝트 링크", "기타 프로젝트"],
    skills=["백엔드", "데이터베이스", "문서 처리", "AI 서비스", "테스트 · 배포", "웹 · 모바일"],
    projects={
        "docai": ("전북 청년정책 신청·심사 시스템", "기관 협력 · 팀 프로젝트 · OCR 엔진 개발 및 시스템 통합 주도", "2026.08 – 2026.12", [
            "PP-OCRv5로 신청 서류를 읽고 사업별 심사 기준과 연결하는 엔진을 개발했습니다. PDF의 화면과 텍스트가 다르면 판독값을 그대로 채점에 쓰지 않도록 했습니다.",
            "근거가 명확한 경우에만 부적합으로 분류했습니다. 판독이 불확실하면 심사를 보류하고 담당자가 신청서와 증빙 원본을 한 화면에서 대조할 수 있도록 했습니다.",
            "보완 서류를 다시 제출하면 변경된 파일만 판독하고, 서류 검증 결과와 재심사 결과를 한 트랜잭션에 저장했습니다.",
            "실제 서류 148건을 직접 채점해 시스템 판정과 비교한 결과 잘못된 자동 통과는 0건이었습니다. 이 표본에는 담당자 검토로 넘긴 사례도 포함했습니다.",
        ]),
        "mapi": ("MAPI · 웹 및 API 모니터링", "개인 프로젝트 · 설계 및 개발 · 로컬 운영", "2026", [
            "웹 접근, API 상태, 공개 데이터 구조에 각각 다른 판정 기준을 적용해 6개 프로젝트의 11개 경로 중 10개를 자동 점검했습니다.",
            "EAAI를 점검했을 때 웹과 상태 API 모두 HTTP 200을 반환했지만, 응답 시간은 각각 369ms와 3,117ms였습니다. 두 경로를 분리해 API 지연을 확인했습니다.",
            "수동 요청과 예약 실행에 같은 호출 한도를 적용하고 PostgreSQL에 실행 권한과 만료 시각을 기록해 중복 실행을 막았습니다. 외부 API를 호출하기 전에 DB 잠금을 해제했습니다.",
            "Testcontainers로 PostgreSQL 통합 테스트를 구성하고 GitHub Actions에서 동시 실행, 호출 한도, 재시도 정책을 검증했습니다.",
        ]),
        "eaai": ("EAAI · 수출 후보국 분석", "개인 프로젝트 · 설계 및 개발", "2026", [
            "수출 후보국의 순위를 계산할 때 분석별로 K-SURE 자료를 고정해 캐시 갱신 중에도 국가별 점수에 같은 시점의 등급을 적용했습니다.",
            "화면과 PDF에 국가별 출처를 표시하고, LLM이 근거 없는 숫자나 후보 밖 국가를 제시하면 해당 문구를 교체했습니다.",
            "실패한 페이지에서 조회를 멈추고 재시도를 제한했습니다. 모의 서버의 HTTP 500 상황에서 분석 요청당 외부 호출이 119회에서 3회로 줄었습니다.",
        ]),
        "stepnav": ("StepNav · 전국 복지·청년정책 탐색", "개인 프로젝트 · 기획 및 개발", "2026", [
            "공공 API 4곳에서 수집한 원자료 20,162건의 날짜와 기관명을 표준화하고, 원문을 추적할 수 있도록 출처와 정책 번호를 함께 저장했습니다.",
            "공개 대상 17,491건에서 같은 사업으로 확인한 508쌍을 묶어 검색 항목 16,983건을 만들었습니다. 기간이나 지역이 다르면 각각 유지했습니다.",
            "거주 지역과 필요한 지원으로 검색하고 대상·기간·제출 서류·신청 방법을 순서대로 확인할 수 있게 했습니다.",
        ]),
        "tripick": ("TRIPICK · 전주 여행 코스 추천 서비스", "팀 프로젝트 · 앱·웹·백엔드 개발 및 출시 담당", "2026", [
            "앱과 웹, 백엔드를 개발하고 Android 앱을 원스토어에 출시했습니다. GPS 판정은 팀원이 맡았습니다.",
            "GPS로 확인한 방문 비율에 따라 리뷰에 가중치를 주고, 체험 기록과 제작자 본인의 리뷰는 평점에서 제외했습니다.",
            "장소가 두 곳만 조회되던 TourAPI 요청을 법정동 코드로 바꿔 웹에서 전주 관광지와 문화시설 125곳을 확인했습니다.",
        ]),
    },
    awards=[
        ("전북특별자치도지사 표창", "전북청년 함께 두배적금 사업 신청 프로그램 개발"),
        ("최우수상 · 채움", "오픈소스 SW 아이디어 해커톤 캠프", "전북대학교 AI대학장상"),
        ("우수상 · EAAI", "산업통상부 공공데이터 활용 아이디어 공모전", "한국무역보험공사 사장상"),
        ("장려상 · 전북 청년정책", "SW캡스톤디자인 경진대회"),
    ],
    other=[
        ("Aquadex", "등록 응답이 끊겨도 표본을 중복 저장하지 않고 수정한 내용을 확인하도록 했습니다."),
        ("SYNE", "차량 신호로 음악을 합성하고, 출력 지연 중 재생을 다시 눌러도 두 곡이 겹치지 않게 했습니다."),
        ("SpeakUp", "영어 교정에서 근삿값을 지우는 문제를 수정하고 수량 표현 50건을 회귀 검사에 추가했습니다."),
        ("Simbly", "화면 갱신 간격을 확인해 30Hz 모의 화면에서 60fps가 저장되던 문제를 해결했습니다."),
    ],
)

EN = dict(
    name="Ijin Jo", role="Backend Developer · AI Applications", location="Jeonju, South Korea",
    summary="I built application review software for two youth programs with the Jeonbuk provincial government. "
            "Staff can verify OCR results against original documents. "
            "I also built a tool to monitor websites and APIs independently.",
    education=["Jeonbuk National University", "B.S. in Computer Science and Artificial Intelligence", "Enrolled in 2024", "Expected Aug 2028"],
    sections=["Contact", "Education", "Core skills", "Selected projects", "Selected awards", "Project links", "Other projects"],
    skills=["Backend", "Databases", "Document processing", "AI applications", "Testing & deployment", "Web & mobile"],
    projects={
        "docai": ("Jeonbuk Youth Benefits · Application Review", "Team project · Led OCR development and system integration", "Aug – Dec 2026", [
            "Built a document processing engine using PP-OCRv5 and mapped extracted fields to each program’s eligibility rules. Flagged discrepancies between rendered PDFs and their text layers before scoring.",
            "Required clear evidence before flagging an applicant as ineligible. Built a side-by-side view for reviewers to compare uncertain readings with the original documents.",
            "Reprocessed only the files that applicants replaced and saved document checks and revised application decisions in a single database transaction.",
            "Manually compared 148 real documents with system decisions. Found no incorrect automatic approvals in this sample, which included cases deferred for manual review.",
        ]),
        "mapi": ("MAPI · Website and API Monitoring", "Solo project · Local deployment", "2026", [
            "Automated checks for 10 of 11 endpoints across six projects. Evaluated page availability, API response times and response bodies separately.",
            "Detected a delay in EAAI’s health API that a page check alone would have missed. The page responded in 369 ms and the API in 3,117 ms, both with HTTP 200.",
            "Shared a request quota across manual and scheduled checks. Used PostgreSQL leases to prevent duplicate runs and released database locks before making network requests.",
            "Ran PostgreSQL integration tests with Testcontainers in GitHub Actions to verify concurrency controls, request limits and retry behavior.",
        ]),
        "eaai": ("EAAI · Export Market Analysis", "Solo project · Design and development", "2026", [
            "Used one K-SURE snapshot per analysis so a cache refresh could not mix risk grades from different dates in the same ranking.",
            "Showed sources for each country in the dashboard and PDF. Replaced AI claims that cited unsupported numbers or countries outside the shortlist.",
            "Stopped pagination on failure and capped retries, cutting external calls per analysis from 119 to 3 in a simulated HTTP 500 outage.",
        ]),
        "stepnav": ("StepNav · Public Benefits Finder", "Solo project · Product design and development", "2026", [
            "Normalized dates and agency names across 20,162 records from four public APIs. Preserved source IDs so users could trace each listing to its notice.",
            "Merged 508 confirmed duplicate pairs among 17,491 eligible records into 16,983 listings. Kept programs with different dates or regions separate.",
            "Built location and keyword search with a checklist for eligibility, deadlines, documents and application steps.",
        ]),
        "tripick": ("TRIPICK · Jeonju Walking Routes", "Team project · App, web and backend development", "2026", [
            "Built the app, website and backend and released the Android app on ONE store. A teammate handled GPS verification.",
            "Weighted reviews by the share of stops visited with GPS check-ins. Excluded demo-only reviews and ratings by route creators.",
            "Fixed a TourAPI query that returned only two places. Switching to district codes brought back 125 attractions and cultural venues in Jeonju on the web.",
        ]),
    },
    awards=[
        ("Governor’s Commendation", "Jeonbuk State", "Youth Double Savings application system"),
        ("Grand Prize · CHAEUM", "Open Source SW Idea Hackathon Camp", "Dean’s Award, JBNU College of AI"),
        ("Excellence Award · EAAI", "MOTIE Public Data Idea Contest", "K-SURE CEO Award"),
        ("Encouragement Award", "JBNU SW Capstone Design Competition", "Youth benefits application system"),
    ],
    other=[
        ("Aquadex", "Prevented duplicate records and lost edits on retries after a lost response."),
        ("SYNE", "Serialized audio restarts to prevent overlapping tracks during output stalls."),
        ("SpeakUp", "Preserved approximate quantities in English corrections across 50 test cases."),
        ("Simbly", "Used refresh samples to prevent saving 60 fps on a simulated 30 Hz display."),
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
:root{--brand:#681F2C;--tint:#F4F4F5;--ink:#18181B;--sub:#53535C;--line:#D4D4D8}
*{box-sizing:border-box;margin:0;padding:0}
body{width:210mm;color:var(--ink);font:400 10pt/1.55 CV,"Noto Sans KR","Apple SD Gothic Neo",sans-serif;
  -webkit-print-color-adjust:exact;print-color-adjust:exact;letter-spacing:-.012em}
:lang(ko){word-break:keep-all}
.sheet{display:grid;grid-template-columns:60mm 150mm;height:296.8mm;break-after:page}
.sheet:last-child{break-after:auto}
a{color:var(--brand);text-decoration:underline;text-decoration-thickness:.55pt;text-underline-offset:.18em}
aside,main{padding:13mm 11mm 13mm 9mm;min-width:0;min-height:0}
aside{padding-inline:7mm;background:var(--tint);font-size:9.5pt;line-height:1.6}
aside section+section{border-top:1px solid var(--line);padding-top:6mm;margin-top:7mm}
h2{font-size:14pt;letter-spacing:-.025em;line-height:1.32}
aside h2{font-size:11.5pt;color:var(--brand);margin-bottom:4mm}
aside p+p{margin-top:4.2mm}
aside b{display:block;font-weight:650;margin-bottom:.6mm}
aside span{display:block;color:var(--sub)}
aside a{display:block;width:fit-content;font-size:9pt}
aside .contact a{margin-bottom:1.7mm}
aside .links a{margin:1mm 0 4.5mm;font-size:8.5pt;overflow-wrap:anywhere}
aside .links .more{font-size:9pt}
aside .links b{font-size:9.4pt}
aside .more{margin-top:4mm}
h1{font-size:28pt;font-weight:800;line-height:1.1;letter-spacing:-.04em}
.role{font-size:13pt;font-weight:550;margin-top:2mm}
.summary{margin:5mm 0 8mm;font-size:10.5pt;line-height:1.65}
header{display:flex;justify-content:space-between;align-items:baseline;border-bottom:1.5px solid var(--brand);padding-bottom:4mm}
header span{font-size:9pt;color:var(--sub);letter-spacing:.04em}
header strong{font-size:13pt}
header span:last-child{white-space:nowrap}
article{padding-top:4mm}
article+article{border-top:1px solid var(--line);margin-top:6mm;padding-top:6mm}
.title{display:flex;align-items:baseline;justify-content:space-between;gap:2mm}
h3{font-weight:700;font-size:12pt;letter-spacing:-.025em;line-height:1.35}
h3 a{color:var(--ink);text-decoration:none}
.source{font-size:8.6pt;font-weight:550;white-space:nowrap}
.meta{font-weight:550;font-size:9pt;margin-top:1.1mm}
.stack{font-size:8.7pt;color:var(--sub);margin-top:.5mm}
ul{margin:3mm 0 0 4.5mm}
li{padding-left:.4mm}
li+li{margin-top:2.1mm}
li::marker{color:var(--brand)}
li strong{font-weight:650}
.second main{font-size:10pt;line-height:1.56}
.second article+article{margin-top:4mm;padding-top:4mm}
.second ul{margin-top:2mm}
.second li+li{margin-top:1.6mm}
.other{margin-top:5mm;border-top:1px solid var(--line);padding-top:4mm}
.other h2{font-size:12pt;margin-bottom:2mm}
.other p{display:grid;grid-template-columns:22mm 1fr;gap:2mm;font-size:9pt;line-height:1.45}
.other p+p{margin-top:1.6mm}
.other a{font-weight:600}
html[lang="ko"] .sheet:first-child main{font-size:10.5pt;line-height:1.65}
html[lang="ko"] .sheet:first-child li+li{margin-top:2.8mm}
html[lang="ko"] .summary{font-size:10.8pt}
html[lang="en"] .meta{font-size:8.7pt}
"""


def anchor(url, label, css=""):
    return f'<a class="{css}" href="{escape(url)}">{escape(label)}</a>'


def bullet(text):
    # Keep units and test conditions attached to the figures in both languages.
    value = escape(text)
    for phrase in (
        "실제 서류 148건", "잘못된 자동 통과는 0건", "369ms와 3,117ms", "119회에서 3회",
        "검색 항목 16,983건", "Android 앱을 원스토어에 출시", "148 real documents",
        "no incorrect automatic approvals", "369 ms", "3,117 ms", "119 to 3",
        "16,983 listings", "Released the Android app on ONE store",
    ):
        value = value.replace(phrase, f"<strong>{phrase}</strong>")
    return f"<li>{value}</li>"


def render(lang, data, font_css):
    ko = lang == "ko"
    contact, education, skills, selected, awards, links, others = data["sections"]
    name = escape(data["name"])
    school, degree, enrolled, expected = map(escape, data["education"])
    skill_list = "".join(
        f'<p><b>{escape(label)}</b>{escape(value).replace(chr(10), "<br>")}</p>'
        for label, value in zip(data["skills"], SKILLS, strict=True)
    )
    award_list = "".join(
        f'<p><b>{escape(prize)}</b>{"<br>".join(map(escape, details))}</p>'
        for prize, *details in data["awards"]
    )
    demos = [
        ("https://eaai-one.vercel.app/", "EAAI 데모" if ko else "EAAI demo"),
        ("https://stepnav-public-sources.vercel.app/", "StepNav 데모" if ko else "StepNav demo"),
        ("https://onesto.re/0001008195", "TRIPICK 원스토어" if ko else "TRIPICK on ONE store"),
        ("https://tripick-retour.vercel.app/", "TRIPICK 웹" if ko else "TRIPICK web"),
    ]

    demo_links = "".join(
        f"<b>{label}</b>{anchor(url, url.removeprefix('https://').rstrip('/'))}"
        for url, label in demos
    )

    def project(route):
        repo, stack = PROJECTS[route]
        title, role, dates, bullets = data["projects"][route]
        items = "".join(map(bullet, bullets))
        return f"""
        <article>
          <div class="title"><h3>{anchor(SITE + '#' + route, title)}</h3>
            {anchor(GITHUB + '/' + repo, 'GitHub ↗', 'source')}</div>
          <p class="meta">{escape(role)} · {dates}</p>
          <p class="stack">{stack}</p>
          <ul>{items}</ul>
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
  <aside>
    <section class="contact"><h2>{contact}</h2>
      {anchor('mailto:' + EMAIL, EMAIL)}
      {anchor(GITHUB, 'github.com/zohijin-k')}
      {anchor(SITE, 'zohijin-k.github.io')}
      <span>{data['location']}</span>
    </section>
    <section><h2>{education}</h2><p><b>{school}</b>{degree}</p>
      <p><span>{enrolled}</span>{expected}</p></section>
    <section><h2>{skills}</h2>{skill_list}</section>
  </aside>
  <main>
    <header><div><h1>{name}</h1><div class="role">{data['role']}</div></div><span>CV &nbsp; 1 / 2</span></header>
    <p class="summary">{escape(data['summary'])}</p>
    <h2>{selected}</h2>
    {project('docai')}{project('mapi')}
  </main>
</div>
<div class="sheet second">
  <aside>
    <section><h2>{awards} · 2026</h2>{award_list}
      {anchor(SITE + '#about', '수상 전체 보기 ↗' if ko else 'All awards ↗', 'more')}
    </section>
    <section class="links"><h2>{links}</h2>
      {demo_links}
      {anchor(SITE + '#projects', '프로젝트 전체 보기 ↗' if ko else 'All projects ↗', 'more')}
    </section>
  </aside>
  <main>
    <header><strong>{name}</strong><span>{selected} &nbsp; · &nbsp; 2 / 2</span></header>
    {project('eaai')}{project('stepnav')}{project('tripick')}
    <section class="other"><h2>{others}</h2>{other_list}</section>
  </main>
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

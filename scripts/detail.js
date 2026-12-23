/* 상세 목차 이동 */
document.addEventListener('click',e=>{const b=e.target.closest('[data-jump]');if(!b)return;const t=document.getElementById(b.dataset.jump);if(!t)return;const y=t.getBoundingClientRect().top+scrollY-84;scrollTo({top:y,behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth'});const hd=t.querySelector('h2');if(hd)hd.focus({preventScroll:true})});
const TS=list=>list.map(t=>`<div class="ts"><h3>${esc(t.t)}</h3><dl><div><dt>문제</dt><dd>${esc(t.prob)}</dd></div>${t.cause?`<div><dt>원인</dt><dd>${esc(t.cause)}</dd></div>`:''}${t.tries?`<div><dt>시도</dt><dd>${t.tries.length>1?`<ol>${t.tries.map(x=>`<li>${esc(x)}</li>`).join('')}</ol>`:esc(t.tries[0])}</dd></div>`:''}<div><dt>${esc(t.fixL||'해결')}</dt><dd>${esc(t.fix)}</dd></div>${t.why?`<div><dt>의미</dt><dd>${esc(t.why)}</dd></div>`:''}${t.verify?`<div><dt>${esc(t.verifyL||'검증')}</dt><dd>${esc(t.verify)}</dd></div>`:''}</dl></div>`).join('');
const ARCH_HTML=`<div class="arch" role="group" aria-label="두 사업의 신청·심사 시스템과 허브센터 사업 관리 프로토타입">
 <div class="arch-col">
  <b class="arch-h"><svg aria-hidden="true" viewBox="0 0 24 24"><path d="M2 9h20L12 3 2 9Zm3 3v6m5-6v6m4-6v6m5-6v6M2 21h20"/></svg>전북청년 함께 두배적금</b>
  <div class="arch-step"><b>프런트엔드 · React</b>신청자와 담당자 화면을 별도 앱으로 구성</div>
  <div class="arch-step"><b>전용 백엔드 · FastAPI</b>판독 결과에 자격·배점 규칙 적용</div>
  <div class="arch-step"><b>저장 · SQLite</b>원본은 파일로 보관하고 판독 결과와 심사 버전 기록</div>
  <div class="arch-step"><b>담당자 검토</b>저장된 판정에 선택적으로 LLM 참고 의견 제공</div>
 </div>
 <div class="arch-col arch-youth">
  <b class="arch-h"><svg aria-hidden="true" viewBox="0 0 24 24"><rect x="2" y="7" width="20" height="14" rx="2"/><path d="M8 7V5a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2M2 11q10 5 20 0m-10 2v3"/></svg>전북청년 취업지원패키지</b>
  <div class="arch-step"><b>프런트엔드 · React</b>한 앱 안에서 신청자와 담당자 화면 분리</div>
  <div class="arch-step"><b>youth 백엔드 · FastAPI</b>주민등록초본만 OCR 판독 · 그 외 서류는 담당자가 원본 확인</div>
  <div class="arch-step"><b>저장 · SQLite</b>원본은 파일로 보관하고 심사 상태와 보완 이력 기록</div>
  <div class="arch-step"><b>지급 예정액 산정</b>회차별 한도 적용 → 신청번호별 합산 → 엑셀 저장</div>
 </div>
 <div class="arch-hub">
  <b class="arch-h">전북청년허브센터 사업 관리 <span>프로토타입</span></b>
  <div class="arch-desc">취업지원패키지와 youth 백엔드를 공유합니다. 공고문에서 사업 정보 초안을 만들고 신청 서식에서 입력칸을 찾습니다.</div>
 </div>
 <p class="arch-note">두 백엔드의 공통 OCR 코드와 모델 해시가 일치하는지 CI에서 확인합니다.</p>
</div>`;
const DIAG={
plan:`<ol class="dg-plan" aria-label="기획부터 피드백 반영과 재설계까지의 과정">
 <li><b>기획</b><span>행정 업무 분석과 요구사항 정의</span></li>
 <li><b>와이어프레임</b><span>신청자와 담당자의 화면 흐름 설계</span></li>
 <li><b>초기 구현</b><span>와이어프레임을 바탕으로 데모 구현</span></li>
 <li><b>사용성 검증</b><span>신청·심사 과정에서 불편한 점과 오류 확인</span></li>
 <li><b>피드백 요청</b><span>시연 화면을 바탕으로 개선 의견 요청</span></li>
 <li><b>피드백 수용 및 재설계·구현</b><span>의견을 반영해 화면과 업무 흐름 개선</span></li></ol>`,
pipe:`<div class="dg-pipe" role="group" aria-label="문서 입력부터 담당자 최종 검토까지의 처리 흐름">
 <div class="dg-engine">
  <p class="dg-zh" id="engine-flow-title">Document AI 핵심 엔진과 규칙 평가</p>
  <ol class="dg-plan" aria-labelledby="engine-flow-title">
   <li><b>문서 입력</b><span>PDF 또는 사진으로 제출한 서류</span></li>
   <li><b>전처리 · OCR 추론</b><span>글자층·스캔·혼합 문서를 구분해 필요한 영역을 PP-OCRv5로 판독</span></li>
   <li><b>필드 추출</b><span>항목별로 값과 원문, 신뢰도, 문서 내 위치를 함께 추출</span></li>
   <li><b>신뢰도 · 증빙 검증</b><span>원본 화면과 대조해 값의 출처와 필수 정보 누락 여부 확인</span></li>
   <li><b>규칙 기반 판정</b><span>사업별 기준에 따라 PASS · FAIL · NEEDS_REVIEW로 구분</span></li>
   <li><b>판정 결과 저장</b><span>담당자가 원본과 대조할 수 있도록 판정과 근거를 함께 저장</span></li>
  </ol>
 </div>
 <div class="arch-down"></div>
 <div class="dg-zone dg-llm">
  <p class="dg-zh">두배적금 · LLM 입력 검증</p>
  <p>심사 보류 상태가 종합의견에도 반영되도록, 확인되지 않은 판독값과 그 값으로 계산한 점수를 LLM 입력에서 제외했습니다.</p>
  <details class="llm">
   <summary class="dg-zh">두배적금 · LLM 종합의견</summary>
   <p>팀원이 심사 결과 요약 기능을 처음 구현했고, 저는 LLM에 전달할 값의 검증을 보완했습니다. LLM이 꺼져 있거나 응답에 실패하면 규칙 기반 요약을 보여 줍니다. 종합의견은 적격 여부나 선정을 결정하지 않습니다.</p>
  </details>
 </div>
 <div class="arch-down"></div>
 <div class="dg-save end"><b>담당자 최종 검토</b><span>원본과 근거를 확인하고 사람이 결정합니다.</span></div></div>`,
plug:`<div class="dg-pipe" role="group" aria-label="두배적금과 취업지원패키지의 서류별 정보 추출 예시">
 <div class="dg-save"><b>공통 입력</b><span>DocumentInput · 각 페이지의 이미지와 텍스트를 전달합니다. 신청자가 입력한 값은 서류와 대조합니다.</span></div>
 <div class="arch-down"></div>
 <div class="dg-zone"><p class="dg-zh">서류 종류에 따라 추출할 정보 선택</p><div class="dg-two">
  <div class="dg-box"><p class="dg-zh">주민등록초본</p><p>두배적금 · 취업지원패키지</p><p>주소와 전입일 등 거주 이력 추출</p></div>
  <div class="dg-box"><p class="dg-zh">건강보험료 납부확인서</p><p>두배적금</p><p>월별 보험료 고지 금액 추출</p></div></div></div>
 <div class="arch-down"></div>
 <div class="dg-save"><b>공통 출력</b><span>ExtractedField · 정규화한 값 · 원문 · 신뢰도 · 출처 · 원본 위치(bbox)</span></div>
 <div class="arch-down"></div>
 <div class="dg-save"><b>사업별 규칙팩(YAML) × 규칙 유형(@rule)</b><span>기준값은 YAML에, 판단 방법은 코드에. 필요한 값이 없으면 UNKNOWN입니다.</span></div>
 <div class="arch-down"></div>
 <div class="dg-two"><div class="dg-save"><b>담당자용 결과</b><span>근거 · 신뢰도 · 검토 사유</span></div><div class="dg-save"><b>신청자용 결과</b><span>허용 목록에 있는 상태와 안내만</span></div></div></div>`,
states:`<div class="dg-states" role="group" aria-label="주소 이력 판독 상태별 처리">
 <div class="dg-st fail"><p class="dg-k">미포함이 확인됨</p><p class="dg-v">FAIL</p><dl><div><dt>근거</dt><dd>신뢰할 수 있게 읽은 “미포함”</dd></div><div><dt>신청자</dt><dd>빠진 내용과 발급 방법을 안내하고 다시 올리게 함</dd></div><div><dt>담당자</dt><dd>누락 근거 확인</dd></div><div><dt>후속 심사</dt><dd>고치기 전에는 제출 불가</dd></div></dl></div>
 <div class="dg-st review"><p class="dg-k">읽지 못했거나 불확실</p><p class="dg-v">NEEDS_REVIEW</p><dl><div><dt>근거</dt><dd>신뢰도가 낮거나 이력 영역을 확인하지 못함</dd></div><div><dt>신청자</dt><dd>다시 올릴 필요 없이 제출 가능</dd></div><div><dt>담당자</dt><dd>원본에서 이력 포함 여부 확인</dd></div><div><dt>후속 심사</dt><dd>확인 전에는 누락으로 확정하지 않음</dd></div></dl></div>
 <div class="dg-st fail"><p class="dg-k">이력은 불확실, 본인 불일치는 확정</p><p class="dg-v">FAIL 유지</p><dl><div><dt>근거</dt><dd>따로 확인된 성명 · 생년월일 불일치</dd></div><div><dt>신청자</dt><dd>본인 서류를 올리도록 안내, 서류 속 다른 사람 이름은 숨김</dd></div><div><dt>담당자</dt><dd>신원 불일치와 이력 미확인을 구분해 확인</dd></div><div><dt>후속 심사</dt><dd>불확실성이 확정된 문제를 지우지 않음</dd></div></dl></div></div>`,
deps:`<div class="income-case" role="group" aria-label="두배적금 소득 판정 보류 사례">
 <div class="income-outcome">
  <b>두배적금 소득 기준</b><strong>판정 보류</strong>
  <span>가구원 수에 따라 소득 기준이 달라집니다. 보험료를 확인해도 가구원 수를 모르면 기준 초과 여부를 판단할 수 없습니다.</span>
 </div>
 <dl class="income-evidence" aria-label="서류별 판독 근거">
  <div><dt>건강보험료 납부확인서</dt><dd>월별 고지 금액</dd><dd class="income-state">확인됨</dd></div>
  <div><dt>건강보험 자격확인서</dt><dd>가구원 수</dd><dd class="income-state pending">미확인</dd></div>
 </dl>
 <dl class="income-effects" aria-label="판정 보류 시 처리 방식">
  <div><dt>점수 산정</dt><dd>원본을 확인할 때까지 소득 점수와 총점 확정 보류</dd></div>
  <div><dt>과거 심사 조회</dt><dd>기존 기록은 유지하고 ‘원본 재확인 필요’ 표시</dd></div>
  <div><dt>LLM 종합의견</dt><dd>미확인 값과 해당 값으로 계산한 점수를 입력에서 제외</dd></div>
 </dl>
</div>`
};
// 원본 비율만큼 자리를 확보해 지연 로딩 중에도 아래쪽 스크롤 위치를 유지합니다.
const GALLERY_SIZES={
  'img/stepnav-national.webp':[1920,1200],
  'img/stepnav-regional.webp':[1920,1200],
  'img/stepnav-region.webp':[1920,1200],
  'img/stepnav-results.webp':[1920,1200],
  'img/stepnav-saved.webp':[1920,1200],
  'img/stepnav-guide.webp':[1920,1200],
  'img/stepnav-results-phone.webp':[780,1688],
  'img/stepnav-guide-phone.webp':[780,1688],
  'img/stepnav-docs-phone.webp':[780,1688],
  'img/stepnav-saved-phone.webp':[780,1688],
  'img/stepnav-youth-phone.webp':[780,1688],
  'img/stepnav-region-phone.webp':[780,1688],
  'img/aquadex-v4-cutout.webp':[1160,826],
  'img/aquadex-v4-registration.webp':[1160,982],
  'img/aquadex-v4-tanks.webp':[1960,1436],
  'img/aquadex-v3-catalog.webp':[1160,826],
  'img/aquadex-v3-close.jpg':[974,712],
  'img/aquadex-v3-convert.webp':[1160,826],
  'img/aquadex-v3-illust.webp':[1160,826],
  'img/aquadex-v3-popup.webp':[974,712],
  'img/eaai-landing.webp':[1280,800],
  'img/eaai.webp':[1280,800],
  'img/eaai-trade.webp':[1280,800],
  'img/eaai-report.webp':[1280,800],
  'img/gsb-0.webp':[356,710],
  'img/gsb-1.webp':[345,713],
  'img/gsb-2.webp':[350,712],
  'img/gsb-3.webp':[347,709],
  'img/gsb-4.webp':[360,697],
  'img/gsb-6.webp':[344,714],
  'img/haenggan-start.webp':[969,731],
  'img/jon-blockers.webp':[1100,1425],
  'img/jon-position.webp':[1100,1060],
  'img/jon-strengths.webp':[1100,1034],
  'img/jon.webp':[1200,643],
  'img/mapi-agency-fault.webp':[934,1300],
  'img/mapi-briefing.webp':[1800,680],
  'img/mapi-compare.webp':[1440,929],
  'img/mapi-config-fault.webp':[934,1360],
  'img/mapi-menu-fail.webp':[540,464],
  'img/mapi-menu-ok.webp':[540,464],
  'img/mapi-mobile-detail.webp':[390,844],
  'img/mapi-mobile-overview.webp':[390,844],
  'img/mapi-mobile-service.webp':[390,844],
  'img/mapi-signal-guide.webp':[1024,1136],
  'img/mapi-signals.webp':[1800,724],
  'img/mapi-source-check.webp':[934,1564],
  'img/mapi-source-results.webp':[934,2070],
  'img/mapi-targets.webp':[1440,929],
  'img/mapi-test.webp':[1440,929],
  'img/prism-plan.webp':[888,416],
  'img/prism-structure.webp':[879,786],
  'img/prism-summary.webp':[878,411],
  'img/prism-upload.webp':[905,677],
  'img/simbly-cpu-cores.webp':[1280,720],
  'img/simbly-gpu-evidence.webp':[1200,1083],
  'img/simbly-gpu-landscape.webp':[1280,720],
  'img/simbly-gpu-steps.webp':[1120,659],
  'img/simbly-gpu.webp':[1280,720],
  'img/simbly-memory.webp':[1280,720],
  'img/simbly-records.webp':[1280,1312],
  'img/simbly-storage.webp':[1280,720],
  'img/spark-compare.webp':[1064,830],
  'img/spark-input.webp':[1066,889],
  'img/speakup-answer.webp':[1920,1200],
  'img/speakup-answer-compare.webp':[1920,1200],
  'img/speakup-interview-setup.webp':[1920,1200],
  'img/speakup-interview-backend.webp':[1920,1200],
  'img/speakup-interview-android.webp':[1920,1200],
  'img/speakup-interview-mock.webp':[1440,900],
  'img/speakup-practice-modes.webp':[1440,900],
  'img/speakup-toeic-photo.webp':[1440,900],
  'img/speakup-opic-topics.webp':[1440,900],
  'img/speakup-review.webp':[1440,900],
  'img/speakup-story-feedback.webp':[1440,900],
  'img/speakup-mobile-interview-questions.webp':[390,844],
  'img/speakup-mobile-toeic-photo.webp':[390,844],
  'img/speakup-mobile-opic-question.webp':[390,844],
  'img/syne-driving.webp':[1276,918],
  'img/syne-home.webp':[1276,918],
  'img/syne-library.webp':[1276,918],
  'img/syne-track.webp':[1276,918],
  'img/tripick-app-preview-home.webp':[390,844],
  'img/tripick-app-preview-detail.webp':[390,844],
  'img/tripick-app-preview-save.webp':[390,844]
};
const zoomHint = `<span class="d-cover-hint" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M14 4h6v6M20 4l-7 7M10 20H4v-6M4 20l7-7"/></svg></span>`;
function gallerySize(src){
  const size=GALLERY_SIZES[src];
  return size?'width="'+size[0]+'" height="'+size[1]+'"':'';
}
// 미리보기에는 작은 그림을 쓰고 원본은 전체 보기에서만 불러옵니다.
function previewSrc(src){
  const base=src.replace('img/','img/thumbs/').replace(/\.webp$/,'');
  return 'src="'+base+'-960.webp" srcset="'+base+'-960.webp 960w, '+base+'-1440.webp 1440w" sizes="auto, (max-width:760px) 90vw, 910px"';
}
// 강조 표시의 좌표는 원본 화면의 픽셀 기준입니다.
const shotCallouts={
 'img/mapi-targets.webp':[
   [[236,474,138,56],[560,409],'① 웹 30분마다','H345 V474'],
   [[236,693,138,56],[590,628],'② 상태 API 15분마다','H366 V693']],
 'img/mapi-test.webp':[
   [[170,259,1038,58],[640,205],'① 등록한 API 선택','V259'],
   [[68,382,1304,60],[900,490],'② 조회 조건과 응답 형식','V442']],
 'img/mapi-compare.webp':[
   [[328,326,532,42],[594,250],'① 모두 HTTP 200','V326'],
   [[850,680,350,44],[1010,840],'② 온도 타입 변경','V724']]
};
function shotNotes(src){
 const marks=shotCallouts[src];
 if(!marks)return '';
 const [w,h]=GALLERY_SIZES[src],portrait=w<h;
 const line=portrait?2.5:3.5;
 const paths=marks.map(([[x,y,width,height],[cx,cy],,connector])=>{
   const leader=connector?`<path d="M${cx} ${cy} ${connector}"/>`:'';
   return `<rect x="${x}" y="${y}" width="${width}" height="${height}" rx="${portrait?8:11}"/>${leader}`;
 }).join('');
 const labels=marks.map(([, [x,y],text])=>`<b style="left:${100*x/w}%;top:${100*y/h}%">${esc(text)}</b>`).join('');
 return `<span class="shot-notes${portrait?' portrait':''}" aria-hidden="true" style="--ink:#12604d">
   <svg viewBox="0 0 ${w} ${h}"><g stroke="white" stroke-width="${line+2}" opacity=".8">${paths}</g><g stroke-width="${line}">${paths}</g></svg>${labels}</span>`;
}
function shotButton(src,caption,hint=true){
 const attrs=src.startsWith('img/docai-')?previewSrc(src):`src="${src}" ${gallerySize(src)}`;
 const img=`<img draggable="false" loading="lazy" decoding="async" ${attrs} alt="${esc(caption)}">`;
 const notes=shotNotes(src);
 const content=notes?`<span class="shot-canvas" style="--shot-ratio:${GALLERY_SIZES[src].join('/')}">${img}${notes}</span>`:img;
 return `<button class="zoom" type="button" data-src="${src}" data-cap="${esc(caption)}" aria-label="${esc(caption)} 크게 보기">${content}${hint?zoomHint:''}</button>`;
}
function groupedShots(group,title){
 const [width,height]=GALLERY_SIZES[group[0][0]];
 const gap=.02;
 const ratio=width*group.length/height/(1-gap*(group.length-1));
 const images=group.map(([url,alt])=>`<img src="${url}" ${gallerySize(url)} loading="lazy" decoding="async" draggable="false" alt="${esc(alt)}">`).join('');
 return `<button class="zoom" type="button" data-cap="${esc(title)}" aria-label="${esc(title)} 화면 ${group.length}장 함께 크게 보기">
   <span class="shot-strip" style="--ratio:${ratio};--gap:${gap*100}%">${images}</span>${zoomHint}</button>`;
}
function tourHTML(items,name,cls=''){
 const pill='<span class="tour-pill" aria-hidden="true"></span>';
 const labels=items.map(({label},i)=>`<button type="button" data-slide="${i}" aria-current="${i===0}">${i===0?pill:''}<span class="tour-text">${esc(label)}</span></button>`).join('');
 const slides=items.map(({src,title,cap,group,layout,pdf},i)=>{
   if(pdf)return `<figure class="report-slide"${i?' hidden':''}>
     <a class="report-preview" href="${esc(pdf)}" target="_blank" rel="noopener" aria-label="${esc(title)} (PDF, 새 탭)">
       <img src="${esc(src)}" ${gallerySize(src)} loading="lazy" decoding="async" draggable="false" alt="">
       <strong>${esc(title)} ↗</strong>
     </a>
     <figcaption><span>${esc(cap)}</span></figcaption></figure>`;
   const content=group&&cls.includes('grouped-tour')?groupedShots(group,title):group?`<div class="tour-set">${group.map(([url,desc])=>shotButton(url,desc)).join('')}</div>`:shotButton(src,title);
   return `<figure class="${layout||''}"${i?' hidden':''}>${content}
     <figcaption><strong>${esc(title)}</strong>${cap?`<span>${esc(cap)}</span>`:''}</figcaption></figure>`;
 }).join('');
 return `<div class="cs-tour${cls?' '+cls:''}" role="region" aria-label="${esc(name)}" aria-roledescription="슬라이드">
   <div class="tour-labels" role="group" aria-label="화면 선택">${labels}</div>
   <div aria-live="polite" aria-atomic="true">${slides}</div></div>`;
}
// 포트폴리오 테마를 기본값으로 사용하고, 상세 화면에서는 미리보기만 전환합니다.
function showStepNavTheme(dark,scope=document){
  const base=dark?'img/dark/':'img/';
  scope.querySelectorAll('img[src*="stepnav-"],button[data-src*="stepnav-"]').forEach(el=>{
    for(const name of ['srcset','src','data-src']){
      const file=el.getAttribute(name);
      if(!file)continue;
      const next=file.replace(/img\/(?:dark\/)?(?=(?:thumbs\/)?stepnav-)/g,base);
      if(file!==next)el.setAttribute(name,next);
    }
  });
  scope.querySelectorAll('.preview-theme').forEach(button=>{
    const text=dark?'라이트 모드':'다크 모드';
    const icon=document.querySelector(dark?'#theme-btn .i-sun':'#theme-btn .i-moon');
    button.replaceChildren(icon.cloneNode(true),text);
    button.setAttribute('aria-label','StepNav 미리보기를 '+text+'로 전환');
    button.onclick=()=>showStepNavTheme(!dark,detailView);
  });
}
function bindTour(tour){
  if(tour.matches('.policy-tour,.grouped-tour')){
    const title=tour.previousElementSibling;
    const heading=document.createElement('div'),button=document.createElement('button');
    heading.className='preview-heading';button.className='preview-theme';button.type='button';
    title.before(heading);heading.append(title,button);
  }
  const labels=[...tour.querySelectorAll('[data-slide]')],slides=tour.querySelectorAll('figure');
  const pill=tour.querySelector('.tour-pill');
  let index=0,start,swiped=false,motion;
  function select(i){
    const next=(i+slides.length)%slides.length;
    if(next===index)return;
    // 연속 선택 시 움직이고 있는 위치에서 이어가고, 너비가 다른 탭도 맞춥니다.
    const from=pill.getBoundingClientRect();
    motion?.cancel();
    index=next;
    slides.forEach((slide,j)=>{
      slide.hidden=j!==index;
      labels[j].setAttribute('aria-current',String(j===index));
    });
    labels[index].prepend(pill);
    if(reduceMotion.matches||!from.width)return;
    const to=pill.getBoundingClientRect();
    if(!to.width)return;
    const dx=from.left-to.left+(from.width-to.width)/2;
    const bounce=-Math.sign(dx)*Math.min(3,Math.abs(dx)*.045);
    const pose=(x,w,h)=>`translateX(${x}px) scale(${w},${h})`;
    motion=pill.animate([
      {transform:pose(dx,from.width/to.width,from.height/to.height),easing:'cubic-bezier(.3,0,.64,.5)'},
      {transform:pose(dx*.46,1.18,.91),offset:.32,easing:'cubic-bezier(.25,.52,.48,1)'},
      {transform:pose(bounce,.96,1.045),offset:.64,easing:'ease-out'},
      {transform:pose(0,1.012,.99),offset:.84},
      {transform:pose(0,1,1)}
    ],{duration:420});
  }
  tour.addEventListener('click',e=>{
    if(swiped&&e.detail&&e.target.closest('.zoom,.report-preview')){
      e.preventDefault();e.stopPropagation();
      return;
    }
    const btn=e.target.closest('[data-slide]');
    if(btn)select(Number(btn.dataset.slide));
  });
  tour.addEventListener('keydown',e=>{
    if(!['ArrowLeft','ArrowRight','Home','End'].includes(e.key))return;
    e.preventDefault();
    select(e.key==='Home'?0:e.key==='End'?slides.length-1:index+(e.key==='ArrowLeft'?-1:1));
    if(e.target.matches('[data-slide]'))labels[index].focus();
    if(e.target.matches('.zoom,.report-preview'))slides[index].querySelector('.zoom,.report-preview').focus({preventScroll:true});
  });
  tour.addEventListener('pointerdown',e=>{
    swiped=false;
    const strip=e.target.closest('.tour-set');
    const scrolling=strip&&strip.scrollWidth>strip.clientWidth+1;
    start=e.isPrimary&&e.target.closest('.zoom,.report-preview')&&!scrolling?e:null;
  });
  tour.addEventListener('pointercancel',()=>{start=null});
  tour.addEventListener('pointerup',e=>{
    if(!start||e.pointerId!==start.pointerId)return;
    const dx=e.clientX-start.clientX,dy=e.clientY-start.clientY;
    start=null;
    swiped=Math.abs(dx)>50&&Math.abs(dx)>Math.abs(dy)*1.5;
    if(swiped)select(index+(dx<0?1:-1));
  });
}
document.addEventListener('click',e=>{
  const button=e.target.closest('[data-signal]');
  if(!button)return;
  const group=button.parentElement;
  [...group.children].forEach(b=>b.setAttribute('aria-pressed',String(b===button)));
  [...group.nextElementSibling.children].forEach((li,i)=>li.classList.toggle('on',i===Number(button.dataset.signal)));
});
function signalLamp(type){
  const tones={
    normal:['ok','ok','ok'],slow:['ok','warn','ok'],partial:['ok','ok','warn'],
    http:['bad','ok','off'],body:['ok','ok','bad'],connection:['bad','off','off'],
    interrupted:['ok','off','bad'],timeout:['off','bad','off'],unknown:['off','off','off']
  };
  return `<svg class="signal-lamp" viewBox="0 0 18 42" aria-hidden="true">
    <rect width="18" height="42" rx="9" fill="#242429" stroke="#777780"/>
    ${tones[type].map((tone,i)=>`<circle cx="9" cy="${9+i*12}" r="5" class="${tone}"/>`).join('')}
  </svg>`;
}
// 휴대폰에서는 좁은 화면으로 찍은 이미지를 보여 줍니다.
function screenShot({src,phone,cap,alt}){
  return `<figure class="screen-shot"><button type="button" class="zoom" data-src="${src}" data-phone="${phone}" data-cap="${esc(cap)}" aria-label="${esc(cap)} 크게 보기">
    <picture><source media="(max-width:700px)" srcset="${phone}"><img src="${src}" ${gallerySize(src)} alt="${esc(alt)}" loading="lazy" decoding="async"></picture></button>
    <figcaption>${esc(cap)}</figcaption></figure>`;
}
function alertFlow({title,note,steps}){
  const icon='<svg viewBox="0 0 18 18" aria-hidden="true"><rect width="18" height="18" rx="4.2" fill="#34363b"/><path d="M3 11.1h1.8l1.92-5.4L9 12.3l2.28-6.6 1.92 5.4H15" fill="none" stroke="#fff" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  const result=({lamp,state,text,notice})=>notice
    ?`<div class="mac-notice">${icon}<div><b>${esc(notice[0])}</b><span>${esc(notice[1])}</span></div></div>`
    :`<div class="flow-state">${signalLamp(lamp)}<div><b>${esc(state)}</b><span>${esc(text)}</span></div></div>`;
  return `<div class="blk blk-sub"><h3 class="blk-h">${esc(title)}</h3><ol class="alert-flow">${steps.map(step=>`
    <li><div class="flow-text"><b>${esc(step.h)}</b><p>${esc(step.p)}</p></div>${result(step)}</li>`).join('')}</ol>
    <p class="cs-note">${esc(note)}</p></div>`;
}
function menuShots({title,p,items,dots}){
  return `<div class="blk blk-sub"><h3 class="blk-h">${esc(title)}</h3><p>${esc(p)}</p>
    <div class="menu-shots">${items.map(([src,name,desc])=>`<figure>${shotButton(src,name+' · '+desc,false)}<figcaption><b>${esc(name)}</b>${esc(desc)}</figcaption></figure>`).join('')}</div>
    <ul class="menu-dots">${dots.map(([color,label])=>`<li style="--dot:${color}">${esc(label)}</li>`).join('')}</ul></div>`;
}
function detailHTML(k){
  const p=P[k];
  const backIcon='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 12H4m7-7-7 7 7 7"/></svg>';
  const order=[...p.secs];
  const gi=order.findIndex(s=>s.gallery&&s.l==='Screens');
  if(gi>=0) order.push(order.splice(gi,1)[0]);
  const inner=s=>{let h='';
    (s.p||[]).forEach(t=>h+=`<p>${esc(t)}</p>`);
    if(s.tour) h+=tourHTML(s.tour,k==='docai'?'취업지원패키지 화면':p.title+' '+(s.tourClass?s.h:'주요 화면'),s.tourClass);
    if(s.metrics) h+=`<dl class="result-metrics" aria-label="주요 검증 결과">${s.metrics.map(([title,value,desc,condition])=>`<div><dt>${esc(title)}</dt><dd><b>${esc(value)}</b>${esc(desc)}<span>${esc(condition)}</span></dd></div>`).join('')}</dl>`;
    if(s.stats) h+=`<div class="stats">${s.stats.map(([b,t])=>`<div class="stat"><b>${esc(b)}</b><span>${esc(t)}</span></div>`).join('')}</div>`;
    (s.ps||[]).forEach(t=>h+=`<p class="cs-ps">${esc(t)}</p>`);
    if(s.formula) h+=`<div class="formula">${esc(s.formula)}</div>`;
    if(s.arch) h+=ARCH_HTML;
    if(s.diag) h+=DIAG[s.diag];
    if(s.list) h+=`<ul>${s.list.map(t=>`<li>${esc(t)}</li>`).join('')}</ul>`;
    (s.p2||[]).forEach(t=>h+=`<p>${esc(t)}</p>`);
    const blk=(hd,body,c='')=>`<div class="blk${c?' '+c:''}">${hd?`<h3 class="blk-h">${esc(hd)}</h3>`:''}${body}</div>`;
    const dl=rows=>`<dl class="cs-defs">${rows.map(([a,b])=>`<div><dt>${esc(a)}</dt><dd>${esc(b)}</dd></div>`).join('')}</dl>`;
    if(s.defs) h+=s.defsH?blk(s.defsH,dl(s.defs)):dl(s.defs);
    if(s.steps) h+=blk('처리 흐름',dl(s.steps),'blk-flow');
    if(s.bounds) h+=blk('경계',`<ul class="cs-plain">${s.bounds.map(t=>`<li>${esc(t)}</li>`).join('')}</ul>`);
    const figs=f=>`<div class="cs-figs ${f.layout}">${f.items.map(x=>{const full=x.full||x.src;return `<figure class="${x.crop?'crop':''}${x.tall&&!x.crop?' tallthumb':''}"><button type="button" class="zoom" data-src="${full}" data-cap="${esc(x.cap)}" aria-label="${esc(x.cap)} 크게 보기"><img ${previewSrc(x.src)} width="${x.w}" height="${x.h}" alt="${esc(x.cap)}" loading="lazy" decoding="async">${zoomHint}</button><figcaption>${esc(x.cap)}</figcaption></figure>`}).join('')}</div>`;
    {let f=(s.figs?figs(s.figs):'')+(s.figs2?figs(s.figs2):'')+(s.figs3?figs(s.figs3):'')+(s.note?`<p class="cs-note">${esc(s.note)}</p>`:'');if(f)h+=s.figsH?blk(s.figsH,f):f;}
    if(s.perf) h+=`<div class="perf">${s.perf.map(g=>`<div class="perf-g"><h3>${esc(g.t)}</h3><p class="cs-tag">${esc(g.tag)}</p><ul>${g.rows.map(([v,l,d])=>`<li><b>${esc(v)}</b><span class="pl">${esc(l)}</span><span class="pd">${esc(d)}</span></li>`).join('')}</ul></div>`).join('')}</div>`;
    if(s.tables) h+=s.tables.map(t=>`<div class="cs-table cs-box"><h3>${esc(t.t)}</h3>${t.tag?`<p class="cs-tag">${esc(t.tag)}</p>`:''}<div class="cs-tw"><table><thead><tr>${t.head.map(x=>`<th scope="col">${esc(x)}</th>`).join('')}</tr></thead><tbody>${t.rows.map(r=>`<tr><th scope="row">${esc(r[0])}</th><td class="n">${esc(r[1])}</td><td>${esc(r[2])}</td></tr>`).join('')}</tbody></table></div></div>`).join('');
    (s.after||[]).forEach(t=>h+=`<p class="cs-after">${esc(t)}</p>`);
    const more=s.more?`<details class="cs-more"><summary>${esc(s.more.sum)}</summary>${s.more.p?`<p>${esc(s.more.p)}</p>`:''}${s.more.trouble?TS(s.more.trouble):''}</details>`:'';
    if(s.subs) h+=s.subs.map(x=>blk(x.h,inner(x),'blk-sub')).join('');
    if(s.trouble) h+=s.troubleH?blk(s.troubleH,TS(s.trouble)+more):TS(s.trouble)+more; else h+=more;
    if(s.shot) h+=screenShot(s.shot);
    // 휴대폰에서는 신호등을 한데 모아 두고 고른 것만 설명합니다.
    if(s.signals) h+=`<div class="signal-pick" role="group" aria-label="신호등 고르기">${s.signals.map(([type,name],i)=>`<button type="button" data-signal="${i}" aria-pressed="${i===0}">${signalLamp(type)}<span>${esc(name)}</span></button>`).join('')}</div>
      <ul class="signal-list" aria-label="신호등 모양별 뜻" aria-live="polite">${s.signals.map(([type,name,sample,why],i)=>`
      <li${i===0?' class="on"':''}>${signalLamp(type)}<div><b>${esc(name)}</b><small>${esc(sample)}</small><p>${esc(why)}</p></div></li>`).join('')}</ul>`;
    if(s.alertFlow) h+=alertFlow(s.alertFlow);
    if(s.menus) h+=menuShots(s.menus);
    if(s.folds) h+=s.folds.map(x=>`<details class="cs-more cs-fold"><summary>${esc(x.sum)}</summary><div>${inner(x)}</div></details>`).join('');
    const GAL=g=>`<div class="gallery ${g.type}">${g.items.map(([src,cap,alt])=>`<figure><button type="button" class="zoom" data-src="${src}" data-cap="${esc(cap)}" aria-label="${esc(cap)} 크게 보기"><img src="${src}" ${gallerySize(src)} alt="${esc(alt||cap)}" loading="lazy" decoding="async"></button><figcaption>${esc(cap)}</figcaption></figure>`).join('')}</div>`;
    if(s.gallery) h+=GAL(s.gallery);
    if(s.gallery2) h+=blk('',GAL(s.gallery2));
    if(s.quote) h+=`<blockquote class="cs-quote">${esc(s.quote)}</blockquote>`;
    if(s.commits) h+=`<p class="cs-note">수정 커밋 · ${s.commits.map(([app,sha])=>`<a href="https://github.com/zohijin-k/26-2-capstone/commit/${sha}" target="_blank" rel="noopener noreferrer">${esc(app)} ${sha.slice(0,7)}</a>`).join(' · ')}</p>`;
    if(s.workLinks) h+=`<p class="cs-note work-links">구현 기록 ${s.workLinks.map(([label,url])=>`<a href="${esc(url)}" target="_blank" rel="noopener noreferrer">${esc(label)}</a>`).join('')}</p>`;
    if(s.srcNote){const n=s.srcNote;h+=`<p class="cs-note">${esc(n.t).replace(esc(n.link),`<a href="${n.url}" target="_blank" rel="noopener noreferrer">${esc(n.link)}</a>`)}</p>`;}
    return h};
  const sid=(i)=>`sec-${k}-${i}`;
  const secs=order.map((s,i)=>`<section class="d-sec is-card" id="${sid(i)}" aria-labelledby="${sid(i)}-h"><div><h2 id="${sid(i)}-h" tabindex="-1">${esc(s.h)}</h2>${inner(s)}</div></section>`).join('');
  const caption=p.cover.caption||p.cover.alt;
  const coverZoom=p.cover.zoomable
    ?`<button type="button" class="zoom d-cover-zoom" data-phones data-cap="${esc(caption)}" aria-label="${esc(p.title)} 앱 화면 세 장 함께 크게 보기">${zoomHint}</button>`
    :p.cover.full?`<button type="button" class="zoom d-cover-zoom" data-src="${p.cover.full}" data-cap="${esc(caption)}" aria-label="${esc(p.cover.alt)} 전체 화면 보기">${zoomHint}</button>`:'';
  const cov=p.video?`<div class="d-cover demo-player fit">
    <button type="button" data-video="${esc(p.video)}" aria-label="${esc(p.title)} 데모 영상 재생">
      <img src="${esc(p.cover.img)}" alt="">
      <span><svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true"><path d="M3 1L15 8L3 15Z" fill="currentColor"/></svg>데모 영상 재생</span>
    </button>
  </div>`:`<div class="d-cover" style="${pcs(k)}">${coverHTML(p,true)}${coverZoom}</div>
    ${p.cover.caption?`<p class="cs-note">${esc(p.cover.caption)}</p>`:''}`;
  const sum=p.summary?`<section class="cs-sum" aria-label="핵심 요약"><h2 class="cs-sum-h">핵심 요약</h2><ul>${p.summary.map(([a,b])=>`<li><b>${esc(a)}</b><span>${esc(b)}</span></li>`).join('')}</ul></section>`:'';
  const toc=p.toc?`<div class="toc" role="navigation" aria-label="프로젝트 목차"><span class="toc-l">목차</span>${order.map((s,i)=>`<button type="button" class="toc-b" data-jump="${sid(i)}">${esc(s.nav||s.h)}</button>`).join('')}</div>`:'';
  return `
  <a class="back" href="${lastView==='home'?'#home':fHash(curFilter)}">${AR} ${lastView==='home'?'Home':'Projects'}</a>
  <header class="d-head${p.cover.top?' cover-top':''}">
    <div>
      <span class="label">${esc(p.kind)} · ${esc(p.scope)}</span>
      <h1><span class="detail-title">${titleHTML(p)}</span></h1>
      <p class="sub">${esc(p.sub)}</p>
      <p class="lede">${esc(p.lede)}</p>
    </div>
    ${p.cover.top?cov:''}
    <dl class="d-meta">
      ${p.meta.map(([a,b])=>a==='기술'?`<div><dt>${esc(a)}</dt><dd class="chips">${b.split(/,\s*/).map(t=>`<span>${esc(t)}</span>`).join('')}</dd></div>`:`<div><dt>${esc(a)}</dt><dd>${esc(b)}</dd></div>`).join('')}
      <div><dt>링크</dt><dd>${p.links.map(([a,u])=>a==='GitHub'?`<a class="lk-gh" href="${u}" target="_blank" rel="noopener" aria-label="GitHub" title="GitHub"><svg class="gh-ico" aria-hidden="true"><use href="#gh"/></svg></a>`:`<a href="${u}" target="_blank" rel="noopener">${esc(a)} ↗</a>`).join('')}</dd></div>
    </dl>
    ${sum}${toc}
  </header>
  ${p.cover.top?'':cov}
  <div class="d-body">${secs}</div>
  <a class="detail-list" href="${fHash(curFilter)}" aria-label="프로젝트 목록으로 돌아가기" title="프로젝트 목록" hidden>
    ${backIcon}
    <span>목록</span>
  </a>
`;
}

// 자바스크립트를 실행하지 않는 도구도 읽을 수 있도록 화면과 같은 내용을 텍스트로 만듭니다.
// node build-text.mjs          llms.txt, text/*.txt, index.html의 noscript 목록과 구조화 데이터를 갱신
// node build-text.mjs --check  화면과 텍스트가 다르면 실패
import {readFileSync,writeFileSync,mkdirSync,readdirSync,rmSync,existsSync} from 'node:fs';
import vm from 'node:vm';

const SITE='https://zohijin-k.github.io/';
const page=readFileSync('index.html','utf8');

// 상세 화면의 HTML을 만드는 함수를 그대로 사용합니다. list.js에서는 필터 버튼을 연결하기 전까지만 읽습니다.
const context=vm.createContext({
  document:{addEventListener(){},querySelectorAll:()=>[]},
  lastView:'projects',curFilter:'all',fHash:()=>'#projects'
});
for(const [,file] of page.matchAll(/<script defer src="([^"]+)"/g)){
  if(!/^projects\/|^scripts\/(list|detail)\.js$/.test(file))continue;
  const source=readFileSync(file,'utf8');
  vm.runInContext(file==='scripts/list.js'?source.split('const fbtns=')[0]:source,context,{filename:file,timeout:2000});
}
const {P,ALL,FEATURED}=vm.runInContext('({P,ALL,FEATURED})',context);

const decode=s=>s.replace(/&lt;/g,'<').replace(/&gt;/g,'>').replace(/&quot;/g,'"').replace(/&nbsp;/g,' ').replace(/&#(\d+);/g,(_,n)=>String.fromCodePoint(n)).replace(/&amp;/g,'&');
const link=href=>/^(https?:|mailto:)/.test(href)?href:href.startsWith('#')&&P[href.slice(1)]?SITE+'text/'+href.slice(1)+'.txt':SITE+href;
const squeeze=s=>s.replace(/\s+/g,' ').trim();
const strip=s=>squeeze(s.replace(/<[^>]+>/g,' '));

function toText(html){
  return decode(html
    .replace(/<!--[\s\S]*?-->/g,'')
    .replace(/<(script|style|svg)\b[\s\S]*?<\/\1>/g,'')
    // 탭 이름과 신호등 고르기 버튼은 아래 본문과 겹칩니다.
    .replace(/<div class="(?:tour-labels|signal-pick)"[\s\S]*?<\/div>/g,'')
    .replace(/<span class="shot-notes[\s\S]*?<\/span>/g,'')
    // 그림은 대체 텍스트로 옮기고, 바로 아래 설명과 같으면 생략합니다.
    .replace(/<figure[\s\S]*?<\/figure>/g,figure=>{
      const caption=figure.match(/<figcaption>([\s\S]*?)<\/figcaption>/)?.[1]||'';
      const seen=strip(caption);
      const alts=[...figure.matchAll(/<img[^>]*?\balt="([^"]*)"/g)].map(m=>m[1]).filter(alt=>alt&&!seen.includes(alt));
      const file=figure.match(/<a class="report-preview" href="([^"]+)"/)?.[1];
      const [,title,rest]=caption.match(/^\s*<strong>([\s\S]*?)<\/strong>([\s\S]*)$/)||[,file?strip(figure.match(/<strong>([\s\S]*?)<\/strong>/)[1]).replace(' ↗',''):'',caption];
      return '\n<li>[화면] '+[title,strip(rest),...alts].filter(Boolean).map(strip).join(' — ')+(file?' <a href="'+file+'">PDF</a>':'')+'</li>\n';
    })
    .replace(/<img[^>]*>/g,'')
    // 기술 이름은 쉼표로 구분합니다.
    .replace(/<dd class="chips">([\s\S]*?)<\/dd>/g,(_,chips)=>'<dd>'+chips.replace(/<\/span>\s*<span>/g,', ')+'</dd>')
    .replace(/<thead>[\s\S]*?<\/thead>|<tbody>[\s\S]*?<\/tbody>/g,part=>{
      const rows=[...part.matchAll(/<tr>([\s\S]*?)<\/tr>/g)].map(([,row])=>'| '+[...row.matchAll(/<t[hd][^>]*>([\s\S]*?)<\/t[hd]>/g)].map(([,cell])=>strip(cell)).join(' | ')+' |');
      if(part.startsWith('<thead'))rows.push('|'+' --- |'.repeat(rows[0].split(' | ').length));
      return '\n'+rows.join('\n');
    })
    .replace(/<\/a>\s*<a\b/g,'</a> <a')
    .replace(/<a\b([^>]*)>([\s\S]*?)<\/a>/g,(_,attrs,text)=>{
      const attr=name=>attrs.match(new RegExp(name+'="([^"]*)"'))?.[1];
      return '['+(strip(text).replace(' ↗','')||attr('aria-label'))+']('+link(decode(attr('href')))+')';
    })
    .replace(/<h1[^>]*>([\s\S]*?)<\/h1>/g,(_,t)=>'\n\n# '+strip(t)+'\n\n')
    .replace(/<h2[^>]*>([\s\S]*?)<\/h2>/g,(_,t)=>'\n\n## '+strip(t)+'\n\n')
    .replace(/<h3[^>]*>([\s\S]*?)<\/h3>|<summary[^>]*>([\s\S]*?)<\/summary>/g,(_,a,b)=>'\n\n### '+strip(a||b)+'\n\n')
    .replace(/<dt>([\s\S]*?)<\/dt>\s*<dd[^>]*>/g,(_,t)=>'\n- **'+strip(t)+'** ')
    .replace(/<li[^>]*>\s*<b>([\s\S]*?)<\/b>/g,(_,t)=>'\n- **'+strip(t)+'** ')
    .replace(/<li[^>]*>/g,'\n- ')
    .replace(/<div class="stat"><b>([\s\S]*?)<\/b>/g,(_,t)=>'\n- **'+strip(t)+'** ')
    .replace(/<\/(li|dd)>/g,'\n').replace(/<\/(p|ul|ol|dl|table|section|header|blockquote)>|<(p|blockquote|table|ul|ol|dl)\b[^>]*>/g,'\n\n')
    .replace(/<\/?div[^>]*>/g,'\n').replace(/<[^>]+>/g,' '))
    .split('\n').map(line=>line.replace(/[ \t]+/g,' ').trim()).join('\n')
    // 목록 표시만 남은 줄은 다음 줄과 잇습니다.
    .replace(/^-\n+(?=[^\n-])/gm,'- ')
    .replace(/\n{3,}/g,'\n\n').replace(/^(- .*)\n\n(?=- )/gm,'$1\n').trim()+'\n';
}

const card=id=>{
  const p=P[id],result=[['성과',p.perf],['운영',p.ops],['수상',p.award]].filter(([,v])=>v).map(([k,v])=>k+': '+v);
  return {p,facts:['역할: '+p.crole,'핵심 구현: '+p.impl,...result,'기술: '+p.tags.join(', ')]};
};
const files={};
for(const id of ALL){
  const html=vm.runInContext('detailHTML('+JSON.stringify(id)+')',context)
    .replace(/<a class="(?:back|detail-list)"[\s\S]*?<\/a>/g,'')
    .replace(/<div class="toc"[\s\S]*?<\/div>/,'')
    .replace(/<div class="d-cover[\s\S]*?(?=<p class="cs-note"|<div class="d-body">|<dl class="d-meta">)/,'');
  const {p,facts}=card(id),c=p.cover;
  const covers=[...new Set([c.heroAlt,c.alt,c.whole?.alt,...(c.imgs||[]).map(([,alt])=>alt)])].filter(Boolean);
  const intro=[p.desc,facts.map(f=>'- '+f).join('\n'),covers.map(alt=>'- [대표 이미지] '+alt).join('\n')].filter(Boolean).join('\n\n');
  files['text/'+id+'.txt']='조이진 포트폴리오 · '+SITE+'#'+id+'\n\n'+toText(html).replace(/\n## /,'\n## 소개\n\n'+intro+'\n\n## ');
}

// 프로필은 화면 배치 대신 항목별 한 줄로 정리합니다.
const pick=(html,re)=>strip(decode(html.match(re)?.[1]||''));
const block=re=>{const found=page.match(re)?.[0];if(!found)throw new Error('프로필에서 찾지 못했습니다: '+re);return found};
const bio=toText(block(/<div class="bio-copy">[\s\S]*?<\/div>/)).trim();
const education=block(/<section class="profile-education">[\s\S]*?<\/section>/);
const school=pick(education,/<h3>([\s\S]*?)<\/h3>/),major=pick(education,/<p>([\s\S]*?)<\/p>/),period=pick(education,/profile-date">([\s\S]*?)<\/span>/);
const interests=pick(page,/<h2>Interests<\/h2>\s*<p>([\s\S]*?)<\/p>/);
const skills=[...block(/<div id="skills-about">[\s\S]*?<\/section>/).matchAll(/<div><span>([\s\S]*?)<\/span><ul>([\s\S]*?)<\/ul>/g)]
  .map(([,name,list])=>[strip(decode(name)),[...list.matchAll(/<li>([\s\S]*?)<\/li>/g)].map(([,item])=>strip(decode(item)))]);
const awards=[...block(/<ol class="profile-awards">[\s\S]*?<\/ol>/).matchAll(/<li>([\s\S]*?)<\/li>/g)].map(([,item])=>{
  const id=item.match(/class="work" href="#([^"]+)"/)?.[1];
  return {year:pick(item,/<time[^>]*>([\s\S]*?)<\/time>/),prize:pick(item,/<h3>([\s\S]*?)<\/h3>/),contest:pick(item,/<p>([\s\S]*?)<\/p>/),id,work:id?P[id].title:pick(item,/class="work">([\s\S]*?)<\/span>/)};
});
if(!school||!major||!interests||!skills.length||!awards.length||awards.some(a=>!a.prize||!a.contest||!a.work))throw new Error('프로필 항목이 비어 있습니다.');
const title=pick(page,/<title>조이진 포트폴리오 · ([\s\S]*?)<\/title>/);
const EMAIL='se1106@jbnu.ac.kr',GITHUB='https://github.com/zohijin-k';
const scope=p=>p.scope==='Team'?'팀 프로젝트':'개인 프로젝트';
const repo=p=>p.links.find(([label])=>label==='GitHub')[1];
files['llms.txt']=`# 조이진 포트폴리오

> ${page.match(/<meta name="description" content="([^"]+)"/)[1]}

이 파일만 읽어도 전체를 파악할 수 있습니다. 프로젝트 링크를 열면 설명, 표, 트러블슈팅이 접힌 부분까지 모두 들어 있는 텍스트가 나옵니다. 사이트 화면은 자바스크립트로 그리므로 텍스트 파일을 읽는 편이 정확합니다.

## 한눈에 보기

- 이름: 조이진 (Ijin Jo)
- 직함: ${title}
- 학력: ${school} ${major} (${period})
- 관심 분야: ${interests}
- 대표 프로젝트: ${FEATURED.map(id=>`[${P[id].title}](${SITE}text/${id}.txt)`).join(', ')}
- 이력서: [국문 PDF](${SITE}files/cv-ko.pdf), [English PDF](${SITE}files/cv-en.pdf)
- 연락처: ${EMAIL}, ${GITHUB}

## 소개

${bio}

## 프로젝트

대표 프로젝트부터 적었습니다.

${ALL.map(id=>{const {p,facts}=card(id);return `### [${p.title}](${SITE}text/${id}.txt)\n\n${p.desc}\n\n${['구분: '+scope(p)+' · '+p.year,...facts,'저장소: '+repo(p),'화면: '+SITE+'#'+id].map(f=>'- '+f).join('\n')}`}).join('\n\n')}

## 수상

${awards.map(a=>`- ${a.year} · ${a.prize} · ${a.contest} · 프로젝트: ${a.id?`[${a.work}](${SITE}text/${a.id}.txt)`:a.work}`).join('\n')}

## 기술

${skills.map(([name,items])=>`- ${name}: ${items.join(', ')}`).join('\n')}
`;

const esc=vm.runInContext('esc',context);
const items=ALL.map(id=>{const {p,facts}=card(id);return `      <li><a href="text/${id}.txt">${esc(p.title)}</a> · ${esc(p.desc)} ${esc(facts.join(' / '))}</li>`}).join('\n');
const list=`<!-- text:start · build-text.mjs가 만듭니다. -->
  <noscript>
    <h2>프로젝트</h2>
    <p>프로젝트, 수상, 기술의 전체 내용은 <a href="llms.txt">llms.txt</a>에 있습니다.</p>
    <ul>
${items}
    </ul>
  </noscript>
  <!-- text:end -->`;
const marks=/<!-- text:start[\s\S]*?<!-- text:end -->/;
if(!marks.test(page))throw new Error('index.html에 text:start와 text:end 표시가 없습니다.');
// 검색 엔진과 에이전트가 사람, 프로젝트, 수상을 구분해 읽는 구조화 데이터입니다.
const data={'@context':'https://schema.org','@type':'ProfilePage',url:SITE,inLanguage:'ko',
  mainEntity:{'@type':'Person',name:'조이진',alternateName:'Ijin Jo',jobTitle:title,email:EMAIL,url:SITE,sameAs:[GITHUB],
    affiliation:{'@type':'CollegeOrUniversity',name:school},
    knowsAbout:skills.flatMap(([,items])=>items),
    award:awards.map(a=>`${a.prize}, ${a.contest} (${a.year}, ${a.work})`)},
  hasPart:ALL.map(id=>{const p=P[id];return {'@type':'CreativeWork',name:p.title,description:p.desc,creditText:scope(p)+' · '+p.crole,keywords:p.tags.join(', '),url:SITE+'text/'+id+'.txt',sameAs:repo(p)}})};
const dataMarks=/<!-- data:start[\s\S]*?<!-- data:end -->/;
if(!dataMarks.test(page))throw new Error('index.html에 data:start와 data:end 표시가 없습니다.');
// noscript를 건너뛰는 도구를 위해 프로젝트 화면에도 같은 목록을 넣습니다. 화면에서는 list.js가 카드로 바꿉니다.
const listMarks=/<!-- list:start[\s\S]*?<!-- list:end -->/;
if(!listMarks.test(page))throw new Error('index.html에 list:start와 list:end 표시가 없습니다.');
files['index.html']=page.replace(marks,()=>list).replace(listMarks,()=>`<!-- list:start · build-text.mjs가 만듭니다. -->
    <p>프로젝트, 수상, 기술의 전체 내용은 <a href="llms.txt">llms.txt</a>에 있습니다.</p>
    <ul>
${items}
    </ul>
    <!-- list:end -->`).replace(dataMarks,()=>`<!-- data:start · build-text.mjs가 만듭니다. -->
<script type="application/ld+json">${JSON.stringify(data).replace(/</g,'\\u003c')}</script>
<!-- data:end -->`);

const stale=existsSync('text')?readdirSync('text').map(f=>'text/'+f).filter(f=>!files[f]):[];
if(process.argv.includes('--check')){
  const wrong=[...stale,...Object.keys(files).filter(f=>!existsSync(f)||readFileSync(f,'utf8')!==files[f])];
  // 화면에 새 형식을 추가했을 때 텍스트에서 빠지는 문장을 찾습니다. 탭과 목차 이름은 본문과 겹쳐 제외합니다.
  const plain=t=>t.replace(/\]\([^)]*\)/g,'').replace(/[\s|[\]*]/g,'');
  for(const id of ALL){
    const text=plain(files['text/'+id+'.txt']);
    const walk=(value,key)=>{
      if(value&&typeof value==='object')Object.entries(value).forEach(([k,v])=>walk(v,k));
      else if(typeof value==='string'&&/[가-힣]/.test(value)&&!['label','nav','url'].includes(key)&&!/^https?:/.test(value)
        &&!plain(value).split(',').every(part=>text.includes(part)))wrong.push(id+' 누락: '+value.slice(0,60));
    };
    walk(P[id]);
  }
  if(wrong.length){console.error('node build-text.mjs로 갱신하세요.\n'+wrong.join('\n'));process.exit(1)}
  console.log('PASS text version matches '+ALL.length+' projects');
}else{
  mkdirSync('text',{recursive:true});
  for(const [file,text] of Object.entries(files))writeFileSync(file,text);
  stale.forEach(file=>rmSync(file));
}

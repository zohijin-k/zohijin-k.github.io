import assert from 'node:assert/strict';
import {readFileSync,existsSync} from 'node:fs';
import vm from 'node:vm';

const html=readFileSync('index.html','utf8');
for(const [,source] of html.matchAll(/<script>([\s\S]*?)<\/script>/g)) new vm.Script(source);
const data=html.slice(html.indexOf('const STEPNAV_CODE='),html.indexOf('\nconst VIEWS='));
const {P:projects,ALL:ids}=vm.runInNewContext(data+'\n;({P,ALL})',{}, {timeout:2000});
for(const lang of ['ko','en']){
  const file='cv-'+lang+'.pdf';
  const pdf=readFileSync(file);
  assert(pdf.equals(readFileSync('files/'+file)),file+' link aliases differ');
  assert(pdf.includes('https://onesto.re/0001008195'),file+' missing TRIPICK store link');
  assert(!pdf.includes('tripick-retour.vercel.app'),file+' still links to the TRIPICK web demo');
  for(const id of ids) assert(pdf.includes('https://zohijin-k.github.io/#'+id),file+' missing link to '+id);
}
const cv=readFileSync('build.py','utf8');
for(const id of ids){
  assert(cv.includes('"'+id+'"'),id+' missing from CV');
  const p=projects[id];
  for(const [,path] of JSON.stringify(p).matchAll(/"(img\/[^"]+)"/g)){
    assert(existsSync(path),id+' missing '+path);
  }
  for(const s of p.secs){
    if(s.srcNote)assert(s.srcNote.t.includes(s.srcNote.link),id+' link text mismatch');
    for(const table of s.tables||[])assert(table.rows.every(row=>row.length===table.head.length));
  }
}
const report=readFileSync('files/eaai-kimchi-report.pdf');
assert.equal(report.subarray(0,5).toString(),'%PDF-');
assert(projects.eaai.links.some(([,url])=>url==='files/eaai-kimchi-report.pdf'));
assert.equal(projects.syne.video,'pSx3Z_whBS0');
assert(projects.syne.links.some(([,url])=>url==='https://youtu.be/'+projects.syne.video));
assert(projects.aquadex.secs.some(s=>s.l==='Storage' && s.tables[0].rows.length>=3));
console.log('PASS scripts, project images, links, tables and demo');

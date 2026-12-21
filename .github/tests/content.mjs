import assert from 'node:assert/strict';
import {readFileSync,existsSync} from 'node:fs';
import vm from 'node:vm';

const html=readFileSync('index.html','utf8');
for(const [,source] of html.matchAll(/<script>([\s\S]*?)<\/script>/g)) new vm.Script(source);
const data=html.slice(html.indexOf('const STEPNAV_CODE='),html.indexOf('\nconst PC='));
const projects=vm.runInNewContext(data+'\nP',{}, {timeout:2000});
for(const id of ['aquadex','speakup','syne','simbly','eaai']){
  const p=projects[id];
  for(const [,path] of JSON.stringify(p).matchAll(/"(img\/[^"]+)"/g)){
    assert(existsSync(path),id+' missing '+path);
  }
  for(const s of p.secs){
    if(s.srcNote)assert(s.srcNote.t.includes(s.srcNote.link),id+' link text mismatch');
    for(const table of s.tables||[])assert(table.rows.every(row=>row.length===table.head.length));
  }
}
assert.equal(projects.syne.video,'pSx3Z_whBS0');
assert(projects.syne.links.some(([,url])=>url==='https://youtu.be/'+projects.syne.video));
assert(projects.aquadex.secs.some(s=>s.l==='Storage' && s.tables[0].rows.length>=3));
console.log('PASS scripts, project images, links, tables and demo');

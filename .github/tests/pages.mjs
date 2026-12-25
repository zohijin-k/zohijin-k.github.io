import assert from 'node:assert/strict';
import {pathToFileURL} from 'node:url';
const {chromium}=await import(process.env.PLAYWRIGHT_MODULE);
const browser=await chromium.launch({channel:'chrome'});
const pages={
  docai:'신청·심사 지원 시스템',
  mapi:'HTTP 200만으로',
  tripick:'TRIPICK Score',
  stepnav:'웹에서 정책 찾기',
  aquadex:'표본 정보와 사진을 함께 저장하는 방법',
  syne:'재생 중단과 복구',
  speakup:'근삿값',
  simbly:'30Hz 화면에서 60fps',
  eaai:'추천 결과를 다시 확인하는 방법'
};
try{
  for(const [width,colorScheme] of [[360,'dark'],[390,'light'],[768,'dark'],[1280,'light'],[1440,'dark']]){
    const page=await browser.newPage({viewport:{width,height:844},colorScheme});
    const errors=[];
    page.on('pageerror',error=>errors.push(error.message));
    // Avoid analytics, external fonts and actual media playback in CI.
    await page.route(/^https?:/,route=>route.fulfill({status:204}));
    const base=pathToFileURL('index.html').href;
    for(const view of ['home','about','projects']){
      if(view==='home' && width<=700)await page.emulateMedia({reducedMotion:'reduce'});
      await page.goto(base+'#'+view);
      const root=page.locator('#v-'+view);
      await root.waitFor({timeout:5000});
      assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),view+' overflow at '+width);
      if(view==='home' && width<=700){
        const slides=root.locator('.rd-slide');
        assert.deepEqual(await slides.evaluateAll(links=>links.map(a=>a.hash.slice(1))),['docai','mapi','tripick']);
        for(let i=0;i<await slides.count();i++){
          await root.locator('.rd-dots button').nth(i).click();
          const slide=slides.nth(i);
          await slide.waitFor({state:'visible',timeout:3000});
          const images=slide.locator('img');
          assert.ok(await images.count());
          for(const img of await images.all()){
            await img.evaluate(el=>el.decode());
            const ok=await img.evaluate(el=>{
              const r=el.getBoundingClientRect(), frame=el.closest('.rd-cover').getBoundingClientRect();
              return r.width>0 && r.height>0 && r.left>=frame.left-1 && r.right<=frame.right+1 &&
                r.top>=frame.top-1 && r.bottom<=frame.bottom+1 &&
                (!el.closest('.browser,.screen') || getComputedStyle(el).objectFit==='contain');
            });
            assert.ok(ok,'clipped home slide '+await slide.getAttribute('href')+' at '+width);
          }
        }
        await page.emulateMedia({reducedMotion:'no-preference'});
      }
      if(view==='projects'){
        const routes=await root.locator('.wc-link').evaluateAll(links=>links.map(a=>a.hash.slice(1)));
        assert.deepEqual(new Set(routes),new Set(Object.keys(pages)));
        assert.equal(await root.locator('#project-guide').count(),0);
        assert.equal(await root.locator('#list-projects .wc-gh').count(),routes.length);
        assert.ok(await root.locator('#list-projects .wc > p').evaluateAll(rows=>
          rows.every(row=>row.scrollHeight<=row.clientHeight+1)
        ),'clipped project text at '+width);
        for(const filter of ['personal','team','awards','all']){
          await root.locator('[data-f="'+filter+'"]').click();
          assert.equal(await root.locator('#list-projects .wc:visible').count(),{personal:6,team:3,awards:0,all:9}[filter]);
        }
      }
    }
    for(const [id,copy] of Object.entries(pages)){
      await page.goto(base+'#'+id);
      const detail=page.locator('#v-detail');
      await detail.getByRole('heading',{level:1}).waitFor({timeout:4000});
      await detail.getByText(copy,{exact:false}).first().waitFor({state:'attached',timeout:4000});
      assert.equal(await detail.locator('iframe').count(),0);
      assert.ok(await detail.locator('.lede').evaluate(el=>el.closest('.d-head').children[1].matches('.d-cover')),id+' cover should follow the intro');
      assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),id+' overflow at '+width);
      if(id==='eaai'){
        const tour=detail.locator('.report-tour');
        const buttons=tour.locator('[data-slide]');
        assert.deepEqual(await buttons.allTextContents(),['분석 요약','무역 통계','PDF 보고서']);
        let firstSize;
        for(const button of await buttons.all()){
          await button.click();
          const image=tour.locator('figure:not([hidden]) img');
          await image.evaluate(el=>el.decode());
          const box=await image.boundingBox();
          assert(box && box.width>0 && box.x>=-1 && box.x+box.width<=width+1);
          const size=[box.width,box.height].map(Math.round);
          firstSize??=size;
          assert.deepEqual(size,firstSize,'EAAI thumbnail changed size at '+width);
        }
        assert.equal(await tour.locator('.report-preview').getAttribute('href'),'files/eaai-kimchi-report.pdf');
      }
      // 노트북 프레임과 화면이 표지 안에 모두 들어가야 합니다.
      for(const laptop of await detail.locator('.d-cover>.browser').all()){
        await laptop.locator('img').evaluate(el=>el.decode());
        assert.ok(await laptop.evaluate(el=>{
          const r=el.getBoundingClientRect(),c=el.parentElement.getBoundingClientRect(),img=el.querySelector('img');
          const base=r.width*.048,foot=r.width*.029,ratio=img.naturalWidth/img.naturalHeight;
          return getComputedStyle(el).visibility==='visible' && r.width>c.width*.6 &&
            r.left-base>=c.left && r.right+base<=c.right && r.top>=c.top && r.bottom+foot<=c.bottom &&
            img.offsetWidth/img.offsetHeight/ratio>.89 && img.offsetWidth/img.offsetHeight/ratio<1.02;
        }),id+' laptop cover at '+width);
      }
      if(id==='mapi'){
        // 좁은 화면에서는 고른 신호등만, 넓은 화면에서는 모두 설명합니다.
        const rows=detail.locator('.signal-list li:visible'),picks=detail.locator('.signal-pick button:visible');
        assert.equal(await picks.count(),width<=700?9:0);
        assert.equal(await rows.count(),width<=700?1:9);
        if(width<=700)for(const pick of await picks.all()){
          await pick.click();
          assert.equal(await pick.getAttribute('aria-pressed'),'true');
          assert.equal(await rows.count(),1);
          assert.equal(await rows.locator('b').innerText(),await pick.innerText());
        }
      }
      if(id==='tripick'){
        assert.equal(await detail.locator('a[href*="tripick-retour.vercel.app"]').count(),0);
        assert.equal(await detail.locator('.d-meta a[href="https://onesto.re/0001008195"]').count(),1);
        assert.doesNotMatch(await detail.locator('.lede').innerText(),/[?？]/);
        assert.equal(await detail.locator('[data-slide]').count(),0);
        const cover=detail.locator('.d-cover');
        const zoom=cover.locator('.zoom');
        const sources=['home','detail','save'].map(name=>'img/tripick-app-preview-'+name+'.webp');
        assert.equal(await zoom.count(),1);
        assert.equal(await cover.locator('.d-cover-hint').count(),1);
        assert.equal(await cover.locator('.phone-shot .phone-display').count(),3);
        assert.deepEqual(await detail.locator('img').evaluateAll(images=>images.map(img=>img.getAttribute('src'))),sources);
        await cover.scrollIntoViewIfNeeded();
        await detail.locator('.d-cover.fit').waitFor();
        await zoom.click();
        const photos=page.locator('#lb:not([hidden]) .lb-photo .phone-shot img');
        assert.deepEqual(await photos.evaluateAll(images=>images.map(img=>img.getAttribute('src'))),sources);
        assert.ok(await photos.evaluateAll(async images=>{
          await Promise.all(images.map(img=>img.decode()));
          return images.every(img=>{
            const r=img.getBoundingClientRect();
            return r.width>0 && r.height>0 && r.left>=-1 && r.right<=innerWidth+1 && r.top>=-1 && r.bottom<=innerHeight+1;
          });
        }));
        await page.keyboard.press('Escape');
        assert.ok(await zoom.evaluate(el=>el===document.activeElement));
      }
      if(id==='stepnav'){
        const links=detail.locator('.d-meta a');
        assert.equal(await links.count(),2);
        assert.equal(await links.first().getAttribute('href'),'https://stepnav-public-sources.vercel.app/');
        assert.match(await links.first().innerText(),/^StepNav\b/);
        assert.equal(await links.last().getAttribute('href'),'https://github.com/zohijin-k/StepNav');
        const switches=detail.locator('.preview-theme');
        assert.equal(await switches.count(),2);
        const startsDark=colorScheme==='dark';
        const darkImages=detail.locator('.cs-tour img[src^="img/dark/"]');
        assert.equal(await darkImages.count(),startsDark?10:0);
        await switches.first().click();
        assert.equal(await darkImages.count(),startsDark?0:10);
        for(const [selector,counts] of [['.grouped-tour',[3,3]],['.policy-tour',[1,1,1,1]]]){
          const tour=detail.locator(selector);
          let firstSize;
          const sizeOf=locator=>locator.evaluate(el=>{
            const {width,height}=el.getBoundingClientRect();
            return [Math.round(width),Math.round(height)];
          });
          for(const [i,count] of counts.entries()){
            await tour.locator('[data-slide]').nth(i).click();
            const zoom=tour.locator('figure:not([hidden]) .zoom');
            assert.equal(await zoom.count(),1);
            assert.equal(await zoom.locator('img').count(),count);
            const preview=await sizeOf(zoom.locator('img').first());
            await zoom.click();
            const photos=page.locator('#lb:not([hidden]) .lb-photo img');
            assert.equal(await photos.count(),count);
            assert.equal(await photos.evaluateAll((list,dark)=>list.every(img=>img.src.includes('/img/dark/')===dark),!startsDark),true);
            assert.ok(await photos.evaluateAll(async images=>{
              await Promise.all(images.map(img=>img.decode()));
              return images.every(img=>{
                const r=img.getBoundingClientRect();
                return r.width>0&&r.left>=-1&&r.right<=innerWidth+1&&r.top>=-1&&r.bottom<=innerHeight+1;
              });
            }));
            if(selector==='.grouped-tour'){
              const size={preview,expanded:await sizeOf(photos.first())};
              assert.ok(size.preview.every(n=>n>0));
              firstSize??=size;
              assert.deepEqual(size,firstSize,'StepNav phone scale changed at '+width);
              console.log(width,i,size);
            }
            await page.keyboard.press('Escape');
            assert.ok(await zoom.evaluate(el=>el===document.activeElement));
          }
        }
        await switches.last().click();
        assert.equal(await darkImages.count(),startsDark?10:0);
      }
      if(id==='syne'){
        const button=detail.getByRole('button',{name:'SYNE 데모 영상 재생'});
        await button.click({timeout:3500});
        assert.match(await detail.locator('iframe').getAttribute('src'),/^https:\/\/www\.youtube-nocookie\.com\/embed\/pSx3Z_whBS0\?/);
        await page.goto(base+'#projects');
        await detail.locator('iframe').waitFor({state:'detached',timeout:2000});
      }
      console.log('PASS',width,id);
    }
    assert.deepEqual(errors,[]);
    await page.close();
  }
}finally{await browser.close()}

import assert from 'node:assert/strict';
import {pathToFileURL} from 'node:url';
const {chromium}=await import(process.env.PLAYWRIGHT_MODULE);
const browser=await chromium.launch({channel:'chrome'});
const pages={
  aquadex:'표본 정보와 사진을 함께 저장하는 방법',
  syne:'재생 중단과 복구',
  speakup:'근삿값',
  simbly:'30Hz 화면에서 60fps',
  eaai:'추천 결과를 다시 확인하는 방법'
};
try{
  for(const width of [390,1280]){
    const page=await browser.newPage({viewport:{width,height:844}});
    const errors=[];
    page.on('pageerror',error=>errors.push(error.message));
    // Avoid analytics, external fonts and actual media playback in CI.
    await page.route(/^https?:/,route=>route.fulfill({status:204}));
    const base=pathToFileURL('index.html').href;
    for(const [id,copy] of Object.entries(pages)){
      await page.goto(base+'#'+id);
      const detail=page.locator('#v-detail');
      await detail.getByRole('heading',{level:1}).waitFor({timeout:4000});
      await detail.getByText(copy,{exact:false}).first().waitFor({state:'attached',timeout:4000});
      assert.equal(await detail.locator('iframe').count(),0);
      assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),id+' overflow at '+width);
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

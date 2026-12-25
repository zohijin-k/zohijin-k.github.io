/* 표지 화면이 잘리지 않도록 카드 크기에 맞춥니다. */
window.rdFit=c=>{if(c?.classList.contains("demo-player"))return;const px=v=>parseFloat(v)||0,el=c&&c.firstElementChild;if(!el||!c.clientHeight)return;
    const cs=getComputedStyle(c),W=c.clientWidth-px(cs.paddingLeft)-px(cs.paddingRight),H=c.clientHeight-px(cs.paddingTop)-px(cs.paddingBottom);
    // 노트북 프레임의 크기는 CSS에서 정합니다.
    if(el.matches('.browser')){c.classList.add('fit');return}
    if(el.dataset.ar){if(W>0&&H>0){el.style.width=Math.floor(Math.min(W,H*parseFloat(el.dataset.ar)))+'px';c.classList.add('fit')}return}
    const ims=[...el.querySelectorAll('img')];if(!ims.length){c.classList.add('fit');return}
    if(ims.some(im=>!im.naturalWidth)||W<=0||H<=0)return;
    const ar=im=>el.classList.contains('rd-trio')?420/874:im.naturalWidth/im.naturalHeight;
    if(el.matches('.phones')){const g=px(getComputedStyle(el).columnGap)*(ims.length-1),sum=ims.reduce((a,im)=>a+ar(im),0),h=Math.min(H*(el.classList.contains('rd-trio')?.9:1),(W-g)/sum);
      ims.forEach(im=>{im.closest('.phone-shot').style.width=Math.floor(h*ar(im))+'px'})}
    else{const es=getComputedStyle(el),ex=px(es.paddingLeft)+px(es.paddingRight)+px(es.borderLeftWidth)+px(es.borderRightWidth),ey=px(es.paddingTop)+px(es.paddingBottom)+px(es.borderTopWidth)+px(es.borderBottomWidth);
      el.style.width=Math.floor(Math.min(W,(H-ey)*ar(ims[0])+ex))+'px'}
    c.classList.add('fit')};
/* Awards: 상 아래에 붙는 작은 프로젝트 카드 */
document.querySelectorAll('#awards-list [data-k]').forEach(el=>{const p=P[el.dataset.k];
  el.insertAdjacentHTML('beforeend',`<a class="aw-card" href="#${el.dataset.k}"><img src="${(p.cover.whole||p.cover).img}" alt="" loading="lazy" decoding="async"><span><b>${esc(p.title)}</b><small>${esc(p.sub)}</small><span class="wc-meta"><span class="wc-chip">${esc(p.scope)}</span></span></span></a>`)});
/* 홈 슬라이드 */
(()=>{const root=document.getElementById('rd-show');if(!root)return;
  const keys=FEATURED,stage=root.querySelector('.rd-stage'),dots=root.querySelector('.rd-dots'),cap=root.querySelector('.rd-cap'),auto=root.querySelector('[data-action=autoplay]');
  stage.insertAdjacentHTML('afterbegin',keys.map((k,i)=>`<a class="rd-slide" href="#${k}"${i?' hidden':''} aria-label="${esc(P[k].title)} 상세 보기"><div class="d-cover rd-cover" style="${pcs(k)}">${coverHTML(P[k],false,true)}</div></a>`).join(''));
  // 표지 왼쪽과 오른쪽에 은은하게 번지는 두 색
  const palette={
    docai:['#468bff','#28c5a1'],
    mapi:['#7962e9','#50b98e'],
    eaai:['#3460eb','#5fc9ed'],
    stepnav:['#269c76','#bed245'],
    simbly:['#e5a640','#7cb153'],
    aquadex:['#0d968a','#69acda'],
    syne:['#7154ce','#e97549'],
    tripick:['#249780','#e9a04a'],
    speakup:['#6364eb','#d87dcc']
  };
  dots.innerHTML=keys.map((k,i)=>`<button type="button" data-i="${i}" aria-label="${esc(P[k].title)}" title="${esc(P[k].title)}" aria-current="${i===0}"></button>`).join('');
  const fitStage=()=>stage.style.setProperty('--h',stage.clientHeight+'px');
  showStepNavTheme(document.getElementById('theme-btn').classList.contains('is-dark'),stage);
  stage.querySelectorAll('.rd-slide img[srcset]').forEach(im=>im.sizes='(max-width:700px) 92vw, 800px');
  if(startsOnHome)stage.querySelectorAll('.rd-slide:not([hidden]) img').forEach(im=>{
    im.fetchPriority='high';im.decoding='sync';
    im.loading='eager';
  });

  const slides=[...stage.querySelectorAll('.rd-slide')];
  let drag=null,i=0,timer=0,playing=false,autoStart=!reduceMotion.matches;
  // 화살표가 없는 좁은 화면에서는 슬라이드를 옆으로 밀어 전환합니다.
  const narrow=matchMedia('(max-width:900px)');
  const at=n=>slides[(n+keys.length)%keys.length],shift=x=>`translateX(${x}px)`;
  let moves=[];
  const rest=()=>{moves.forEach(m=>m.cancel());moves=[];slides.forEach((el,j)=>{el.style.transform='';el.hidden=el.inert=j!==i})};
  // cur는 x에서 제자리로, other는 cur의 side쪽(-1 왼쪽, 1 오른쪽)에 붙어 화면 밖으로 나갑니다.
  const glide=(cur,other,side,x,released)=>{
    const w=stage.clientWidth,opt=released
      ?{duration:Math.min(380,Math.max(200,360*Math.abs(x)/w)),easing:'cubic-bezier(.2,.7,.2,1)'}
      :{duration:460,easing:'cubic-bezier(.45,0,.15,1)'};
    other.hidden=false;
    moves=[cur.animate({transform:[shift(x),shift(0)]},opt),other.animate({transform:[shift(x+side*w),shift(side*w)]},opt)];
    moves[1].onfinish=()=>{if(other!==slides[i])other.hidden=true};
  };
  // x: 손을 뗀 순간 지금 슬라이드가 밀려 있던 거리
  const show=(n,x)=>{const from=slides[i],dir=Math.sign(n-i);i=(n+keys.length)%keys.length;
    rest();
    if(dir&&narrow.matches&&!reduceMotion.matches)glide(slides[i],from,-dir,(x||0)+dir*stage.clientWidth,x!==undefined);
    [...dots.children].forEach((d,j)=>d.setAttribute('aria-current',String(j===i)));
    const key=keys[i],p=P[key],[a,b]=palette[key]||PC[key];
    root.style.setProperty('--ink-a',a);
    root.style.setProperty('--ink-b',b);
    cap.href='#'+key;
    cap.innerHTML=`<b>${esc(p.title)}</b><span>${esc(p.sub)}</span>`;
  };
  const canAdvance=()=>playing&&!drag&&pop.hidden&&!document.hidden&&stage.offsetParent!==null;
  const arm=()=>{
    clearTimeout(timer);
    if(!playing)return;
    // 자동 전환 직전에 다음 한 장만 준비합니다.
    timer=setTimeout(()=>{
      if(canAdvance()&&!navigator.connection?.saveData){
        slides[(i+1)%slides.length].querySelectorAll('img').forEach(im=>im.loading='eager');
      }
      timer=setTimeout(()=>{
        if(canAdvance())show(i+1);
        arm();
      },1500);
    },5500);
  };
  const setPlaying=on=>{
    playing=on;
    auto.classList.toggle('paused',!on);
    auto.setAttribute('aria-label',on?'자동 넘김 멈추기':'자동 넘김 재생');
    cap.setAttribute('aria-live',on?'off':'polite');
    arm();
  };
  root.addEventListener('click',e=>{
    const b=e.target.closest('[data-action],[data-i]');
    if(!b)return;
    if(b===auto){autoStart=!playing;setPlaying(autoStart);return}
    setPlaying(false);
    show(b.dataset.action==='prev'?i-1:b.dataset.action==='next'?i+1:Number(b.dataset.i));
  });
  root.addEventListener('keydown',e=>{
    if(!['ArrowLeft','ArrowRight'].includes(e.key))return;
    e.preventDefault();
    const onSlide=slides.includes(e.target);
    setPlaying(false);
    show(i+(e.key==='ArrowLeft'?-1:1));
    if(onSlide)slides[i].focus({preventScroll:true});
    else if(dots.contains(e.target))dots.children[i].focus({preventScroll:true});
  });
  root.addEventListener('focusin',e=>{if(e.target!==auto&&playing)setPlaying(false)});
  reduceMotion.addEventListener('change',()=>{autoStart=false;setPlaying(false)});
  // 직접 넘기면 멈추고, 홈에 다시 들어오면 재생합니다. 버튼으로 멈춘 경우에는 그대로 둡니다.
  window.addEventListener('portfolio-view',()=>setPlaying(autoStart&&!root.closest('main').hidden));
  let start=null,swiped=false;
  stage.addEventListener('pointerdown',e=>{
    if(!e.isPrimary)return;
    start=e.target.closest('.rd-circle')?null:e;
    swiped=false;
    if(playing)setPlaying(false);
    if(start&&narrow.matches)[i-1,i+1].forEach(n=>at(n).querySelectorAll('img').forEach(im=>im.loading='eager'));
  });
  stage.addEventListener('pointermove',e=>{
    if(!start||start.pointerId!==e.pointerId||!narrow.matches)return;
    if(!drag){
      const dx=Math.abs(e.clientX-start.clientX),dy=Math.abs(e.clientY-start.clientY);
      if(Math.max(dx,dy)<6)return;
      if(dy>dx*1.4){start=null;return}
      // 넘어가는 중에 잡으면 그 자리에서 이어서 끕니다.
      const base=new DOMMatrix(getComputedStyle(slides[i]).transform).m41;
      drag={base,from:e.clientX-base,last:e.clientX,time:e.timeStamp,speed:0,x:0};
      swiped=true;
      stage.setPointerCapture(e.pointerId);
    }
    const w=stage.clientWidth,x=Math.max(-w,Math.min(w,e.clientX-drag.from)),side=x<0?1:-1,next=at(i+side),dt=e.timeStamp-drag.time;
    if(dt>0){drag.speed=.6*(e.clientX-drag.last)/dt+.4*drag.speed;drag.last=e.clientX;drag.time=e.timeStamp}
    drag.x=x;
    if(moves.length||next.hidden)rest();
    next.hidden=false;
    slides[i].style.transform=shift(x);
    next.style.transform=shift(x+side*w);
  });
  // 옆으로 끄는 동안에는 사파리가 페이지 스크롤로 가로채지 않게 합니다.
  stage.addEventListener('touchmove',e=>{if(drag&&e.cancelable)e.preventDefault()},{passive:false});
  const release=(e,cancelled)=>{
    const {x,base,speed,time}=drag,side=x<0?1:-1,v=e.timeStamp-time>120?0:speed,flick=Math.abs(v)>.2;
    drag=null;start=null;
    // 앞 카드가 다 들어오기 전에 같은 방향으로 또 넘기면 한 장 더 넘어갑니다.
    const again=flick&&base&&Math.sign(v)===side&&Math.sign(x-base)===Math.sign(v);
    const go=x&&(flick?Math.sign(v)===-side:Math.abs(x)>stage.clientWidth*((x-base)*x>0?.2:.5));
    if(!cancelled&&(again||go))show(i+(again?-side:side),x);
    else{rest();if(x&&!reduceMotion.matches)glide(slides[i],at(i+side),side,x,true)}
    arm();
  };
  stage.addEventListener('pointercancel',e=>{if(drag)release(e,true);start=null});
  stage.addEventListener('pointerup',e=>{
    if(!start||start.pointerId!==e.pointerId)return;
    if(drag){release(e);return}
    const dx=e.clientX-start.clientX,dy=e.clientY-start.clientY;
    start=null;
    swiped=Math.abs(dx)>36&&Math.abs(dx)>Math.abs(dy)*1.3;
    if(swiped){show(i+(dx<0?1:-1));arm()}
  });
  stage.addEventListener('click',e=>{if(swiped&&e.target.closest('.rd-slide')){e.preventDefault();swiped=false}},true);
  stage.addEventListener('dragstart',e=>e.preventDefault());
  if('ResizeObserver' in window)new ResizeObserver(fitStage).observe(stage);
  window.addEventListener('portfolio-view',()=>requestAnimationFrame(fitStage));
  setPlaying(autoStart&&!root.closest('main').hidden);show(0);fitStage();
})();
/* 프로젝트 목록 표지 */
(()=>{const list=document.getElementById('list-projects');if(!list)return;
  const all=()=>list.querySelectorAll('.wc .cover').forEach(window.rdFit);
  list.addEventListener('load',e=>{const c=e.target.closest&&e.target.closest('.cover');if(c)window.rdFit(c)},true);
  new MutationObserver(all).observe(list,{childList:true});
  if('ResizeObserver' in window)new ResizeObserver(all).observe(list);
  window.addEventListener('portfolio-view',()=>requestAnimationFrame(all));all();
})();
/* 상세 표지 */
(()=>{const v=document.getElementById('v-detail');if(!v)return;
  const all=()=>v.querySelectorAll('.d-cover').forEach(window.rdFit);
  v.addEventListener('load',e=>{const c=e.target.closest&&e.target.closest('.d-cover');if(c)window.rdFit(c)},true);
  new MutationObserver(all).observe(v,{childList:true});
  if('ResizeObserver' in window)new ResizeObserver(all).observe(v);all();
})();

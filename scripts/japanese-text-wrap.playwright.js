async (page, capture = async () => {}) => {
 const results=[];
 const url=new URL('./',page.url()).href;
 const key='csquest-workshop-journey-story-v2';
 for(const viewport of [{width:1280,height:800},{width:1024,height:768},{width:390,height:844}]){
  const context=await page.context().browser().newContext({viewport,reducedMotion:'reduce'});
  const p=await context.newPage(),errors=[],checks={};
  p.setDefaultTimeout(9000);
  p.on('pageerror',error=>errors.push(error.message));
  let stage='start';
  async function check(name,root,items,expected){
   stage=name;
   const scope=p.locator(root);
   await scope.waitFor();
   const report=await scope.evaluate(async (node,items)=>{
    await document.fonts.ready;
    const visible=el=>el.getClientRects().length&&getComputedStyle(el).visibility==='visible';
    const fragments=[];
    function checkText(text,offset,length){
     const range=document.createRange();
     range.setStart(text,offset);
     range.setEnd(text,offset+length);
     const rows=new Set([...range.getClientRects()].filter(rect=>rect.width>0).map(rect=>Math.round(rect.top)));
     if(rows.size!==1)fragments.push(text.data.slice(offset,offset+length));
    }
    const textNodes=document.createTreeWalker(node,NodeFilter.SHOW_TEXT);
    let ratios=0;
    while(textNodes.nextNode()){
     const text=textNodes.currentNode;
     if(!visible(text.parentElement)||['OPTION','SCRIPT','STYLE'].includes(text.parentElement.tagName))continue;
     for(const match of text.data.matchAll(/\d+\s*[/／]\s*\d+(?: ?(?:か所|件|人|通|枚|組|個|回|刻|分|歩))?/gu)){
      ratios++;
      checkText(text,match.index,match[0].length);
     }
    }
    const labels=[];
    for(const item of node.querySelectorAll(items)){
     if(!visible(item))continue;
     labels.push(item.textContent.trim().replace(/\s*・$/u,''));
     if(item.classList.contains('quest-board-meta-group')){
      const singleLine=item.cloneNode(true);
      Object.assign(singleLine.style,{position:'absolute',visibility:'hidden',inlineSize:'max-content',maxInlineSize:'none',whiteSpace:'nowrap'});
      item.parentElement.append(singleLine);
      const fits=singleLine.getBoundingClientRect().width<=item.parentElement.clientWidth;
      singleLine.remove();
      if(!fits)continue;
     }
     for(const child of item.childNodes){
      if(child.nodeType===Node.TEXT_NODE&&child.data.trim())checkText(child,0,child.data.length);
     }
     if(item.scrollWidth>item.clientWidth+1)fragments.push(`Overflow: ${item.textContent}`);
    }
    const overflow=[document.documentElement,node].flatMap(el=>el.scrollWidth>el.clientWidth?[el.id||el.tagName]:[]);
    return {ratios,labels,fragments,overflow};
   },items);
   if(report.fragments.length||report.overflow.length||!expected(report)){
    throw Error(name+' '+JSON.stringify(report));
   }
   checks[name]={ratios:report.ratios,items:report.labels.length};
   await capture(p,name,viewport);
  }
  const metrics='.metric-value, .travel-journal-count';
  const atLeastOne=report=>report.ratios>0;
  try{
   await p.goto(url);
   const {seed,everyQuest}=await p.evaluate(async()=>{
    const {storyRegions,worldRegionQuests}=await import('./src/world-progress.js');
    const {climaxSteps}=await import('./src/story-climax.js');
    const {travelIds}=await import('./src/travel-map.js');
    const {questDefinitions}=await import('./src/quest-registry.js');
    const completed=[...new Set(storyRegions.flatMap(id=>worldRegionQuests[id].slice(0,2)))];
    const seed={program:['forward','forward'],executed:true,completed,place:'choices',storyHeard:storyRegions,
     storyReflectionSeen:true,storyGatheringSeen:true,storyClimaxHistory:climaxSteps.map(step=>step.answer),
     storyClimaxComplete:true,travelKnown:travelIds,travelNew:['guide']};
    return {seed,everyQuest:[...questDefinitions.keys()].filter(id=>id!=='workshop-opening')};
   });
   const resume=async record=>{
    await p.evaluate(({key,record})=>localStorage.setItem(key,JSON.stringify(record)),{key,record});
    await p.reload();
    await p.locator('#continue').click();
   };
   await p.locator('#new').click();
   await check('intro','#app',metrics,()=>true);
   await p.locator('#settings').click();
   await check('settings','.settings-dialog[open]',metrics,()=>true);
   await p.keyboard.press('Escape');
   await p.locator('#next').click();
   await p.locator('#accept').click();
   await p.locator('[data-command=forward]').click();
   await p.locator('[data-command=forward]').click();
   await p.locator('#execute').click();
   if(!await p.locator('#success-dialog[open]').isVisible())await p.locator('#open-result').click();
   await check('success','#success-dialog[open]',metrics,()=>true);
   await p.locator('#return').click();
   await check('result','#app',metrics,()=>true);
   await resume(seed);
   await p.locator('.travel-journal-count:not([hidden])').waitFor();
   await check('hub','#app',metrics,atLeastOne);
   await p.locator('#travel').click();
   const detail='#travel-detail';
   const mapItems='.inline-items > span, .travel-legend > span';
   await p.locator('#travel-list').selectOption('workshop');
   await check('map-current',detail,mapItems,report=>report.labels.includes('現在地'));
   await p.locator('#travel-list').selectOption('guide');
   await check('map-fresh',detail,mapItems,report=>['新しい旅先','未到達','地域のお手伝い 0 / 2','依頼 0 /'].every(prefix=>report.labels.some(label=>label.startsWith(prefix))));
   await p.locator('#travel-list').selectOption('harbor');
   await check('map-completed',detail,mapItems,report=>report.labels.includes('地域のお手伝い済み'));
   await p.locator('.travel-sidebar .open-quest-board').click();
   await p.locator('#quest-board-area:not([disabled])').waitFor();
   await p.locator('#quest-board-area').selectOption('FPL');
   await p.locator('.quest-board-meta').getByText(/プログラミング言語の基礎/u).first().waitFor();
   await check('board','.adventure-board:has(#quest-board-results)', '.quest-board-meta > span',report=>report.labels.length>3);
   await p.keyboard.press('Escape');
   await resume({...seed,completed:everyQuest,fourFestivalSeen:true});
   await p.locator('#workshop-open-quests').click();
   await check('quest-menu','.windmill-quest-menu',metrics,atLeastOne);
   await resume({...seed,place:'new-quest',newActive:'harbor-work-span'});
   await p.locator('.additional-quest #new-step').waitFor();
   await check('quest','#app',metrics,atLeastOne);
   await resume({...seed,place:'four-festival',fourFestivalSeen:true,fourFestivalFrom:'tailor',completed:everyQuest});
   await p.locator('.four-festival-story').waitFor();
   await check('festival','#app',metrics,()=>true);
   await resume({...seed,completed:everyQuest,fourFestivalSeen:true});
   await p.locator('.travel-journal-record').click();
   const record='.adventure-record[open]';
   await p.locator(record+' .record-total-quests').getByText('2023 / 2023件（100%）').waitFor();
   await check('record',record,metrics,report=>report.labels.includes('2023 / 2023件（100%）'));
   if(viewport.width===390){
    const columns=await p.locator(record+' .record-total-quests').evaluate(card=>getComputedStyle(card).gridColumn);
    if(columns!=='1 / -1')throw Error('The third progress card should fill the second row on a small screen');
   }
   await p.locator(record+' .learning-notes > summary').click();
   await p.locator(record+' .learning-notes-status .metric-value').waitFor();
   await check('learning-notes',record,metrics,atLeastOne);
   await p.keyboard.press('Escape');
   await p.reload();
   await p.locator('.title-progress .metric-value').waitFor();
   await check('title','#app',metrics,atLeastOne);
   await p.goto(new URL('sources.html',url).href);
   await check('sources','.sources-page',metrics,()=>true);
   results.push({viewport,ok:errors.length===0,checks,errors});
  }catch(error){results.push({viewport,ok:false,stage,error:String(error),checks,errors});}
  finally{await context.close();}
 }
 return {ok:results.every(result=>result.ok),results};
}

async (page,capture=async()=>{})=>{
 const key='csquest-workshop-journey-story-v2';
 const url=new URL('./',page.url()).href;
 const mainland=['forest','branch','river','river-signals','city-sort','city-queue','harbor-message','harbor-board-tools',
  'archive-search','archive-filter','windmill-lamp','windmill-order','mountain-connect','mountain-hops','data-record','data-filter',
  'tower-forward','tower-packets','gate-verify','gate-access','forge-bits','forge-cpu','station-fcfs','station-round'];
 const gathering=['morning','noon','evening','hill','hill','haru','wait','transfer','ask','private','secret','match','deliver'];
 const preparedIslands=['observatory-classify','observatory-predict','tailor-needs','tailor-design','guide-needs','guide-signs'];
 const mapLabel='地図で次の土地を選ぶ',festivalLabel='四つの土地の祭りを見る';
 const results=[];
 for(const viewport of [{width:1280,height:800},{width:390,height:844}]){
  const context=await page.context().browser().newContext({viewport,reducedMotion:'reduce'});
  const p=await context.newPage(),errors=[];
  p.setDefaultTimeout(9500);
  p.on('pageerror',error=>errors.push(error.message));
  p.on('console',message=>{if(message.type()==='error')errors.push(message.text());});
  p.on('response',response=>{if(response.status()===404)errors.push(response.url());});
  let stage='start';
  try{
   await p.goto(url);
   const save=()=>p.evaluate(key=>JSON.parse(localStorage.getItem(key)),key);
   const load=async record=>{
    await p.evaluate(({key,record})=>localStorage.setItem(key,JSON.stringify({
     program:['forward','forward'],executed:true,openingComplete:true,...record
    })),{key,record});
    await p.reload();
    await p.locator('#continue').click();
   };
   const firstIsland={place:'four-quest',fourActive:'garden-sets',storyClimaxComplete:true,storyReflectionSeen:true,storyGatheringSeen:true,
    storyClimaxHistory:gathering,completed:[...mainland,'garden-combinations'],mapVisited:['workshop','garden','observatory']};
   const dialog=p.locator('#success-dialog[open]');
   const finishFour=async (fixture,answers)=>{
    await load(fixture);
    for(const indices of answers){
     for(const i of indices)await p.locator(`[data-four-choice="${i}"],[data-group-choice="${i}"]`).click();
     await p.locator('#four-check').click();
     await p.locator('#new-next').click();
    }
    await dialog.waitFor();
   };
   const finishSets=fixture=>finishFour(fixture,[[1,3],[1,3]]);
   const checkPrimary=async (section,label)=>{
    const primary=section.locator('button.primary');
    const action=section.getByRole('button',{name:label}).and(primary);
    await action.waitFor();
    if(await primary.count()!==1)throw Error('主ボタンが一つではありません');
    if(await dialog.isVisible()&&!await action.evaluate(button=>button===document.activeElement))throw Error('ダイアログの主ボタンにフォーカスがありません');
    return action;
   };
   const checkNext=async section=>{
    const button=section.locator('[data-result-next]');
    await button.waitFor();
    if(await button.evaluate(button=>button.classList.contains('primary')))throw Error('同じ土地の依頼が主ボタンになっています');
    if(!(await button.locator('span').textContent())?.trim())throw Error('次の依頼名が表示されていません');
    return button;
   };
   const checkView=async name=>{
    if(await p.evaluate(()=>document.documentElement.scrollWidth>document.documentElement.clientWidth||
      [...document.querySelectorAll('dialog[open]')].some(node=>node.scrollWidth>node.clientWidth)))throw Error('横にはみ出しています');
    await capture(p,name,viewport);
   };
   const checkMap=async destination=>{
    await p.getByRole('heading',{name:'地図',exact:true}).waitFor();
    if(await p.locator('#travel-list').inputValue()!==destination||
       await p.locator(`[data-travel-place="${destination}"]`).getAttribute('aria-pressed')!=='true')throw Error('目標が残っている土地が初期選択されていません');
    await checkView('map-'+destination);
   };

   stage='島の1か所目の達成モーダル';
   await finishSets(firstIsland);
   await dialog.locator('.completion-notice').getByText(/この土地の二つの準備がそろいました/u).waitFor();
   const modalMap=await checkPrimary(dialog,mapLabel);
   await checkView('first-island-modal');
   await modalMap.press('Enter');
   await checkMap('tailor');

   stage='島の同じ土地の次の依頼へ直行';
   await finishSets(firstIsland);
   const next=await checkNext(dialog),nextId=await next.getAttribute('data-result-next');
   await next.click();
   await p.locator(`#app[data-active-quest="${nextId}"] [data-quest-id="${nextId}"]`).waitFor();
   if((await save()).fourFestivalSeen)throw Error('まだ準備中に祭りが再生されました');

   stage='島の1か所目の達成結果ページ';
   await finishSets(firstIsland);
   await dialog.locator('#finish').click();
   const result=p.locator('[data-quest-result="garden-sets"]');
   const resultMap=await checkPrimary(result,mapLabel);
   await checkNext(result);
   if(await result.locator('[data-result-map]').count()!==1)throw Error('地図ボタンが重複しています');
   await checkView('first-island-result');
   await resultMap.click();
   await checkMap('tailor');

   stage='最後の土地から祭りへ';
   const lastIsland={...firstIsland,fourActive:'guide-signs',
    completed:[...mainland,'garden-combinations','garden-sets',...preparedIslands.filter(id=>id!=='guide-signs')]};
   await finishFour(lastIsland,[[1],[0]]);
   await dialog.locator('.completion-notice').getByText(/四つの土地の準備がそろいました/u).waitFor();
   await checkPrimary(dialog,festivalLabel);
   await checkNext(dialog);
   await dialog.locator('#finish').click();
   const finalResult=p.locator('[data-quest-result="guide-signs"]');
   const festival=await checkPrimary(finalResult,festivalLabel);
   await checkView('last-island-result');
   await festival.click();
   await p.getByRole('heading',{name:'四つの土地の小さな祭り',exact:true}).waitFor();
   const saved=await save();
   if(!saved.fourFestivalSeen||saved.fourFestivalFrom!=='guide'||saved.place!=='four-festival')throw Error('祭りの進行や戻り先が保存されません');
   await checkView('festival');
   await p.locator('#four-back').click();
   await p.getByRole('heading',{name:'旅人の案内所',exact:true,level:1}).waitFor();
   await finishFour(lastIsland,[[1],[0]]);
   await (await checkPrimary(dialog,festivalLabel)).press('Enter');
   await p.getByRole('heading',{name:'四つの土地の小さな祭り',exact:true}).waitFor();
   if((await save()).fourFestivalFrom!=='guide')throw Error('達成モーダルから開いた祭りの戻り先が違います');

   stage='祭り後の依頼達成';
   await finishSets({...firstIsland,fourFestivalSeen:true,
    completed:[...mainland,'garden-combinations','garden-logic',...preparedIslands]});
   await checkPrimary(dialog,/次の依頼へ進む/u);
   if(await dialog.locator('.completion-notice').count())throw Error('祭りの準備案内が繰り返されています');
   await dialog.locator('#finish').click();
   await checkPrimary(result,/次の依頼へ進む/u);

   stage='本編の地域目標を達成';
   await load({place:'mid-quest',midActive:'archive-filter',completed:['forest','branch','harbor-message','archive-search'],
    legacyUnlocked:['archive','windmill'],travelKnown:['workshop','river','city','harbor','archive','windmill'],
    mapVisited:['workshop','archive'],storyHeard:['workshop','archive']});
   for(const action of ['book','mountain','test'])await p.locator(`[data-mid-action="${action}"]`).click();
   await p.locator('#open-result').click();
   await dialog.locator('.completion-notice').getByText(/この土地のお手伝いが二つ終わりました/u).waitFor();
   await checkPrimary(dialog,mapLabel);
   await dialog.locator('#finish').click();
   const archive=p.locator('[data-quest-result="archive-filter"]');
   const archiveMap=await checkPrimary(archive,mapLabel);
   if(await archive.locator('[data-result-map]').count()!==1)throw Error('本編の地図ボタンが重複しています');
   await archiveMap.click();
   await checkMap('windmill');
   results.push({viewport,ok:!errors.length,errors});
  }catch(error){results.push({viewport,stage,ok:false,error:String(error),errors});}
  finally{await context.close();}
 }
 return {ok:results.every(result=>result.ok),results};
}

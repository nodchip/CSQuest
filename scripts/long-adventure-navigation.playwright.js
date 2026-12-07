async (page, capture=async()=>{}, viewport={width:1280,height:800})=>{
 const url=new URL('./',page.url()).href,key='csquest-workshop-journey-story-v2';
 const context=await page.context().browser().newContext({viewport,reducedMotion:'reduce'});
 const p=await context.newPage(),errors=[];
 p.on('pageerror',error=>errors.push(error.message));
 let stage='seed';
 try{
  await p.goto(url);
  const {base,places,questRegions,answer}=await p.evaluate(async()=>{
   const [{questDefinitions},{storyRegions},{climaxSteps},{travelPlaces},{newEntrances}]=await Promise.all([
    import('./src/quest-registry.js'),import('./src/world-progress.js'),import('./src/story-climax.js'),
    import('./src/travel-map.js'),import('./src/new-entrances.js')]);
   const questRegions=Object.fromEntries([...questDefinitions.values()].map(q=>[q.id,q.region]));
   const base={program:['forward','forward'],executed:true,completed:Object.keys(questRegions).filter(id=>id!=='workshop-opening'),
    mapVisited:travelPlaces.map(place=>place.id),storyHeard:storyRegions,storyReflectionSeen:true,storyGatheringSeen:true,
    storyClimaxHistory:climaxSteps.map(step=>step.answer),storyClimaxComplete:true,fourFestivalSeen:true};
   return {base,places:travelPlaces.map(({id,target})=>({id,target})),questRegions,answer:newEntrances['workshop-steps'].scenarios[0].answer};
  });
  const resume=async properties=>{
   await p.evaluate(({key,save})=>localStorage.setItem(key,JSON.stringify(save)),{key,save:{...base,...properties}});
   await p.reload();await p.locator('#continue').click();
  };
  const testedPlaces=viewport.width===1280?places:places.filter(place=>place.id==='workshop'||place.id==='garden');
  for(const {id,target} of testedPlaces){
   stage=`hub ${id}`;
   const elective=base.completed.find(quest=>questRegions[quest]===id&&quest.startsWith('workshop-'))
    ??base.completed.findLast(quest=>questRegions[quest]===id);
   const visual=p.locator('.regional-visual');
   const lines=[];
   for(const [value,patch] of [
    ['unresolved',{completed:base.completed.filter(quest=>questRegions[quest]!==id),storyClimaxComplete:false,storyClimaxHistory:[],fourFestivalSeen:false}],
    ['helped',{completed:base.completed.filter(quest=>quest!==elective)}],
    ['complete',{}],
   ]){
    await resume({place:target,...patch});
    await p.locator(`.regional-visual[data-hub-stage="${value}"]`).waitFor();
    lines.push(await visual.locator('.dialogue').first().innerText());
   }
   if(new Set(lines).size!==3)throw Error('all three stages must have distinct dialogue');
  }
  stage='next custom lab';
  const twoLeft=['workshop-lambdajourney-simple','workshop-lambdajourney-capture'];
  await resume({place:twoLeft[0],completed:base.completed.filter(id=>!twoLeft.includes(id))});
  await p.locator('[data-lambdajourney-action="choose:0"]').click();
  await p.locator('#open-result').click();
  const success=p.locator('#success-dialog[open]');
  await success.getByRole('button',{name:/次の依頼へ進む/u}).waitFor();
  await success.getByRole('button',{name:'結果を見る'}).click();
  await p.locator('.completion-followup [data-result-next]').click();
  await p.locator(`.custom-lab[data-quest-id="${twoLeft[1]}"]`).waitFor();
  stage='experiment shortcuts';
  await resume({place:'new-quest',newActive:'workshop-expressions'});
  await p.locator('.additional-quest .quest-keys-note').waitFor();
  await p.locator('#new-step').focus();
  await p.keyboard.press('Enter');
  await p.locator('#experiment-status',{hasText:'合わせた本数'}).waitFor();
  stage='quick tempo';
  await p.locator('#settings').click();
  await p.locator('#tempo').selectOption('quick');
  await p.locator('.settings-dialog[open]').getByRole('button',{name:'閉じる',exact:true}).click();
  await resume({place:'new-quest',newActive:'workshop-steps'});
  for(const index of answer)await p.locator(`[data-new-choice="${index}"]`).click();
  await p.locator('#new-check').click();
  await p.locator('#new-step',{hasText:'2 /'}).waitFor();
  await p.getByText('前の場面の理由を読む').waitFor();
  stage='regional filter';
  await resume({place:'choices',completed:base.completed.filter(id=>!twoLeft.includes(id))});
  await p.locator('#workshop-open-quests').click();
  const area=p.locator('#region-quest-area');
  await area.locator('option[value="AL"]').waitFor({state:'attached'});
  await p.locator('#region-quest-area:not([disabled])').waitFor();
  await area.selectOption('AL');
  const count=p.locator('.region-quest-count');
  await p.locator('#region-quest-remaining').check();
  const filtered=await count.innerText();
  await area.selectOption('');
  if(await count.innerText()===filtered)throw Error('region area filter did not change the available groups');
  await capture(p,'regional-filter',viewport);
  const search=p.locator('#region-quest-search');
  await search.fill('巻物');
  await p.locator('#windmill-menu-back').click();
  await p.locator('#workshop-open-quests').click();
  if(await search.inputValue()!=='巻物'||!await p.locator('#region-quest-remaining').isChecked()){
   throw Error('returning to the region lost the search');
  }
  stage='single dialog';
  await p.locator('#windmill-menu-back').click();
  await p.locator('.regional-dashboard .open-quest-board').click();
  await p.locator('#quest-board-progress').click();
  await p.locator('.adventure-record[open]').waitFor();
  if(await p.locator('dialog[open]').count()!==1)throw Error('learning board stayed open behind the record');
  await p.locator('.adventure-record').getByRole('button',{name:'閉じる',exact:true}).click();
  await p.locator('dialog[open] #quest-board-heading').waitFor();
  if(await p.locator('dialog[open]').count()!==1)throw Error('multiple dialogs after returning');
  if(await p.evaluate(()=>document.documentElement.scrollWidth>document.documentElement.clientWidth))throw Error('horizontal overflow');
  return {ok:!errors.length,regions:testedPlaces.length,errors};
 }catch(error){return {ok:false,stage,error:String(error),errors};}
 finally{await context.close();}
}

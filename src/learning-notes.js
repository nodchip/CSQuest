import {curriculumAreas,loadQuestAreas} from './quest-board.js';

let legacyNotes;
async function loadLegacyNotes() {
  legacyNotes??=fetch('./learning-legacy-index.json').then(response=>{
    if(!response.ok)throw Error('Learning notes unavailable');
    return response.json();
  }).catch(error=>{legacyNotes=undefined;throw error;});
  return legacyNotes;
}

export async function mountLearningNotes(section,{completed,titleFor,lessonFor}){
  const area=section.querySelector('#learning-notes-area');
  const list=section.querySelector('.learning-notes-list');
  const status=section.querySelector('.learning-notes-status');
  const more=section.querySelector('.learning-notes-more');
  const sorted=[...completed].reverse();
  let byQuest=new Map(),visible=12,areaUnavailable=false;
  try{
    byQuest=await loadQuestAreas();
    if(!section.isConnected)return;
    for(const [id,label] of Object.entries(curriculumAreas))area.add(new Option(label,id));
    area.disabled=false;
  }catch{
    areaUnavailable=true;
  }
  function buildEntry(id){
    const item=document.createElement('li');
    const entry=document.createElement('details');
    const heading=document.createElement('summary');
    heading.textContent=titleFor(id);
    const content=document.createElement('div');
    content.className='learning-note-content';
    entry.append(heading,content);
    item.append(entry);
    let loading=false,loaded=false;
    entry.ontoggle=async ()=>{
      if(!entry.open||loading||loaded)return;
      loading=true;
      content.textContent='解説を読み込んでいます……';
      try{
        const quest=await lessonFor(id);
        const text=quest?.lesson??(await loadLegacyNotes())[id];
        if(!text)throw Error('No learning note');
        const explanation=document.createElement('p');
        explanation.textContent=text;
        content.replaceChildren(explanation);
        if(quest?.lessonSources?.length){
          const sources=document.createElement('ul');
          for(const [title,href] of quest.lessonSources){
            const row=document.createElement('li'),link=document.createElement('a');
            link.textContent=title;link.href=href;row.append(link);sources.append(row);
          }
          content.append(sources);
        }
        loaded=true;
      }catch{
        content.textContent='解説を読み込めませんでした。いったん閉じてから開き直してください。';
      }finally{loading=false;}
    };
    return item;
  }
  function render({append=false}={}){
    const matches=area.value?sorted.filter(id=>byQuest.get(id)?.has(area.value)):sorted;
    const first=append?list.children.length:0;
    if(!append)list.replaceChildren();
    list.append(...matches.slice(first,visible).map(buildEntry));
    const count=matches.length?`${Math.min(visible,matches.length)} / ${matches.length}件`:'この分野で達成した依頼はありません。';
    status.textContent=areaUnavailable?'分野を読み込めません。'+count:count;
    more.hidden=visible>=matches.length;
    if(append&&list.children[first])list.children[first].querySelector('summary').focus();
  }
  area.onchange=()=>{visible=12;render();};
  more.onclick=()=>{visible+=12;render({append:true});};
  render();
}

export function drawQuestChart(report,{caption:description,ticks,verticalTicks=[[0,0],[0.5,50],[1,100]],series,equalScale=false}){
 const document=report.ownerDocument;
 const figure=document.createElement('figure'),canvas=document.createElement('canvas'),caption=document.createElement('figcaption');
 const width=Math.min(equalScale?300:480,Math.max(150,report.clientWidth-18));
 const height=equalScale?width-12:164;
 canvas.width=width;
 canvas.height=height;
 canvas.setAttribute('aria-hidden','true');
 const ctx=canvas.getContext('2d');
 if(!ctx)return;
 const left=34,right=width-18,top=12,bottom=height-28;
 const x=value=>left+(right-left)*value,y=value=>bottom-(bottom-top)*value;
 ctx.fillStyle='#fbfbff';
 ctx.fillRect(0,0,width,height);
 ctx.font='11px system-ui, sans-serif';
 ctx.fillStyle='#26354c';
 ctx.strokeStyle='#c0ccd9';
 for(const [value,label] of verticalTicks){
  ctx.fillText(String(label),6,y(value)+4);
  ctx.beginPath();ctx.moveTo(left,y(value));ctx.lineTo(right,y(value));ctx.stroke();
 }
 ctx.textAlign='center';
 for(const [value,label] of ticks)ctx.fillText(String(label),x(value),bottom+17);
 for(const {points,color,dash=[],line=true,marker='circle'} of series){
  ctx.strokeStyle=color;ctx.fillStyle=color;ctx.lineWidth=2;ctx.setLineDash(dash);
  if(line){
   ctx.beginPath();
   for(const [index,[horizontal,vertical]] of points.entries()){
    const draw=index===0?'moveTo':'lineTo';
    ctx[draw](x(horizontal),y(vertical));
   }
   ctx.stroke();
  }
  if(marker==='none')continue;
  for(const [horizontal,vertical] of points){
   const left=x(horizontal),top=y(vertical);
   if(marker==='square')ctx.fillRect(left-3,top-3,6,6);
   else{ctx.beginPath();ctx.arc(left,top,2.5,0,2*Math.PI);ctx.fill();}
  }
 }
 figure.className='quest-chart';
 caption.textContent=description;
 figure.append(canvas,caption);
 const notes=report.querySelector('ol');
 if(notes)notes.before(figure);
 else report.prepend(figure);
}

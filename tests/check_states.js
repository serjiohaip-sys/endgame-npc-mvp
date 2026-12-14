// Автопроверка MVP: node tests/check_states.js  (нужен Playwright)
// 1) все 3×5 состояний строятся; 2) идентичность (цвета кожи/волос/глаз/одежды) есть в каждом состоянии;
// 3) эмоции различимы: попиксельная разница лица между эмоциями одного персонажа > порога.
const {chromium}=require('playwright');const path=require('path');
const URL='file://'+path.resolve(__dirname,'../prototype/index.html')+'?static';
(async()=>{
 const b=await chromium.launch();const p=await b.newPage({viewport:{width:400,height:480}});
 await p.goto(URL);
 const res=await p.evaluate(async()=>{
  const out={states:0,identity:[],diff:{}};const cv=document.createElement('canvas');cv.width=200;cv.height=240;const ctx=cv.getContext('2d',{willReadFrequently:true});
  const px=async svg=>{const img=new Image();img.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(svg);await img.decode();ctx.clearRect(0,0,200,240);ctx.drawImage(img,0,0,200,240);return ctx.getImageData(50,70,100,110).data};
  for(const c of NPC.CHARACTERS){const I=NPC.full(c);const imgs={};
   for(const e of NPC.EMOTIONS){const svg=NPC.renderSVG(I,NPC.emoParams(e.id));out.states++;
    for(const k of ['skin','hair','eyes','cloth'])if(!svg.toLowerCase().includes(I[k].toLowerCase()))out.identity.push(c.id+'/'+e.id+' без '+k);
    imgs[e.id]=await px(svg);}
   let min=1;for(const a of NPC.EMOTIONS)for(const z of NPC.EMOTIONS){if(a.id>=z.id)continue;let d=0;const A=imgs[a.id],Z=imgs[z.id];
     for(let i=0;i<A.length;i+=4)if(Math.abs(A[i]-Z[i])+Math.abs(A[i+1]-Z[i+1])+Math.abs(A[i+2]-Z[i+2])>60)d++;d/=A.length/4;if(d<min)min=d;}
   out.diff[c.id]=Math.round(min*1000)/10;}
  return out});
 console.log('Состояний построено:',res.states,'(ожидается 15)');
 console.log('Нарушения идентичности:',res.identity.length?res.identity:'нет');
 console.log('Мин. доля изменившихся пикселей лица между двумя эмоциями, %:',res.diff);
 const ok=res.states===15&&!res.identity.length&&Object.values(res.diff).every(v=>v>=3);
 console.log(ok?'ИТОГ: OK':'ИТОГ: ЕСТЬ ПРОБЛЕМЫ');await b.close();process.exit(ok?0:1)})();

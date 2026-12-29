function parseReceipt(text){
const M={jan:1,feb:2,mar:3,apr:4,mei:5,may:5,jun:6,jul:7,agu:8,agt:8,aug:8,sep:9,okt:10,oct:10,nov:11,nop:11,des:12,dec:12};
const dates=new Set(),add=(y,m,d)=>{y=+y<100?2000+ +y:+y;const x=new Date(Date.UTC(y,m-1,d));if(x.getUTCMonth()===m-1&&x.getUTCDate()===+d)dates.add(x.toISOString().slice(0,10))};
for(const m of text.matchAll(/\b(\d{4})-(\d\d)-(\d\d)\b/g))add(m[1],+m[2],m[3]);
for(const m of text.matchAll(/\b(\d{1,2})[\/-](\d{1,2})[\/-](\d{4}|\d\d)\b/g))add(m[3],+m[2],m[1]);
for(const m of text.matchAll(/\b(\d{1,2})[ -]([A-Za-z]{3,9})[ -](\d{4}|\d\d)\b/g)){const n=M[m[2].slice(0,3).toLowerCase()];if(n)add(m[3],n,m[1])}
const found={main:new Set(),fee:new Set(),total:new Set(),other:new Set()};let label='';
for(const line of text.split('\n')){
const k=/biaya|admin|fee/i.test(line)?'fee':/saldo|ref|rekening|no\./i.test(line)?'skip':/total/i.test(line)?'total':/nominal|jumlah|nilai|amount/i.test(line)?'main':'';
const vals=[...line.matchAll(/(?:\b(?:rp|idr)\.?\s*(\d[\d.,]*)|\b(\d{1,3}(?:[.,]\d{3})+(?:[.,]\d\d)?)\b)/gi)].map(m=>Number((m[1]||m[2]).replace(/[.,]$/,'').replace(/[.,]\d\d$/,'').replace(/\D/g,'')));
const use=k||label;for(const v of vals)if(v&&use!=='skip')found[use||'other'].add(v);
label=vals.length?'':k}
const one=s=>s.size===1?[...s][0]:0,fee=one(found.fee);
let amt=one(found.main);if(!found.main.size)amt=one(found.other)||(!found.other.size&&one(found.total)&&!found.fee.size?one(found.total):0);
return{amt,fee,date:dates.size===1?[...dates][0]:''}}
async function shrink(file){const b=await createImageBitmap(file),s=Math.min(1,1600/Math.max(b.width,b.height)),c=document.createElement('canvas');c.width=b.width*s;c.height=b.height*s;c.getContext('2d').drawImage(b,0,0,c.width,c.height);return c.toDataURL('image/jpeg',.85)}
async function readText(img){const p=new URL('ocr/',location.href).href;const w=await Tesseract.createWorker('ind',1,{workerPath:p+'worker.min.js',corePath:p,langPath:p,workerBlobURL:false,cacheMethod:'none'});try{return(await w.recognize(img)).data.text}finally{await w.terminate()}}

const $=s=>document.querySelector(s),T={in:'Pemasukan',out:'Pengeluaran',tr:'Transfer antar rekening',tfin:'TF Masuk',tfout:'TF Keluar'};
const uid=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,7);
const today=()=>new Intl.DateTimeFormat('sv-SE',{timeZone:'Asia/Jakarta'}).format(new Date());
const tgl=d=>d.split('-').reverse().join('/'),rp=n=>(n<0?'−':'')+'Rp'+Math.abs(n).toLocaleString('id-ID'),num=s=>Number(String(s).replace(/\D/g,''));
const esc=s=>String(s).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const cats=(k,a)=>a.map(n=>({id:uid(),kind:k,name:n,arch:false}));
let D={acc:[],tx:[],cat:[...cats('in',['Gaji','Ambilan Fractals','Lainnya']),...cats('out',['Makan & minum','Transportasi','Kesehatan','Rumah & kebutuhan harian','Internet & komunikasi','Langganan digital','Keluarga, sosial & donasi','Belajar & hobi','Gadget & peralatan','Cicilan & paylater','Biaya bank & transaksi','Umrah & Haji','Lainnya'])]};
function mig(x){if(!x.kantor){let k=x.cat.find(c=>c.kind==='out'&&c.name.toLowerCase()==='kantor');if(!k){k={id:uid(),kind:'out',name:'Kantor',arch:false};x.cat.push(k)}x.tx.forEach(t=>{if(t.type==='modal'){t.type='out';t.cat=k.id;t.note=t.note||'Modal ke Fractals'}});x.kantor=true}return x}
let db,page='Dashboard',from=today().slice(0,8)+'01',to=today(),F={acc:'',type:'',cat:''},edit=null,pic=null;
const save=()=>new Promise((ok,no)=>{const t=db.transaction('s','readwrite');t.objectStore('s').put(D,'d');t.oncomplete=ok;t.onabort=()=>{alert('Gagal menyimpan');no()}});
const A=id=>D.acc.find(a=>a.id===id)||{name:''},C=id=>D.cat.find(c=>c.id===id)||{name:''};
const delta=(t,a)=>{let s=0;if(t.acc===a)s+=['in','tfin'].includes(t.type)?t.amt:-t.amt-(t.fee||0);if(t.to===a)s+=t.amt;return s};
const bal=(a,d)=>d<a.start?0:D.tx.reduce((s,t)=>t.date<=d?s+delta(t,a.id):s,a.open);
const period=()=>D.tx.filter(t=>t.date>=from&&t.date<=to).sort((a,b)=>b.date.localeCompare(a.date));
const sum=(l,type)=>l.reduce((s,t)=>s+(t.type===type?t.amt:0)+(type==='out'?t.fee||0:0),0);
const bycat=l=>{const m={};for(const t of l){if(t.type==='out')m[t.cat]=(m[t.cat]||0)+t.amt;if(t.fee){const f=D.cat.find(c=>c.name==='Biaya bank & transaksi')?.id||'fee';m[f]=(m[f]||0)+t.fee}}return Object.entries(m).sort((a,b)=>b[1]-a[1])};
const opt=(l,sel,first)=>(first?`<option value="">${first}</option>`:'')+l.map(x=>`<option value="${x.id}" ${x.id===sel?'selected':''}>${esc(x.name)}</option>`).join('');
const types=(sel,first)=>opt(Object.entries(T).map(([id,name])=>({id,name})),sel,first);
const line=(a,b,c='',x='')=>`<div class="l ${c}" ${x}><span>${a}</span><b>${b}</b></div>`;
const range=()=>`<div class="range"><label>Dari<input type="date" id="from" value="${from}"></label><label>Sampai<input type="date" id="to" value="${to}"></label></div>`;
const catsFor=(type,sel)=>opt(D.cat.filter(c=>c.kind===type&&(!c.arch||c.id===sel)),sel,'Pilih kategori');
const row=(t={})=>`<fieldset class="row"><input class="amt" inputmode="numeric" placeholder="Jumlah (Rp)" value="${t.amt||''}"><select class="cat"></select><input class="note" placeholder="Catatan (opsional)" value="${esc(t.note||'')}"></fieldset>`;
let bulan=today().slice(0,7),hide=localStorage.getItem('hide')==='1';
const svg=d=>`<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${d}"/></svg>`;
const akhir=m=>m+'-'+String(new Date(Date.UTC(+m.slice(0,4),+m.slice(5),0)).getUTCDate()).padStart(2,'0');
const IC={in:'M17 7L7 17M7 8v9h9',tfin:'M17 7L7 17M7 8v9h9',out:'M7 3v7a3 3 0 006 0V3M10 3v18M18 21V3c-3 2-3 8 0 10',tfout:'M7 17L17 7M8 7h9v9',tr:'M4 8h15l-4-4M20 16H5l4 4',modal:'M3 8h18v12H3zM9 8V5h6v3M3 13h18'};
function txrow(t){const plus=t.type==='in'||t.type==='tfin',sign=plus?'+':t.type==='tr'?'':'−',name=esc(C(t.cat).name||T[t.type]);
return`<div class="l" data-id="${t.id}"><span class="ic ${C(t.cat).name==='Kantor'?'modal':t.type}">${svg(IC[C(t.cat).name==='Kantor'?'modal':t.type])}</span><span><strong>${name}</strong><small>${esc(A(t.acc).name)}${t.to?' → '+esc(A(t.to).name):''} · ${new Date(t.date).toLocaleDateString('id-ID',{day:'numeric',month:'short',timeZone:'UTC'})}</small></span><b class="${plus?'plus':''}">${sign}${rp(t.amt)}</b></div>`}
let pilih=null;
const WARNA=['#0b5cd5','#f2994a','#27a567','#d64545','#8b5cf6','#0ea5b7','#e5b000','#e0559a','#64748b','#7c5a3a','#5b8def','#84a92c','#14506e','#a83279'];
function pie(l){const data=bycat(l),total=data.reduce((s,d)=>s+d[1],0);if(!total)return'<small>Belum ada pengeluaran di periode ini.</small>';
const fee=D.cat.find(c=>c.name==='Biaya bank & transaksi')?.id||'fee',nama=c=>esc(C(c).name||'Biaya admin'),sel=data.find(d=>d[0]===pilih),persen=v=>(v/total*100).toLocaleString('id-ID',{maximumFractionDigits:1})+'%';let mulai=0;
const irisan=data.map(([c,v],i)=>{const p=v/total*100,o=`<circle data-pie="${c}" cx="21" cy="21" r="15.915" stroke="${WARNA[i%WARNA.length]}" stroke-width="${c===pilih?10:7.5}" stroke-dasharray="${p} ${100-p}" stroke-dashoffset="${25-mulai}" opacity="${sel&&c!==pilih?.35:1}"/>`;mulai+=p;return o}).join('');
return`<svg class="pie" viewBox="0 0 42 42" role="img" aria-label="Grafik pengeluaran per kategori">${irisan}</svg><div class="tengah"><small>${sel?nama(sel[0])+' · '+persen(sel[1]):'Total pengeluaran'}</small><b>${rp(sel?sel[1]:total)}</b></div>`
+`<div class="card">${data.map(([c,v],i)=>`<div class="l" data-pie="${c}"><i class="dot" style="background:${WARNA[i%WARNA.length]}"></i><span>${nama(c)}<small>${persen(v)}</small></span><b>${rp(v)}</b></div>`).join('')}</div>`
+(sel?`<h3>Transaksi ${nama(sel[0])}</h3><div class="card">${l.filter(t=>(t.type==='out'&&t.cat===pilih)||(t.fee&&pilih===fee)).map(txrow).join('')}</div>`:'<small>Ketuk warna atau nama kategori untuk melihat rinciannya.</small>')}
const views={
Dashboard(){const l=D.tx.filter(t=>t.date.startsWith(bulan)).sort((a,b)=>b.date.localeCompare(a.date)),end=akhir(bulan)>today()?today():akhir(bulan),m=v=>hide?'Rp••••••':rp(v);
return`<div class="brand">Arus<i></i></div><h1>Ringkasan<br>keuangan</h1><input type="month" class="month" id="bulan" aria-label="Bulan" value="${bulan}">
<div class="hero">Saldo gabungan<div class="saldo">${m(D.acc.reduce((s,a)=>s+bal(a,end),0))}</div><button class="eye" data-go="eye" aria-label="Sembunyikan saldo">${svg('M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12zM12 9a3 3 0 100 6 3 3 0 000-6')}</button><div class="two"><div>Pemasukan pribadi<b class="plus">${m(sum(l,'in'))}</b></div><div>Pengeluaran pribadi<b>${m(sum(l,'out'))}</b></div></div></div>
<div class="quick"><button data-go="catat">${svg('M12 5v14M5 12h14')}Catat transaksi</button><button data-go="unggah">${svg('M4 4h16v10M4 4v16h9M7 15l4-5 4 4M18 22v-6M15 19l3-3 3 3')}Unggah bukti</button><button data-go="transfer">${svg(IC.tr)}Transfer akun</button></div>
<div class="head"><h3>Transaksi terakhir</h3><button data-go="histori">Lihat histori</button></div>${l.length?`<div class="card">${l.slice(0,4).map(txrow).join('')}</div>`:'<small>Belum ada transaksi. Mulai dari Akun, lalu Catat transaksi.</small>'}`},
Laporan(){const l=period(),box=x=>x?`<div class="card">${x}</div>`:'<small>Belum ada data.</small>';
return range()+line('Pemasukan pribadi',rp(sum(l,'in')))+line('Pengeluaran pribadi',rp(sum(l,'out')))
+'<h3>Pengeluaran per kategori</h3>'+pie(l)
+'<h3>Saldo akun per '+tgl(to)+'</h3>'+box(D.acc.map(a=>line(esc(a.name),rp(bal(a,to)))).join(''))
+'<h3>Fractals</h3>'+box([['tfin','TF Masuk'],['tfout','TF Keluar']].map(([k,n])=>line(n,rp(sum(l,k)))).join(''))+'<button id="xl">Ekspor Excel</button>'},
'Input Manual'(){if(!D.acc.length)return'Buat akun dulu di Pengaturan.';const t=D.tx.find(x=>x.id===edit)||{type:'out',date:today()};
return`<button id="manual">Input Manual</button><label>Scan Bukti Transfer<input type="file" accept="image/*" id="scan"></label><p id="msg"></p>Tanggal<input type="date" id="date" value="${t.date}">Jenis<select id="type">${types(t.type)}</select>Akun (sumber / tujuan dana)<select id="acc">${opt(D.acc,t.acc)}</select><div id="trf">Ke akun<select id="dest">${opt(D.acc,t.to)}</select>Biaya admin<input id="fee" inputmode="numeric" value="${t.fee||''}"></div><div id="rows">${row(t)}</div>${edit?'':'<button id="more">+ Tambah baris</button>'}<label>Lampirkan bukti (opsional)<input type="file" accept="image/*" id="att"></label><img id="pv" style="max-width:100%" src="${t.img||''}" ${t.img?'':'hidden'}><button id="save">Simpan</button>`},
Histori(){const l=period().filter(t=>(!F.acc||t.acc===F.acc||t.to===F.acc)&&(!F.type||t.type===F.type)&&(!F.cat||t.cat===F.cat||(t.fee&&C(F.cat).name==='Biaya bank & transaksi')));
return range()+`<select data-f="acc">${opt(D.acc,F.acc,'Semua akun')}</select><select data-f="type">${types(F.type,'Semua jenis')}</select><select data-f="cat">${opt(D.cat,F.cat,'Semua kategori')}</select>`
+l.map(t=>line(`${esc(C(t.cat).name||T[t.type])}<small>${tgl(t.date)} · ${T[t.type]} · ${esc(A(t.acc).name)}${t.to?' → '+esc(A(t.to).name):''}${t.fee?' · admin '+rp(t.fee):''} ${esc(t.note||'')}</small>`,rp(t.amt),t.type,`data-id="${t.id}"`)).join('')+'<small>Ketuk transaksi untuk mengubah.</small>'},
Pengaturan(){return'<h3>Akun baru</h3><input id="an" placeholder="Nama akun"><select id="at"><option>Bank</option><option>Tunai</option><option>E-wallet</option></select><input id="ao" inputmode="numeric" placeholder="Saldo awal"><input id="ar" placeholder="Nomor rekening (opsional)">Mulai dicatat<input type="date" id="as" value="'+today()+'"><button id="addA">Tambah akun</button>'
+D.acc.map(a=>line(esc(a.name)+`<small>${a.type} · awal ${rp(a.open)} · ${tgl(a.start)}</small>`,'Ubah','',`data-a="${a.id}"`)).join('')
+'<h3>Kategori</h3><input id="cn" placeholder="Nama kategori"><select id="ck"><option value="out">Pengeluaran</option><option value="in">Pemasukan</option></select><button id="addC">Tambah kategori</button>'
+D.cat.map(c=>`<div class="l"><span>${esc(c.name)}<small>${T[c.kind]}${c.arch?' · diarsipkan':''}</small></span><span><button data-ren="${c.id}">Ubah</button><button data-arc="${c.id}">${c.arch?'Aktifkan':'Arsipkan'}</button></span></div>`).join('')
+'<h3>Ekspor & cadangan</h3>'+range()+'<button id="xl">Ekspor Excel</button><button id="bk">Cadangkan data</button>Pulihkan dari cadangan<input type="file" id="rs" accept=".json">'}};
function sync(){const t=$('#type');if(!t)return;$('#trf').hidden=t.value!=='tr';const need=t.value==='in'||t.value==='out';document.querySelectorAll('.cat').forEach(s=>{const v=s.value||D.tx.find(x=>x.id===edit)?.cat;s.innerHTML=catsFor(t.value,v);s.hidden=!need})}
function render(){$('#h').textContent={Dashboard:'','Input Manual':'Tambah Transaksi',Pengaturan:'Akun'}[page]??page;$('#h').hidden=page==='Dashboard';$('#v').innerHTML=views[page]();
$('nav').innerHTML=[['Dashboard','Beranda','M3 11l9-8 9 8M5 10v10h14V10'],['Histori','Histori','M8 6h13M8 12h13M8 18h13M3 6h.01M3 12h.01M3 18h.01'],['Input Manual','Tambah','M12 5v14M5 12h14'],['Laporan','Laporan','M11 3a9 9 0 1010 10H11zM15 3v6h6a8 8 0 00-6-6'],['Pengaturan','Akun','M3 6h18v14H3zM15 11h6v5h-6z']].map(([p,n,d])=>`<button data-p="${p}" ${p===page?'aria-current="page"':''}>${svg(d)}${n}</button>`).join('');sync()}
async function store(){const d=$('#date').value,type=$('#type').value,acc=$('#acc').value,dest=type==='tr'?$('#dest').value:null;
const l=[...document.querySelectorAll('.row')].map(r=>({id:edit||uid(),date:d,type,acc,to:dest,fee:type==='tr'?num($('#fee').value):0,amt:num(r.querySelector('.amt').value),cat:type==='in'||type==='out'?r.querySelector('.cat').value:'',note:r.querySelector('.note').value})).filter(t=>t.amt);
if(!d||!l.length||l.some(t=>(type==='in'||type==='out')&&!t.cat))return alert('Lengkapi tanggal, jumlah, dan kategori.');
const old=D.tx.find(t=>t.id===edit),p=pic||(old?.img?{img:old.img,file:old.file}:null);if(p)Object.assign(l[0],p);
if(l.some(n=>D.tx.some(t=>t.id!==edit&&t.date===n.date&&t.amt===n.amt&&t.acc===n.acc))&&!confirm('Mungkin duplikat: tanggal, jumlah, dan akun sama. Tetap simpan?'))return;
if(dest===acc)return alert('Akun sumber dan tujuan harus berbeda.');
if(d<A(acc).start||(dest&&d<A(dest).start))return alert('Tanggal sebelum akun mulai dicatat.');
D.tx=D.tx.filter(t=>t.id!==edit).concat(l);await save();pic=null;alert(l.length+' transaksi disimpan');if(edit){edit=null;page='Histori'}render()}
function excel(){const date=d=>({t:'n',v:Date.parse(d)/864e5+25569,z:'dd/mm/yyyy'}),l=period(),wb=XLSX.utils.book_new(),add=(n,r)=>XLSX.utils.book_append_sheet(wb,XLSX.utils.aoa_to_sheet(r),n);
add('Transaksi',[['Tanggal','Jenis','Kategori','Akun','Ke akun','Jumlah','Biaya admin','Catatan','Bukti'],...l.map(t=>[date(t.date),T[t.type],C(t.cat).name,A(t.acc).name,A(t.to).name,t.amt,t.fee||0,t.note,t.file||''])]);
add('Rekap Kategori',[['Kategori','Jenis','Jumlah'],...D.cat.map(c=>[c.name,T[c.kind],c.kind==='out'?(Object.fromEntries(bycat(l))[c.id]||0):l.reduce((s,t)=>s+(t.cat===c.id?t.amt:0),0)]),...['tfin','tfout'].map(k=>[T[k],T[k],sum(l,k)])]);
add('Saldo Akun',[['Akun','Jenis','Saldo awal','Mulai','Per tanggal','Saldo'],...D.acc.map(a=>[a.name,a.type,a.open,date(a.start),date(to),bal(a,to)])]);XLSX.writeFile(wb,`arus-kas_${from}_${to}.xlsx`)}
document.onclick=async e=>{const el=e.target.closest('button,[data-cat],[data-id],[data-a],[data-pie]');if(!el)return;const d=el.dataset,id=el.id;
if(d.pie){pilih=pilih===d.pie?null:d.pie;return render()}
if(d.go){if(d.go==='eye'){hide=!hide;localStorage.setItem('hide',hide?'1':'0')}else if(d.go==='histori'){from=bulan+'-01';to=akhir(bulan);F={acc:'',type:'',cat:''};page='Histori'}else{edit=null;pic=null;page='Input Manual';render();if(d.go==='unggah')$('#scan')?.click();if(d.go==='transfer'&&$('#type')){$('#type').value='tr';sync()}return}return render()}
if(d.p){page=d.p;edit=null;pic=null}else if(id==='manual'){edit=null;pic=null}else if(d.cat){F={acc:'',type:'',cat:d.cat};page='Histori'}
else if(d.id){pic=null;edit=d.id;page='Input Manual';render();const b=document.createElement('button');b.id='del';b.textContent='Hapus transaksi';return $('#v').append(b)}
else if(id==='more'){$('#rows').insertAdjacentHTML('beforeend',row());return sync()}
else if(id==='save')return store();
else if(id==='del'){if(!confirm('Hapus transaksi ini?'))return;D.tx=D.tx.filter(t=>t.id!==edit);edit=null;page='Histori';await save()}
else if(id==='addA'){const name=$('#an').value.trim();if(!name||!$('#as').value)return alert('Isi nama dan tanggal.');D.acc.push({id:uid(),name,type:$('#at').value,open:num($('#ao').value),no:$('#ar').value,start:$('#as').value});await save()}
else if(d.a){const a=A(d.a),n=prompt('Nama akun',a.name);if(n===null)return;const o=prompt('Saldo awal',a.open);if(o===null)return;a.name=n.trim()||a.name;a.open=num(o);await save()}
else if(id==='addC'){if(!$('#cn').value.trim())return;D.cat.push(...cats($('#ck').value,[$('#cn').value.trim()]));await save()}
else if(d.ren){const c=C(d.ren),n=prompt('Nama kategori',c.name);if(n?.trim())c.name=n.trim();await save()}
else if(d.arc){const c=C(d.arc);c.arch=!c.arch;await save()}
else if(id==='xl')return excel();
else if(id==='bk'){const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify({app:'arus-kas',v:1,data:D})]));a.download=`cadangan-arus-kas-${today()}.json`;return a.click()}
else return;render()};
document.onchange=async e=>{const el=e.target;
if(el.id==='type')return sync();
if(el.id==='bulan'){if(el.value)bulan=el.value;return render()}
if((el.id==='scan'||el.id==='att')&&el.files[0]){const f=el.files[0],msg=$('#msg'),btn=$('#save');btn.disabled=true;try{const img=await shrink(f);if(!msg.isConnected)return;pic={img,file:f.name};$('#pv').src=img;$('#pv').hidden=false;
if(el.id==='scan'){msg.textContent='Membaca bukti…';const x=parseReceipt(await readText(img));if(!msg.isConnected)return;$('.amt').value=x.amt||'';$('#date').value=x.date;$('#fee').value=x.fee||'';
msg.textContent='Draf, periksa sebelum simpan.'+(x.amt?'':' ⚠ Jumlah belum pasti, isi manual.')+(x.date?'':' ⚠ Tanggal belum pasti, isi manual.')+(x.fee?' Biaya admin terbaca '+rp(x.fee)+' (dipakai untuk jenis Transfer).':'')}}catch{msg.textContent='⚠ Gambar tidak terbaca, isi manual.'}finally{btn.disabled=false}return}
if(el.id==='from'||el.id==='to'){if(el.value){el.id==='from'?from=el.value:to=el.value}}
else if(el.dataset.f)F[el.dataset.f]=el.value;
else if(el.id==='rs'){try{const b=JSON.parse(await el.files[0].text()),x=b.data;if(b.app!=='arus-kas'||!x.acc.every(a=>a.id&&Number.isInteger(a.open))||!x.cat.every(c=>c.id&&c.name)||!x.tx.every(t=>(T[t.type]||t.type==='modal')&&Number.isInteger(t.amt)&&x.acc.some(a=>a.id===t.acc)&&(!t.img||/^data:image\/jpeg;base64,[A-Za-z0-9+\/=]+$/.test(t.img))))throw 0;if(!confirm(`Ganti semua data dengan ${x.tx.length} transaksi dari cadangan?`))return;D=mig(x);await save()}catch{return alert('File cadangan tidak valid.')}}
else return;render()};
const q=indexedDB.open('aruskas',1);q.onupgradeneeded=()=>q.result.createObjectStore('s');
q.onsuccess=()=>{db=q.result;const g=db.transaction('s').objectStore('s').get('d');g.onsuccess=()=>{D=mig(g.result||D);save();render();navigator.storage?.persist?.()}};
if('serviceWorker'in navigator){navigator.serviceWorker.register('sw.js');navigator.serviceWorker.ready.then(()=>$('#st').innerHTML='<small>✓ Siap dipakai offline</small>')}

/* SKB Penyuluh KB + Psikotes. Semua soal diacak ulang setiap mulai (tanpa ulang sampai bank habis). */
(function(){
const B=window.SKBBANK,root=document.getElementById('skbApp');
if(!B||!root)return;
const R=Math.random,ri=(a,b)=>a+Math.floor(R()*(b-a+1)),pick=a=>a[Math.floor(R()*a.length)];
const shuf=a=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(R()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const f=n=>Number.isInteger(n)?n.toLocaleString('id-ID'):String(+n.toFixed(2)).replace('.',',');
const LS={get(k,d){try{const v=localStorage.getItem(k);return v?JSON.parse(v):d}catch(e){return d}},set(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}}};
/* ambil n item acak yang belum pernah keluar; kalau bank habis, putaran baru */
function fresh(name,arr,n){let seen=LS.get('skb_'+name,[]);const S=new Set(seen);let out=shuf(arr.map((_,i)=>i).filter(i=>!S.has(i))).slice(0,n);
 if(out.length<n){const rest=shuf(arr.map((_,i)=>i).filter(i=>!out.includes(i)));out=out.concat(rest.slice(0,n-out.length));seen=[]}
 LS.set('skb_'+name,seen.concat(out));return out.map(i=>arr[i])}
const fmtT=s=>{s=Math.max(0,Math.ceil(s));return String(Math.floor(s/60)).padStart(2,'0')+':'+String(s%60).padStart(2,'0')};

/* ===== CSS ===== */
const st=document.createElement('style');st.textContent=`
#skbApp{--bg:light-dark(#f2f7f5,#0f1413);--card:light-dark(#fff,#18201e);--ink:light-dark(#10201c,#e8f0ed);--mut:light-dark(#566660,#9bb0a8);--line:light-dark(#d9e5e0,#2a3a35);--g:#0f766e;--g2:light-dark(#dcf3ee,#15322d);--ok:light-dark(#1d7a46,#4cc483);--bad:light-dark(#b3261e,#ff8a80);--warn:light-dark(#8a5a00,#f5c451);
background:var(--bg);color:var(--ink);font:16px/1.55 Figtree,system-ui,sans-serif;min-height:100vh}
#skbApp *{box-sizing:border-box;min-width:0}
#skbApp h1,#skbApp h2,#skbApp h3{margin:0;line-height:1.1;text-wrap:balance}
#skbApp button{font:inherit;color:inherit;cursor:pointer;min-height:44px;border-radius:10px;border:1.5px solid var(--line);background:var(--card);padding:10px 16px}
#skbApp button:focus-visible{outline:3px solid #2dd4bf;outline-offset:2px}
#skbApp .pri{background:var(--g);color:#fff;border-color:var(--g);font-weight:700}
#skbApp .top{background:var(--g);color:#fff;padding:22px max(5vw,16px) 24px}
#skbApp .top .in{max-width:1100px;margin:auto;display:flex;flex-wrap:wrap;gap:10px 20px;align-items:end;justify-content:space-between}
#skbApp .top h1{font-size:clamp(28px,5vw,42px);font-weight:800}
#skbApp .top p{margin:6px 0 0;opacity:.9;max-width:62ch}
#skbApp .top button{background:transparent;color:#fff;border-color:#ffffff88}
#skbApp .wrap{max-width:1100px;margin:auto;padding:22px max(4vw,14px) 60px}
#skbApp h2{font-size:22px;margin:26px 0 4px}
#skbApp .note{color:var(--mut);font-size:14px}
#skbApp .modes{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,250px),1fr));gap:12px;margin-top:12px}
#skbApp .mode{text-align:left;display:grid;gap:4px;padding:16px;border-radius:14px;border:2px solid var(--line);background:var(--card)}
#skbApp .mode:hover{border-color:var(--g)}
#skbApp .mode b{font-size:18px}#skbApp .mode span{color:var(--mut);font-size:14px}
#skbApp .card{background:var(--card);border:1.5px solid var(--line);border-radius:14px;padding:clamp(14px,3vw,22px)}
#skbApp .bar{display:flex;flex-wrap:wrap;gap:10px;align-items:center;justify-content:space-between;margin-bottom:12px}
#skbApp .timer{font:700 22px Archivo,Figtree,sans-serif;font-variant-numeric:tabular-nums}
#skbApp .timer.low{color:var(--bad)}
#skbApp .tag{display:inline-block;font-size:12px;font-weight:700;background:var(--g2);color:var(--g);border-radius:999px;padding:2px 10px}
#skbApp .qt{font-size:19px;margin:10px 0 16px}
#skbApp .opts{display:grid;gap:10px}
#skbApp .op{display:flex;gap:12px;align-items:center;text-align:left;width:100%}
#skbApp .op .b{flex:none;width:30px;height:30px;border-radius:50%;border:2px solid var(--ink);display:grid;place-items:center;font-weight:700;font-size:13px}
#skbApp .op.on{border-color:var(--g);background:var(--g2)}#skbApp .op.on .b{background:var(--g);border-color:var(--g);color:#fff}
#skbApp .op.good{border-color:var(--ok);background:color-mix(in srgb,var(--ok) 14%,transparent)}
#skbApp .op.wrong{border-color:var(--bad);background:color-mix(in srgb,var(--bad) 12%,transparent)}
#skbApp .nav{display:flex;gap:10px;justify-content:space-between;margin-top:16px;flex-wrap:wrap}
#skbApp .layout{display:grid;grid-template-columns:minmax(0,1fr) 250px;gap:18px;align-items:start}
#skbApp .gn{display:grid;grid-template-columns:repeat(auto-fill,minmax(40px,1fr));gap:6px}
#skbApp .gn button{min-height:40px;padding:4px}
#skbApp .gn .a{background:var(--g2);border-color:var(--g)}#skbApp .gn .c{outline:2px solid var(--ink)}
#skbApp .big{font:800 clamp(40px,10vw,72px) Archivo,sans-serif;font-variant-numeric:tabular-nums}
#skbApp .meter{margin:12px 0}#skbApp .meter .lb{display:flex;justify-content:space-between;font-weight:600;font-size:14px}
#skbApp .track{height:12px;background:var(--line);border-radius:6px;overflow:hidden;margin-top:4px}#skbApp .track i{display:block;height:100%;background:var(--g)}
#skbApp .rv{border:1.5px solid var(--line);border-radius:12px;padding:14px;margin:10px 0;background:var(--card)}
#skbApp .fg{width:58px;height:58px;display:block}#skbApp .fb{fill:none;stroke:var(--line);stroke-width:1}
#skbApp .fs{fill:var(--ink);stroke:var(--ink);stroke-width:1}#skbApp .fo{fill:none;stroke:var(--ink);stroke-width:2.5}
#skbApp .seq{display:flex;flex-wrap:wrap;gap:8px;align-items:center;margin-top:10px}
#skbApp .qbox{width:58px;height:58px;border:2px dashed var(--mut);border-radius:8px;display:grid;place-items:center;font-weight:800;font-size:22px}
#skbApp .fgrid{display:grid;grid-template-columns:repeat(3,58px);gap:6px;margin-top:10px}
#skbApp .yn{display:grid;grid-template-columns:1fr 1fr;gap:12px;margin-top:18px}#skbApp .yn button{min-height:64px;font-size:20px;font-weight:700}
#skbApp .pair{display:grid;gap:12px;margin-top:16px}#skbApp .pair button{text-align:left;padding:18px;font-size:18px;min-height:72px}
#skbApp .kcol{display:flex;flex-direction:column;align-items:center;font:700 34px Archivo,sans-serif;font-variant-numeric:tabular-nums;gap:0;margin:8px 0}
#skbApp .kr{display:flex;align-items:center;gap:14px;line-height:1.1}#skbApp .kr .d{width:46px;text-align:center}#skbApp .kr .an{width:30px;height:24px;font-size:18px;color:var(--g);text-align:center}
#skbApp .kr.cur .d{background:var(--g2);border-radius:8px;color:var(--g)}#skbApp .kr.dim{opacity:.35}
#skbApp .kpad{display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:8px;max-width:420px;margin:10px auto 0}#skbApp .kpad button{font-size:22px;font-weight:700;min-height:52px}
#skbApp canvas{width:100%;height:auto;background:#fff;border:2px solid var(--line);border-radius:10px;touch-action:none;cursor:crosshair;display:block}
#skbApp table{border-collapse:collapse;width:100%;font-size:14px}#skbApp th,#skbApp td{border-bottom:1px solid var(--line);padding:6px 8px;text-align:left}
#skbApp .tabs{display:flex;gap:8px;flex-wrap:wrap;margin-bottom:12px}#skbApp .tabs .on{background:var(--g);color:#fff;border-color:var(--g)}
#skbApp .warn{background:color-mix(in srgb,var(--warn) 14%,transparent);border:1.5px solid var(--warn);border-radius:12px;padding:12px 14px;font-size:14px;margin:14px 0}
#skbApp .hide{display:none!important}
@media(max-width:820px){#skbApp .layout{grid-template-columns:1fr}}
`;document.head.appendChild(st);

/* ===== state umum ===== */
let tid=null,view='home',keyH=null;
function stopAll(){clearInterval(tid);tid=null;keyH=null}
document.addEventListener('keydown',e=>{if(keyH&&!root.hidden)keyH(e)});
function shell(title,sub,body,showMenu){root.innerHTML=`<header class="top"><div class="in"><div><h1>${title}</h1><p>${sub||''}</p></div>${showMenu?'<button id="sMenu">← Menu</button>':''}</div></header><main class="wrap">${body}</main>`;
 if(showMenu)document.getElementById('sMenu').onclick=home;window.scrollTo(0,0)}
const $=id=>document.getElementById(id);

/* ===== HOME ===== */
const TN={K:'Kependudukan',B:'KB & kontrasepsi',F:'Pembangunan keluarga',E:'KIE, konseling & advokasi',V:'Verbal',N:'Numerik',G:'Figural'};
const cnt=t=>B.SKB.filter(r=>r[0]===t).length;
const SKB_MODES=[
 {id:'skb-mix',n:'SKB campuran',d:'40 soal (10 per topik) · 60 menit',per:10,topics:['K','B','F','E'],min:60},
 {id:'skb-K',n:'Kependudukan',d:`20 soal · 25 menit · bank ${cnt('K')}`,per:20,topics:['K'],min:25},
 {id:'skb-B',n:'KB & kontrasepsi',d:`20 soal · 25 menit · bank ${cnt('B')}`,per:20,topics:['B'],min:25},
 {id:'skb-F',n:'Pembangunan keluarga',d:`20 soal · 25 menit · bank ${cnt('F')}`,per:20,topics:['F'],min:25},
 {id:'skb-E',n:'KIE, konseling & advokasi',d:`20 soal · 25 menit · bank ${cnt('E')}`,per:20,topics:['E'],min:25}];
const PSI_MODES=[
 {id:'mmpi',n:'Kesehatan jiwa (gaya MMPI)',d:'80 pernyataan Ya/Tidak · 30 menit · cek konsistensi & kejujuran'},
 {id:'epps',n:'Gaya kerja (gaya EPPS/PAPI/DISC)',d:'60 pasang pernyataan, pilih yang paling sesuai · 20 menit'},
 {id:'kog',n:'Kognitif (gaya IST/CFIT)',d:'30 soal verbal, numerik, figural · 30 menit'},
 {id:'krae20',n:'Koran Kraepelin/Pauli: ringan',d:'10 kolom × 30 detik'},
 {id:'krae40',n:'Koran Kraepelin/Pauli: panjang',d:'20 kolom × 30 detik'},
 {id:'draw',n:'Menggambar (gaya Wartegg, Pohon, Orang)',d:'8 kotak + 2 gambar bebas · 20 menit · tanpa skor'},
 {id:'wawancara',n:'Wawancara psikolog',d:`Kartu pertanyaan acak (${B.WAWANCARA.length} pertanyaan) + timer jawab`}];
function home(){stopAll();view='home';
 shell('Latihan SKB & Psikotes','Soal diacak ulang tiap kali mulai dan tidak diulang sampai bank habis. Pilihan jawaban juga diacak.',
 `<h2>SKB Penyuluh KB Ahli Pertama</h2><p class="note">Materi pokok: pengendalian penduduk, alat dan metode kontrasepsi, pembangunan dan ketahanan keluarga (8 fungsi keluarga), serta teknik advokasi, KIE, dan konseling KB. Total bank ${B.SKB.length} soal buatan sendiri, bukan soal resmi.</p>
 <div class="modes">${SKB_MODES.map(m=>`<button class="mode" data-m="${m.id}"><b>${m.n}</b><span>${m.d}</span></button>`).join('')}</div>
 <h2>Psikotes (SKB psikologi/kesehatan jiwa)</h2><p class="note">Mengikuti tabel jenis tes yang kamu kirim. Psikotes tidak punya jawaban benar-salah, jadi hasilnya berupa profil dan umpan balik latihan, bukan penilaian psikolog.</p>
 <div class="modes">${PSI_MODES.map(m=>`<button class="mode" data-m="${m.id}"><b>${m.n}</b><span>${m.d}</span></button>`).join('')}</div>
 <div class="warn"><b>Catatan:</b> tabel psikotes itu menyebut seleksi CPNS Kemlu. Belum tentu formasi Penyuluh KB BKKBN memakai semua tes tersebut, dan format SKB BKKBN belum diumumkan lengkap. Anggap ini latihan serba bisa. Soal-soal di sini buatan sendiri dan tidak dimaksudkan sebagai alat tes asli.</div>`,false);
 root.querySelectorAll('.mode').forEach(b=>b.onclick=()=>startMode(b.dataset.m))}
function startMode(id){const sm=SKB_MODES.find(m=>m.id===id);if(sm)return mcqStart(buildSkb(sm),sm.n,sm.min);
 ({mmpi:mmpiStart,epps:eppsStart,kog:()=>mcqStart(buildKog(),'Kognitif (gaya IST/CFIT)',30),krae20:()=>kraeStart(10),krae40:()=>kraeStart(20),draw:drawStart,wawancara:wawStart})[id]()}

/* ===== MCQ ENGINE ===== */
function mkItem(sub,q,ex,correct,ds){const o=shuf([[correct,1]].concat(ds.map(d=>[d,0])));return{sub,q:esc(q),ex,o:o.map(x=>esc(x[0])),c:o.findIndex(x=>x[1])}}
function buildSkb(m){let it=[];m.topics.forEach(t=>{const pool=B.SKB.filter(r=>r[0]===t);fresh('skb_'+t,pool,m.per).forEach(r=>it.push(mkItem(TN[t],r[1],r[2],r[3],r.slice(4))))});return shuf(it)}
/* generator numerik */
function nd(ans,sp){const s=new Set([ans]),out=[];let g=0;sp=Math.max(2,sp);while(out.length<4&&g<500){g++;const v=ans+(R()<.5?-1:1)*ri(1,sp);if(v>0&&!s.has(v)){s.add(v);out.push(v)}}return out}
const nq=(sub,q,ans,ex,sp)=>mkItem(sub,q,ex,f(ans),nd(ans,sp||Math.max(3,Math.round(Math.abs(ans)*.12))).map(f));
const NUM=[
 ()=>{const a=ri(2,40),d=ri(3,14),t=[0,1,2,3,4].map(i=>a+i*d);return nq('Numerik – deret',`${t.join(', ')}, …`,a+5*d,`Pola +${d}.`,d)},
 ()=>{const a=ri(1,6),r=pick([2,3]),t=[0,1,2,3,4].map(i=>a*r**i);return nq('Numerik – deret',`${t.join(', ')}, …`,a*r**5,`Pola ×${r}.`,Math.round(a*r**5*.15))},
 ()=>{const a=ri(2,20),p=ri(2,9),b=ri(30,60),q=ri(2,7);const t=[a,b,a+p,b-q,a+2*p,b-2*q,a+3*p];return nq('Numerik – deret',`${t.join(', ')}, …`,b-3*q,`Dua deret selang-seling: ganjil +${p}, genap −${q}.`,q+2)},
 ()=>{const a=ri(1,20),d=ri(1,5),k=ri(1,4);let t=[a];for(let i=0;i<5;i++)t.push(t[i]+d+k*i);return nq('Numerik – deret',`${t.join(', ')}, …`,t[5]+d+k*5,`Selisih bertambah ${k} setiap langkah.`,k+2)},
 ()=>{const a=ri(12,49),b=ri(11,29),d=ri(3,12),c=d*ri(10,60);return nq('Numerik – hitung',`${a} × ${b} − ${f(c)} : ${d} = …`,a*b-c/d,`${a}×${b} = ${a*b}; ${c}:${d} = ${c/d}.`)},
 ()=>{const p=pick([10,20,25,40,50]),N=ri(4,40)*20;return nq('Numerik – hitung',`${p}% dari ${f(N)} ditambah 15 = …`,p*N/100+15,`${p}% × ${f(N)} = ${f(p*N/100)}, lalu +15.`)},
 ()=>{const n=ri(3,8),h=ri(4,12)*1000,m=n+ri(2,4);return nq('Numerik – cerita',`Harga ${n} buku Rp${f(n*h)}. Harga ${m} buku yang sama (ribuan rupiah) adalah …`,m*h/1000,`Harga satuan ${f(h/1000)} ribu, jadi ${m} buku = ${f(m*h/1000)} ribu.`)},
 ()=>{const a=pick([6,12,10,20,15,30]),b=pick([3,6,12,15,4,5]);const ans=a*b/(a+b);if(!Number.isInteger(ans))return null;return nq('Numerik – cerita',`Andi menyelesaikan pekerjaan dalam ${a} hari, Budi dalam ${b} hari. Bila bekerja bersama, selesai dalam … hari.`,ans,`1/${a} + 1/${b} = ${a+b}/${a*b} → ${ans} hari.`,2)}];
const numGen=()=>{let q=null,g=0;while(!q&&g++<50)q=pick(NUM)();return q};
/* generator figural */
const SV=i=>`<svg viewBox="0 0 60 60" class="fg" aria-hidden="true"><rect x="1" y="1" width="58" height="58" rx="6" class="fb"/>${i}</svg>`;
const ARROW='M30 8 L45 26 L35 26 L35 52 L25 52 L25 26 L15 26 Z',LSH='M19 9 H31 V39 H44 V51 H19 Z';
const poly=(n,r,cls,rot=0)=>{if(n===0)return `<circle cx="30" cy="30" r="${r}" class="${cls}"/>`;let p=[];for(let i=0;i<n;i++){const a=(rot-90+i*360/n)*Math.PI/180;p.push((30+r*Math.cos(a)).toFixed(1)+','+(30+r*Math.sin(a)).toFixed(1))}return `<polygon points="${p.join(' ')}" class="${cls}"/>`};
const seq=(items)=>`<div class="seq">${items.join('')}<div class="qbox">?</div></div>`;
function figItem(sub,q,ex,correctSvg,ds){const o=shuf([[correctSvg,1]].concat(ds.map(d=>[d,0])));return{sub,q,ex,h:1,o:o.map(x=>x[0]),c:o.findIndex(x=>x[1])}}
const FIG=[
 ()=>{const st=pick([45,90,135,-45,-90]),s0=pick([0,45,90,180]);const A=i=>((s0+i*st)%360+360)%360;const ans=A(4);const ds=shuf([0,45,90,135,180,225,270,315].filter(x=>x!==ans)).slice(0,3);const g=a=>SV(`<path d="${ARROW}" class="fs" transform="rotate(${a} 30 30)"/>`);
  return figItem('Figural – seri',`Gambar berikutnya pada pola berikut adalah …${seq([0,1,2,3].map(i=>g(A(i))))}`,`Panah berputar ${st>0?'searah':'berlawanan'} jarum jam ${Math.abs(st)}° tiap langkah.`,g(ans),ds.map(g))},
 ()=>{const s=ri(3,5),ff=R()<.5;const g=(n,fi)=>SV(poly(n,20,fi?'fs':'fo'));const fill=i=>(i%2===0)===ff;
  return figItem('Figural – seri',`Gambar berikutnya pada pola berikut adalah …${seq([0,1,2,3].map(i=>g(s+i,fill(i))))}`,'Jumlah sisi bertambah 1 dan warna bergantian terisi/kosong.',g(s+4,fill(4)),[g(s+4,!fill(4)),g(s+3,fill(4)),g(s+5,fill(5))])},
 ()=>{const odd=ri(0,4);const base=pick([0,90,180,270]);const rots=[0,1,2,3,4].map(()=>pick([0,90,180,270]));const g=(a,m)=>SV(`<path d="${LSH}" class="fs" transform="${m?'translate(60 0) scale(-1 1) ':''}rotate(${a} 30 30)"/>`);
  const o=rots.map((a,i)=>g(a,i===odd));return{sub:'Figural – beda sendiri',q:'Empat gambar adalah putaran dari bentuk yang sama, satu gambar adalah bayangan cerminnya. Pilih gambar yang berbeda.',ex:'Putaran tidak mengubah bentuk. Cermin tidak bisa dicocokkan dengan putaran apa pun.',h:1,o,c:odd}},
 ()=>{const shapes=shuf([3,4,5]),cell=(sh,n)=>SV(Array.from({length:n},(_,k)=>{const cx=n===1?30:n===2?(k?42:18):[18,42,30][k],cy=n===3?(k<2?20:42):30;return `<g transform="translate(${cx-30} ${cy-30}) scale(.45) translate(16 16)">${poly(sh,16,'fo')}</g>`}).join(''));
  const cells=[];for(let i=0;i<3;i++)for(let j=0;j<3;j++)cells.push(i===2&&j===2?'<div class="qbox">?</div>':cell(shapes[i],j+1));
  const ans=cell(shapes[2],3);const ds=[cell(shapes[2],2),cell(shapes[1],3),cell(shapes[0],3)];
  return figItem('Figural – matriks',`Pilih gambar yang melengkapi matriks berikut.<div class="fgrid">${cells.join('')}</div>`,'Baris menentukan bentuk (segitiga/segiempat/segilima), kolom menentukan jumlah (1, 2, 3).',ans,ds)}];
function buildKog(){const it=[];
 fresh('kogV',B.VERBAL,10).forEach(r=>it.push(mkItem('Verbal',r[1],r[2],r[3],r.slice(4))));
 for(let i=0;i<10;i++)it.push(numGen());
 for(let i=0;i<10;i++)it.push(FIG[i%4]());
 /* urutan: verbal, numerik, figural (seperti subtes), acak di dalam tiap bagian */
 return shuf(it.slice(0,10)).concat(shuf(it.slice(10,20)),shuf(it.slice(20)))}
let Q=[],A=[],cur=0,endAt=0,mcqTitle='',mcqMin=0;
function mcqStart(items,title,min){stopAll();view='mcq';Q=items;A=Q.map(()=>null);cur=0;mcqTitle=title;mcqMin=min;endAt=Date.now()+min*60000;
 tid=setInterval(()=>{const l=(endAt-Date.now())/1000,t=$('tm');if(t){t.textContent=fmtT(l);t.classList.toggle('low',l<120)}if(l<=0)mcqFinish(true)},500);mcqRender()}
function mcqRender(){const q=Q[cur],L=Math.max(0,(endAt-Date.now())/1000);
 shell(esc(mcqTitle),`Soal diacak dari bank, tiap mulai berbeda.`,
 `<div class="bar"><span class="note">Soal ${cur+1} dari ${Q.length} · <span class="tag">${esc(q.sub)}</span></span><span class="timer" id="tm">${fmtT(L)}</span></div>
 <div class="layout"><section class="card"><div class="qt">${q.q}</div><div class="opts">${q.o.map((x,i)=>`<button class="op ${A[cur]===i?'on':''}" data-i="${i}"><span class="b">${'ABCDE'[i]}</span><span>${x}</span></button>`).join('')}</div>
 <div class="nav"><button id="pv" ${cur?'':'disabled'}>‹ Sebelumnya</button><button class="pri" id="nx">${cur<Q.length-1?'Berikutnya ›':'Selesai'}</button></div></section>
 <aside class="card"><h3 style="font-size:17px;margin-bottom:10px">Nomor soal</h3><div class="gn">${Q.map((_,i)=>`<button data-g="${i}" class="${A[i]!==null?'a':''} ${i===cur?'c':''}">${i+1}</button>`).join('')}</div>
 <p class="note">${A.filter(x=>x!==null).length} dijawab · ${A.filter(x=>x===null).length} kosong</p><button id="fin" style="width:100%">Kumpulkan jawaban</button></aside></div>`,true);
 root.querySelectorAll('.op').forEach(b=>b.onclick=()=>{A[cur]=+b.dataset.i;mcqRender()});
 root.querySelectorAll('[data-g]').forEach(b=>b.onclick=()=>{cur=+b.dataset.g;mcqRender()});
 $('pv').onclick=()=>{cur--;mcqRender()};$('nx').onclick=()=>{cur<Q.length-1?(cur++,mcqRender()):mcqConfirm()};$('fin').onclick=mcqConfirm}
function mcqConfirm(){const e=A.filter(x=>x===null).length;if(!e||confirm(`Masih ada ${e} soal kosong. Kumpulkan sekarang?`))mcqFinish(false)}
function mcqFinish(timeout){clearInterval(tid);tid=null;
 const by={};let ok=0;Q.forEach((q,i)=>{by[q.sub]=by[q.sub]||[0,0];by[q.sub][1]++;if(A[i]===q.c){by[q.sub][0]++;ok++}});
 const pct=Math.round(ok/Q.length*100);let filt='all';
 const draw=()=>{const rows=Q.map((q,i)=>({q,i})).filter(({q,i})=>filt==='all'||(filt==='wrong'&&A[i]!==q.c));
  $('rvw').innerHTML=rows.map(({q,i})=>`<div class="rv"><div class="bar" style="margin:0"><b>No. ${i+1}</b><span class="tag">${esc(q.sub)}</span><span style="font-weight:800;color:${A[i]===q.c?'var(--ok)':'var(--bad)'}">${A[i]===q.c?'Benar':A[i]===null?'Kosong':'Salah'}</span></div><div class="qt" style="font-size:17px">${q.q}</div>
  <div class="opts">${q.o.map((x,k)=>`<div class="op ${k===q.c?'good':k===A[i]?'wrong':''}" style="cursor:default"><span class="b">${'ABCDE'[k]}</span><span>${x}</span></div>`).join('')}</div><p class="note" style="margin:10px 0 0"><b>Pembahasan:</b> ${esc(q.ex)}</p></div>`).join('')||'<p class="note">Tidak ada soal di filter ini.</p>'};
 shell('Hasil: '+esc(mcqTitle),timeout?'Waktu habis, jawaban otomatis dikumpulkan.':'Jawaban dikumpulkan.',
 `<div class="card"><div class="big">${ok} / ${Q.length}</div><p>Benar <b>${pct}%</b> · setara <b>${ok*5} poin</b> dari ${Q.length*5} (benar 5, salah 0)</p>
 ${Object.entries(by).map(([k,v])=>`<div class="meter"><div class="lb"><span>${esc(k)}</span><span>${v[0]} / ${v[1]}</span></div><div class="track"><i style="width:${v[0]/v[1]*100}%"></i></div></div>`).join('')}
 <p class="note">Tidak ada passing grade resmi yang saya ketahui untuk SKB ini. Gunakan angka ini sebagai pantauan kemajuan, targetkan stabil di atas 80%.</p>
 <div class="nav" style="justify-content:flex-start"><button class="pri" id="again">Ulangi dengan soal baru</button><button id="hm">Menu</button></div></div>
 <h2>Pembahasan</h2><div class="tabs"><button class="on" data-f="all">Semua</button><button data-f="wrong">Salah / kosong</button></div><div id="rvw"></div>`,false);
 draw();$('hm').onclick=home;$('again').onclick=()=>mcqStart(Q.length?rebuild():[],mcqTitle,mcqMin);
 root.querySelectorAll('[data-f]').forEach(b=>b.onclick=()=>{filt=b.dataset.f;root.querySelectorAll('[data-f]').forEach(x=>x.classList.toggle('on',x===b));draw()})}
let lastMode=null;
function rebuild(){const sm=SKB_MODES.find(m=>m.n===mcqTitle);return sm?buildSkb(sm):buildKog()}

/* ===== MMPI-STYLE ===== */
let M={};
function mmpiStart(){stopAll();view='mmpi';M={items:shuf(B.MMPI),a:[],i:0,end:Date.now()+30*60000};
 tid=setInterval(()=>{const l=(M.end-Date.now())/1000,t=$('tm');if(t)t.textContent=fmtT(l);if(l<=0)mmpiFinish()},500);mmpiRender()}
function mmpiRender(){const it=M.items[M.i];
 shell('Kesehatan jiwa (gaya MMPI)','Jawab Ya atau Tidak sesuai kondisi kamu yang sebenarnya, tanpa terlalu lama berpikir.',
 `<div class="bar"><span class="note">Pernyataan ${M.i+1} dari ${M.items.length}</span><span class="timer" id="tm">${fmtT((M.end-Date.now())/1000)}</span></div>
 <div class="track"><i style="width:${M.i/M.items.length*100}%"></i></div>
 <section class="card" style="margin-top:14px"><div class="qt" style="font-size:22px;min-height:80px">${esc(it[1])}</div><div class="yn"><button class="${M.a[M.i]===1?'on pri':''}" id="ya">Ya</button><button class="${M.a[M.i]===0?'on pri':''}" id="tdk">Tidak</button></div>
 <div class="nav"><button id="pv" ${M.i?'':'disabled'}>‹ Sebelumnya</button><span class="note">Pintasan: tombol Y / T</span></div></section>`,true);
 const ans=v=>{M.a[M.i]=v;if(M.i<M.items.length-1){M.i++;mmpiRender()}else mmpiFinish()};
 $('ya').onclick=()=>ans(1);$('tdk').onclick=()=>ans(0);$('pv').onclick=()=>{M.i--;mmpiRender()};
 keyH=e=>{if(e.key==='y'||e.key==='Y')ans(1);if(e.key==='t'||e.key==='T')ans(0)}}
function mmpiFinish(){clearInterval(tid);tid=null;keyH=null;
 const th={EMO:['Stabilitas emosi',0,0],STR:['Ketahanan terhadap stres',0,0],SOC:['Hubungan sosial',0,0],RUL:['Kepatuhan & integritas',0,0],WRK:['Etos kerja',0,0],THK:['Pikiran realistis',0,0]};
 let L=0,Ln=0,pairs={},unans=0;
 M.items.forEach((it,i)=>{const a=M.a[i];if(a===undefined){unans++;return}
  if(it[0]==='L'){Ln++;if(a===1)L++;return}
  th[it[0]][2]++;if(a===it[2])th[it[0]][1]++;
  if(it[3]){(pairs[it[3]]=pairs[it[3]]||[]).push(a)}});
 const pk=Object.values(pairs).filter(p=>p.length===2),con=pk.filter(p=>p[0]!==p[1]).length;
 const conP=pk.length?Math.round(con/pk.length*100):0;
 const lTxt=L<=2?'Wajar: kamu cukup jujur mengakui kekurangan kecil.':L<=4?'Agak tinggi: ada kecenderungan menampilkan diri terlalu sempurna.':'Tinggi: pola jawaban terlihat terlalu sempurna (faking good). Psikolog bisa menganggap hasilnya kurang dapat dipercaya.';
 const cTxt=conP>=85?'Konsisten.':conP>=70?'Cukup konsisten, ada beberapa jawaban yang saling bertentangan.':'Kurang konsisten: pernyataan berlawanan dijawab sama. Baca pernyataan dengan teliti dan jawab sesuai kondisi sebenarnya.';
 shell('Hasil latihan MMPI',unans?`${unans} pernyataan tidak dijawab.`:'Semua pernyataan dijawab.',
 `<div class="card"><h3>Pemeriksaan kejujuran & konsistensi</h3>
 <div class="meter"><div class="lb"><span>Konsistensi jawaban (pasangan pernyataan berlawanan)</span><span>${con}/${pk.length} · ${conP}%</span></div><div class="track"><i style="width:${conP}%"></i></div></div><p class="note">${cTxt}</p>
 <div class="meter"><div class="lb"><span>Skor “terlalu sempurna” (jawaban Ya pada ${Ln} pernyataan mustahil)</span><span>${L}/${Ln}</span></div><div class="track"><i style="width:${Ln?L/Ln*100:0}%"></i></div></div><p class="note">${lTxt}</p></div>
 <div class="card" style="margin-top:14px"><h3>Profil jawaban per tema</h3><p class="note">Persentase jawaban pada arah yang umumnya dianggap adaptif untuk pekerjaan pelayanan publik.</p>
 ${Object.values(th).map(([n,o,t])=>{const p=t?Math.round(o/t*100):0;return `<div class="meter"><div class="lb"><span>${n}</span><span>${p}%</span></div><div class="track"><i style="width:${p}%"></i></div></div>`}).join('')}</div>
 <div class="warn"><b>Penting:</b> ini bukan alat diagnosis dan bukan MMPI asli. Pernyataannya buatan sendiri untuk latihan membaca soal dan menjaga konsistensi. Tips asli: istirahat cukup sebelum tes, jangan berusaha tampil sempurna, jangan juga mendramatisasi, dan baca tiap pernyataan sampai habis karena banyak yang berpasangan dengan kebalikannya.</div>
 <div class="nav" style="justify-content:flex-start"><button class="pri" id="again">Ulangi (urutan diacak lagi)</button><button id="hm">Menu</button></div>`,false);
 $('hm').onclick=home;$('again').onclick=mmpiStart}

/* ===== EPPS-STYLE ===== */
const DIMN={PRE:'Prestasi',ORD:'Keteraturan',AFI:'Afiliasi (kerja sama)',DOM:'Dominasi (memimpin)',OTO:'Otonomi (mandiri)',END:'Ketekunan',NUR:'Kepedulian',CHG:'Variasi & perubahan'};
let E={};
function eppsStart(){stopAll();view='epps';const dims=Object.keys(B.EPPS),N=60;
 const bag={};dims.forEach(d=>bag[d]=shuf(B.EPPS[d]));const nxt=d=>{if(!bag[d].length)bag[d]=shuf(B.EPPS[d]);return bag[d].pop()};
 const seen=new Set(),pairs=[];let g=0;
 while(pairs.length<N&&g++<2000){const [x,y]=shuf(dims).slice(0,2);const key=[x,y].sort().join('-');const cnt=[...seen].filter(k=>k===key).length;
  pairs.push([[x,nxt(x)],[y,nxt(y)]])}
 E={pairs,i:0,a:[],end:Date.now()+20*60000};
 tid=setInterval(()=>{const l=(E.end-Date.now())/1000,t=$('tm');if(t)t.textContent=fmtT(l);if(l<=0)eppsFinish()},500);eppsRender()}
function eppsRender(){const p=E.pairs[E.i];
 shell('Gaya kerja (gaya EPPS/PAPI/DISC)','Pilih satu pernyataan yang paling menggambarkan kamu, walau keduanya sama-sama cocok atau tidak cocok.',
 `<div class="bar"><span class="note">Pasangan ${E.i+1} dari ${E.pairs.length}</span><span class="timer" id="tm">${fmtT((E.end-Date.now())/1000)}</span></div><div class="track"><i style="width:${E.i/E.pairs.length*100}%"></i></div>
 <div class="pair"><button id="a">${esc(p[0][1])}</button><button id="b">${esc(p[1][1])}</button></div>
 <div class="nav"><button id="pv" ${E.i?'':'disabled'}>‹ Sebelumnya</button><span class="note">Pintasan: tombol 1 atau 2</span></div>`,true);
 const ans=k=>{E.a[E.i]=k;if(E.i<E.pairs.length-1){E.i++;eppsRender()}else eppsFinish()};
 $('a').onclick=()=>ans(0);$('b').onclick=()=>ans(1);$('pv').onclick=()=>{E.i--;eppsRender()};
 keyH=e=>{if(e.key==='1')ans(0);if(e.key==='2')ans(1)}}
function eppsFinish(){clearInterval(tid);tid=null;keyH=null;
 const ap={},ch={};Object.keys(B.EPPS).forEach(d=>{ap[d]=0;ch[d]=0});
 E.pairs.forEach((p,i)=>{if(E.a[i]===undefined)return;ap[p[0][0]]++;ap[p[1][0]]++;ch[p[E.a[i]][0]]++});
 const pr=Object.keys(ap).map(d=>({d,p:ap[d]?Math.round(ch[d]/ap[d]*100):0}));
 const lv=p=>p>=65?'tinggi':p<=35?'rendah':'sedang';
 const hi=pr.filter(x=>x.p>=65).map(x=>DIMN[x.d]),lo=pr.filter(x=>x.p<=35).map(x=>DIMN[x.d]);
 shell('Hasil latihan gaya kerja','Profil kecenderungan dari pilihan paksa.',
 `<div class="card"><h3>Profil kecenderungan</h3><p class="note">Persentase = seberapa sering sebuah sifat kamu pilih saat muncul. Tidak ada profil yang “benar”, yang dinilai adalah kecocokan dengan tuntutan jabatan dan konsistensi.</p>
 ${pr.map(x=>`<div class="meter"><div class="lb"><span>${DIMN[x.d]}</span><span>${x.p}% · ${lv(x.p)}</span></div><div class="track"><i style="width:${x.p}%"></i></div></div>`).join('')}
 <p><b>Menonjol:</b> ${hi.join(', ')||'tidak ada yang sangat menonjol'}.<br><b>Rendah:</b> ${lo.join(', ')||'tidak ada yang sangat rendah'}.</p></div>
 <div class="warn"><b>Gambaran umum untuk pekerjaan penyuluh lapangan:</b> sifat yang biasanya mendukung adalah kerja sama, kepedulian, ketekunan, dan keteraturan. Otonomi yang sangat tinggi dengan keteraturan rendah bisa terbaca kurang cocok untuk organisasi birokrasi. Jangan memaksakan jawaban agar tampil ideal, karena pola pilihan paksa mudah terbaca tidak konsisten kalau dibuat-buat.</div>
 <div class="nav" style="justify-content:flex-start"><button class="pri" id="again">Ulangi (pasangan diacak lagi)</button><button id="hm">Menu</button></div>`,false);
 $('hm').onclick=home;$('again').onclick=eppsStart}

/* ===== KRAEPELIN / PAULI ===== */
let K={};
function kraeStart(cols){stopAll();view='krae';const SEC=30;K={cols,SEC,c:0,dig:[],i:0,ans:0,ok:0,res:[],cs:Date.now()+SEC*1000,go:false,shown:[]};newCol();kraeRender();
 keyH=e=>{if(/^[0-9]$/.test(e.key)){kAns(+e.key);e.preventDefault()}};
 tid=setInterval(kTick,100)}
function newCol(){K.dig=Array.from({length:150},()=>ri(0,9));K.i=0;K.ans=0;K.ok=0;K.shown=[]}
function kraeRender(){
 shell('Koran Kraepelin / Pauli','Jumlahkan dua angka yang bersebelahan (atas ke bawah), ketik angka SATUAN hasilnya. Kolom berpindah otomatis tiap 30 detik. Contoh: 8 dan 7 → 15 → ketik 5.',
 `<div class="card" style="text-align:center"><div class="bar"><span class="note">Kolom <b id="kc">${K.c+1}</b> dari ${K.cols}</span><span class="timer" id="tm">${fmtT(Math.max(0,(K.cs-Date.now())/1000))}</span></div><div class="kcol" id="kcol"></div>
 <div class="kpad">${[1,2,3,4,5,6,7,8,9,0].map(n=>`<button data-n="${n}">${n}</button>`).join('')}</div><p class="note">Bisa pakai keyboard angka atau tombol di atas.</p></div>`,true);
 root.querySelectorAll('.kpad button').forEach(b=>b.onpointerdown=e=>{e.preventDefault();kAns(+b.dataset.n)});kDraw()}
function kDraw(){const el=$('kcol');if(!el)return;const rows=[];for(let k=Math.max(0,K.i-2);k<=K.i+5&&k<K.dig.length;k++){const a=K.shown[k];rows.push(`<div class="kr ${k===K.i?'cur':k<K.i?'dim':''}"><span class="d">${K.dig[k]}</span><span class="an">${a===undefined?'':a}</span></div>`)}el.innerHTML=rows.join('')}
function kAns(n){if(view!=='krae')return;const i=K.i,r=(K.dig[i]+K.dig[i+1])%10;K.shown[i]=n;K.ans++;if(n===r)K.ok++;K.i++;if(K.i>=K.dig.length-1)newColKeep();kDraw()}
function newColKeep(){/* kolom habis sebelum waktu: lanjutkan dengan angka baru di kolom yang sama */const ex=Array.from({length:100},()=>ri(0,9));K.dig=K.dig.concat(ex)}
function kTick(){const l=(K.cs-Date.now())/1000,t=$('tm');if(t)t.textContent=fmtT(l);
 if(l<=0){K.res.push({n:K.ans,ok:K.ok});K.c++;if(K.c>=K.cols){kraeFinish();return}newCol();K.cs=Date.now()+K.SEC*1000;const kc=$('kc');if(kc)kc.textContent=K.c+1;kDraw()}}
function kraeFinish(){clearInterval(tid);tid=null;keyH=null;view='krae-res';
 const r=K.res,n=r.map(x=>x.n),tot=n.reduce((a,b)=>a+b,0),ok=r.reduce((a,b)=>a+b.ok,0),mean=tot/r.length,mx=Math.max(...n),mn=Math.min(...n),
  sd=Math.sqrt(n.reduce((a,b)=>a+(b-mean)**2,0)/n.length),acc=tot?ok/tot*100:0,th=Math.max(1,Math.floor(r.length/3)),
  first=n.slice(0,th).reduce((a,b)=>a+b,0)/th,last=n.slice(-th).reduce((a,b)=>a+b,0)/th,tr=last-first;
 const W=520,H=190,pad=28,sx=i=>pad+i*(W-2*pad)/Math.max(1,r.length-1),top=Math.max(mx,10),sy=v=>H-pad-(v/top)*(H-2*pad);
 const line=n.map((v,i)=>`${sx(i)},${sy(v)}`).join(' ');
 const chart=`<svg viewBox="0 0 ${W} ${H}" style="width:100%;max-width:560px" role="img" aria-label="Grafik jumlah jawaban per kolom"><line x1="${pad}" y1="${H-pad}" x2="${W-pad}" y2="${H-pad}" stroke="currentColor" opacity=".3"/><polyline points="${line}" fill="none" stroke="#0f766e" stroke-width="3"/>${n.map((v,i)=>`<circle cx="${sx(i)}" cy="${sy(v)}" r="4" fill="#0f766e"/><text x="${sx(i)}" y="${sy(v)-8}" font-size="10" text-anchor="middle" fill="currentColor">${v}</text>`).join('')}</svg>`;
 const accT=acc>=97?'Sangat teliti.':acc>=92?'Teliti.':acc>=85?'Cukup, masih banyak salah hitung.':'Perlu ditingkatkan: pelan sedikit demi akurasi.';
 const stT=(mx-mn)<=mean*.15?'Stabil: tempo kerja relatif sama antar kolom.':(mx-mn)<=mean*.3?'Cukup stabil.':'Naik-turun besar: tempo belum stabil.';
 const trT=tr>mean*.08?'Cenderung naik di akhir: cepat menyesuaikan dan tahan lama.':tr<-mean*.08?'Cenderung turun di akhir: gampang lelah, latih ketahanan.':'Datar: ketahanan terjaga.';
 shell('Hasil latihan Kraepelin','Hasil latihan, bukan norma resmi.',
 `<div class="card"><h3>Jumlah jawaban per kolom</h3>${chart}
 <table><tr><th>Kecepatan (rata-rata per kolom)</th><td><b>${f(mean)}</b> jawaban · total ${tot}</td></tr><tr><th>Ketelitian</th><td><b>${f(acc)}%</b> benar (${ok}/${tot}) · ${accT}</td></tr><tr><th>Stabilitas</th><td>tertinggi ${mx}, terendah ${mn}, simpangan baku ${f(sd)} · ${stT}</td></tr><tr><th>Ketahanan</th><td>awal ${f(first)} → akhir ${f(last)} · ${trT}</td></tr></table>
 <p class="note">Yang biasanya dilihat psikolog: kecepatan cukup, ketelitian tinggi, grafik stabil atau naik perlahan. Bandingkan hasilmu antar latihan, bukan dengan angka orang lain. Jangan menyerah kalau salah, lanjut saja ke angka berikutnya.</p>
 <div class="nav" style="justify-content:flex-start"><button class="pri" id="again">Ulangi dengan angka baru</button><button id="hm">Menu</button></div></div>`,false);
 $('hm').onclick=home;$('again').onclick=()=>kraeStart(K.cols)}

/* ===== MENGGAMBAR ===== */
function drawStart(){stopAll();view='draw';const end=Date.now()+20*60000;
 shell('Menggambar (gaya Wartegg, Pohon, Orang)','Latihan tanpa skor otomatis. Pakai jari atau mouse. Fokus pada kelengkapan, kerapian, dan tema positif.',
 `<div class="bar"><div class="tabs" id="tb"><button class="on" data-t="w">Wartegg: 8 kotak</button><button data-t="p">Pohon</button><button data-t="o">Orang</button></div><span class="timer" id="tm">20:00</span></div>
 <div id="cvs"></div><div class="nav" style="justify-content:flex-start"><button id="un">Urungkan</button><button id="cl">Hapus gambar ini</button><button id="dl">Unduh PNG</button></div>
 <div class="card" style="margin-top:14px"><h3 style="font-size:18px">Panduan swa-periksa</h3><div id="tips" class="note" style="margin-top:8px"></div></div>
 <div class="warn">Penilaian asli dilakukan psikolog, dan stimulus Wartegg di sini buatan sendiri (bukan lembar resmi). Tidak ada gambar yang otomatis “salah”. Yang umum diperhatikan: instruksi dipatuhi, semua kotak terisi, gambar utuh dan rapi, tekanan garis wajar, dan tema umumnya positif dan wajar.</div>`,true);
 tid=setInterval(()=>{const l=(end-Date.now())/1000,t=$('tm');if(t){t.textContent=fmtT(l);t.classList.toggle('low',l<120)}},500);
 const W=800,Hh=420,cv={};
 const mk=(key,w,h,base)=>{const c=document.createElement('canvas');c.width=w;c.height=h;c.id='cv-'+key;const x=c.getContext('2d');const strokes=[];let cur=null;
  const redraw=()=>{x.fillStyle='#fff';x.fillRect(0,0,w,h);base(x);x.strokeStyle='#111';x.lineWidth=3;x.lineCap='round';x.lineJoin='round';strokes.forEach(s=>{x.beginPath();s.forEach((p,i)=>i?x.lineTo(p[0],p[1]):x.moveTo(p[0],p[1]));if(s.length===1)x.lineTo(s[0][0]+.1,s[0][1]);x.stroke()})};
  const pos=e=>{const r=c.getBoundingClientRect();return[(e.clientX-r.left)*w/r.width,(e.clientY-r.top)*h/r.height]};
  c.onpointerdown=e=>{c.setPointerCapture(e.pointerId);cur=[pos(e)];strokes.push(cur);redraw();e.preventDefault()};
  c.onpointermove=e=>{if(!cur)return;cur.push(pos(e));redraw()};c.onpointerup=c.onpointercancel=()=>{cur=null};
  redraw();return{c,undo(){strokes.pop();redraw()},clear(){strokes.length=0;redraw()}}};
 const wBase=x=>{x.strokeStyle='#333';x.lineWidth=2;const bw=W/4,bh=Hh/2;for(let i=0;i<4;i++)for(let j=0;j<2;j++){x.strokeRect(i*bw+2,j*bh+2,bw-4,bh-4)}
  x.fillStyle='#333';x.font='bold 16px sans-serif';for(let k=0;k<8;k++){const i=k%4,j=Math.floor(k/4);x.fillText(String(k+1),i*bw+10,j*bh+22)}
  x.lineWidth=3;x.strokeStyle='#000';const o=(k)=>[(k%4)*bw,Math.floor(k/4)*bh];
  let [a,b]=o(0);x.beginPath();x.arc(a+bw/2,b+bh/2,4,0,7);x.fill();
  [a,b]=o(1);x.beginPath();x.moveTo(a+40,b+bh/2);x.bezierCurveTo(a+70,b+bh/2-30,a+110,b+bh/2+30,a+150,b+bh/2);x.stroke();
  [a,b]=o(2);for(let q=0;q<3;q++){x.beginPath();x.moveTo(a+50+q*25,b+bh-30);x.lineTo(a+50+q*25,b+bh-30-(q+1)*18);x.stroke()}
  [a,b]=o(3);x.fillRect(a+20,b+35,16,16);
  [a,b]=o(4);x.beginPath();x.moveTo(a+bw-30,b+30);x.lineTo(a+bw-70,b+bh-50);x.moveTo(a+bw-30,b+30);x.lineTo(a+bw-100,b+bh-70);x.stroke();
  [a,b]=o(5);x.beginPath();x.moveTo(a+60,b+bh/2-25);x.lineTo(a+60,b+bh/2+25);x.moveTo(a+85,b+bh/2-25);x.lineTo(a+85,b+bh/2+25);x.stroke();
  [a,b]=o(6);for(let q=0;q<4;q++){x.beginPath();x.arc(a+35+q*34,b+bh/2,3,0,7);x.fill()}
  [a,b]=o(7);x.beginPath();x.arc(a+bw/2,b+bh-35,45,Math.PI*1.1,Math.PI*1.9);x.stroke()};
 const pBase=x=>{x.fillStyle='#777';x.font='14px sans-serif';x.fillText('Gambarlah sebuah pohon (batang, akar, ranting, daun/buah).',14,24)};
 const oBase=x=>{x.fillStyle='#777';x.font='14px sans-serif';x.fillText('Gambarlah seorang manusia secara utuh dari kepala sampai kaki.',14,24)};
 cv.w=mk('w',W,Hh,wBase);cv.p=mk('p',800,600,pBase);cv.o=mk('o',600,760,oBase);
 const tips={w:'<ul><li>Isi semua 8 kotak dan gunakan tanda awal sebagai bagian gambar.</li><li>Buat gambar yang jelas dan bisa dikenali, hindari coretan acak.</li><li>Beri tema yang wajar dan positif (alam, bangunan, benda, makhluk hidup).</li><li>Tekanan garis dan ukuran gambar proporsional dengan kotaknya.</li></ul>',p:'<ul><li>Lengkap: akar, batang, ranting, daun, dan mungkin buah.</li><li>Pohon berdiri kokoh dan seimbang, tidak miring atau terpotong tepi kertas.</li><li>Ukuran sedang sampai besar, garis jelas, tidak berlebihan menghapus.</li></ul>',o:'<ul><li>Gambar utuh: kepala, wajah, badan, tangan, kaki.</li><li>Ekspresi wajar atau tersenyum, proporsi masuk akal, ada kegiatan sederhana jika perlu.</li><li>Tidak perlu bagus secara seni, yang penting rapi, lengkap, dan patuh instruksi.</li></ul>'};
 let t='w';const show=k=>{t=k;$('cvs').innerHTML='';$('cvs').appendChild(cv[k].c);$('tips').innerHTML=tips[k];root.querySelectorAll('#tb button').forEach(b=>b.classList.toggle('on',b.dataset.t===k))};
 root.querySelectorAll('#tb button').forEach(b=>b.onclick=()=>show(b.dataset.t));
 $('un').onclick=()=>cv[t].undo();$('cl').onclick=()=>{if(confirm('Hapus gambar ini?'))cv[t].clear()};
 $('dl').onclick=()=>{const a=document.createElement('a');a.download='gambar-'+t+'.png';a.href=cv[t].c.toDataURL('image/png');a.click()};show('w')}

/* ===== WAWANCARA ===== */
function wawStart(){stopAll();view='waw';const qs=shuf(B.WAWANCARA);let i=0,left=120,run=false;
 const render=()=>{shell('Wawancara psikolog','Jawab dengan suara keras seolah sedang diwawancarai. Rekomendasi: struktur STAR (Situasi, Tugas, Aksi, Hasil) dan jujur.',
 `<div class="bar"><span class="note">Pertanyaan ${i+1} dari ${qs.length}</span><span class="timer" id="tm">${fmtT(left)}</span></div>
 <section class="card"><div class="qt" style="font-size:24px;min-height:100px">${esc(qs[i])}</div>
 <div class="nav" style="justify-content:flex-start"><button class="pri" id="st">${run?'Jeda timer':'Mulai timer jawab (2 menit)'}</button><button id="rs">Reset timer</button></div>
 <div class="nav"><button id="pv" ${i?'':'disabled'}>‹ Sebelumnya</button><button class="pri" id="nx">${i<qs.length-1?'Berikutnya ›':'Acak ulang dari awal'}</button></div></section>
 <div class="warn"><b>Pegangan menjawab:</b> jawab langsung ke inti, beri contoh nyata, akui kelemahan dengan upaya perbaikan, hindari menjelekkan orang lain, dan konsisten dengan jawaban di tes tertulis. Untuk pertanyaan pribadi dan kesehatan, jawab jujur dan tenang.</div>`,true);
 $('st').onclick=()=>{run=!run;render()};$('rs').onclick=()=>{left=120;run=false;render()};$('pv').onclick=()=>{i--;left=120;run=false;render()};
 $('nx').onclick=()=>{if(i<qs.length-1){i++;left=120;run=false;render()}else wawStart()}};
 tid=setInterval(()=>{if(run&&left>0){left--;const t=$('tm');if(t){t.textContent=fmtT(left);t.classList.toggle('low',left<20)}}},1000);render()}

window.skbHome=home;window.skbStop=stopAll;
home();
})();

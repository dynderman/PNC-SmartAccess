const PER_ROW=6; // jumlah slot motor per baris
const K='pnc_smartaccess_v2',$=s=>document.querySelector(s),now=()=>new Date().toISOString(),h=n=>new Date(Date.now()-n*36e5).toISOString();
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const ft=t=>t?new Date(t).toLocaleString('id-ID',{day:'2-digit',month:'short',hour:'2-digit',minute:'2-digit'}):'—';
const tok=()=>'PNC-'+Math.random().toString(36).slice(2,8).toUpperCase()+Date.now().toString(36).slice(-4).toUpperCase();
const ST={pending:'Menunggu Persetujuan',approved:'Disetujui',rejected:'Ditolak',disabled:'Dinonaktifkan'},QL={active:'Aktif',expired:'Kedaluwarsa',disabled:'Dinonaktifkan',locked:'Belum Aktif'},SL={free:'Kosong',alloc:'Teralokasi',occ:'Terisi'};
function addSlot(s,t){const n=s.slots.filter(x=>x.t==t).length+1;s.slots.push({c:(t=='motor'?'M-':'C-')+String(n).padStart(2,'0'),t,s:'free',u:null})}
function seed(){
 const P=(id,name,nim,email,type,plate,status,role)=>({id,name,nim,email,pass:role?'admin123':'demo123',type,plate,status,role:role||'user',qr:{token:tok(),st:'active'}});
 const s={slots:[],ses:[],log:[],users:[P('a','Admin Parkir','-','admin@kampus.ac.id','','','approved','admin'),
 P('u1','Budi Santoso','L200220011','budi@mhs.ac.id','motor','AD 1234 AB','approved'),P('u2','Sari Wulandari','L200220045','sari@mhs.ac.id','mobil','AD 8765 CD','approved'),
 P('u3','Dimas Pratama','L200230102','dimas@mhs.ac.id','motor','AD 4521 EF','pending'),P('u4','Rina Maharani','L200210078','rina@mhs.ac.id','mobil','B 2210 XYZ','disabled'),
 P('u5','Andi Nugroho','L200220130','andi@mhs.ac.id','motor','AD 7788 GH','approved'),P('u6','Maya Putri','L200220152','maya@mhs.ac.id','mobil','AD 3321 IJ','approved'),
 P('u7','Eko Saputra','L200210099','eko@mhs.ac.id','motor','AD 5566 KL','approved'),P('u8','Lia Anggraini','L200230044','lia@mhs.ac.id','mobil','AD 9090 MN','approved')]};
 const PRD={u1:'Teknik Informatika',u2:'Sistem Informasi',u3:'Teknik Informatika',u4:'Manajemen',u5:'Teknik Elektro',u6:'Akuntansi',u7:'Teknik Mesin',u8:'Teknik Informatika'};s.users.forEach(u=>u.prodi=PRD[u.id]||'-');
 for(let i=0;i<20;i++)addSlot(s,'motor');for(let i=0;i<5;i++)addSlot(s,'mobil');
 const set=(c,st,u,inn,state)=>{const x=s.slots.find(z=>z.c==c);x.s=st;x.u=u;s.ses.push({id:Math.random(),u,slot:c,in:inn,out:null,st:state})};
 set('M-03','occ','u5',h(3),'occ');set('M-07','occ','u7',h(1.5),'occ');set('C-02','occ','u6',h(2),'occ');set('C-05','alloc','u8',h(.1),'alloc');
 s.ses.push({id:1,u:'u1',slot:'M-01',in:h(30),out:h(26),st:'done'},{id:2,u:'u2',slot:'C-01',in:h(28),out:h(22),st:'done'});
 s.log=[{t:h(.1),m:'Lia Anggraini mendapat slot C-05'},{t:h(1.5),m:'Eko Saputra parkir di M-07'},{t:h(2),m:'Maya Putri parkir di C-02'},{t:h(3),m:'Andi Nugroho parkir di M-03'}];
 return s}
function load(){try{const s=JSON.parse(localStorage.getItem(K));if(s&&s.users)return s}catch(e){}return seed()}
function save(){try{localStorage.setItem(K,JSON.stringify(S))}catch(e){}}
let S=load(),ui={v:'landing',res:null};
let cur=(()=>{try{return sessionStorage.getItem('pnc_cur')}catch(e){return null}})();
const setCur=v=>{cur=v;try{v?sessionStorage.setItem('pnc_cur',v):sessionStorage.removeItem('pnc_cur')}catch(e){}};
const log=m=>{S.log.unshift({t:now(),m});S.log=S.log.slice(0,40)};
function toast(m,bad){const t=$('#toast');t.textContent=m;t.className='show'+(bad?' bad':'');clearTimeout(toast.h);toast.h=setTimeout(()=>t.className='',3200)}
const me=()=>S.users.find(u=>u.id==cur),mySes=()=>S.ses.find(x=>x.u==cur&&x.st!='done'),slot=c=>S.slots.find(x=>x.c==c);
const cnt=(t,s)=>S.slots.filter(x=>(!t||x.t==t)&&(!s||x.s==s)).length;
const uname=id=>(S.users.find(u=>u.id==id)||{}).name||'-';
const qs=u=>u.status=='approved'?u.qr.st:u.status=='pending'?'locked':'disabled';
const nav=()=>me().role=='admin'?[['ad','📊','Ringkasan'],['au','👥','Pengguna'],['as','🅿️','Slot'],['am','📡','Monitoring']]:[['ud','🏠','Dashboard'],['uq','▣','QR Code'],['um','🗺️','Denah']];
const badge=(k,l)=>`<span class="bd ${k}">${l}</span>`,kv=(k,v)=>`<div class="kv"><span>${k}</span><b>${v}</b></div>`;
const vh=t=>t=='motor'?'🏍️ Sepeda Motor':t=='mobil'?'🚗 Mobil':'-';
const LOGO=h=>`<img src="logo.png" alt="Logo PNC SmartAccess" class="logo" style="height:${h}px">`;

/* ---------- aksi sistem ---------- */
function scan(u,valid){
 const fail=m=>{ui.res={ok:0,m};log(`Scan ditolak (${u.name}): ${m}`)};
 if(u.status!='approved')return fail(u.status=='pending'?'Akun belum disetujui administrator.':'Akses akun dinonaktifkan/ditolak.');
 if(!valid)return fail('QR Code tidak valid — token tidak dikenali sistem.');
 if(u.qr.st!='active')return fail('QR Code kedaluwarsa. Silakan perbarui QR Code.');
 if(S.ses.some(x=>x.u==u.id&&x.st!='done'))return fail('Anda masih memiliki sesi parkir aktif. Slot kedua tidak dapat dialokasikan.');
 const s=S.slots.find(x=>x.t==u.type&&x.s=='free');
 if(!s)return fail(`Kapasitas parkir ${u.type=='motor'?'sepeda motor':'mobil'} sudah penuh.`);
 s.s='alloc';s.u=u.id;S.ses.unshift({id:Math.random(),u:u.id,slot:s.c,in:now(),out:null,st:'alloc'});
 ui.res={ok:1,m:`QR valid. Slot ${s.c} dialokasikan untuk ${u.plate}.`};log(`${u.name} masuk, slot ${s.c} dialokasikan`)}
function act(a,d){const u=cur&&me();
 const U=()=>S.users.find(x=>x.id==d.id);
 switch(a){
 case'go':ui.v=d.v;ui.res=null;break;
 case'nav':ui.v=d.v;ui.res=null;break;
 case'demo':setCur(S.users.find(x=>x.email==d.e).id);ui.v=nav()[0][0];ui.res=null;break;
 case'logout':setCur(null);ui.v='landing';ui.res=null;break;
 case'reset':S=seed();setCur(null);ui={v:'landing',res:null};toast('Data demo direset');break;
 case'qrnew':if(u.status!='approved')return toast('Akun belum aktif, QR tidak dapat diperbarui',1);u.qr={token:tok(),st:'active'};ui.res={ok:1,m:'QR Code berhasil diperbarui.'};log(`${u.name} memperbarui QR Code`);break;
 case'qrexp':if(u.status!='approved')return;u.qr.st='expired';ui.res={ok:1,m:'QR Code disimulasikan kedaluwarsa. Coba scan untuk melihat penolakan.'};break;
 case'scan':scan(u,true);toast(ui.res.m,!ui.res.ok);break;
 case'scanbad':scan(u,false);toast(ui.res.m,!ui.res.ok);break;
 case'park':{const s=mySes();slot(s.slot).s='occ';s.st='occ';ui.res={ok:1,m:`Kendaraan terparkir di ${s.slot}. Status slot: Terisi.`};log(`${u.name} parkir di ${s.slot}`);break}
 case'exit':{const s=mySes(),sl=slot(s.slot);sl.s='free';sl.u=null;s.st='done';s.out=now();ui.res={ok:1,m:`Kendaraan keluar. Slot ${s.slot} kembali Kosong.`};log(`${u.name} keluar dari ${s.slot}`);break}
 case'approve':U().status='approved';U().qr.st='active';log(`Admin menyetujui ${U().name}`);break;
 case'reject':U().status='rejected';log(`Admin menolak ${U().name}`);break;
 case'toggle':{const x=U();x.status=x.status=='approved'?'disabled':'approved';log(`Admin ${x.status=='approved'?'mengaktifkan':'menonaktifkan'} ${x.name}`);break}
 case'sadd':addSlot(S,d.t);log(`Kapasitas ${d.t} ditambah`);break;
 case'sdel':{const l=S.slots.filter(x=>x.t==d.t),last=l[l.length-1];if(l.length<=1)return toast('Kapasitas minimal 1 slot',1);if(last.s!='free')return toast(`Slot ${last.c} sedang digunakan, tidak dapat dikurangi`,1);S.slots.pop();log(`Kapasitas ${d.t} dikurangi (${last.c} dihapus)`);break}
 }
 save();render()}
document.addEventListener('click',e=>{const b=e.target.closest('[data-a]');if(b&&!b.disabled)act(b.dataset.a,b.dataset)});
document.addEventListener('submit',e=>{e.preventDefault();const f=e.target,d=Object.fromEntries(new FormData(f));
 if(f.dataset.f=='login'){const u=S.users.find(x=>x.email==d.email.trim().toLowerCase()&&x.pass==d.pass);if(!u)return toast('Email atau password salah',1);setCur(u.id);ui.v=nav()[0][0]}
 else{const em=d.email.trim().toLowerCase(),pl=d.plate.trim().toUpperCase().replace(/\s+/g,' ');
  if(d.pass.length<6)return toast('Password minimal 6 karakter',1);
  if(S.users.some(x=>x.email==em||x.nim==d.nim.trim()))return toast('Email atau NIM sudah terdaftar',1);
  if(S.users.some(x=>x.plate==pl))return toast('Nomor polisi sudah terdaftar. Satu kendaraan hanya untuk satu akun.',1);
  const u={id:'u'+Date.now(),name:d.name.trim(),nim:d.nim.trim(),email:em,pass:d.pass,type:d.type,plate:pl,status:'pending',role:'user',qr:{token:tok(),st:'active'}};
  S.users.push(u);setCur(u.id);ui.v='ud';log(`Registrasi baru: ${u.name}`);toast('Registrasi berhasil. Menunggu persetujuan administrator.')}
 save();render()});
addEventListener('storage',e=>{if(e.key==K){S=load();if(['login','register'].includes(ui.v))return;render()}});

/* ---------- komponen ---------- */
function map(meCode){
 const m=S.slots.filter(x=>x.t=='motor'),c=S.slots.filter(x=>x.t=='mobil'),n=Math.max(Math.min(m.length,PER_ROW),c.length,1),mr=[];
 for(let i=0;i<m.length;i+=PER_ROW)mr.push(m.slice(i,i+PER_ROW));
 const sl=x=>`<div class="sl ${x.s}${x.c==meCode?' me':''}" title="${x.c} — ${SL[x.s]}${x.u?' ('+esc(uname(x.u))+')':''}">${x.c}${x.c==meCode?'<i>★ Anda</i>':''}</div>`;
 let rt='';if(meCode){const s=slot(meCode),i=S.slots.filter(x=>x.t==s.t).indexOf(s),x=((s.t=='motor'?i%PER_ROW:i)+.5)/n*100;rt=`<div class="rt" style="left:0;width:${x}%"></div><div class="pin" style="left:${x}%">${s.t=='motor'?'▲':'▼'}</div>`}
 return `<div class="mapw"><div class="map" style="--n:${n}"><div class="area">🏍️ AREA SEPEDA MOTOR (${m.length} slot)</div>${mr.map(r=>`<div class="grid">${r.map(sl).join('')}</div>`).join('')}
 <div class="road"><span class="gate" style="left:6px">MASUK ▶</span>${rt}<span class="gate" style="right:6px">KELUAR ▶</span></div>
 <div class="grid">${c.map(sl).join('')}</div><div class="area">🚗 AREA MOBIL (${c.length} slot)</div></div></div>
 <div class="lg"><span><b style="background:#16a34a"></b>Kosong</span><span><b style="background:#ca8a04"></b>Teralokasi</span><span><b style="background:#dc2626"></b>Terisi</span>${meCode?'<span>★ Slot Anda</span>':''}</div>`}
function sesTbl(l){return `<div class="tw"><table><tr><th>Pengguna</th><th>Kendaraan</th><th>Slot</th><th>Masuk</th><th>Keluar</th><th>Status</th></tr>${l.map(x=>{const u=S.users.find(z=>z.id==x.u)||{};return `<tr><td>${esc(u.name||'-')}</td><td>${esc(u.plate||'-')}</td><td><b>${x.slot}</b></td><td>${ft(x.in)}</td><td>${ft(x.out)}</td><td>${badge(x.st,x.st=='done'?'Selesai':SL[x.st])}</td></tr>`}).join('')||'<tr><td colspan="6">Belum ada data</td></tr>'}</table></div>`}
function shell(body){const u=me(),it=nav().map(n=>`<a data-a="nav" data-v="${n[0]}" class="${ui.v==n[0]?'on':''}"><span>${n[1]}</span><b>${n[2]}</b></a>`).join('');
 return `<div class="shell"><aside><div class="brand">${LOGO(36)}<div>PNC<small>SmartAccess</small></div></div><nav>${it}</nav><div class="who"><b>${esc(u.name)}</b><small>${u.role=='admin'?'Administrator':'Mahasiswa'}</small><button class="btn ghost sm" data-a="reset">Reset Data Demo</button><button class="btn ghost sm" data-a="logout">Keluar</button></div></aside>
 <main><div class="top"><span style="display:flex;align-items:center;gap:8px">${LOGO(26)} PNC SmartAccess</span><button class="btn ghost sm" data-a="logout">Keluar</button></div>${body}</main><nav class="bot">${it}</nav></div>`}

/* ---------- halaman publik ---------- */
const stat=(v,l)=>`<div class="stat"><b>${v}</b><span>${l}</span></div>`;
function landing(){return `<div class="pub"><div class="pnav"><b style="font-size:19px;display:flex;align-items:center;gap:8px">${LOGO(32)} PNC <span style="color:var(--pri)">SmartAccess</span></b><div class="row" style="margin:0"><button class="btn ghost" data-a="go" data-v="login">Login</button><button class="btn" data-a="go" data-v="register">Registrasi</button></div></div>
 <div class="hero"><h1>Parkir kampus lebih mudah dengan QR Code</h1><p>Sistem pengelolaan parkir berbasis QR Code yang membagi slot secara otomatis dan menampilkan ketersediaan tempat parkir secara langsung. Prototipe demo konsep.</p><div class="row"><button class="btn" style="background:#fff;color:var(--navy)" data-a="go" data-v="login">Coba Demo</button></div></div>
 <div class="g3" style="margin-bottom:16px">${stat(cnt(),'Total Kapasitas Parkir')}${stat(cnt(0,'free'),'Slot Tersedia')}${stat(cnt(0,'alloc')+cnt(0,'occ'),'Slot Terisi / Teralokasi')}</div>
 <div class="g3"><div class="card"><h3>▣ Akses QR Code</h3><small>Setiap akun memiliki QR unik berisi token acak tanpa data pribadi.</small></div><div class="card"><h3>⚙️ Alokasi Slot Otomatis</h3><small>Slot dipilih otomatis sesuai jenis kendaraan: motor (M-xx) atau mobil (C-xx).</small></div><div class="card"><h3>🗺️ Denah Interaktif</h3><small>Pantau status slot dan petunjuk arah dari pintu masuk ke slot Anda.</small></div></div></div>`}
function login(){return `<div class="pub"><div class="card auth"><h3>🔐 Login</h3><form data-f="login"><label>Email</label><input name="email" type="email" required><label>Password</label><input name="pass" type="password" required><div class="row"><button class="btn">Masuk</button><button type="button" class="btn ghost" data-a="go" data-v="register">Registrasi</button><button type="button" class="btn ghost" data-a="go" data-v="landing">Beranda</button></div></form>
 <hr style="border:0;border-top:1px solid var(--bd);margin:18px 0"><small>Akun demo (klik untuk masuk langsung):</small><div class="chips">
 <button class="btn ghost sm" data-a="demo" data-e="admin@kampus.ac.id">👨‍💼 Admin</button><button class="btn ghost sm" data-a="demo" data-e="budi@mhs.ac.id">🏍️ Budi (disetujui)</button><button class="btn ghost sm" data-a="demo" data-e="sari@mhs.ac.id">🚗 Sari (disetujui)</button><button class="btn ghost sm" data-a="demo" data-e="dimas@mhs.ac.id">⏳ Dimas (menunggu)</button><button class="btn ghost sm" data-a="demo" data-e="rina@mhs.ac.id">⛔ Rina (nonaktif)</button></div><small style="display:block;margin-top:10px">Password demo: demo123 (admin: admin123)</small></div></div>`}
function register(){return `<div class="pub"><div class="card auth"><h3>📝 Registrasi Akun</h3><form data-f="reg"><label>Nama</label><input name="name" required><label>NIM</label><input name="nim" required><label>Email</label><input name="email" type="email" required><label>Password</label><input name="pass" type="password" required minlength="6"><label>Jenis Kendaraan</label><select name="type"><option value="motor">Sepeda Motor</option><option value="mobil">Mobil</option></select><label>Nomor Polisi</label><input name="plate" placeholder="AD 1234 AB" required><small>Satu akun hanya untuk satu kendaraan. Akun baru perlu disetujui administrator.</small><div class="row"><button class="btn">Daftar</button><button type="button" class="btn ghost" data-a="go" data-v="login">Sudah punya akun</button></div></form></div></div>`}

/* ---------- pengguna ---------- */
function ud(){const u=me(),s=mySes(),q=qs(u);
 const warn=u.status=='pending'?'<div class="note warn">⏳ Akun Anda menunggu persetujuan administrator. Fitur parkir belum dapat digunakan.</div>':u.status=='approved'?'':`<div class="note err">⛔ Akun ${ST[u.status].toLowerCase()}. Akses parkir tidak tersedia.</div>`;
 return `<h1>Halo, ${esc(u.name.split(' ')[0])} 👋</h1>${warn}<div class="g2"><div class="card"><h3>👤 Profil</h3>${kv('Nama',esc(u.name))}${kv('NIM',esc(u.nim))}${kv('Email',esc(u.email))}${kv('Status Akun',badge(u.status,ST[u.status]))}</div>
 <div class="card"><h3>🚘 Kendaraan Terdaftar</h3>${kv('Jenis',vh(u.type))}${kv('Nomor Polisi',esc(u.plate))}${kv('Status QR',badge(q,QL[q]))}</div></div>
 <div class="card"><h3>🅿️ Status Parkir</h3>${kv('Sesi Parkir',s?badge(s.st,s.st=='alloc'?'Slot Teralokasi':'Sedang Parkir'):badge('done','Tidak ada sesi aktif'))}${kv('Slot Dialokasikan',s?`<span style="font-size:20px;color:var(--pri)">${s.slot}</span>`:'—')}${kv('Waktu Masuk',s?ft(s.in):'—')}
 <div class="row"><button class="btn" data-a="nav" data-v="uq">▣ Buka QR Code</button><button class="btn ghost" data-a="nav" data-v="um">🗺️ Lihat Denah</button></div></div>`}
function uq(){const u=me(),q=qs(u),s=mySes(),idx=!s?0:s.st=='alloc'?1:2,ap=u.status=='approved';
 return `<h1>QR Code Akses</h1><div class="g2"><div class="card c"><div class="qrbox ${q=='active'?'':'dim'}" id="qr">${u.status=='pending'?'<p style="padding-top:70px;color:#475569">QR belum aktif</p>':''}</div><p class="mono">${u.status=='pending'?'—':u.qr.token}</p>${badge(q,QL[q])}
 <div class="row"><button class="btn" data-a="qrnew" ${ap?'':'disabled'}>🔄 Perbarui QR Code</button><button class="btn ghost" data-a="qrexp" ${ap?'':'disabled'}>Simulasikan Kedaluwarsa</button></div><small style="display:block;margin-top:10px">QR hanya berisi token acak, bukan data pribadi.</small></div>
 <div class="card"><h3>🎬 Simulasi Proses Parkir</h3><div class="steps">${['Scan QR','Slot Teralokasi','Terparkir','Keluar'].map((t,i)=>`<div class="${s&&i<=idx?'on':''}">${i+1}. ${t}</div>`).join('')}</div>
 ${ui.res?`<div class="note ${ui.res.ok?'ok':'err'}">${ui.res.ok?'✅':'❌'} ${esc(ui.res.m)}</div>`:''}
 ${s?`<p>Slot Anda: <b style="font-size:22px;color:var(--pri)">${s.slot}</b> <button class="btn ghost sm" data-a="nav" data-v="um">Lihat denah</button></p>`:''}
 <div class="row"><button class="btn" data-a="scan" ${s?'disabled':''}>📷 Simulasikan Scan QR</button><button class="btn ghost" data-a="scanbad" ${s?'disabled':''}>Scan QR Tidak Valid</button></div>
 <div class="row"><button class="btn ok" data-a="park" ${s&&s.st=='alloc'?'':'disabled'}>Konfirmasi Kendaraan Terparkir</button><button class="btn err" data-a="exit" ${s&&s.st=='occ'?'':'disabled'}>Konfirmasi Kendaraan Keluar</button></div></div></div>`}
function um(){const s=mySes(),u=me();let dir='';
 if(s){const l=S.slots.filter(x=>x.t==u.type),k=l.indexOf(slot(s.slot));dir=`<div class="note ok">🧭 Masuk lewat pintu masuk → lurus melewati ${u.type=='motor'?k%PER_ROW:k} slot → belok ${u.type=='motor'?`ke atas (Area Motor, baris ${Math.floor(k/PER_ROW)+1})`:'ke bawah (Area Mobil)'} → <b>${s.slot}</b></div>`}
 else dir=`<div class="note warn">Belum ada slot dialokasikan. Lakukan scan QR terlebih dahulu. <button class="btn sm" data-a="nav" data-v="uq">Ke QR Code</button></div>`;
 return `<h1>Denah Parkir</h1>${dir}<div class="card">${map(s&&s.slot)}</div>`}

/* ---------- admin ---------- */
function ad(){const T=cnt(),f=cnt(0,'free'),a=cnt(0,'alloc'),o=cnt(0,'occ'),p1=T?f/T*100:0,p2=p1+(T?a/T*100:0),us=S.users.filter(x=>x.role!='admin'),pend=us.filter(x=>x.status=='pending').length;
 const bar=(t,l)=>{const n=cnt(t)||1;return `<small>${l} — ${cnt(t,'free')} kosong / ${cnt(t,'alloc')} teralokasi / ${cnt(t,'occ')} terisi</small><div class="bar"><i style="width:${cnt(t,'free')/n*100}%;background:var(--ok)"></i><i style="width:${cnt(t,'alloc')/n*100}%;background:var(--warn)"></i><i style="width:${cnt(t,'occ')/n*100}%;background:var(--err)"></i></div>`};
 return `<h1>Ringkasan Dashboard</h1>${pend?`<div class="note warn">⏳ ${pend} akun menunggu persetujuan. <button class="btn sm" data-a="nav" data-v="au">Tinjau</button></div>`:''}
 <div class="g3" style="margin-bottom:16px">${stat(us.length,'👥 Total Pengguna')}${stat(us.length,'🚘 Total Kendaraan')}${stat(T,'🅿️ Total Kapasitas')}${stat(f,'🟢 Slot Kosong')}${stat(a,'🟡 Slot Teralokasi')}${stat(o,'🔴 Slot Terisi')}</div>
 <div class="g2"><div class="card c"><h3>Okupansi Parkir</h3><div class="donut" style="background:conic-gradient(var(--ok) 0 ${p1}%,var(--warn) ${p1}% ${p2}%,var(--err) ${p2}% 100%)"><div>${T?Math.round((a+o)/T*100):0}%</div></div></div>
 <div class="card"><h3>Per Jenis Kendaraan</h3>${bar('motor','🏍️ Sepeda Motor')}${bar('mobil','🚗 Mobil')}</div></div>
 <div class="card"><h3>Sesi Parkir Aktif</h3>${sesTbl(S.ses.filter(x=>x.st!='done'))}</div>`}
function au(){const us=S.users.filter(x=>x.role!='admin');
 return `<h1>Manajemen Pengguna</h1><div class="card"><div class="tw"><table><tr><th>Nama</th><th>NIM</th><th>Kendaraan</th><th>Nomor Polisi</th><th>Status</th><th>Aksi</th></tr>${us.map(u=>{const d=`data-id="${u.id}"`;
 const b=u.status=='pending'?`<button class="btn ok sm" data-a="approve" ${d}>Setujui</button> <button class="btn err sm" data-a="reject" ${d}>Tolak</button>`:u.status=='rejected'?`<button class="btn ok sm" data-a="approve" ${d}>Setujui</button>`:u.status=='approved'?`<button class="btn err sm" data-a="toggle" ${d}>Nonaktifkan</button>`:`<button class="btn ok sm" data-a="toggle" ${d}>Aktifkan</button>`;
 return `<tr><td>${esc(u.name)}</td><td>${esc(u.nim)}</td><td>${vh(u.type)}</td><td>${esc(u.plate)}</td><td>${badge(u.status,ST[u.status])}</td><td>${b}</td></tr>`}).join('')}</table></div></div>`}
function as(){const box=(t,l)=>`<div class="card"><h3>${l}</h3>${kv('Total Slot',cnt(t))}${kv('Kosong',cnt(t,'free'))}${kv('Teralokasi',cnt(t,'alloc'))}${kv('Terisi',cnt(t,'occ'))}<div class="row"><button class="btn" data-a="sadd" data-t="${t}">＋ Tambah Slot</button><button class="btn ghost" data-a="sdel" data-t="${t}">－ Kurangi Slot</button></div></div>`;
 return `<h1>Manajemen Slot Parkir</h1><div class="g2">${box('motor','🏍️ Sepeda Motor')}${box('mobil','🚗 Mobil')}</div><div class="card"><h3>Denah Parkir (diperbarui otomatis)</h3>${map()}</div><small>Pengurangan kapasitas hanya dapat dilakukan jika slot terakhir sedang kosong.</small>`}
function am(){return `<h1>Monitoring Parkir</h1><div class="card"><h3>Status Seluruh Slot</h3>${map()}</div><div class="card"><h3>Sesi Parkir Aktif</h3>${sesTbl(S.ses.filter(x=>x.st!='done'))}</div><div class="card"><h3>Riwayat Parkir (Waktu Masuk &amp; Keluar)</h3>${sesTbl(S.ses.filter(x=>x.st=='done'))}</div>
 <div class="card"><h3>Log Aktivitas</h3>${S.log.map(l=>`<div class="kv"><span>${ft(l.t)}</span><b style="font-weight:500">${esc(l.m)}</b></div>`).join('')}</div>`}

const V={landing,login,register,ud,uq,um,ad,au,as,am};
function render(){
 if(cur&&!S.users.some(u=>u.id==cur))setCur(null);
 if(!cur&&!['landing','login','register'].includes(ui.v))ui.v='landing';
 if(cur&&!nav().some(n=>n[0]==ui.v))ui.v=nav()[0][0];
 const body=V[ui.v]();$('#app').innerHTML=cur?shell(body):body;
 const q=$('#qr');if(q&&me().status!='pending'&&window.QRCode){new QRCode(q,{text:me().qr.token,width:176,height:176,colorDark:'#3e302f',colorLight:'#ffffff'})}
 else if(q&&me().status!='pending')q.innerHTML='<p class="mono" style="padding-top:70px">'+me().qr.token+'</p>'}
render();

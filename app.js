// LaporKampus versi statis (demo GitHub Pages): data disimpan di localStorage browser
const KUNCI='laporkampus', app=document.getElementById('app');
const STATUS=['dikirim','diproses','selesai','ditolak'], PRIO=['rendah','sedang','tinggi'];
const TRANSISI={dikirim:['diproses','ditolak'],diproses:['selesai','ditolak']};
const lapor=(id,k,judul,lokasi,deskripsi,prioritas,status,dibuat)=>({id,uid:2,k,judul,lokasi,deskripsi,prioritas,status,dibuat,dukung:[],tanggapan:[],rating:0,foto:''});
const awal={users:[{id:1,nama:'Admin Sarpras',username:'admin',password:'admin123',role:'admin'},{id:2,nama:'Mahasiswa Contoh',username:'mahasiswa',password:'mhs123',role:'mahasiswa'}],
kategori:['Kelistrikan','Jaringan & WiFi','Ruang Kelas','Toilet & Air','Lainnya'],notif:[],no:5,sesi:0,tema:'',
data:[lapor(1,'Jaringan & WiFi','WiFi sering terputus','Gedung A lantai 2','Koneksi WiFi terputus setiap beberapa menit saat jam kuliah.','tinggi','dikirim','2026-11-30T09:15'),
lapor(2,'Ruang Kelas','Proyektor buram','Ruang A.201','Tampilan proyektor buram sehingga materi sulit dibaca.','sedang','diproses','2026-11-28T10:00'),
lapor(3,'Toilet & Air','Keran air bocor','Toilet lantai 1','Keran terus menetes walaupun sudah ditutup rapat.','rendah','selesai','2026-11-20T14:30'),
lapor(4,'Kelistrikan','Stop kontak rusak','Lab Komputer','Stop kontak dekat pintu longgar dan tidak mengalirkan listrik.','tinggi','dikirim','2026-12-01T08:45')]};
let db; try{db=JSON.parse(localStorage.getItem(KUNCI))}catch(e){} db=db||awal;
let pesan='', f={cari:'',status:'',k:'',prio:'',urut:'',hal:1};
const simpan=()=>{try{localStorage.setItem(KUNCI,JSON.stringify(db))}catch(e){alert('Penyimpanan browser penuh. Gunakan foto lebih kecil.')}};
const e=s=>String(s).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const aku=()=>db.users.find(u=>u.id===db.sesi);
const waktu=t=>new Date(t).toLocaleString('id-ID',{dateStyle:'medium',timeStyle:'short'});
const nama=id=>db.users.find(u=>u.id===id).nama;
const badge=s=>`<span class="badge ${s}">${s}</span>`;
const opsi=(arr,pilih,kosong)=>(kosong?`<option value="">${kosong}</option>`:'')+arr.map(v=>`<option value="${e(v)}" ${v===pilih?'selected':''}>${e(v)}</option>`).join('');
const isian=(label,name,attr='')=>`<label>${label}<input name="${name}" required ${attr}></label>`;
const kartu=p=>`<a class="kartu laporan" href="#detail-${p.id}"><div class="meta">${badge(p.status)}<span class="prio ${p.prioritas}">Prioritas ${p.prioritas}</span></div><h3>${e(p.judul)}</h3><p>${e(p.deskripsi.slice(0,95))}</p><small>${e(p.k)} · ${e(p.lokasi)}</small><footer><span>${e(nama(p.uid))} · ${waktu(p.dibuat)}</span><b>▲ ${p.dukung.length}</b></footer></a>`;
const grid=a=>a.length?`<div class="grid">${a.map(kartu).join('')}</div>`:'<div class="kartu kosong">Belum ada laporan.</div>';
const kirimNotif=(p,teks)=>db.notif.unshift({uid:p.uid,pid:p.id,teks,dibaca:false,dibuat:new Date().toISOString()});

const halaman={
dashboard(u){const a=u.role==='admin', milik=db.data.filter(p=>a||p.uid===u.id);
 return `<div class="hero"><div><h2>Halo, ${e(u.nama)}</h2><p>Pantau pengaduan fasilitas kampus.</p></div><a class="btn" href="#${a?'pengaduan':'buat'}">${a?'Tinjau laporan':'+ Buat laporan'}</a></div>
 <div class="statistik">${STATUS.map((s,i)=>`<div class="stat" style="--w:${['#f59e0b','#3b82f6','#22c55e','#ef4444'][i]}"><b>${milik.filter(p=>p.status===s).length}</b><span>${s}</span></div>`).join('')}</div>
 <div class="kartu"><h2>Laporan per kategori</h2>${db.kategori.map(k=>{const n=db.data.filter(p=>p.k===k).length;return `<div class="batang"><span>${e(k)}</span><div><i style="width:${n/(db.data.length||1)*100}%"></i></div><b>${n}</b></div>`}).join('')}
 ${a?'<button data-klik="csv">Unduh data CSV</button>':''}</div><h2>Laporan terbaru</h2>${grid([...milik].reverse().slice(0,3))}`},
pengaduan(){const q=f.cari.toLowerCase();
 let a=db.data.filter(p=>(p.judul+p.lokasi).toLowerCase().includes(q)&&(!f.status||p.status===f.status)&&(!f.k||p.k===f.k)&&(!f.prio||p.prioritas===f.prio)).reverse();
 if(f.urut)a.sort((x,y)=>y.dukung.length-x.dukung.length);
 const total=Math.max(1,Math.ceil(a.length/6)); f.hal=Math.min(f.hal,total);
 return `<form class="filter" data-a="filter"><input name="cari" value="${e(f.cari)}" placeholder="Cari judul atau lokasi"><select name="status">${opsi(STATUS,f.status,'Semua status')}</select><select name="k">${opsi(db.kategori,f.k,'Semua kategori')}</select><select name="prio">${opsi(PRIO,f.prio,'Semua prioritas')}</select><select name="urut">${opsi(['Paling didukung'],f.urut,'Terbaru')}</select><button>Terapkan</button></form>
 <p class="redup">${a.length} laporan ditemukan.</p>${grid(a.slice((f.hal-1)*6,f.hal*6))}<div class="halaman">${Array.from({length:total},(_,i)=>`<button class="${i+1===f.hal?'':'sekunder'}" data-klik="hal" data-v="${i+1}">${i+1}</button>`).join('')}</div>`},
buat(){return `<form class="kartu" data-a="buat">${isian('Judul','judul','minlength="5" maxlength="120"')}<label>Kategori<select name="k">${opsi(db.kategori)}</select></label><label>Prioritas<select name="prioritas">${opsi(PRIO,'sedang')}</select></label>${isian('Lokasi','lokasi','minlength="3" maxlength="100"')}<label>Deskripsi (minimal 20 karakter)<textarea name="deskripsi" rows="5" required minlength="20" maxlength="2000"></textarea></label><label>Foto (opsional, maks. 500 KB)<input type="file" name="foto" accept="image/jpeg,image/png"></label><button>Kirim laporan</button></form>`},
detail(u,id){const p=db.data.find(x=>x.id===+id); if(!p)return '<div class="kartu kosong">Laporan tidak ditemukan.</div>';
 const a=u.role==='admin', m=p.uid===u.id;
 return `<div class="kartu">${badge(p.status)}<h2>${e(p.judul)}</h2><p class="redup">${e(p.k)} · ${e(p.lokasi)} · ${e(nama(p.uid))} · ${waktu(p.dibuat)}</p><p>${e(p.deskripsi)}</p>${p.foto?`<img class="foto" src="${p.foto}" alt="Foto bukti">`:''}<div class="baris">
 ${!a&&!m?`<button data-klik="dukung" data-v="${p.id}">▲ Dukung (${p.dukung.length})</button>`:`<span>▲ ${p.dukung.length} dukungan</span>`}<button class="sekunder" data-klik="cetak">Cetak</button>${m&&p.status==='dikirim'?`<button class="bahaya" data-klik="hapus" data-v="${p.id}">Hapus</button>`:''}</div></div>
 ${a&&TRANSISI[p.status]?`<form class="kartu" data-a="status" data-id="${p.id}"><label>Catatan (wajib jika ditolak)<textarea name="catatan" maxlength="1000"></textarea></label><div class="baris">${TRANSISI[p.status].map(s=>`<button name="s" value="${s}">Tandai ${s}</button>`).join('')}</div></form>`:''}
 ${m&&p.status==='selesai'?`<div class="kartu"><h2>Nilai penanganan</h2><div class="baris">${[1,2,3,4,5].map(n=>`<button class="${p.rating>=n?'':'sekunder'}" data-klik="nilai" data-v="${p.id}" data-n="${n}">★ ${n}</button>`).join('')}</div></div>`:''}
 <div class="kartu"><h2>Riwayat & tanggapan</h2><div class="garis-waktu">${p.tanggapan.map(t=>`<div><b>${e(nama(t.uid))}</b><br>${e(t.isi)}<br><small>${waktu(t.dibuat)}</small></div>`).join('')}</div><form data-a="tanggapi" data-id="${p.id}"><label>Tanggapan<textarea name="isi" required maxlength="1000"></textarea></label><button>Kirim</button></form></div>`},
kategori(u){if(u.role!=='admin')return '';return `<form class="kartu" data-a="kategori">${isian('Kategori baru','nama','minlength="3" maxlength="60"')}<button>Tambah</button></form><div class="kartu">${db.kategori.map(k=>`<p>${e(k)}</p>`).join('')}</div>`},
notifikasi(u){const a=db.notif.filter(n=>n.uid===u.id);return `<div class="kartu"><button class="sekunder" data-klik="baca">Tandai semua dibaca</button>${a.map(n=>`<p>${n.dibaca?'':badge('diproses').replace('>diproses<','>baru<')} <a href="#detail-${n.pid}">${e(n.teks)}</a></p>`).join('')||'<p class="kosong">Belum ada notifikasi.</p>'}</div>`},
profil(u){return `<form class="kartu" data-a="sandi"><h2>${e(u.nama)} (${u.role})</h2>${isian('Password lama','lama','type="password"')}${isian('Password baru','baru','type="password" minlength="6"')}<button>Ganti password</button></form>`}
};

function tampil(){
 document.documentElement.dataset.tema=db.tema;
 const u=aku(), [h,id]=location.hash.slice(1).split('-'), toast=pesan?`<div class="toast sukses">${e(pesan)}</div>`:'';
 if(pesan)setTimeout(()=>document.querySelector('.toast')?.remove(),3500); pesan='';
 if(!u){const d=h==='daftar';app.innerHTML=toast+`<div class="masuk"><section class="promo"><b>LaporKampus</b><h1>Fasilitas rusak?<br>Laporkan, pantau, selesai.</h1></section><section><form data-a="${d?'daftar':'masuk'}"><h2>${d?'Buat akun':'Masuk'}</h2>${d?isian('Nama lengkap','nama','minlength="3"'):''}${isian('Username','username',d?'pattern="[A-Za-z0-9_]{4,30}"':'')}${isian('Password','password','type="password"'+(d?' minlength="6"':''))}<button>${d?'Daftar':'Masuk'}</button><p class="tengah"><a href="#${d?'':'daftar'}">${d?'Sudah punya akun':'Daftar akun baru'}</a></p></form></section></div>`;return}
 const hal=halaman[h]?h:'dashboard', baru=db.notif.filter(n=>n.uid===u.id&&!n.dibaca).length;
 const menu=['dashboard','pengaduan',u.role==='admin'?'kategori':'buat','notifikasi','profil'];
 app.innerHTML=toast+`<aside id="samping"><a class="logo" href="#dashboard"><i>L</i>LaporKampus</a><nav>${menu.map(m=>`<a class="${m===hal?'aktif':''}" href="#${m}">${m==='buat'?'buat laporan':m}${m==='notifikasi'&&baru?`<em>${baru}</em>`:''}</a>`).join('')}</nav><button class="keluar" data-klik="keluar">Keluar</button></aside><div class="isi"><header class="atas"><button class="ikon" id="btnMenu" data-klik="menu">☰</button><h1>${hal}</h1><button class="ikon" data-klik="tema">☾</button></header><main>${halaman[hal](u,id)}</main></div>`;
}
const selesai=(teks,tujuan)=>{pesan=teks||'';simpan();if(tujuan!==undefined&&location.hash!=='#'+tujuan)location.hash=tujuan;else tampil()};

document.addEventListener('submit',async ev=>{
 ev.preventDefault(); const form=ev.target, v=Object.fromEntries(new FormData(form)), u=aku(), p=db.data.find(x=>x.id===+form.dataset.id), kini=new Date().toISOString();
 for(const k in v)if(typeof v[k]==='string'&&!['password','lama','baru'].includes(k))v[k]=v[k].trim();
 const aksi=form.dataset.a;
 if(aksi==='masuk'){const x=db.users.find(x=>x.username===v.username&&x.password===v.password);if(!x)return selesai('Username atau password salah.');db.sesi=x.id;selesai('','dashboard')}
 else if(aksi==='daftar'){if(db.users.some(x=>x.username===v.username))return alert('Username sudah dipakai.');if(v.nama.length<3)return alert('Nama minimal 3 karakter.');db.users.push({...v,id:db.users.length+1,role:'mahasiswa'});selesai('Akun dibuat. Silakan masuk.','')}
 else if(aksi==='filter'){f={...v,hal:1};tampil()}
 else if(aksi==='buat'){if(v.judul.length<5||v.lokasi.length<3||v.deskripsi.length<20)return alert('Judul min. 5, lokasi min. 3, deskripsi min. 20 karakter.');
  let foto='';if(v.foto.size){if(v.foto.size>512000||!/^image\/(png|jpeg)$/.test(v.foto.type))return alert('Foto harus JPG/PNG maksimal 500 KB.');foto=await new Promise(r=>{const b=new FileReader();b.onload=()=>r(b.result);b.readAsDataURL(v.foto)})}
  const id=db.no++;db.data.push({...v,foto,id,uid:u.id,status:'dikirim',dibuat:kini,dukung:[],tanggapan:[],rating:0});selesai('Laporan berhasil dikirim.','detail-'+id)}
 else if(aksi==='status'){const s=ev.submitter.value;if(!TRANSISI[p.status]?.includes(s))return;if(s==='ditolak'&&!v.catatan)return alert('Alasan penolakan wajib diisi.');p.status=s;p.tanggapan.push({uid:u.id,isi:v.catatan||'Status diubah menjadi '+s,dibuat:kini});kirimNotif(p,`Pengaduan "${p.judul}" kini ${s}.`);selesai('Status diperbarui.')}
 else if(aksi==='tanggapi'){if(!v.isi)return;p.tanggapan.push({uid:u.id,isi:v.isi,dibuat:kini});if(p.uid!==u.id)kirimNotif(p,`Ada tanggapan baru pada "${p.judul}".`);selesai('Tanggapan terkirim.')}
 else if(aksi==='kategori'){if(v.nama.length<3||db.kategori.some(k=>k.toLowerCase()===v.nama.toLowerCase()))return alert('Nama terlalu pendek atau sudah ada.');db.kategori.push(v.nama);selesai('Kategori ditambahkan.')}
 else if(aksi==='sandi'){if(v.lama!==u.password)return alert('Password lama salah.');u.password=v.baru;selesai('Password diganti.')}
});
document.addEventListener('click',ev=>{
 const b=ev.target.closest('[data-klik]'); if(!b)return;
 const k=b.dataset.klik, u=aku(), p=db.data.find(x=>x.id===+b.dataset.v);
 if(k==='menu')return document.getElementById('samping').classList.toggle('buka');
 if(k==='cetak')return print();
 if(k==='hal'){f.hal=+b.dataset.v;return tampil()}
 if(k==='csv'){const sel=v=>'"'+String(v).replace(/^[=+\-@]/,"'$&").replace(/"/g,'""')+'"';
  const isi=[['ID','Judul','Kategori','Lokasi','Prioritas','Status','Rating'],...db.data.map(p=>[p.id,p.judul,p.k,p.lokasi,p.prioritas,p.status,p.rating])].map(r=>r.map(sel).join(',')).join('\n');
  const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([isi],{type:'text/csv'}));a.download='pengaduan.csv';return a.click()}
 if(k==='tema')db.tema=db.tema?'':'gelap';
 if(k==='keluar'){db.sesi=0;return selesai('','')}
 if(k==='baca')db.notif.forEach(n=>{if(n.uid===u.id)n.dibaca=true});
 if(k==='dukung')p.dukung=p.dukung.includes(u.id)?p.dukung.filter(i=>i!==u.id):[...p.dukung,u.id];
 if(k==='nilai')p.rating=+b.dataset.n;
 if(k==='hapus'){if(!confirm('Hapus laporan ini?'))return;db.data=db.data.filter(x=>x!==p);db.notif=db.notif.filter(n=>n.pid!==p.id);return selesai('Laporan dihapus.','pengaduan')}
 selesai();
});
addEventListener('hashchange',tampil); tampil();

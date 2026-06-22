import { useState, useEffect, useCallback, useRef } from "react";
import {
  LayoutDashboard, Users, Wrench, BarChart2, LogOut,
  Search, Plus, Download, Edit2, Trash2, Info, Eye, EyeOff,
  ChevronLeft, ChevronRight, ChevronsLeft, ChevronsRight,
  CheckCircle2, XCircle, AlertCircle, GraduationCap, Menu, X,
  Star, Lock, User, Check, SortAsc, Sparkles, ArrowRight,
  Layers, TrendingUp, LogIn
} from "lucide-react";

const APP_VERSION = "2.0.0";
const CREDENTIALS = { username: "admin", password: "kampus99" };
const STORAGE_KEY = "sidata_v3";

const INITIAL_STUDENTS = [
  { nim:"241011450441", nama:"Andi Pratama",   jurusan:"Teknik Informatika",    ipk:"3.87", angkatan:"2025", email:"andi.pratama@student.ac.id",   status:"Aktif" },
  { nim:"241011450442", nama:"Budi Santoso",   jurusan:"Sistem Informasi",      ipk:"3.54", angkatan:"2025", email:"budi.santoso@student.ac.id",   status:"Aktif" },
  { nim:"241011450443", nama:"Citra Dewi",     jurusan:"Teknik Komputer",       ipk:"3.92", angkatan:"2025", email:"citra.dewi@student.ac.id",     status:"Aktif" },
  { nim:"241011450444", nama:"Dian Rahma",     jurusan:"Manajemen Informatika", ipk:"3.45", angkatan:"2025", email:"dian.rahma@student.ac.id",     status:"Aktif" },
  { nim:"241011450445", nama:"Eko Wahyudi",    jurusan:"Teknik Informatika",    ipk:"2.98", angkatan:"2025", email:"eko.wahyudi@student.ac.id",    status:"Cuti" },
  { nim:"241011450446", nama:"Farah Nisa",     jurusan:"Sistem Informasi",      ipk:"3.76", angkatan:"2025", email:"farah.nisa@student.ac.id",     status:"Aktif" },
  { nim:"241011450447", nama:"Gilang Putra",   jurusan:"Teknik Komputer",       ipk:"3.21", angkatan:"2026", email:"gilang.putra@student.ac.id",   status:"Aktif" },
  { nim:"241011450448", nama:"Hana Kusuma",    jurusan:"Teknik Informatika",    ipk:"3.65", angkatan:"2026", email:"hana.kusuma@student.ac.id",    status:"Aktif" },
  { nim:"241011450449", nama:"Irfan Maulana",  jurusan:"Manajemen Informatika", ipk:"3.10", angkatan:"2026", email:"irfan.maulana@student.ac.id",  status:"Aktif" },
  { nim:"241011450450", nama:"Jasmine Putri",  jurusan:"Sistem Informasi",      ipk:"3.88", angkatan:"2026", email:"jasmine.putri@student.ac.id",  status:"Aktif" },
];

class Person {
  #nama; #email;
  constructor(nama, email) { this.#nama = nama; this.#email = email; }
  getNama() { return this.#nama; }
  getEmail() { return this.#email; }
}
class Mahasiswa extends Person {
  #nim; #jurusan; #ipk; #angkatan; #status;
  constructor(d) { super(d.nama, d.email); this.#nim=d.nim; this.#jurusan=d.jurusan; this.#ipk=d.ipk; this.#angkatan=d.angkatan; this.#status=d.status; }
  toObject() { return { nim:this.#nim, nama:this.getNama(), jurusan:this.#jurusan, ipk:this.#ipk, angkatan:this.#angkatan, email:this.getEmail(), status:this.#status }; }
}

const REGEX = { nim:/^\d{12}$/, nama:/^[a-zA-Z\s]{3,50}$/, email:/^[^\s@]+@[^\s@]+\.[^\s@]+$/, ipk:/^([0-3]\.\d{2}|4\.00)$/, angkatan:/^20(2[5-6])$/ };
function validateAll(f, existingNIMs=[], isEdit=false) {
  const e={};
  if(!f.nim?.trim()) e.nim="NIM wajib diisi";
  else if(!REGEX.nim.test(f.nim)) e.nim="NIM harus 12 digit (contoh: 241011450441)";
  else if(!isEdit&&existingNIMs.includes(f.nim)) e.nim="NIM sudah terdaftar";
  if(!f.nama?.trim()) e.nama="Nama wajib diisi";
  else if(!REGEX.nama.test(f.nama)) e.nama="Nama hanya huruf, min 3 karakter";
  if(!f.email?.trim()) e.email="Email wajib diisi";
  else if(!REGEX.email.test(f.email)) e.email="Format email tidak valid";
  if(!f.ipk?.trim()) e.ipk="IPK wajib diisi";
  else if(!REGEX.ipk.test(f.ipk)) e.ipk="Format IPK: 0.00 – 4.00";
  if(!f.angkatan?.trim()) e.angkatan="Angkatan wajib diisi";
  else if(!REGEX.angkatan.test(f.angkatan)) e.angkatan="Pilih angkatan 2025 atau 2026";
  if(!f.jurusan) e.jurusan="Pilih jurusan";
  return e;
}

function saveToFile(data){try{localStorage.setItem(STORAGE_KEY,JSON.stringify({v:APP_VERSION,ts:new Date().toISOString(),data}));return true;}catch(e){throw new Error("Gagal simpan: "+e.message);}}
function loadFromFile(){try{const r=localStorage.getItem(STORAGE_KEY);return r?JSON.parse(r).data:null;}catch(e){throw new Error("Gagal baca: "+e.message);}}

const cmp=(a,b,k)=>String(a[k]).toLowerCase()>String(b[k]).toLowerCase()?1:-1;
function bubbleSort(arr,k){const a=[...arr];for(let i=0;i<a.length-1;i++)for(let j=0;j<a.length-i-1;j++)if(cmp(a[j],a[j+1],k)>0)[a[j],a[j+1]]=[a[j+1],a[j]];return a;}
function selectionSort(arr,k){const a=[...arr];for(let i=0;i<a.length;i++){let m=i;for(let j=i+1;j<a.length;j++)if(cmp(a[j],a[m],k)<0)m=j;if(m!==i)[a[i],a[m]]=[a[m],a[i]];}return a;}
function insertionSort(arr,k){const a=[...arr];for(let i=1;i<a.length;i++){const c=a[i];let j=i-1;while(j>=0&&cmp(a[j],c,k)>0){a[j+1]=a[j];j--;}a[j+1]=c;}return a;}
function mergeSort(arr,k){if(arr.length<=1)return arr;const m=Math.floor(arr.length/2),l=mergeSort(arr.slice(0,m),k),r=mergeSort(arr.slice(m),k),res=[];let i=0,j=0;while(i<l.length&&j<r.length){if(cmp(l[i],r[j],k)<=0)res.push(l[i++]);else res.push(r[j++]);}return res.concat(l.slice(i)).concat(r.slice(j));}
function shellSort(arr,k){const a=[...arr];let g=Math.floor(a.length/2);while(g>0){for(let i=g;i<a.length;i++){const t=a[i];let j=i;while(j>=g&&cmp(a[j-g],t,k)>0){a[j]=a[j-g];j-=g;}a[j]=t;}g=Math.floor(g/2);}return a;}
const SORTERS={bubble:bubbleSort,selection:selectionSort,insertion:insertionSort,merge:mergeSort,shell:shellSort};
function linearSearch(arr,q){const lq=q.toLowerCase();return arr.filter(s=>s.nim.includes(lq)||s.nama.toLowerCase().includes(lq)||s.jurusan.toLowerCase().includes(lq)||s.email.toLowerCase().includes(lq));}
function binarySearch(arr,nim){const sorted=[...arr].sort((a,b)=>a.nim.localeCompare(b.nim));let lo=0,hi=sorted.length-1;while(lo<=hi){const m=Math.floor((lo+hi)/2);if(sorted[m].nim===nim)return sorted[m];else if(sorted[m].nim<nim)lo=m+1;else hi=m-1;}return null;}

function useToast(){
  const [list,setList]=useState([]);
  const show=useCallback((msg,type="success")=>{
    const id=Date.now();
    setList(l=>[...l,{id,msg,type}]);
    setTimeout(()=>setList(l=>l.filter(x=>x.id!==id)),3500);
  },[]);
  const Toast=()=>(
    <div style={{position:"fixed",bottom:24,right:20,zIndex:9999,display:"flex",flexDirection:"column",gap:8,maxWidth:340,width:"calc(100vw - 40px)"}}>
      {list.map(t=>(
        <div key={t.id} style={{display:"flex",alignItems:"center",gap:12,padding:"13px 16px",borderRadius:14,
          background:"rgba(10,10,18,0.95)",backdropFilter:"blur(20px)",
          boxShadow:"0 8px 32px rgba(0,0,0,.4),0 0 0 1px rgba(255,255,255,.06)",
          fontSize:13.5,fontWeight:500,animation:"toastIn .45s cubic-bezier(.22,1,.36,1) both",
          borderLeft:`3px solid ${t.type==="success"?"#22c55e":t.type==="error"?"#ef4444":"#f97316"}`}}>
          <span style={{color:t.type==="success"?"#22c55e":t.type==="error"?"#ef4444":"#f97316",flexShrink:0}}>
            {t.type==="success"?<CheckCircle2 size={16}/>:t.type==="error"?<XCircle size={16}/>:<AlertCircle size={16}/>}
          </span>
          <span style={{color:"#f1f5f9",lineHeight:1.5}}>{t.msg}</span>
        </div>
      ))}
    </div>
  );
  return {show,Toast};
}

const CSS=`
@import url('https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,400;0,500;0,600;0,700;1,400;1,600&family=DM+Sans:ital,opsz,wght@0,9..40,300;0,9..40,400;0,9..40,500;0,9..40,600;0,9..40,700;1,9..40,400&display=swap');
*,*::before,*::after{box-sizing:border-box;margin:0;padding:0;-webkit-tap-highlight-color:transparent}
html{scroll-behavior:smooth}
body{font-family:'DM Sans',system-ui,sans-serif;background:#0a0a12;color:#e2e8f0;-webkit-font-smoothing:antialiased;min-height:100vh;overflow-x:hidden}
:root{
  --accent:#f97316;--accent-d:#ea580c;--accent-l:rgba(249,115,22,.14);--accent-xl:rgba(249,115,22,.07);
  --bg:#0a0a12;--bg1:#12121e;--bg2:#18182a;--bg3:#1e1e32;
  --border:rgba(255,255,255,.06);--border2:rgba(255,255,255,.11);
  --text1:#f0f4ff;--text2:#8892aa;--text3:#535c75;
  --green:#22c55e;--red:#ef4444;--blue:#60a5fa;--amber:#f59e0b;
  --r8:8px;--r12:12px;--r16:16px;--r20:20px;--r24:24px;
  --ease:cubic-bezier(.22,1,.36,1);--spring:cubic-bezier(.34,1.56,.64,1);
}
button,input,select,textarea{font-family:'DM Sans',system-ui,sans-serif}
button{cursor:pointer;border:none;background:none;outline:none}
input,select,textarea{outline:none;width:100%}
*:focus-visible{outline:2px solid var(--accent);outline-offset:2px;border-radius:4px}
::-webkit-scrollbar{width:4px;height:4px}
::-webkit-scrollbar-track{background:transparent}
::-webkit-scrollbar-thumb{background:var(--bg3);border-radius:99px}

/* ── KEYFRAMES ── */
@keyframes fadeUp{from{opacity:0;transform:translateY(22px)}to{opacity:1;transform:translateY(0)}}
@keyframes fadeIn{from{opacity:0}to{opacity:1}}
@keyframes scaleIn{from{opacity:0;transform:scale(.95) translateY(10px)}to{opacity:1;transform:scale(1) translateY(0)}}
@keyframes toastIn{from{opacity:0;transform:translateX(20px) scale(.97)}to{opacity:1;transform:translateX(0) scale(1)}}
@keyframes spin{to{transform:rotate(360deg)}}
@keyframes orb{0%,100%{transform:translate(0,0) scale(1)}50%{transform:translate(var(--ox,20px),var(--oy,-15px)) scale(var(--os,1.07))}}
@keyframes glowPulse{0%,100%{box-shadow:0 0 30px rgba(249,115,22,.25),0 16px 48px rgba(249,115,22,.2)}50%{box-shadow:0 0 50px rgba(249,115,22,.4),0 16px 60px rgba(249,115,22,.3)}}
@keyframes cardReveal{from{opacity:0;transform:translateY(20px) scale(.98)}to{opacity:1;transform:translateY(0) scale(1)}}
@keyframes shimmerLine{0%{transform:translateX(-100%)}100%{transform:translateX(100%)}}
@keyframes pageEnter{from{opacity:0;transform:translateY(18px)}to{opacity:1;transform:translateY(0)}}
@keyframes pageExit{from{opacity:1;transform:translateY(0)}to{opacity:0;transform:translateY(-12px)}}
@keyframes slideInLeft{from{opacity:0;transform:translateX(-24px)}to{opacity:1;transform:translateX(0)}}
@keyframes slideInRight{from{opacity:0;transform:translateX(24px)}to{opacity:1;transform:translateX(0)}}
@keyframes popIn{from{opacity:0;transform:scale(.88) translateY(8px)}to{opacity:1;transform:scale(1) translateY(0)}}
@keyframes statPop{from{opacity:0;transform:translateY(16px) scale(.96)}to{opacity:1;transform:translateY(0) scale(1)}}

.anim-up{animation:fadeUp .6s var(--ease) both}
.anim-in{animation:fadeIn .45s var(--ease) both}
.anim-scale{animation:scaleIn .42s var(--spring) both}
.page-enter{animation:pageEnter .5s var(--ease) both}
.d1{animation-delay:.06s}.d2{animation-delay:.12s}.d3{animation-delay:.18s}.d4{animation-delay:.24s}.d5{animation-delay:.30s}.d6{animation-delay:.36s}.d7{animation-delay:.42s}.d8{animation-delay:.48s}.d9{animation-delay:.54s}.d10{animation-delay:.60s}

/* ── LOGIN ── */
.login-root{min-height:100vh;display:grid;place-items:center;padding:20px;position:relative;overflow:hidden;background:#07070f}
.login-bg{position:absolute;inset:0;background:radial-gradient(ellipse 90% 70% at 50% -5%,rgba(249,115,22,.14) 0%,transparent 65%),radial-gradient(ellipse 55% 45% at 85% 85%,rgba(120,80,255,.07) 0%,transparent 55%),radial-gradient(ellipse 40% 40% at 15% 65%,rgba(249,115,22,.05) 0%,transparent 50%);pointer-events:none}
.login-dots{position:absolute;inset:0;background-image:radial-gradient(circle,rgba(249,115,22,.08) 1px,transparent 1px);background-size:44px 44px;mask-image:radial-gradient(ellipse 85% 85% at 50% 50%,black 20%,transparent 75%);pointer-events:none}
.login-orb{position:absolute;border-radius:50%;filter:blur(90px);pointer-events:none;animation:orb var(--dur,9s) ease-in-out infinite}
.login-wrap{position:relative;z-index:1;width:100%;max-width:460px;animation:cardReveal .75s var(--ease) both}
.login-glass{background:rgba(18,18,30,.88);backdrop-filter:blur(36px);-webkit-backdrop-filter:blur(36px);border-radius:28px;padding:52px 48px 48px;border:1px solid rgba(255,255,255,.07);box-shadow:0 40px 100px rgba(0,0,0,.6),inset 0 1px 0 rgba(255,255,255,.07);position:relative;overflow:hidden}
.login-glass::after{content:"";position:absolute;top:0;left:10%;right:10%;height:1px;background:linear-gradient(90deg,transparent,rgba(249,115,22,.5),transparent);pointer-events:none}
.login-logo{width:76px;height:76px;border-radius:22px;background:linear-gradient(145deg,#f97316,#c2410c);display:flex;align-items:center;justify-content:center;margin:0 auto 30px;animation:glowPulse 3.5s ease-in-out infinite}
.login-tag{display:inline-flex;align-items:center;gap:5px;background:rgba(249,115,22,.08);border:1px solid rgba(249,115,22,.18);color:#fb923c;border-radius:99px;padding:4px 14px;font-size:11px;font-weight:600;letter-spacing:.8px;text-transform:uppercase;margin-bottom:12px}
.login-h1{font-family:'Cormorant Garamond',serif;font-size:36px;font-weight:700;font-style:italic;color:#f0f4ff;letter-spacing:-.5px;line-height:1.1;margin-bottom:10px}
.login-h1 span{color:#f97316;font-style:normal}
.login-sub{font-size:13.5px;color:var(--text3);line-height:1.7;margin-bottom:36px;font-weight:400}
.il-group{margin-bottom:16px}
.il-label{display:block;font-size:11px;font-weight:700;color:var(--text3);margin-bottom:7px;letter-spacing:.9px;text-transform:uppercase}
.il-wrap{position:relative}
.il-icon{position:absolute;left:15px;top:50%;transform:translateY(-50%);color:#3a4260;pointer-events:none;transition:color .25s}
.il-input{height:52px;border:1.5px solid rgba(255,255,255,.07);border-radius:14px;padding:0 48px;font-size:14px;color:var(--text1);background:rgba(255,255,255,.03);transition:border-color .25s,box-shadow .25s,background .25s;width:100%}
.il-input::placeholder{color:#2a3048}
.il-input:focus{border-color:rgba(249,115,22,.45);box-shadow:0 0 0 4px rgba(249,115,22,.07);background:rgba(249,115,22,.025)}
.il-wrap:focus-within .il-icon{color:#f97316}
.il-toggle{position:absolute;right:15px;top:50%;transform:translateY(-50%);color:#3a4260;display:flex;padding:4px;border-radius:7px;transition:color .2s;cursor:pointer}
.il-toggle:hover{color:var(--text2)}
.il-err{font-size:12px;color:#f87171;margin-top:6px;display:flex;align-items:center;gap:5px}
.il-input.has-err{border-color:rgba(239,68,68,.35);box-shadow:0 0 0 4px rgba(239,68,68,.05)}
.login-btn{width:100%;height:54px;background:linear-gradient(145deg,#f97316,#dc4e09);color:#fff;border-radius:14px;font-size:15px;font-weight:600;letter-spacing:.1px;border:none;cursor:pointer;transition:transform .25s var(--spring),box-shadow .25s;display:flex;align-items:center;justify-content:center;gap:9px;margin-top:8px;position:relative;overflow:hidden;box-shadow:0 8px 28px rgba(249,115,22,.28)}
.login-btn::before{content:"";position:absolute;top:-50%;left:-60%;width:40%;height:200%;background:rgba(255,255,255,.15);transform:skewX(-20deg);transition:left .5s}
.login-btn:hover:not(:disabled)::before{left:120%}
.login-btn:hover:not(:disabled){transform:translateY(-2px);box-shadow:0 16px 44px rgba(249,115,22,.38)}
.login-btn:active:not(:disabled){transform:translateY(0);box-shadow:0 4px 16px rgba(249,115,22,.22)}
.login-btn:disabled{opacity:.6;cursor:not-allowed}
.spin-ring{width:18px;height:18px;border:2.5px solid rgba(255,255,255,.28);border-top-color:#fff;border-radius:50%;animation:spin .7s linear infinite;flex-shrink:0}

/* ── LAYOUT ── */
.app{display:flex;min-height:100vh;background:var(--bg)}
.sidebar{width:256px;background:var(--bg1);border-right:1px solid var(--border);display:flex;flex-direction:column;position:fixed;inset:0 auto 0 0;z-index:200;transition:transform .3s var(--ease)}
.sb-brand{padding:22px 18px 16px;border-bottom:1px solid var(--border);display:flex;align-items:center;gap:11px}
.sb-logo{width:38px;height:38px;background:linear-gradient(145deg,#f97316,#ea580c);border-radius:12px;display:flex;align-items:center;justify-content:center;flex-shrink:0;box-shadow:0 4px 14px rgba(249,115,22,.25)}
.sb-name{font-family:'Cormorant Garamond',serif;font-size:17px;font-weight:700;color:var(--text1);line-height:1.15;letter-spacing:.2px}
.sb-ver{font-size:10px;color:var(--text3);font-weight:400;margin-top:1px;font-family:'DM Sans',sans-serif}
.sb-nav{flex:1;padding:14px 10px;overflow-y:auto}
.sb-sec{font-size:9.5px;font-weight:700;color:var(--text3);letter-spacing:1.1px;text-transform:uppercase;padding:10px 10px 5px}
.nav-item{display:flex;align-items:center;gap:10px;padding:10px 12px;border-radius:var(--r12);color:var(--text2);font-size:13px;font-weight:500;cursor:pointer;margin-bottom:2px;transition:background .15s,color .15s;user-select:none;position:relative}
.nav-item:hover{background:var(--bg2);color:var(--text1)}
.nav-item.active{background:var(--accent-l);color:#fb923c;font-weight:600}
.nav-item.active::before{content:"";position:absolute;left:0;top:22%;bottom:22%;width:3px;background:var(--accent);border-radius:0 3px 3px 0}
.sb-footer{padding:13px 10px;border-top:1px solid var(--border)}
.logout-btn{display:flex;align-items:center;gap:10px;padding:10px 12px;border-radius:var(--r12);color:#f87171;font-size:13px;font-weight:500;cursor:pointer;width:100%;transition:background .15s}
.logout-btn:hover{background:rgba(239,68,68,.08)}
.main{margin-left:256px;flex:1;display:flex;flex-direction:column;min-height:100vh;transition:margin .3s var(--ease)}

/* ── TOPBAR ── */
.topbar{height:62px;background:rgba(10,10,18,.96);border-bottom:1px solid var(--border);padding:0 28px;display:flex;align-items:center;justify-content:space-between;position:sticky;top:0;z-index:100;gap:12px;backdrop-filter:blur(16px)}
.topbar-left{display:flex;align-items:center;gap:12px}
.topbar-title{font-family:'Cormorant Garamond',serif;font-size:19px;font-weight:700;color:var(--text1);letter-spacing:.1px}
.topbar-sub{font-size:11px;color:var(--text3);margin-top:1px;font-weight:400}
.hamburger{width:36px;height:36px;border-radius:9px;background:var(--bg2);border:1px solid var(--border);display:none;align-items:center;justify-content:center;color:var(--text2);flex-shrink:0;transition:background .15s}
.hamburger:hover{background:var(--bg3)}
.user-pill{display:flex;align-items:center;gap:9px;padding:5px 13px 5px 5px;background:var(--bg2);border-radius:99px;border:1px solid var(--border);flex-shrink:0;transition:border-color .2s}
.user-pill:hover{border-color:var(--border2)}
.user-av{width:30px;height:30px;min-width:30px;min-height:30px;background:linear-gradient(145deg,#f97316,#ea580c);border-radius:50%;display:flex;align-items:center;justify-content:center;font-size:12px;font-weight:700;color:#fff;flex-shrink:0;line-height:1}
.user-nm{font-size:12.5px;font-weight:600;color:var(--text2)}
.sb-backdrop{display:none;position:fixed;inset:0;background:rgba(0,0,0,.65);z-index:199;backdrop-filter:blur(4px);animation:fadeIn .2s var(--ease)}
.page-content{padding:26px;flex:1}

/* ── PAGE TRANSITION ── */
.page-transition{animation:pageEnter .48s var(--ease) both}

/* ── STATS ── */
.stats{display:grid;grid-template-columns:repeat(4,1fr);gap:14px;margin-bottom:22px}
.stat{background:var(--bg1);border-radius:var(--r16);padding:18px;border:1px solid var(--border);display:flex;align-items:center;gap:13px;transition:transform .3s var(--spring),box-shadow .3s,border-color .3s;animation:statPop .55s var(--spring) both}
.stat:hover{transform:translateY(-3px);box-shadow:0 14px 36px rgba(0,0,0,.35);border-color:var(--border2)}
.stat-ic{width:44px;height:44px;border-radius:13px;display:flex;align-items:center;justify-content:center;flex-shrink:0}
.stat-ic.o{background:rgba(249,115,22,.12);color:#fb923c}
.stat-ic.g{background:rgba(34,197,94,.1);color:#4ade80}
.stat-ic.b{background:rgba(96,165,250,.1);color:#93c5fd}
.stat-ic.a{background:rgba(245,158,11,.1);color:#fbbf24}
.stat-n{font-family:'Cormorant Garamond',serif;font-size:28px;font-weight:700;color:var(--text1);line-height:1;letter-spacing:-.3px}
.stat-l{font-size:11.5px;color:var(--text3);margin-top:3px;font-weight:500}

/* ── CARD ── */
.card{background:var(--bg1);border-radius:var(--r16);border:1px solid var(--border);overflow:hidden}
.card-head{padding:16px 20px;display:flex;align-items:flex-start;justify-content:space-between;border-bottom:1px solid var(--border);gap:12px;flex-wrap:wrap}
.card-title{font-size:14px;font-weight:600;color:var(--text1)}
.card-sub{font-size:11.5px;color:var(--text3);margin-top:2px}
.card-actions{display:flex;align-items:center;gap:7px;flex-wrap:wrap}

/* ── SEARCH & SELECT ── */
.search-wrap{position:relative;min-width:170px;flex:1;max-width:280px}
.search-wrap input{height:36px;border:1.5px solid var(--border);border-radius:99px;padding:0 13px 0 38px;font-size:12.5px;color:var(--text1);background:var(--bg2);transition:border-color .2s,box-shadow .2s}
.search-wrap input:focus{border-color:rgba(249,115,22,.38);box-shadow:0 0 0 4px rgba(249,115,22,.05)}
.search-wrap input::placeholder{color:var(--text3)}
.s-icon{position:absolute;left:12px;top:50%;transform:translateY(-50%);color:var(--text3);pointer-events:none}
.sel{height:36px;border:1.5px solid var(--border);border-radius:99px;padding:0 30px 0 13px;font-size:12.5px;color:var(--text2);background:var(--bg2);transition:border-color .2s;cursor:pointer;min-width:120px;-webkit-appearance:none;appearance:none;background-image:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='11' height='11' viewBox='0 0 24 24' fill='none' stroke='%23535c75' stroke-width='2'%3E%3Cpolyline points='6 9 12 15 18 9'%3E%3C/polyline%3E%3C/svg%3E");background-repeat:no-repeat;background-position:right 11px center}
.sel:focus{border-color:rgba(249,115,22,.38)}
.sel option{background:#18182a;color:#f0f4ff}

/* ── BUTTONS ── */
.btn{display:inline-flex;align-items:center;justify-content:center;gap:6px;border-radius:var(--r12);font-size:12.5px;font-weight:600;transition:all .2s var(--ease);cursor:pointer;padding:8px 15px;white-space:nowrap;border:none;letter-spacing:.05px}
.btn-primary{background:linear-gradient(145deg,#f97316,#ea580c);color:#fff;box-shadow:0 3px 12px rgba(249,115,22,.22)}
.btn-primary:hover{transform:translateY(-1px);box-shadow:0 7px 22px rgba(249,115,22,.33)}
.btn-primary:active{transform:translateY(0)}
.btn-ghost{background:var(--bg2);color:var(--text2);border:1px solid var(--border)}
.btn-ghost:hover{background:var(--bg3);color:var(--text1);border-color:var(--border2)}
.btn-danger{background:rgba(239,68,68,.09);color:#f87171;border:1px solid rgba(239,68,68,.18)}
.btn-danger:hover{background:rgba(239,68,68,.16)}
.btn-info{background:rgba(96,165,250,.09);color:#93c5fd;border:1px solid rgba(96,165,250,.18)}
.btn-info:hover{background:rgba(96,165,250,.16)}
.btn-sm{padding:6px 13px;font-size:12px;border-radius:10px}
.btn-xs{padding:5px 9px;font-size:11.5px;border-radius:8px}
.btn-icon{padding:7px;border-radius:9px}

/* ── TABLE ── */
.tbl-wrap{overflow-x:auto;-webkit-overflow-scrolling:touch}
table{width:100%;border-collapse:collapse;min-width:540px}
thead th{background:var(--bg2);padding:10px 15px;font-size:10.5px;font-weight:700;color:var(--text3);text-transform:uppercase;letter-spacing:.8px;text-align:left;border-bottom:1px solid var(--border);white-space:nowrap}
tbody tr{border-bottom:1px solid var(--border);transition:background .12s}
tbody tr:hover{background:rgba(249,115,22,.025)}
tbody tr:last-child{border-bottom:none}
td{padding:12px 15px;font-size:13px;color:var(--text2);vertical-align:middle}
.td-nim{font-family:'SF Mono','Fira Code',monospace;font-size:11px;color:var(--text3);font-weight:600;background:var(--bg2);padding:3px 8px;border-radius:6px;display:inline-block;border:1px solid var(--border)}
.td-name{font-weight:600;color:var(--text1);font-size:13px}
.td-actions{display:flex;gap:5px;align-items:center}

/* ── MOBILE CARDS ── */
.m-list{display:none;flex-direction:column;gap:10px;padding:12px}
.m-card{background:var(--bg2);border-radius:var(--r16);border:1px solid var(--border);padding:15px;transition:border-color .2s;animation:cardReveal .4s var(--ease) both}
.m-card:hover{border-color:var(--border2)}
.m-card-hd{display:flex;align-items:flex-start;justify-content:space-between;gap:9px;margin-bottom:13px}
.m-av{width:42px;height:42px;border-radius:13px;background:var(--accent-l);border:1px solid rgba(249,115,22,.18);display:flex;align-items:center;justify-content:center;font-size:15px;font-weight:800;color:#fb923c;flex-shrink:0;font-family:'Cormorant Garamond',serif}
.m-inf{flex:1;min-width:0}
.m-name{font-size:14.5px;font-weight:700;color:var(--text1);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.m-nim{font-size:11px;color:var(--text3);font-family:monospace;margin-top:2px;font-weight:600}
.m-grid{display:grid;grid-template-columns:1fr 1fr;gap:9px;margin-bottom:13px}
.m-field{display:flex;flex-direction:column;gap:3px}
.m-flabel{font-size:9.5px;font-weight:700;color:var(--text3);text-transform:uppercase;letter-spacing:.7px}
.m-fval{font-size:12.5px;font-weight:500;color:var(--text2)}
.ipk-bar{height:3px;background:var(--bg3);border-radius:99px;overflow:hidden;margin-top:4px}
.ipk-fill{height:100%;border-radius:99px;background:linear-gradient(90deg,#f97316,#ea580c);transition:width .9s var(--ease)}
.m-ft{display:flex;gap:6px;padding-top:11px;border-top:1px solid var(--border)}
.m-ft .btn{flex:1;justify-content:center}

/* ── BADGES ── */
.badge{display:inline-flex;align-items:center;gap:5px;padding:3px 10px;border-radius:99px;font-size:11px;font-weight:600;white-space:nowrap}
.badge::before{content:"";width:5px;height:5px;border-radius:50%;flex-shrink:0}
.aktif{background:rgba(34,197,94,.09);color:#4ade80;border:1px solid rgba(34,197,94,.18)}.aktif::before{background:#22c55e}
.cuti{background:rgba(245,158,11,.09);color:#fbbf24;border:1px solid rgba(245,158,11,.18)}.cuti::before{background:#f59e0b}
.non-aktif{background:rgba(239,68,68,.09);color:#f87171;border:1px solid rgba(239,68,68,.18)}.non-aktif::before{background:#ef4444}

/* ── PAGINATION ── */
.pagination{display:flex;align-items:center;justify-content:space-between;padding:13px 20px;border-top:1px solid var(--border);flex-wrap:wrap;gap:9px}
.pg-info{font-size:12px;color:var(--text3)}
.pg-btns{display:flex;gap:4px}
.pg-btn{width:32px;height:32px;border-radius:8px;display:flex;align-items:center;justify-content:center;font-size:12.5px;font-weight:600;cursor:pointer;border:1px solid var(--border);color:var(--text2);background:var(--bg2);transition:all .15s}
.pg-btn:hover:not(:disabled):not(.pg-active){background:var(--bg3);color:var(--text1);border-color:var(--border2)}
.pg-btn.pg-active{background:var(--accent);border-color:var(--accent);color:#fff;box-shadow:0 3px 10px rgba(249,115,22,.28)}
.pg-btn:disabled{opacity:.28;cursor:not-allowed}

/* ── EMPTY ── */
.empty{padding:52px 20px;text-align:center}
.empty-icon{font-size:38px;margin-bottom:13px;opacity:.35}
.empty-title{font-size:14px;font-weight:600;color:var(--text2)}
.empty-sub{font-size:12.5px;color:var(--text3);margin-top:5px}

/* ── MODAL ── */
.overlay{position:fixed;inset:0;background:rgba(0,0,0,.7);display:flex;align-items:center;justify-content:center;z-index:1000;padding:16px;backdrop-filter:blur(10px);animation:fadeIn .22s var(--ease)}
.modal{background:var(--bg1);border-radius:var(--r24);width:100%;max-width:540px;max-height:90vh;overflow-y:auto;animation:scaleIn .38s var(--spring) both;box-shadow:0 40px 90px rgba(0,0,0,.65);border:1px solid var(--border)}
.modal-sm{max-width:410px}
.modal-head{padding:22px 24px 0;display:flex;align-items:flex-start;justify-content:space-between;gap:12px}
.modal-title{font-size:16px;font-weight:700;color:var(--text1)}
.modal-sub{font-size:12px;color:var(--text3);margin-top:3px}
.modal-close{width:32px;height:32px;border-radius:9px;background:var(--bg2);display:flex;align-items:center;justify-content:center;color:var(--text3);flex-shrink:0;transition:background .15s,color .15s;border:1px solid var(--border)}
.modal-close:hover{background:var(--bg3);color:var(--text1)}
.modal-body{padding:20px 24px}
.modal-foot{padding:0 24px 22px;display:flex;gap:9px;justify-content:flex-end}

/* ── LOGOUT CONFIRM ── */
.logout-modal{max-width:360px}
.logout-orbs{position:absolute;inset:0;overflow:hidden;border-radius:var(--r24);pointer-events:none}
.logout-orb-1{position:absolute;width:160px;height:160px;border-radius:50%;background:radial-gradient(circle,rgba(239,68,68,.12) 0%,transparent 70%);top:-35px;right:-35px;animation:orb 6s ease-in-out infinite;--ox:-10px;--oy:10px;--os:1.1}
.logout-orb-2{position:absolute;width:120px;height:120px;border-radius:50%;background:radial-gradient(circle,rgba(249,115,22,.08) 0%,transparent 70%);bottom:-25px;left:-15px;animation:orb 8s ease-in-out infinite;--ox:8px;--oy:-8px;--os:1.08}
@media(max-width:640px){
  .logout-modal{max-width:92vw;border-radius:var(--r20)}
  .logout-orb-1{width:110px;height:110px;top:-22px;right:-22px}
  .logout-orb-2{width:85px;height:85px;bottom:-16px;left:-10px}
}

/* ── FORM ── */
.fg{display:grid;grid-template-columns:1fr 1fr;gap:13px}
.fg-full{grid-column:1/-1}
.fgroup{display:flex;flex-direction:column;gap:5px}
.flabel{font-size:11px;font-weight:700;color:var(--text2);letter-spacing:.5px;text-transform:uppercase}
.finput{height:42px;border:1.5px solid var(--border);border-radius:var(--r12);padding:0 13px;font-size:13.5px;color:var(--text1);background:var(--bg2);transition:border-color .2s,box-shadow .2s}
.finput:focus{border-color:rgba(249,115,22,.45);box-shadow:0 0 0 4px rgba(249,115,22,.05)}
.finput.ferr{border-color:rgba(239,68,68,.38);box-shadow:0 0 0 4px rgba(239,68,68,.05)}
.finput option{background:#18182a}
.ferror{font-size:11px;color:#f87171;display:flex;align-items:center;gap:4px}

/* ── TOOLS ── */
.tool-panel{background:var(--bg1);border-radius:var(--r16);border:1px solid var(--border);padding:20px;margin-bottom:14px}
.tool-title{font-size:14px;font-weight:700;color:var(--text1);display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap;margin-bottom:14px}
.cplx-tag{display:inline-flex;align-items:center;gap:5px;background:var(--accent-l);color:#fb923c;padding:4px 12px;border-radius:99px;font-size:10.5px;font-weight:700;border:1px solid rgba(249,115,22,.18)}
.radio-row{display:flex;flex-wrap:wrap;gap:7px}
.radio-pill{padding:7px 15px;border-radius:99px;border:1.5px solid var(--border);font-size:12px;font-weight:500;color:var(--text3);cursor:pointer;transition:all .15s;user-select:none;background:var(--bg2)}
.radio-pill:hover:not(.rp-on){background:var(--bg3);border-color:var(--border2);color:var(--text2)}
.radio-pill.rp-on{background:var(--accent-l);border-color:rgba(249,115,22,.28);color:#fb923c;font-weight:700}
.cc{padding:3px 8px;border-radius:6px;font-size:11px;font-weight:700;font-family:monospace}
.cc-g{background:rgba(34,197,94,.1);color:#4ade80}
.cc-a{background:rgba(245,158,11,.1);color:#fbbf24}
.cc-r{background:rgba(239,68,68,.1);color:#f87171}

/* ── COMPLEXITY MOBILE ── */
.complexity-tbl-wrap{overflow-x:auto;-webkit-overflow-scrolling:touch}
.complexity-tbl-wrap table{min-width:480px}

/* ── RESPONSIVE ── */
@media(max-width:900px){
  .sidebar{transform:translateX(-100%)}
  .sidebar.open{transform:translateX(0)}
  .sb-backdrop.show{display:block}
  .main{margin-left:0}
  .hamburger{display:flex}
  .stats{grid-template-columns:1fr 1fr}
  .topbar{padding:0 16px}
  .page-content{padding:14px}
  .user-nm{display:none}
  .user-av{width:30px;height:30px;min-width:30px;min-height:30px}
}
@media(max-width:640px){
  .stats{grid-template-columns:1fr 1fr;gap:9px}
  .stat{padding:13px;gap:10px;border-radius:var(--r12)}
  .stat-ic{width:38px;height:38px;border-radius:10px}
  .stat-n{font-size:24px}
  .stat-l{font-size:10.5px}
  .tbl-wrap{display:none}
  .m-list{display:flex}
  .card-head{flex-direction:column;align-items:flex-start;padding:13px 14px}
  .card-actions{width:100%}
  .search-wrap{max-width:100%;flex:1}
  .login-glass{padding:36px 22px 30px}
  .login-h1{font-size:30px}
  .fg{grid-template-columns:1fr}
  .fg-full{grid-column:auto}
  .modal{border-radius:var(--r20)}
  .modal-head{padding:18px 16px 0}
  .modal-body{padding:14px 16px}
  .modal-foot{padding:0 16px 18px}
  .pagination{flex-direction:column;align-items:flex-start}
  .topbar-sub{display:none}
  .page-content{padding:11px}
  .tool-panel{padding:14px}
  /* Complexity page: keep tbl-wrap visible on mobile */
  .complexity-tbl-wrap{display:block !important}
}
@media(max-width:400px){
  .stats{gap:7px}
  .stat{padding:11px 9px;gap:8px}
  .stat-ic{width:34px;height:34px;border-radius:9px}
  .stat-n{font-size:21px}
  .login-glass{padding:28px 16px 24px}
  .radio-pill{padding:6px 11px;font-size:11.5px}
}
`;

function useCSS(){
  useEffect(()=>{
    const id="sidata-v5";
    if(!document.getElementById(id)){
      const s=document.createElement("style");s.id=id;s.textContent=CSS;
      document.head.appendChild(s);
    }
  },[]);
}

// ── PAGE WRAPPER with transition ──
function PageWrapper({children, pageKey}){
  const [visible, setVisible] = useState(false);
  useEffect(()=>{
    setVisible(false);
    const t = setTimeout(()=>setVisible(true), 20);
    return ()=>clearTimeout(t);
  },[pageKey]);
  return(
    <div style={{
      opacity: visible ? 1 : 0,
      transform: visible ? 'translateY(0)' : 'translateY(16px)',
      transition: 'opacity .46s cubic-bezier(.22,1,.36,1), transform .46s cubic-bezier(.22,1,.36,1)',
      willChange: 'opacity, transform'
    }}>
      {children}
    </div>
  );
}

// ── LOGIN ──
function LoginPage({onLogin}){
  const [form,setForm]=useState({u:"",p:""});
  const [showP,setShowP]=useState(false);
  const [err,setErr]=useState("");
  const [loading,setLoading]=useState(false);

  const submit=()=>{
    if(!form.u.trim()||!form.p.trim()){setErr("Isi username dan password");return;}
    setLoading(true);setErr("");
    setTimeout(()=>{
      if(form.u===CREDENTIALS.username&&form.p===CREDENTIALS.password){onLogin();}
      else{setErr("Username atau password salah");setLoading(false);}
    },950);
  };

  return(
    <div className="login-root">
      <div className="login-bg"/>
      <div className="login-dots"/>
      <div className="login-orb" style={{width:520,height:520,background:"rgba(249,115,22,.09)",top:"-15%",right:"-12%","--dur":"9s","--ox":"22px","--oy":"-16px","--os":"1.07"}}/>
      <div className="login-orb" style={{width:360,height:360,background:"rgba(100,60,240,.07)",bottom:"-12%",left:"-8%","--dur":"12s","--ox":"-16px","--oy":"20px","--os":"1.05"}}/>
      <div className="login-orb" style={{width:180,height:180,background:"rgba(249,115,22,.05)",top:"45%",left:"6%","--dur":"14s","--ox":"10px","--oy":"-8px","--os":"1.08"}}/>

      <div className="login-wrap">
        <div className="login-glass">
          <div style={{textAlign:"center",marginBottom:32}}>
            <div className="login-logo">
              <GraduationCap size={34} color="#fff" strokeWidth={1.7}/>
            </div>
            <div style={{display:"flex",justifyContent:"center",marginBottom:14}}>
              <span className="login-tag"><Sparkles size={10} strokeWidth={2}/>SIDATA · Sistem Management Data</span>
            </div>
            <h1 className="login-h1">Selamat <span>Datang</span><br/></h1>
            <p className="login-sub">Portal terpadu pengelolaan data mahasiswa.<br/>Masuk untuk melanjutkan sesi Anda.</p>
          </div>

          <div className="il-group">
            <label className="il-label">Username</label>
            <div className="il-wrap">
              <span className="il-icon"><User size={16} strokeWidth={1.8}/></span>
              <input className={`il-input${err?" has-err":""}`} type="text" placeholder="Masukkan username" value={form.u} onChange={e=>setForm(f=>({...f,u:e.target.value}))} onKeyDown={e=>e.key==="Enter"&&submit()} autoComplete="username"/>
            </div>
          </div>

          <div className="il-group">
            <label className="il-label">Password</label>
            <div className="il-wrap">
              <span className="il-icon"><Lock size={16} strokeWidth={1.8}/></span>
              <input className={`il-input${err?" has-err":""}`} type={showP?"text":"password"} placeholder="Masukkan password" value={form.p} onChange={e=>setForm(f=>({...f,p:e.target.value}))} onKeyDown={e=>e.key==="Enter"&&submit()} autoComplete="current-password"/>
              <button className="il-toggle" onClick={()=>setShowP(s=>!s)} type="button" tabIndex={-1}>
                {showP?<EyeOff size={16} strokeWidth={1.8}/>:<Eye size={16} strokeWidth={1.8}/>}
              </button>
            </div>
            {err&&<div className="il-err"><AlertCircle size={13} strokeWidth={2}/>{err}</div>}
          </div>

          <button className="login-btn" onClick={submit} disabled={loading}>
            {loading?<><div className="spin-ring"/><span>Memverifikasi...</span></>:<><span>Masuk ke Dashboard</span><ArrowRight size={17} strokeWidth={2}/></>}
          </button>
        </div>
      </div>
    </div>
  );
}

// ── LOGOUT CONFIRM MODAL ──
function LogoutModal({onConfirm, onClose}){
  return(
    <div className="overlay" onClick={e=>e.target===e.currentTarget&&onClose()}>
      <div className="modal logout-modal" style={{position:"relative",overflow:"hidden"}}>
        <div className="logout-orbs">
          <div className="logout-orb-1"/>
          <div className="logout-orb-2"/>
        </div>
        <div style={{position:"relative",zIndex:1}}>
          <div className="modal-body" style={{textAlign:"center",padding:"36px 28px 10px"}}>
            {/* Icon area */}
            <div style={{position:"relative",display:"inline-flex",marginBottom:20}}>
              <div style={{
                width:72,height:72,borderRadius:22,
                background:"linear-gradient(145deg,rgba(239,68,68,.15),rgba(239,68,68,.05))",
                border:"1.5px solid rgba(239,68,68,.22)",
                display:"flex",alignItems:"center",justifyContent:"center",
                backdropFilter:"blur(10px)",animation:"popIn .5s var(--spring) both"
              }}>
                <LogOut size={28} color="#f87171" strokeWidth={1.8}/>
              </div>
              <div style={{
                position:"absolute",inset:-4,borderRadius:26,
                border:"1px solid rgba(239,68,68,.1)",animation:"glowPulse 2.5s ease-in-out infinite"
              }}/>
            </div>

            {/* Title */}
            <div style={{
              fontFamily:"'Cormorant Garamond',serif",
              fontSize:22,fontWeight:700,color:"var(--text1)",
              marginBottom:10,animation:"fadeUp .4s var(--ease) .1s both"
            }}>
              Keluar dari SIDATA?
            </div>

            {/* Subtitle */}
            <div style={{
              fontSize:13.5,color:"var(--text3)",lineHeight:1.75,
              maxWidth:280,margin:"0 auto",
              animation:"fadeUp .4s var(--ease) .18s both"
            }}>
              Sesi aktif Anda akan diakhiri.<br/>
              Pastikan semua perubahan sudah tersimpan sebelum keluar.
            </div>

            {/* Divider */}
            <div style={{
              height:1,background:"linear-gradient(90deg,transparent,var(--border2),transparent)",
              margin:"22px 0 0"
            }}/>
          </div>

          <div className="modal-foot" style={{
            justifyContent:"center",gap:10,padding:"16px 28px 28px",
            animation:"fadeUp .4s var(--ease) .26s both"
          }}>
            <button className="btn btn-ghost" style={{
              flex:1,maxWidth:160,height:44,fontSize:13.5,borderRadius:13,
              fontWeight:600
            }} onClick={onClose}>
              Tetap di Sini
            </button>
            <button style={{
              flex:1,maxWidth:160,height:44,fontSize:13.5,borderRadius:13,
              fontWeight:700,border:"none",cursor:"pointer",
              background:"linear-gradient(145deg,#ef4444,#dc2626)",
              color:"#fff",display:"flex",alignItems:"center",justifyContent:"center",
              gap:7,boxShadow:"0 6px 20px rgba(239,68,68,.28)",
              transition:"transform .25s var(--spring),box-shadow .25s"
            }}
            onClick={onConfirm}
            onMouseEnter={e=>{e.currentTarget.style.transform="translateY(-2px)";e.currentTarget.style.boxShadow="0 12px 32px rgba(239,68,68,.38)";}}
            onMouseLeave={e=>{e.currentTarget.style.transform="translateY(0)";e.currentTarget.style.boxShadow="0 6px 20px rgba(239,68,68,.28)";}}
            >
              <LogOut size={15} strokeWidth={2}/>Ya, Keluar
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

// ── FORM MODAL ──
const JURUSAN=["Teknik Informatika","Sistem Informasi","Teknik Komputer","Manajemen Informatika"];
const ANGKATAN_LIST=["2025","2026"];
const STATUS_LIST=["Aktif","Cuti","Non-aktif"];
const EMPTY={nim:"",nama:"",jurusan:"",ipk:"",angkatan:"",email:"",status:"Aktif"};

function FormModal({init,onSave,onClose,existingNIMs}){
  const [form,setForm]=useState(init||EMPTY);
  const [errs,setErrs]=useState({});
  const isEdit=!!init;
  const set=(k,v)=>{setForm(f=>({...f,[k]:v}));if(errs[k])setErrs(e=>({...e,[k]:null}));};
  const save=()=>{
    try{
      const e=validateAll(form,existingNIMs,isEdit);
      if(Object.keys(e).length){setErrs(e);return;}
      onSave(new Mahasiswa(form).toObject());
    }catch(e){setErrs({_g:"Error: "+e.message});}
  };
  const Fi=({label,k,ph,type="text",full=false})=>(
    <div className={`fgroup${full?" fg-full":""}`}>
      <label className="flabel">{label}</label>
      <input className={`finput${errs[k]?" ferr":""}`} type={type} placeholder={ph} value={form[k]} onChange={e=>set(k,e.target.value)}/>
      {errs[k]&&<span className="ferror"><AlertCircle size={11}/>{errs[k]}</span>}
    </div>
  );
  return(
    <div className="overlay" onClick={e=>e.target===e.currentTarget&&onClose()}>
      <div className="modal">
        <div className="modal-head">
          <div><div className="modal-title">{isEdit?"Edit Data Mahasiswa":"Tambah Mahasiswa Baru"}</div><div className="modal-sub">{isEdit?`Mengubah data ${init.nama}`:"Lengkapi semua field dengan benar"}</div></div>
          <button className="modal-close" onClick={onClose}><X size={15}/></button>
        </div>
        <div className="modal-body">
          {errs._g&&<div style={{padding:"9px 13px",background:"rgba(239,68,68,.09)",border:"1px solid rgba(239,68,68,.18)",borderRadius:9,color:"#f87171",fontSize:12.5,marginBottom:12}}>{errs._g}</div>}
          <div className="fg">
            <Fi label="NIM * (12 digit)" k="nim" ph="Contoh: 241011450451"/>
            <Fi label="Nama Lengkap *" k="nama" ph="Nama sesuai KTP"/>
            <div className="fgroup">
              <label className="flabel">Jurusan *</label>
              <select className={`finput${errs.jurusan?" ferr":""}`} value={form.jurusan} onChange={e=>set("jurusan",e.target.value)}>
                <option value="">-- Pilih Jurusan --</option>
                {JURUSAN.map(j=><option key={j}>{j}</option>)}
              </select>
              {errs.jurusan&&<span className="ferror"><AlertCircle size={11}/>{errs.jurusan}</span>}
            </div>
            <div className="fgroup">
              <label className="flabel">Angkatan *</label>
              <select className={`finput${errs.angkatan?" ferr":""}`} value={form.angkatan} onChange={e=>set("angkatan",e.target.value)}>
                <option value="">-- Pilih Angkatan --</option>
                {ANGKATAN_LIST.map(a=><option key={a}>{a}</option>)}
              </select>
              {errs.angkatan&&<span className="ferror"><AlertCircle size={11}/>{errs.angkatan}</span>}
            </div>
            <div className="fgroup">
              <label className="flabel">Status *</label>
              <select className="finput" value={form.status} onChange={e=>set("status",e.target.value)}>
                {STATUS_LIST.map(s=><option key={s}>{s}</option>)}
              </select>
            </div>
            <Fi label="IPK *" k="ipk" ph="Contoh: 3.75"/>
            <Fi label="Email *" k="email" ph="nama@student.ac.id" full/>
          </div>
        </div>
        <div className="modal-foot">
          <button className="btn btn-ghost" onClick={onClose}>Batal</button>
          <button className="btn btn-primary" onClick={save}><Check size={14}/>{isEdit?"Simpan Perubahan":"Tambah Mahasiswa"}</button>
        </div>
      </div>
    </div>
  );
}

// ── DETAIL MODAL ──
function DetailModal({s,onClose,onEdit}){
  const pct=Math.round((parseFloat(s.ipk)/4)*100);
  const initials=s.nama.split(" ").slice(0,2).map(w=>w[0]).join("").toUpperCase();
  const sc=s.status.toLowerCase().replace(" ","-");
  return(
    <div className="overlay" onClick={e=>e.target===e.currentTarget&&onClose()}>
      <div className="modal modal-sm">
        <div className="modal-head">
          <div><div className="modal-title">Detail Mahasiswa</div><div className="modal-sub">Informasi lengkap</div></div>
          <button className="modal-close" onClick={onClose}><X size={15}/></button>
        </div>
        <div className="modal-body">
          <div style={{display:"flex",flexDirection:"column",alignItems:"center",marginBottom:20,paddingBottom:20,borderBottom:"1px solid var(--border)"}}>
            <div style={{width:68,height:68,borderRadius:20,background:"var(--accent-l)",border:"2px solid rgba(249,115,22,.22)",display:"flex",alignItems:"center",justifyContent:"center",fontSize:22,fontWeight:700,color:"#fb923c",marginBottom:11,fontFamily:"'Cormorant Garamond',serif"}}>{initials}</div>
            <div style={{fontSize:17,fontWeight:700,color:"var(--text1)",fontFamily:"'Cormorant Garamond',serif"}}>{s.nama}</div>
            <div style={{fontSize:12,color:"var(--text3)",margin:"4px 0 9px",fontFamily:"monospace"}}>{s.nim} · {s.angkatan}</div>
            <span className={`badge ${sc}`}>{s.status}</span>
          </div>
          {[["Jurusan",s.jurusan],["Email",s.email]].map(([l,v])=>(
            <div key={l} style={{display:"flex",justifyContent:"space-between",alignItems:"center",padding:"9px 0",borderBottom:"1px solid var(--border)"}}>
              <span style={{fontSize:12,color:"var(--text3)",fontWeight:500}}>{l}</span>
              <span style={{fontSize:12.5,fontWeight:600,color:"var(--text2)",textAlign:"right",maxWidth:"58%",wordBreak:"break-all"}}>{v}</span>
            </div>
          ))}
          <div style={{padding:"13px 0 0"}}>
            <div style={{display:"flex",justifyContent:"space-between",marginBottom:7}}>
              <span style={{fontSize:12,color:"var(--text3)",fontWeight:500}}>IPK</span>
              <span style={{fontSize:14,fontWeight:700,color:parseFloat(s.ipk)>=3.5?"var(--green)":"var(--text1)",fontFamily:"'Cormorant Garamond',serif"}}>{s.ipk}<span style={{fontSize:11,color:"var(--text3)",fontWeight:400,fontFamily:"inherit"}}> / 4.00</span></span>
            </div>
            <div className="ipk-bar"><div className="ipk-fill" style={{width:pct+"%"}}/></div>
          </div>
        </div>
        <div className="modal-foot">
          <button className="btn btn-ghost" onClick={onClose}>Tutup</button>
          <button className="btn btn-primary" onClick={()=>{onClose();onEdit(s);}}><Edit2 size={13}/>Edit Data</button>
        </div>
      </div>
    </div>
  );
}

// ── DELETE MODAL ──
function DeleteModal({s,onConfirm,onClose}){
  return(
    <div className="overlay" onClick={e=>e.target===e.currentTarget&&onClose()}>
      <div className="modal modal-sm">
        <div className="modal-body" style={{textAlign:"center",padding:"34px 26px 10px"}}>
          <div style={{width:60,height:60,borderRadius:18,background:"rgba(239,68,68,.09)",border:"1px solid rgba(239,68,68,.18)",display:"flex",alignItems:"center",justifyContent:"center",margin:"0 auto 16px"}}>
            <Trash2 size={24} color="#f87171" strokeWidth={1.8}/>
          </div>
          <div style={{fontSize:17,fontWeight:700,color:"var(--text1)",marginBottom:9,fontFamily:"'Cormorant Garamond',serif"}}>Hapus Data Mahasiswa?</div>
          <div style={{fontSize:13,color:"var(--text3)",lineHeight:1.7}}>
            Data <strong style={{color:"var(--text1)"}}>{s.nama}</strong> (NIM: <strong style={{color:"var(--text1)",fontFamily:"monospace"}}>{s.nim}</strong>) akan dihapus permanen.
          </div>
        </div>
        <div className="modal-foot" style={{justifyContent:"center",paddingTop:8}}>
          <button className="btn btn-ghost" onClick={onClose}>Batal</button>
          <button className="btn" style={{background:"var(--red)",color:"#fff",boxShadow:"0 4px 14px rgba(239,68,68,.22)"}} onClick={onConfirm}><Trash2 size={13}/>Ya, Hapus</button>
        </div>
      </div>
    </div>
  );
}

// ── MOBILE CARD ──
function MCard({s,i,onDetail,onEdit,onDelete}){
  const initials=s.nama.split(" ").slice(0,2).map(w=>w[0]).join("").toUpperCase();
  const sc=s.status.toLowerCase().replace(" ","-");
  const pct=Math.round((parseFloat(s.ipk)/4)*100);
  return(
    <div className="m-card" style={{animationDelay:(i*.055)+"s"}}>
      <div className="m-card-hd">
        <div className="m-av">{initials}</div>
        <div className="m-inf">
          <div className="m-name">{s.nama}</div>
          <div className="m-nim">{s.nim}</div>
        </div>
        <span className={`badge ${sc}`}>{s.status}</span>
      </div>
      <div className="m-grid">
        <div className="m-field"><span className="m-flabel">Jurusan</span><span className="m-fval">{s.jurusan}</span></div>
        <div className="m-field"><span className="m-flabel">Angkatan</span><span className="m-fval">{s.angkatan}</span></div>
        <div className="m-field" style={{gridColumn:"1/-1"}}>
          <span className="m-flabel">IPK</span>
          <span className="m-fval" style={{color:parseFloat(s.ipk)>=3.5?"var(--green)":"var(--text1)",fontWeight:700,fontFamily:"'Cormorant Garamond',serif",fontSize:15}}>{s.ipk} / 4.00</span>
          <div className="ipk-bar"><div className="ipk-fill" style={{width:pct+"%"}}/></div>
        </div>
      </div>
      <div className="m-ft">
        <button className="btn btn-info btn-xs" onClick={()=>onDetail(s)}><Info size={12}/>Detail</button>
        <button className="btn btn-ghost btn-xs" onClick={()=>onEdit(s)}><Edit2 size={12}/>Edit</button>
        <button className="btn btn-danger btn-xs" onClick={()=>onDelete(s)}><Trash2 size={12}/>Hapus</button>
      </div>
    </div>
  );
}

// ── APP ──
export default function App(){
  useCSS();
  const [auth,setAuth]=useState(()=>sessionStorage.getItem("sid_auth")==="1");
  const [students,setStudents]=useState(()=>{try{return loadFromFile()||INITIAL_STUDENTS;}catch{return INITIAL_STUDENTS;}});
  const [page,setPage]=useState("dashboard");
  const [prevPage,setPrevPage]=useState("dashboard");
  const [search,setSearch]=useState("");
  const [fJurusan,setFJurusan]=useState("");
  const [fStatus,setFStatus]=useState("");
  const [sortAlgo,setSortAlgo]=useState("bubble");
  const [sortKey,setSortKey]=useState("nama");
  const [searchMode,setSearchMode]=useState("linear");
  const [binNIM,setBinNIM]=useState("");
  const [binResult,setBinResult]=useState(null);
  const [showForm,setShowForm]=useState(false);
  const [editS,setEditS]=useState(null);
  const [detailS,setDetailS]=useState(null);
  const [deleteS,setDeleteS]=useState(null);
  const [curPage,setCurPage]=useState(1);
  const [sideOpen,setSideOpen]=useState(false);
  const [showLogout,setShowLogout]=useState(false);
  const {show:toast,Toast}=useToast();
  const PER=7;

  const navigateTo=(p)=>{
    if(p===page) return;
    setPrevPage(page);
    setPage(p);
    setSideOpen(false);
  };

  useEffect(()=>{if(auth)try{saveToFile(students);}catch(e){toast("Gagal simpan","error");}},[students,auth]);

  if(!auth)return <LoginPage onLogin={()=>{sessionStorage.setItem("sid_auth","1");setAuth(true);}}/>;

  const logout=()=>{sessionStorage.removeItem("sid_auth");setAuth(false);setShowLogout(false);};
  const sorted=SORTERS[sortAlgo](students,sortKey);
  const searched=searchMode==="binary"?(binResult?[binResult]:sorted):(search.trim()?linearSearch(sorted,search):sorted);
  const filtered=searched.filter(s=>(!fJurusan||s.jurusan===fJurusan)&&(!fStatus||s.status===fStatus));
  const totalPg=Math.max(1,Math.ceil(filtered.length/PER));
  const safePg=Math.min(curPage,totalPg);
  const pageData=filtered.slice((safePg-1)*PER,safePg*PER);
  const aktif=students.filter(s=>s.status==="Aktif").length;
  const avgIPK=students.length?(students.reduce((a,s)=>a+parseFloat(s.ipk||0),0)/students.length).toFixed(2):"0.00";
  const jCount=[...new Set(students.map(s=>s.jurusan))].length;

  const save=(data)=>{
    try{
      if(editS){setStudents(p=>p.map(s=>s.nim===editS.nim?data:s));toast(`Data ${data.nama} diperbarui`);}
      else{setStudents(p=>[...p,data]);toast(`${data.nama} ditambahkan`);setCurPage(1);}
      setShowForm(false);setEditS(null);
    }catch(e){toast("Gagal: "+e.message,"error");}
  };
  const del=()=>{
    try{setStudents(p=>p.filter(s=>s.nim!==deleteS.nim));toast(`Data ${deleteS.nama} dihapus`,"info");setDeleteS(null);}
    catch(e){toast("Gagal hapus","error");}
  };
  const doExport=()=>{
    try{
      const b=new Blob([JSON.stringify({ts:new Date().toISOString(),total:students.length,data:students},null,2)],{type:"application/json"});
      const u=URL.createObjectURL(b),a=document.createElement("a");a.href=u;a.download="data_mahasiswa.json";a.click();
      toast("Data berhasil diekspor");
    }catch(e){toast("Gagal ekspor","error");}
  };
  const doBinary=()=>{
    try{const r=binarySearch(students,binNIM.trim());setBinResult(r);r?toast(`Ditemukan: ${r.nama}`):toast("NIM tidak ditemukan","error");}
    catch(e){toast("Error","error");}
  };

  const CPLX={bubble:"O(n²)",selection:"O(n²)",insertion:"O(n²) / O(n) best",merge:"O(n log n)",shell:"O(n log n)~O(n²)",linear:"O(n)",binary:"O(log n)"};
  const NAV=[
    {k:"dashboard",icon:<LayoutDashboard size={16} strokeWidth={1.8}/>,label:"Dashboard"},
    {k:"data",icon:<Users size={16} strokeWidth={1.8}/>,label:"Data Mahasiswa"},
    {k:"tools",icon:<Wrench size={16} strokeWidth={1.8}/>,label:"Pencarian & Sorting"},
    {k:"complexity",icon:<BarChart2 size={16} strokeWidth={1.8}/>,label:"Time Complexity"},
  ];

  return(
    <div className="app">
      <div className={`sb-backdrop${sideOpen?" show":""}`} onClick={()=>setSideOpen(false)}/>
      <aside className={`sidebar${sideOpen?" open":""}`}>
        <div className="sb-brand">
          <div className="sb-logo"><GraduationCap size={20} color="#fff" strokeWidth={2}/></div>
          <div><div className="sb-name">SIDATA</div><div className="sb-ver">v{APP_VERSION} · Sistem Manajemen Data</div></div>
        </div>
        <nav className="sb-nav">
          <div className="sb-sec">Menu Utama</div>
          {NAV.map(n=>(
            <div key={n.k} className={`nav-item${page===n.k?" active":""}`} onClick={()=>navigateTo(n.k)}>
              {n.icon}{n.label}
            </div>
          ))}
        </nav>
        <div className="sb-footer">
          <button className="logout-btn" onClick={()=>setShowLogout(true)}><LogOut size={16} strokeWidth={1.8}/>Keluar</button>
        </div>
      </aside>

      <div className="main">
        <header className="topbar">
          <div className="topbar-left">
            <button className="hamburger" onClick={()=>setSideOpen(s=>!s)}><Menu size={19}/></button>
            <div>
              <div className="topbar-title">{NAV.find(n=>n.k===page)?.label}</div>
              <div className="topbar-sub">Sistem Informasi Data Mahasiswa · SIDATA</div>
            </div>
          </div>
          <div className="user-pill">
            <div className="user-av">A</div>
            <span className="user-nm">Administrator</span>
          </div>
        </header>

        <div className="page-content">
          <PageWrapper pageKey={page}>

          {/* DASHBOARD */}
          {page==="dashboard"&&(
            <div>
              <div className="stats">
                {[
                  {icon:<Users size={19} strokeWidth={1.8}/>,cl:"o",n:students.length,l:"Total Mahasiswa"},
                  {icon:<CheckCircle2 size={19} strokeWidth={1.8}/>,cl:"g",n:aktif,l:"Mahasiswa Aktif"},
                  {icon:<Layers size={19} strokeWidth={1.8}/>,cl:"b",n:jCount,l:"Jurusan"},
                  {icon:<Star size={19} strokeWidth={1.8}/>,cl:"a",n:avgIPK,l:"Rata-rata IPK"},
                ].map((s,i)=>(
                  <div key={i} className={`stat d${i+1}`}>
                    <div className={`stat-ic ${s.cl}`}>{s.icon}</div>
                    <div><div className="stat-n">{s.n}</div><div className="stat-l">{s.l}</div></div>
                  </div>
                ))}
              </div>
              <div className="card" style={{animation:"fadeUp .5s var(--ease) .22s both"}}>
                <div className="card-head">
                  <div><div className="card-title">Mahasiswa Terbaru</div><div className="card-sub">5 data terakhir ditambahkan</div></div>
                  <button className="btn btn-primary btn-sm" onClick={()=>navigateTo("data")}>Lihat Semua <ChevronRight size={13}/></button>
                </div>
                <div className="tbl-wrap">
                  <table><thead><tr><th>NIM</th><th>Nama</th><th>Jurusan</th><th>IPK</th><th>Status</th></tr></thead>
                  <tbody>{students.slice(-5).reverse().map(s=>(
                    <tr key={s.nim}>
                      <td><span className="td-nim">{s.nim}</span></td>
                      <td><span className="td-name">{s.nama}</span></td>
                      <td style={{color:"var(--text3)",fontSize:12.5}}>{s.jurusan}</td>
                      <td><strong style={{color:parseFloat(s.ipk)>=3.5?"var(--green)":"var(--text1)",fontFamily:"'Cormorant Garamond',serif",fontSize:15}}>{s.ipk}</strong></td>
                      <td><span className={`badge ${s.status.toLowerCase().replace(" ","-")}`}>{s.status}</span></td>
                    </tr>))}
                  </tbody></table>
                </div>
                <div className="m-list">
                  {students.slice(-5).reverse().map((s,i)=>(
                    <MCard key={s.nim} s={s} i={i} onDetail={setDetailS} onEdit={x=>{setEditS(x);setShowForm(true);}} onDelete={setDeleteS}/>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* DATA */}
          {page==="data"&&(
            <div>
              <div className="card" style={{animation:"fadeUp .5s var(--ease) .05s both"}}>
                <div className="card-head">
                  <div><div className="card-title">Data Mahasiswa</div><div className="card-sub">{filtered.length} dari {students.length} mahasiswa</div></div>
                  <div className="card-actions">
                    <div className="search-wrap">
                      <span className="s-icon"><Search size={14}/></span>
                      <input placeholder="Cari nama, NIM, jurusan..." value={search} onChange={e=>{setSearch(e.target.value);setCurPage(1);}}/>
                    </div>
                    <select className="sel" value={fJurusan} onChange={e=>{setFJurusan(e.target.value);setCurPage(1);}}>
                      <option value="">Semua Jurusan</option>
                      {JURUSAN.map(j=><option key={j}>{j}</option>)}
                    </select>
                    <select className="sel" value={fStatus} onChange={e=>{setFStatus(e.target.value);setCurPage(1);}}>
                      <option value="">Semua Status</option>
                      {STATUS_LIST.map(s=><option key={s}>{s}</option>)}
                    </select>
                    <button className="btn btn-ghost btn-sm" onClick={doExport}><Download size={13}/>Ekspor</button>
                    <button className="btn btn-primary btn-sm" onClick={()=>{setEditS(null);setShowForm(true);}}><Plus size={14}/>Tambah</button>
                  </div>
                </div>
                <div className="tbl-wrap">
                  <table>
                    <thead><tr><th>#</th><th>NIM</th><th>Nama</th><th>Jurusan</th><th>Angkatan</th><th>IPK</th><th>Status</th><th>Aksi</th></tr></thead>
                    <tbody>
                      {pageData.length===0
                        ?<tr><td colSpan={8}><div className="empty"><div className="empty-icon">🔍</div><div className="empty-title">Tidak ada data</div><div className="empty-sub">Coba ubah kata kunci atau filter</div></div></td></tr>
                        :pageData.map((s,i)=>(
                          <tr key={s.nim} style={{animation:`fadeUp .35s var(--ease) ${i*.04}s both`}}>
                            <td style={{color:"var(--text3)",fontSize:11.5,fontWeight:600}}>{(safePg-1)*PER+i+1}</td>
                            <td><span className="td-nim">{s.nim}</span></td>
                            <td><span className="td-name">{s.nama}</span></td>
                            <td style={{color:"var(--text3)",fontSize:12.5}}>{s.jurusan}</td>
                            <td style={{color:"var(--text3)"}}>{s.angkatan}</td>
                            <td><strong style={{color:parseFloat(s.ipk)>=3.5?"var(--green)":"var(--text1)",fontFamily:"'Cormorant Garamond',serif",fontSize:15}}>{s.ipk}</strong></td>
                            <td><span className={`badge ${s.status.toLowerCase().replace(" ","-")}`}>{s.status}</span></td>
                            <td><div className="td-actions">
                              <button className="btn btn-info btn-icon" title="Detail" onClick={()=>setDetailS(s)}><Info size={13}/></button>
                              <button className="btn btn-ghost btn-icon" title="Edit" onClick={()=>{setEditS(s);setShowForm(true);}}><Edit2 size={13}/></button>
                              <button className="btn btn-danger btn-icon" title="Hapus" onClick={()=>setDeleteS(s)}><Trash2 size={13}/></button>
                            </div></td>
                          </tr>
                        ))
                      }
                    </tbody>
                  </table>
                </div>
                <div className="m-list">
                  {pageData.length===0
                    ?<div className="empty"><div className="empty-icon">🔍</div><div className="empty-title">Tidak ada data</div><div className="empty-sub">Coba ubah kata kunci atau filter</div></div>
                    :pageData.map((s,i)=>(
                      <MCard key={s.nim} s={s} i={i} onDetail={setDetailS} onEdit={x=>{setEditS(x);setShowForm(true);}} onDelete={setDeleteS}/>
                    ))
                  }
                </div>
                <div className="pagination">
                  <span className="pg-info">Halaman {safePg} dari {totalPg} · {filtered.length} data</span>
                  <div className="pg-btns">
                    <button className="pg-btn" disabled={safePg===1} onClick={()=>setCurPage(1)}><ChevronsLeft size={12}/></button>
                    <button className="pg-btn" disabled={safePg===1} onClick={()=>setCurPage(p=>p-1)}><ChevronLeft size={12}/></button>
                    {Array.from({length:Math.min(5,totalPg)},(_,idx)=>{
                      const p=Math.max(1,Math.min(safePg-2,totalPg-4))+idx;
                      return p<=totalPg?<button key={p} className={`pg-btn${p===safePg?" pg-active":""}`} onClick={()=>setCurPage(p)}>{p}</button>:null;
                    })}
                    <button className="pg-btn" disabled={safePg===totalPg} onClick={()=>setCurPage(p=>p+1)}><ChevronRight size={12}/></button>
                    <button className="pg-btn" disabled={safePg===totalPg} onClick={()=>setCurPage(totalPg)}><ChevronsRight size={12}/></button>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* TOOLS */}
          {page==="tools"&&(
            <div>
              <div className="tool-panel" style={{animation:"fadeUp .5s var(--ease) .05s both"}}>
                <div className="tool-title">
                  <span style={{display:"flex",alignItems:"center",gap:8}}><SortAsc size={16} color="var(--accent)"/>Algoritma Pengurutan</span>
                  <span className="cplx-tag"><Sparkles size={10}/>Kompleksitas: {CPLX[sortAlgo]}</span>
                </div>
                <div style={{marginBottom:13}}>
                  <div style={{fontSize:10.5,fontWeight:700,color:"var(--text3)",marginBottom:7,textTransform:"uppercase",letterSpacing:".7px"}}>Pilih Algoritma:</div>
                  <div className="radio-row">
                    {[{k:"bubble",l:"Bubble Sort"},{k:"selection",l:"Selection Sort"},{k:"insertion",l:"Insertion Sort"},{k:"merge",l:"Merge Sort"},{k:"shell",l:"Shell Sort"}]
                      .map(a=><div key={a.k} className={`radio-pill${sortAlgo===a.k?" rp-on":""}`} onClick={()=>setSortAlgo(a.k)}>{a.l}</div>)}
                  </div>
                </div>
                <div>
                  <div style={{fontSize:10.5,fontWeight:700,color:"var(--text3)",marginBottom:7,textTransform:"uppercase",letterSpacing:".7px"}}>Urutkan Berdasarkan:</div>
                  <div className="radio-row">
                    {[{k:"nim",l:"NIM"},{k:"nama",l:"Nama"},{k:"jurusan",l:"Jurusan"},{k:"ipk",l:"IPK"},{k:"angkatan",l:"Angkatan"}]
                      .map(k=><div key={k.k} className={`radio-pill${sortKey===k.k?" rp-on":""}`} onClick={()=>setSortKey(k.k)}>{k.l}</div>)}
                  </div>
                </div>
              </div>

              <div className="tool-panel" style={{animation:"fadeUp .5s var(--ease) .12s both"}}>
                <div className="tool-title">
                  <span style={{display:"flex",alignItems:"center",gap:8}}><Search size={16} color="var(--accent)"/>Algoritma Pencarian</span>
                  <span className="cplx-tag"><Sparkles size={10}/>Kompleksitas: {searchMode==="binary"?CPLX.binary:CPLX.linear}</span>
                </div>
                <div style={{marginBottom:13}}>
                  <div style={{fontSize:10.5,fontWeight:700,color:"var(--text3)",marginBottom:7,textTransform:"uppercase",letterSpacing:".7px"}}>Mode Pencarian:</div>
                  <div className="radio-row">
                    <div className={`radio-pill${searchMode==="linear"?" rp-on":""}`} onClick={()=>{setSearchMode("linear");setBinResult(null);}}>Linear Search</div>
                    <div className={`radio-pill${searchMode==="binary"?" rp-on":""}`} onClick={()=>{setSearchMode("binary");setBinResult(null);}}>Binary Search (NIM)</div>
                  </div>
                </div>
                {searchMode==="linear"&&(
                  <div style={{maxWidth:400}}>
                    <div className="search-wrap" style={{maxWidth:"100%"}}>
                      <span className="s-icon"><Search size={14}/></span>
                      <input placeholder="Nama, NIM, jurusan, email..." value={search} onChange={e=>setSearch(e.target.value)}/>
                    </div>
                    <p style={{fontSize:11.5,color:"var(--text3)",marginTop:7}}>Memindai seluruh array satu per satu · O(n)</p>
                  </div>
                )}
                {searchMode==="binary"&&(
                  <div style={{maxWidth:400}}>
                    <div style={{display:"flex",gap:7}}>
                      <div className="search-wrap" style={{maxWidth:"100%",flex:1}}>
                        <span className="s-icon"><Search size={14}/></span>
                        <input placeholder="Contoh: 241011450441" value={binNIM} onChange={e=>setBinNIM(e.target.value)} onKeyDown={e=>e.key==="Enter"&&doBinary()}/>
                      </div>
                      <button className="btn btn-primary btn-sm" onClick={doBinary}><Search size={13}/>Cari</button>
                      <button className="btn btn-ghost btn-sm" onClick={()=>{setBinNIM("");setBinResult(null);}}>Reset</button>
                    </div>
                    <p style={{fontSize:11.5,color:"var(--text3)",marginTop:7}}>Sort dulu → cari titik tengah → bagi dua · O(log n)</p>
                    {binResult&&(
                      <div style={{marginTop:11,padding:"11px 14px",background:"rgba(34,197,94,.07)",borderRadius:11,border:"1px solid rgba(34,197,94,.18)",display:"flex",alignItems:"center",gap:9,fontSize:12.5}}>
                        <CheckCircle2 size={16} color="var(--green)" strokeWidth={2}/>
                        <span style={{color:"var(--text2)"}}>Ditemukan: <strong style={{color:"var(--text1)"}}>{binResult.nama}</strong> · {binResult.jurusan} · IPK {binResult.ipk}</span>
                      </div>
                    )}
                  </div>
                )}
              </div>

              <div className="card" style={{animation:"fadeUp .5s var(--ease) .2s both"}}>
                <div className="card-head">
                  <div><div className="card-title">Hasil Sorting & Searching</div><div className="card-sub">{sortAlgo.charAt(0).toUpperCase()+sortAlgo.slice(1)} Sort · by {sortKey} · {filtered.length} data</div></div>
                </div>
                <div className="tbl-wrap">
                  <table><thead><tr><th>#</th><th>NIM</th><th>Nama</th><th>Jurusan</th><th>IPK</th><th>Status</th></tr></thead>
                  <tbody>{filtered.slice(0,10).map((s,i)=>(
                    <tr key={s.nim} style={{animation:`fadeUp .3s var(--ease) ${i*.04}s both`}}>
                      <td style={{color:"var(--text3)",fontSize:11.5,fontWeight:600}}>{i+1}</td>
                      <td><span className="td-nim">{s.nim}</span></td>
                      <td><span className="td-name">{s.nama}</span></td>
                      <td style={{color:"var(--text3)",fontSize:12.5}}>{s.jurusan}</td>
                      <td><strong style={{color:parseFloat(s.ipk)>=3.5?"var(--green)":"var(--text1)",fontFamily:"'Cormorant Garamond',serif",fontSize:15}}>{s.ipk}</strong></td>
                      <td><span className={`badge ${s.status.toLowerCase().replace(" ","-")}`}>{s.status}</span></td>
                    </tr>
                  ))}</tbody></table>
                </div>
                <div className="m-list">
                  {filtered.slice(0,10).map((s,i)=>(
                    <MCard key={s.nim} s={s} i={i} onDetail={setDetailS} onEdit={x=>{setEditS(x);setShowForm(true);}} onDelete={setDeleteS}/>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* COMPLEXITY */}
          {page==="complexity"&&(
            <div>
              <div className="card" style={{marginBottom:14,animation:"fadeUp .5s var(--ease) .05s both"}}>
                <div className="card-head">
                  <div><div className="card-title">Estimasi Time Complexity</div><div className="card-sub">Analisis kompleksitas waktu fitur-fitur utama</div></div>
                </div>
                {/* Use complexity-tbl-wrap so it's never hidden on mobile */}
                <div className="complexity-tbl-wrap" style={{overflowX:"auto",WebkitOverflowScrolling:"touch"}}>
                  <table style={{minWidth:480}}>
                    <thead><tr><th>Fitur / Algoritma</th><th>Best</th><th>Average</th><th>Worst</th><th>Keterangan</th></tr></thead>
                    <tbody>
                      {[["Linear Search","O(1)","O(n)","O(n)","Data tidak terurut"],
                        ["Binary Search","O(1)","O(log n)","O(log n)","Array harus diurutkan"],
                        ["Bubble Sort","O(n)","O(n²)","O(n²)","Baik jika hampir urut"],
                        ["Selection Sort","O(n²)","O(n²)","O(n²)","Selalu n² perbandingan"],
                        ["Insertion Sort","O(n)","O(n²)","O(n²)","Sangat baik data kecil"],
                        ["Merge Sort","O(n log n)","O(n log n)","O(n log n)","Konsisten, O(n) memori"],
                        ["Shell Sort","O(n log n)","O(n log n)","O(n²)","Bergantung gap sequence"],
                        ["Validasi Regex","O(n)","O(n)","O(n)","n = panjang string input"],
                        ["Render Data","O(n)","O(n)","O(n)","Iterasi seluruh array"],
                        ["File I/O","O(n)","O(n)","O(n)","Serialisasi JSON"],
                      ].map(([f,b,a,w,k],idx)=>(
                        <tr key={f} style={{animation:`fadeUp .35s var(--ease) ${idx*.04}s both`}}>
                          <td style={{fontWeight:600,color:"var(--text1)",fontSize:13}}>{f}</td>
                          <td><span className="cc cc-g">{b}</span></td>
                          <td><span className="cc cc-a">{a}</span></td>
                          <td><span className="cc cc-r">{w}</span></td>
                          <td style={{fontSize:12,color:"var(--text3)"}}>{k}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
              <div className="card" style={{animation:"fadeUp .5s var(--ease) .18s both"}}>
                <div className="card-head"><div><div className="card-title">Konsep OOP yang Diterapkan</div></div></div>
                <div className="complexity-tbl-wrap" style={{overflowX:"auto",WebkitOverflowScrolling:"touch"}}>
                  <table style={{minWidth:380}}>
                    <thead><tr><th>Konsep</th><th>Implementasi</th></tr></thead>
                    <tbody>
                      {[["Class & Object","class Person dan class Mahasiswa dengan constructor"],
                        ["Enkapsulasi","Private fields (#nim, #nama) dengan getter methods"],
                        ["Inheritance","class Mahasiswa extends Person — mewarisi nama & email"],
                        ["Polimorfisme","Method getInfo() di-override oleh Mahasiswa"],
                        ["Exception Handling","Semua operasi File I/O dan CRUD dibungkus try-catch"],
                        ["Regex Validation","Pattern NIM, nama, email, IPK divalidasi sebelum simpan"],
                        ["Modularisasi","Setiap fungsi memiliki satu tanggung jawab (SRP)"],
                      ].map(([k,v],idx)=>(
                        <tr key={k} style={{animation:`fadeUp .35s var(--ease) ${idx*.04+.18}s both`}}>
                          <td style={{fontWeight:700,color:"#fb923c",fontSize:12.5,whiteSpace:"nowrap"}}>{k}</td>
                          <td style={{fontSize:12.5,color:"var(--text3)"}}>{v}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          </PageWrapper>
        </div>
      </div>

      {showForm&&<FormModal init={editS} onSave={save} onClose={()=>{setShowForm(false);setEditS(null);}} existingNIMs={students.map(s=>s.nim)}/>}
      {detailS&&<DetailModal s={detailS} onClose={()=>setDetailS(null)} onEdit={s=>{setEditS(s);setShowForm(true);}}/>}
      {deleteS&&<DeleteModal s={deleteS} onConfirm={del} onClose={()=>setDeleteS(null)}/>}
      {showLogout&&<LogoutModal onConfirm={logout} onClose={()=>setShowLogout(false)}/>}
      <Toast/>
    </div>
  );
}
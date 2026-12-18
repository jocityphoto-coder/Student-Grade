/* === SCRIPT PART 1 === */
/* =====================================================================
   ระบบตัดเกรดนักเรียน v1.0 — ส่วนที่ 3/7 : Core
   ค่าคงที่ · ยูทิลิตี้ · โครงสร้างข้อมูล · บันทึก/โหลด · Undo/Redo
   คำนวณเกรด · Modal/Toast · 📅 ปฏิทิน · พิมพ์ · CSV/Excel ออฟไลน์
   นำทาง/คีย์ลัด · คู่มือบทที่ 1–25
   ===================================================================== *//* ---------- 1) ค่าคงที่ ---------- */
const VER='1.0';
const K={DB:'gs8_db',HIST:'gs8_hist',AUDIT:'gs8_audit',AQ:'gs8_aq',UI:'gs8_ui',FB:'gs8_fbcfg',SEC:'gs8_sec',LOCKCFG:'gs8_lockcfg'};
const LEVELS=['ป.1','ป.2','ป.3','ป.4','ป.5','ป.6','ม.1','ม.2','ม.3','ม.4','ม.5','ม.6'];
const GROUPS=[{n:'ภาษาไทย',c:'ท'},{n:'คณิตศาสตร์',c:'ค'},{n:'วิทยาศาสตร์และเทคโนโลยี',c:'ว'},{n:'สังคมศึกษา ศาสนา และวัฒนธรรม',c:'ส'},
  {n:'สุขศึกษาและพลศึกษา',c:'พ'},{n:'ศิลปะ',c:'ศ'},{n:'การงานอาชีพ',c:'ง'},{n:'ภาษาต่างประเทศ',c:'อ'}];
const GRADE_CUT=[[80,'4'],[75,'3.5'],[70,'3'],[65,'2.5'],[60,'2'],[55,'1.5'],[50,'1'],[0,'0']];
const GRADES=GRADE_CUT.map(x=>x[1]);
const GRADE_TXT={'4':'ดีเยี่ยม','3.5':'ดีมาก','3':'ดี','2.5':'ค่อนข้างดี','2':'น่าพอใจ','1.5':'พอใช้','1':'ผ่านเกณฑ์ขั้นต่ำ','0':'ต่ำกว่าเกณฑ์'};
const SPECIALS=['ร','มส','มก','ผ','มผ'];
const SP_TXT={'ร':'รอการตัดสิน / ยังตัดสินผลการเรียนไม่ได้','มส':'ไม่มีสิทธิ์เข้ารับการวัดผลปลายภาค (เวลาเรียนไม่ถึงเกณฑ์)',
  'มก':'ไม่ได้รับการประเมิน (ขาดการประเมิน)','ผ':'ผ่าน (กิจกรรมพัฒนาผู้เรียน)','มผ':'ไม่ผ่าน (กิจกรรมพัฒนาผู้เรียน)'};
const LV_TXT=['ไม่ผ่าน','ผ่าน','ดี','ดีเยี่ยม'];
const ROLE_TXT={admin:'ผู้ดูแลระบบ',academic:'วิชาการ',teacher:'ครูผู้สอน',viewer:'ผู้ดูอย่างเดียว'};
const RD_DEF=[{n:'การอ่าน',m:10},{n:'การคิดวิเคราะห์',m:10},{n:'การเขียน',m:10}];
const CH_DEF=[{n:'รักชาติ ศาสน์ กษัตริย์',m:3},{n:'ซื่อสัตย์สุจริต',m:3},{n:'มีวินัย',m:3},{n:'ใฝ่เรียนรู้',m:3},
  {n:'อยู่อย่างพอเพียง',m:3},{n:'มุ่งมั่นในการทำงาน',m:3},{n:'รักความเป็นไทย',m:3},{n:'มีจิตสาธารณะ',m:3}];
const AC_DEF=[{n:'กิจกรรมแนะแนว',m:10},{n:'ลูกเสือ/เนตรนารี/ยุวกาชาด',m:10},{n:'ชุมนุม',m:10},{n:'กิจกรรมเพื่อสังคมและสาธารณประโยชน์',m:10}];
const ATT_W_DEF={'ม':1,'ล':0,'ป':0,'ข':0};
const FONTS=[{n:'TH Sarabun New',f:"'TH Sarabun New','TH SarabunPSK','Sarabun',sans-serif"},{n:'TH SarabunPSK',f:"'TH SarabunPSK','TH Sarabun New','Sarabun',sans-serif"},
  {n:'Sarabun (Google Fonts)',f:"'Sarabun','TH Sarabun New',sans-serif"},{n:'Angsana New',f:"'Angsana New','AngsanaUPC',serif"},
  {n:'Cordia New',f:"'Cordia New','CordiaUPC',sans-serif"},{n:'Leelawadee UI',f:"'Leelawadee UI','Leelawadee',Tahoma,sans-serif"},{n:'Tahoma',f:"Tahoma,sans-serif"}];
const MON_S=['ม.ค.','ก.พ.','มี.ค.','เม.ย.','พ.ค.','มิ.ย.','ก.ค.','ส.ค.','ก.ย.','ต.ค.','พ.ย.','ธ.ค.'];
const MON_L=['มกราคม','กุมภาพันธ์','มีนาคม','เมษายน','พฤษภาคม','มิถุนายน','กรกฎาคม','สิงหาคม','กันยายน','ตุลาคม','พฤศจิกายน','ธันวาคม'];
const DOW=['อา','จ','อ','พ','พฤ','ศ','ส'];

/* ---------- 2) ยูทิลิตี้ ---------- */
const $=(s,r=document)=>{const e=r.getElementById?r.getElementById(s):document.getElementById(s);return e??[...r.querySelectorAll(s)];};
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const uid=(p='u')=>p+Date.now().toString(36)+Math.random().toString(36).slice(2,8);
function num(v){if(v===''||v==null)return null;if(typeof v==='number')return isFinite(v)?v:null;
  const s=String(v).trim().replace(/,/g,'');if(!s||!/^[-+]?(\d+\.?\d*|\.\d+)(e[-+]?\d+)?$/i.test(s))return null;const n=parseFloat(s);return isFinite(n)?n:null;}
const n0=v=>num(v)??0;
const r2=n=>Math.round((+n+Number.EPSILON)*100)/100;
function fmt(n,d=2){if(n==null||n==='')return '';const x=+n;if(!isFinite(x))return String(n);
  return Number.isInteger(x)?String(x):x.toFixed(d).replace(/\.?0+$/,'');}
const pad=n=>String(n).padStart(2,'0');
const clamp=(v,a,b)=>Math.min(b,Math.max(a,v));
const isoOf=d=>`${d.getFullYear()}-${pad(d.getMonth()+1)}-${pad(d.getDate())}`;
const todayISO=()=>isoOf(new Date());
function parseISO(s){const m=/^(\d{4})-(\d{2})-(\d{2})$/.exec(String(s||''));if(!m)return null;
  const d=new Date(+m[1],+m[2]-1,+m[3]);return d.getMonth()===+m[2]-1?d:null;}
function thD(iso,full){const d=parseISO(iso);if(!d)return iso||'';const y=d.getFullYear()+543;
  return full?`${d.getDate()} ${MON_L[d.getMonth()]} ${y}`:`${d.getDate()} ${MON_S[d.getMonth()]} ${String(y).slice(-2)}`;}
function thDT(ts){if(!ts||typeof ts!=='number')return '';const d=new Date(ts);
  return `${d.getDate()} ${MON_S[d.getMonth()]} ${String(d.getFullYear()+543).slice(-2)} ${pad(d.getHours())}:${pad(d.getMinutes())} น.`;}
function debounce(fn,ms){let t;const f=function(...a){clearTimeout(t);t=setTimeout(()=>fn.apply(this,a),ms);};f.cancel=()=>clearTimeout(t);return f;}
function lsGet(k,def){try{const v=localStorage.getItem(k);return v==null?def:JSON.parse(v);}catch(e){return def;}}
function lsSet(k,v){try{localStorage.setItem(k,JSON.stringify(v));return true;}catch(e){console.warn('บันทึกไม่สำเร็จ',k,e);return false;}}
const safeName=s=>String(s||'file').replace(/[\\/:*?"<>|\u0000-\u001F]+/g,'_').replace(/\s+/g,'_').slice(0,120)||'file';
function toArr(x){if(Array.isArray(x))return x;if(x&&typeof x==='object')return Object.keys(x).sort((a,b)=>a-b).map(k=>x[k]);return[];}
const objOf=x=>x&&typeof x==='object'&&!Array.isArray(x)?x:{};
function downloadBlob(blob,name){const url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download=name;
  document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),4000);}

/* ---------- 3) Toast · Modal ---------- */
function toast(msg,type='',ms=2600){const box=$('toast');if(!box)return;const d=document.createElement('div');if(type)d.className=type;d.textContent=msg;
  box.appendChild(d);while(box.children.length>4)box.firstElementChild.remove();
  setTimeout(()=>{d.style.transition='opacity .3s';d.style.opacity='0';setTimeout(()=>d.remove(),320);},ms);}
let M_GEN=0,M_BUSY=false;
function mOpen(title,html,btns=[{t:'ปิด'}],opt={}){const gen=++M_GEN;$('mTitle').textContent=title;$('mBody').innerHTML=html;
  const f=$('mFoot');f.innerHTML='';
  btns.forEach(b=>{const e=document.createElement('button');e.type='button';e.className='mBtn '+(b.cls||'sec');e.textContent=b.t;
    e.onclick=async()=>{if(M_BUSY)return;if(!b.fn){mClose();return;}M_BUSY=true;e.disabled=true;let r;
      try{r=await b.fn();}catch(x){console.error(x);toast('เกิดข้อผิดพลาด: '+(x&&x.message||x),'er',5000);r=false;}
      finally{M_BUSY=false;e.disabled=false;}
      if(!b.keep&&r!==false&&M_GEN===gen)mClose();};
    f.appendChild(e);});
  f.style.display=btns.length?'flex':'none';document.querySelector('#mov .mBox').style.maxWidth=opt.wide?'920px':'';
  $('mov').classList.add('on');
  setTimeout(()=>{if(M_GEN!==gen)return;const i=$('mBody').querySelector('input:not([type=checkbox]):not([readonly]),select,textarea');(i||f.lastElementChild)&&(i||f.lastElementChild).focus();},60);}
function mClose(){M_GEN++;$('mov').classList.remove('on');}
function mConfirm(title,html,okTxt,fn,danger){mOpen(title,`<p style="margin:0">${html}</p>`,[{t:'ยกเลิก'},{t:okTxt||'ยืนยัน',cls:danger?'dan':'pri',fn:()=>{fn&&fn();}}]);}
function mTypeConfirm(title,html,word,fn){
  mOpen(title,`<div class="alert" style="margin-top:0">${html}</div><div class="mFg"><label>พิมพ์คำว่า <b style="color:var(--rd)">${esc(word)}</b> เพื่อยืนยัน</label><input class="mIn" id="mTyIn" autocomplete="off" spellcheck="false"></div>`,
    [{t:'ยกเลิก'},{t:'ยืนยัน',cls:'dan',fn:()=>{if($('mTyIn').value.trim()!==word){toast(`กรุณาพิมพ์ “${word}” ให้ถูกต้อง`,'er');$('mTyIn').focus();return false;}fn&&fn();}}]);}

/* ---------- 4) โครงสร้างข้อมูล ---------- */
let DB=null;
const defTasks=()=>Array.from({length:7},(_,i)=>({n:'งานที่ '+(i+1),m:10}));
const cpItems=a=>a.map(x=>({n:x.n,m:x.m}));
function defCfg(){return{school:'',tambon:'',amphoe:'',province:'',office:'',logo:'',logoH:28,
  cvFont:0,cvSize:16,cvLine:1.6,cvTSize:20,cvTbSize:11,cvTag:'ปพ.5',cvTitle:'แบบบันทึกผลการพัฒนาคุณภาพผู้เรียน',
  cvHpw:'',cvHpt:'',cvAdv1:'',cvAdv2:'',cvTeaName:'',cvHead:'',cvMeas:'',cvAcad:'',cvDir:'',cvSgTop:10,cvSgLn:72,cvSgShift:12,
  pretty:true,sumTb:true,cover:false,lvCut:[80,65,50],
  rp:{tag:'ปพ.6',tagR:'',title:'แบบรายงานผลการพัฒนาคุณภาพผู้เรียนรายบุคคล',logo:true,no:true,word:true},
  ay:{year:'',term:'1',open:'',close:'',ann:''}};}
function newDB(){return{ver:VER,cfg:defCfg(),rooms:[],prof:{},locks:{system:null},lockReq:[],cur:{room:null,sheet:null}};}
const newRoom=(lv,rm)=>({id:uid('r'),lv,rm:String(rm),sheets:[]});
function newSheet(f){const ay=(DB&&DB.cfg&&DB.cfg.ay)||{};
  return{id:uid('s'),code:'',name:'',grp:GROUPS[0].n,type:'พื้นฐาน',credit:1,tea:'',term:ay.term&&ay.term!=='0'?ay.term:'1',year:ay.year||'',
    yearMode:false,wf:70,mid:10,fin:20,t1:{wf:35,mid:5,fin:10},t2:{wf:35,mid:5,fin:10},tasks:defTasks(),tasks2:defTasks(),attMin:80,
    stu:[],sc:{},fix:{},att:{ses:[],rec:{},w:{...ATT_W_DEF},hr:1,auto:true},
    rd:{items:cpItems(RD_DEF),sc:{},q:{}},ch:{items:cpItems(CH_DEF),sc:{},q:{}},
    ac:{items:cpItems(AC_DEF),sc:{},man:{},pass:50,att:80,auto:true},lock:null,...(f||{})};}
/* นักเรียน: ไม่มีเลขประจำตัว = เก็บเป็นค่าว่าง ไม่รันเลขให้ */
const normStu=s=>{s=s||{};return{uid:s.uid||uid('n'),id:String(s.id??'').trim(),name:String(s.name??'').trim()};};
function normItems(a,def){const L=toArr(a).filter(x=>x&&typeof x==='object').map(x=>({n:String(x.n??'').trim()||'หัวข้อ',m:num(x.m)??10}));
  return L.length?L:cpItems(def);}
function normScMap(m){const o={};Object.entries(objOf(m)).forEach(([u,r])=>{if(!r||typeof r!=='object')return;const x={...r};
  ['t','t2'].forEach(k=>{if(x[k]!=null)x[k]=toArr(x[k]);});o[u]=x;});return o;}
const normArrMap=m=>{const o={};Object.entries(objOf(m)).forEach(([u,a])=>o[u]=toArr(a));return o;};
function normSheet(s){s=objOf(s);const d=newSheet();const o={...d,...s};
  o.id=s.id||uid('s');o.code=String(o.code||'').trim();o.name=String(o.name||'').trim();o.credit=num(o.credit)??1;o.attMin=num(o.attMin)??80;
  o.yearMode=!!o.yearMode;o.t1={...d.t1,...objOf(s.t1)};o.t2={...d.t2,...objOf(s.t2)};
  o.tasks=normItems(s.tasks,defTasks());o.tasks2=normItems(s.tasks2,o.tasks);
  o.stu=toArr(s.stu).filter(Boolean).map(normStu);o.sc=normScMap(s.sc);o.fix=normArrMap(s.fix);
  const at=objOf(s.att);o.att={...d.att,...at,w:{...ATT_W_DEF,...objOf(at.w)},
    ses:toArr(at.ses).filter(x=>x&&/^\d{4}-\d\d-\d\d$/.test(x.d)).map(x=>({d:x.d,h:num(x.h)??1})).sort((a,b)=>a.d.localeCompare(b.d)),rec:objOf(at.rec)};
  ['rd','ch'].forEach(k=>{const X=objOf(s[k]);o[k]={items:normItems(X.items,k==='rd'?RD_DEF:CH_DEF),sc:normArrMap(X.sc),q:objOf(X.q)};});
  const ac=objOf(s.ac);o.ac={...d.ac,...ac,items:normItems(ac.items,AC_DEF),sc:normArrMap(ac.sc),man:objOf(ac.man)};
  o.lock=s.lock&&typeof s.lock==='object'?s.lock:null;return o;}
function normalizeDB(o){o=objOf(o);const d=newDB(),c=objOf(o.cfg);
  const cfg={...d.cfg,...c,rp:{...d.cfg.rp,...objOf(c.rp)},ay:{...d.cfg.ay,...objOf(c.ay)}};
  if(!Array.isArray(cfg.lvCut)||cfg.lvCut.length!==3)cfg.lvCut=[80,65,50];
  const rooms=toArr(o.rooms).filter(Boolean).map(r=>({id:r.id||uid('r'),lv:r.lv||'ป.1',rm:String(r.rm??'1'),sheets:toArr(r.sheets).filter(Boolean).map(normSheet)}));
  const cur=objOf(o.cur);
  return{ver:VER,cfg,rooms,prof:objOf(o.prof),locks:{system:(objOf(o.locks).system)||null},lockReq:toArr(o.lockReq).filter(Boolean),cur:{room:cur.room||null,sheet:cur.sheet||null}};}

/* ---------- 5) ห้อง · รายวิชา · ป้ายชื่อ ---------- */
const curRoom=()=>DB&&DB.rooms&&DB.cur?DB.rooms.find(r=>r.id===DB.cur.room)||null:null;
const curSheet=()=>{const r=curRoom();return r&&DB&&DB.cur?(r.sheets.find(s=>s.id===DB.cur.sheet)||null):null;};
const allSheets=()=>DB&&DB.rooms?DB.rooms.flatMap(room=>room.sheets.map(sheet=>({room,sheet}))):[];
function findSheet(id){if(!id||!DB||!DB.rooms)return null;for(const room of DB.rooms){const sheet=room.sheets.find(s=>s.id===id);if(sheet)return{room,sheet};}return null;}
function fixCur(){const r=DB.rooms.find(x=>x.id===DB.cur.room)||DB.rooms[0]||null;DB.cur.room=r?r.id:null;
  DB.cur.sheet=r?((r.sheets.find(s=>s.id===DB.cur.sheet)||r.sheets[0]||{}).id||null):null;}
function selRoom(id){DB.cur.room=id;DB.cur.sheet=null;fixCur();save();if(typeof renderAll==='function')renderAll();}
function selSheet(id){const f=findSheet(id);if(!f)return;DB.cur={room:f.room.id,sheet:id};save();if(typeof renderAll==='function')renderAll();}
function roomLabel(r){if(!r)return '—';if(DB&&DB.cfg.pretty===false)return(r.lv.startsWith('ป')?'ประถมศึกษาปีที่ ':'มัธยมศึกษาปีที่ ')+r.lv.slice(2)+'/'+r.rm;return `${r.lv}/${r.rm}`;}
const sheetLabel=s=>s?`${s.code||'—'} ${s.name||''}`.trim():'—';
function schoolName(){const n=String((DB&&DB.cfg.school)||'').trim().replace(/^โรงเรียน\s*/,'');return n?'โรงเรียน'+n:'';}
function schP(){return schoolName()?esc(schoolName()):'โรงเรียน ..............................';}
function genCode(){const lv=$('nvLv')?$('nvLv').value:'ป.1',g=GROUPS.find(x=>x.n===($('svGrp')?$('svGrp').value:''))||GROUPS[0];
  const n=+lv.slice(2)||1,stage=lv.startsWith('ป')?1:n<=3?2:3,yr=lv.startsWith('ป')||n<=3?n:n-3,tp=$('svType')&&$('svType').value==='เพิ่มเติม'?2:1;
  const pre=`${g.c}${stage}${yr}${tp}`,used=new Set(allSheets().map(x=>x.sheet.code));let i=1;while(used.has(pre+pad(i))&&i<99)i++;return pre+pad(i);}

/* ---------- 6) คำนวณคะแนน · เกรด · เวลาเรียน · ประเมิน ---------- */
const sumM=a=>r2((a||[]).reduce((s,t)=>s+n0(t.m),0));
function gradeOf(t){t=r2(t);for(const[c,g]of GRADE_CUT)if(t>=c)return g;return '0';}
function gCls(g){if(!g)return '';if(SPECIALS.includes(g))return 'g-sp';return GRADES.includes(g)?'g-'+g.replace('.',''):'';}
function fullOf(sh){if(sh.yearMode){const t1=n0(sh.t1.wf)+n0(sh.t1.mid)+n0(sh.t1.fin),t2=n0(sh.t2.wf)+n0(sh.t2.mid)+n0(sh.t2.fin);return{t1,t2,all:r2(t1+t2)};}
  const all=r2(n0(sh.wf)+n0(sh.mid)+n0(sh.fin));return{t1:all,t2:0,all};}
function hasAny(r){if(!r)return false;return['t','t2'].some(k=>toArr(r[k]).some(v=>num(v)!=null))||['mid','fin','mid2','fin2'].some(k=>num(r[k])!=null);}
function calcPart(tasks,arr,w,mid,fin){arr=toArr(arr);let raw=0;const blank=[];
  tasks.forEach((t,i)=>{const v=num(arr[i]);if(v==null)blank.push(i);else raw+=v;});
  const max=sumM(tasks),work=max>0?r2(raw/max*n0(w.wf)):0,mi=num(mid),fi=num(fin);return{raw:r2(raw),work,mid:mi,fin:fi,tot:r2(work+n0(mi)+n0(fi)),blank};}
function attPct(sh,u){const r=(sh.sc||{})[u]||{},S=(sh.att&&sh.att.ses)||[];if(!S.length)return num(r.att);
  const rec=(sh.att.rec||{})[u]||{},W={...ATT_W_DEF,...(sh.att.w||{})};let got=0,tot=0;
  S.forEach(x=>{const v=rec[x.d];if(!v)return;const h=num(x.h)??1;tot+=h;got+=h*n0(W[v]);});
  return tot?r2(got/tot*100):num(r.att);}
function calcStu(sh,u){const r=(sh.sc||{})[u]||{},has=hasAny(r);let a,b=null;
  if(sh.yearMode){a=calcPart(sh.tasks,r.t,sh.t1,r.mid,r.fin);b=calcPart(sh.tasks2,r.t2,sh.t2,r.mid2,r.fin2);}
  else a=calcPart(sh.tasks,r.t,sh,r.mid,r.fin);
  const total=has?r2(a.tot+(b?b.tot:0)):null,sp=r.sp||'',att=attPct(sh,u);
  return{has,a,b,total,sp,grade:sp||(has?gradeOf(total):''),att,attLow:att!=null&&att<n0(sh.attMin)};}
function assessCalc(sh,kind,u){const X=sh[kind],arr=toArr((X.sc||{})[u]),max=sumM(X.items);let s=0,k=0;
  X.items.forEach((t,i)=>{const v=num(arr[i]);if(v!=null){s+=v;k++;}});
  if(!k||!max)return{score:null,max,lv:null,txt:''};const score=r2(s),p=score/max*100,c=(DB&&DB.cfg.lvCut)||[80,65,50];
  const lv=p>=c[0]?3:p>=c[1]?2:p>=c[2]?1:0;return{score,max,lv,txt:LV_TXT[lv]};}
function acCalc(sh,u){const X=sh.ac,arr=toArr((X.sc||{})[u]),max=sumM(X.items),m=(X.man||{})[u];let s=0,k=0;
  X.items.forEach((t,i)=>{const v=num(arr[i]);if(v!=null){s+=v;k++;}});const score=k?r2(s):null;let pass=null;
  if(m===1||m===0)pass=m;else if(X.auto!==false&&score!=null&&max)pass=score/max*100>=n0(X.pass)?1:0;
  return{score,max,pass,txt:pass==null?'':pass?'ผ่าน':'ไม่ผ่าน'};}

/* ---------- 7) บันทึก · Undo/Redo · แก้ไขแบบปลอดภัย ---------- */
let SAVE_T=null,STORE_WARN=0;
function persist(){SAVE_T=null;if(!DB)return;if(!lsSet(K.DB,DB)&&Date.now()-STORE_WARN>30000){STORE_WARN=Date.now();
  toast('⚠️ พื้นที่เก็บข้อมูลในเบราว์เซอร์เต็ม — บันทึกไม่สำเร็จ · ลบโลโก้ขนาดใหญ่ หรือล้างประวัติเวอร์ชัน แล้วสำรองไฟล์ .json ทันที','er',8000);}}
function save(){clearTimeout(SAVE_T);SAVE_T=setTimeout(persist,250);if(typeof fbQueue==='function')fbQueue();}
function saveNow(){clearTimeout(SAVE_T);persist();if(typeof fbQueue==='function')fbQueue();}
const UNDO={u:[],r:[],max:40};
const snapStr=()=>JSON.stringify(DB);
function snap(label){UNDO.u.push({s:snapStr(),l:label||'แก้ไข'});if(UNDO.u.length>UNDO.max)UNDO.u.shift();UNDO.r=[];uxUpdate();}
function undoClear(){UNDO.u=[];UNDO.r=[];uxUpdate();}
/* ย้อนข้อมูล แต่คงสถานะล็อกปัจจุบันไว้เสมอ (Undo ไม่ปลดล็อก) */
function _restore(str){const o=normalizeDB(typeof str==='string'?JSON.parse(str):str),L={};
  allSheets().forEach(({sheet})=>L[sheet.id]=sheet.lock||null);o.rooms.forEach(r=>r.sheets.forEach(s=>{s.lock=L[s.id]||null;}));
  o.locks={system:DB.locks.system||null};o.lockReq=DB.lockReq||[];o.cur={...DB.cur};DB=o;fixCur();}
function uxUpdate(){const u=$('btnUndo'),r=$('btnRedo'),i=$('uxInfo');if(!u)return;u.disabled=!UNDO.u.length;r.disabled=!UNDO.r.length;
  if(i)i.textContent=UNDO.u.length?`ล่าสุด: ${UNDO.u[UNDO.u.length-1].l} · ย้อนได้ ${UNDO.u.length} ขั้น`:'ยังไม่มีการแก้ไข';}
function doUndo(){if(!UNDO.u.length)return;const e=UNDO.u.pop();UNDO.r.push({s:snapStr(),l:e.l});_restore(e.s);saveNow();
  A({type:'data',src:'undo',field:'ยกเลิก (Undo): '+e.l});if(typeof renderAll==='function')renderAll();uxUpdate();toast('↶ ยกเลิก: '+e.l);}
function doRedo(){if(!UNDO.r.length)return;const e=UNDO.r.pop();UNDO.u.push({s:snapStr(),l:e.l});_restore(e.s);saveNow();
  A({type:'data',src:'undo',field:'ทำซ้ำ (Redo): '+e.l});if(typeof renderAll==='function')renderAll();uxUpdate();toast('↷ ทำซ้ำ: '+e.l);}
function A(e){if(typeof auditAdd==='function')auditAdd(e||{});}
function guard(sh){if(typeof canEditSheet==='function'&&!canEditSheet(sh)){toast(typeof lockMsg==='function'?lockMsg(sh):'แก้ไขไม่ได้','er',3600);return false;}return true;}
function edit(label,fn,opt={}){if(!opt.noGuard&&!guard(opt.sheet))return false;snap(label);
  try{fn();}catch(e){console.error(e);const x=UNDO.u.pop();if(x)_restore(x.s);uxUpdate();toast('⚠️ แก้ไขไม่สำเร็จ: '+e.message,'er',5000);return false;}
  save();if(typeof renderAll==='function')renderAll();return true;}

/* ---------- 8) 📅 ปฏิทิน ---------- */
const DPC={
  at:{txt:'atOneTxt',val:'atOne',pop:'dpPop_at',past:true,
    has:()=>new Set(((curSheet()||{}).att||{ses:[]}).ses.map(s=>s.d)),
    ok:()=>{const s=curSheet();if(!s){toast('ยังไม่ได้เลือกรายวิชา','wn');return false;}return guard(s);},
    pick:iso=>{if(iso&&typeof addOneSession==='function')addOneSession(iso);}},
  due:{txt:'rmDueTxt',val:'rmDue',pop:'dpPop_due',past:false,has:null,ok:()=>true,pick:()=>{}}};
let DP=null;
function dpSet(k,iso){const c=DPC[k];if(!c||!$(c.val))return;$(c.val).value=iso||'';$(c.txt).value=iso?thD(iso,true):'';}
function dpClose(){DP=null;$('.dpPop.on').forEach(p=>{p.classList.remove('on');p.innerHTML='';});}
function dpOpen(k){const c=DPC[k];if(!c)return;if(DP&&DP.k===k){dpClose();return;}dpClose();if(c.ok&&!c.ok())return;
  const d=parseISO($(c.val).value)||new Date();DP={k,y:d.getFullYear(),m:d.getMonth(),mode:'d'};
  const pop=$(c.pop);pop.classList.remove('rt','up');pop.classList.add('on');dpRender();
  const b=pop.getBoundingClientRect();pop.classList.toggle('rt',b.right>window.innerWidth-8);pop.classList.toggle('up',b.bottom>window.innerHeight-8&&b.top>b.height+40);}
function dpRender(){if(!DP)return;const c=DPC[DP.k],pop=$(c.pop),sel=$(c.val).value,today=todayISO(),has=c.has?c.has():null;
  let h=`<div class="dpTop"><button type="button" class="dpNav nolk" data-dp="prev" aria-label="ก่อนหน้า">◀</button><div class="dpTtl" data-dp="mode" title="เลือกเดือน/ปี">${DP.mode==='d'?MON_L[DP.m]+' '+(DP.y+543):'พ.ศ. '+(DP.y+543)}</div><button type="button" class="dpNav nolk" data-dp="next" aria-label="ถัดไป">▶</button></div>`;
  if(DP.mode==='m')h+='<div class="dpMG">'+MON_S.map((m,i)=>`<span data-dpm="${i}" class="${i===DP.m?'sel':''}">${m}</span>`).join('')+'</div>';
  else{const first=new Date(DP.y,DP.m,1).getDay(),days=new Date(DP.y,DP.m+1,0).getDate(),cells=[];
    for(let i=0;i<first;i++)cells.push('<td><span class="emp"></span></td>');
    for(let d=1;d<=days;d++){const iso=`${DP.y}-${pad(DP.m+1)}-${pad(d)}`,dw=(first+d-1)%7,cl=[],dis=!c.past&&iso<today,hv=has&&has.has(iso);
      if(dw===0||dw===6)cl.push('wk');if(iso===today)cl.push('tdy');if(hv)cl.push('has');if(iso===sel)cl.push('sel');if(dis)cl.push('mut');
      cells.push(`<td><span class="${cl.join(' ')}"${dis?'':` data-dpd="${iso}"`} title="${thD(iso,true)}${hv?' · มีคาบแล้ว':''}">${d}</span></td>`);}
    while(cells.length%7)cells.push('<td><span class="emp"></span></td>');
    h+='<table class="dpG"><thead><tr>'+DOW.map(x=>`<th>${x}</th>`).join('')+'</tr></thead><tbody>';
    for(let i=0;i<cells.length;i+=7)h+='<tr>'+cells.slice(i,i+7).join('')+'</tr>';h+='</tbody></table>';}
  h+='<div class="dpFt"><button type="button" class="nolk" data-dp="today">วันนี้</button><button type="button" class="nolk" data-dp="clear">ล้าง</button><button type="button" class="nolk" data-dp="close">ปิด</button></div>';
  pop.innerHTML=h;}
function dpClick(e){const t=e.target.closest('[data-dp],[data-dpd],[data-dpm]');if(!t||!DP)return;e.preventDefault();e.stopPropagation();
  const k=DP.k,c=DPC[k],fin=iso=>{dpSet(k,iso);dpClose();c.pick(iso);};
  if(t.dataset.dpd){fin(t.dataset.dpd);return;}
  if(t.dataset.dpm!=null){DP.m=+t.dataset.dpm;DP.mode='d';dpRender();return;}
  const a=t.dataset.dp;
  if(a==='prev'||a==='next'){const s=a==='prev'?-1:1;if(DP.mode==='m')DP.y+=s;else{DP.m+=s;if(DP.m<0){DP.m=11;DP.y--;}if(DP.m>11){DP.m=0;DP.y++;}}dpRender();}
  else if(a==='mode'){DP.mode=DP.mode==='d'?'m':'d';dpRender();}
  else if(a==='today')fin(todayISO());else if(a==='clear')fin('');else if(a==='close')dpClose();}

/* ---------- 9) พิมพ์ ---------- */
function doPrint(html,opt={}){const p=$('print');if(p.parentElement!==document.body)document.body.appendChild(p);p.innerHTML=html;
  $('pageStyle').textContent=`@page{size:A4 ${opt.land?'landscape':'portrait'};margin:${opt.margin||'12mm'}}`;
  const imgs=[...p.querySelectorAll('img')].filter(i=>!i.complete);
  Promise.all(imgs.map(i=>new Promise(r=>{i.onload=i.onerror=r;}))).then(()=>setTimeout(()=>window.print(),80));}
window.addEventListener('afterprint',()=>{$('print').innerHTML='';$('pageStyle').textContent='';});

/* ---------- 10) CSV · Excel (.xlsx) ทำงานออฟไลน์ ---------- */
function csvText(rows){return '\uFEFF'+rows.map(r=>(r||[]).map(v=>{const s=String(v??'');return /[",\r\n]/.test(s)?'"'+s.replace(/"/g,'""')+'"':s;}).join(',')).join('\r\n');}
function exportCSVRows(name,rows){downloadBlob(new Blob([csvText(rows)],{type:'text/csv;charset=utf-8'}),safeName(name)+'.csv');}
function parseCSV(t){t=String(t).replace(/^\uFEFF/,'');const f0=t.split(/\r?\n/)[0]||'',cnt=c=>(f0.split(c).length-1);
  const d=cnt('\t')>cnt(',')?'\t':cnt(';')>cnt(',')?';':',',rows=[];let row=[],f='',q=false;
  for(let i=0;i<t.length;i++){const c=t[i];
    if(q){if(c==='"'){if(t[i+1]==='"'){f+='"';i++;}else q=false;}else f+=c;}
    else if(c==='"')q=true;else if(c===d){row.push(f);f='';}
    else if(c==='\n'||c==='\r'){if(c==='\r'&&t[i+1]==='\n')i++;row.push(f);rows.push(row);row=[];f='';}else f+=c;}
  if(f!==''||row.length){row.push(f);rows.push(row);}return rows;}
const CRC_T=(()=>{const t=new Uint32Array(256);for(let n=0;n<256;n++){let c=n;for(let k=0;k<8;k++)c=c&1?0xEDB88320^(c>>>1):c>>>1;t[n]=c>>>0;}return t;})();
function crc32(b){let c=0xFFFFFFFF;for(let i=0;i<b.length;i++)c=CRC_T[(c^b[i])&0xFF]^(c>>>8);return(c^0xFFFFFFFF)>>>0;}
function zipStore(files,type){const enc=new TextEncoder(),parts=[],cds=[];let off=0;
  files.forEach(f=>{const nm=enc.encode(f.name),d=typeof f.data==='string'?enc.encode(f.data):f.data,crc=crc32(d);
    const lh=new DataView(new ArrayBuffer(30));lh.setUint32(0,0x04034b50,true);lh.setUint16(4,20,true);lh.setUint16(6,0x0800,true);lh.setUint16(12,0x21,true);
    lh.setUint32(14,crc,true);lh.setUint32(18,d.length,true);lh.setUint32(22,d.length,true);lh.setUint16(26,nm.length,true);parts.push(new Uint8Array(lh.buffer),nm,d);
    const ch=new DataView(new ArrayBuffer(46));ch.setUint32(0,0x02014b50,true);ch.setUint16(4,20,true);ch.setUint16(6,20,true);ch.setUint16(8,0x0800,true);ch.setUint16(14,0x21,true);
    ch.setUint32(16,crc,true);ch.setUint32(20,d.length,true);ch.setUint32(24,d.length,true);ch.setUint16(28,nm.length,true);ch.setUint32(42,off,true);
    cds.push(new Uint8Array(ch.buffer),nm);off+=30+nm.length+d.length;});
  const cs=cds.reduce((a,b)=>a+b.length,0),e=new DataView(new ArrayBuffer(22));e.setUint32(0,0x06054b50,true);e.setUint16(8,files.length,true);
  e.setUint16(10,files.length,true);e.setUint32(12,cs,true);e.setUint32(16,off,true);return new Blob([...parts,...cds,new Uint8Array(e.buffer)],{type});}
function colName(i){let s='';i++;while(i){const m=(i-1)%26;s=String.fromCharCode(65+m)+s;i=Math.floor((i-1)/26);}return s;}
function colIdx(s){let n=0;for(const ch of s)n=n*26+(ch.charCodeAt(0)-64);return n-1;}
const xe=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c])).replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g,'');
function sheetXml(rows){const w=[];rows.forEach(r=>(r||[]).forEach((v,j)=>{w[j]=Math.max(w[j]||6,Math.min(60,String(v??'').length+2));}));
  const cols=w.length?'<cols>'+w.map((x,j)=>`<col min="${j+1}" max="${j+1}" width="${r2(x*1.2)}" customWidth="1"/>`).join('')+'</cols>':'';
  const body=rows.map((r,i)=>`<row r="${i+1}">`+(r||[]).map((v,j)=>{if(v===''||v==null)return '';const ref=colName(j)+(i+1),st=i===0?' s="1"':'';
    if(typeof v==='number'&&isFinite(v))return `<c r="${ref}"${st}><v>${v}</v></c>`;
    return `<c r="${ref}" t="inlineStr"${st}><is><t xml:space="preserve">${xe(v)}</t></is></c>`;}).join('')+'</row>').join('');
  return '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main">'
    +'<sheetViews><sheetView workbookViewId="0"><pane ySplit="1" topLeftCell="A2" activePane="bottomLeft" state="frozen"/></sheetView></sheetViews>'+cols+'<sheetData>'+body+'</sheetData></worksheet>';}
function makeXlsx(sheets){const used=new Set(),S=(sheets&&sheets.length?sheets:[{name:'Sheet1',rows:[]}]).map((s,i)=>{
    let n=String(s.name||'Sheet'+(i+1)).replace(/[\[\]:*?\/\\]/g,'_').slice(0,31)||'Sheet'+(i+1),b=n,k=2;while(used.has(n)){n=(b.slice(0,28)+'_'+k++);}used.add(n);return{name:n,rows:s.rows||[]};});
  const NS='http://schemas.openxmlformats.org/',files=[
    {name:'[Content_Types].xml',data:`<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Types xmlns="${NS}package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/><Override PartName="/xl/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"/>${S.map((s,i)=>`<Override PartName="/xl/worksheets/sheet${i+1}.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>`).join('')}</Types>`},
    {name:'_rels/.rels',data:`<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="${NS}package/2006/relationships"><Relationship Id="rId1" Type="${NS}officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/></Relationships>`},
    {name:'xl/workbook.xml',data:`<?xml version="1.0" encoding="UTF-8" standalone="yes"?><workbook xmlns="${NS}spreadsheetml/2006/main" xmlns:r="${NS}officeDocument/2006/relationships"><sheets>${S.map((s,i)=>`<sheet name="${xe(s.name)}" sheetId="${i+1}" r:id="rId${i+1}"/>`).join('')}</sheets></workbook>`},
    {name:'xl/_rels/workbook.xml.rels',data:`<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="${NS}package/2006/relationships">${S.map((s,i)=>`<Relationship Id="rId${i+1}" Type="${NS}officeDocument/2006/relationships/worksheet" Target="worksheets/sheet${i+1}.xml"/>`).join('')}<Relationship Id="rId${S.length+1}" Type="${NS}officeDocument/2006/relationships/styles" Target="styles.xml"/></Relationships>`},
    {name:'xl/styles.xml',data:`<?xml version="1.0" encoding="UTF-8" standalone="yes"?><styleSheet xmlns="${NS}spreadsheetml/2006/main"><fonts count="2"><font><sz val="12"/><name val="Tahoma"/></font><font><b/><sz val="12"/><name val="Tahoma"/></font></fonts><fills count="2"><fill><patternFill patternType="none"/></fill><fill><patternFill patternType="gray125"/></fill></fills><borders count="1"><border><left/><right/><top/><bottom/><diagonal/></border></borders><cellStyleXfs count="1"><xf numFmtId="0" fontId="0" fillId="0" borderId="0"/></cellStyleXfs><cellXfs count="2"><xf numFmtId="0" fontId="0" fillId="0" borderId="0" xfId="0"/><xf numFmtId="0" fontId="1" fillId="0" borderId="0" xfId="0" applyFont="1"/></cellXfs></styleSheet>`}]
    .concat(S.map((s,i)=>({name:`xl/worksheets/sheet${i+1}.xml`,data:sheetXml(s.rows)})));
  return zipStore(files,'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');}
function exportXlsx(name,sheets){downloadBlob(makeXlsx(sheets),safeName(name)+'.xlsx');}
async function readXlsx(file){const buf=new Uint8Array(await file.arrayBuffer()),dv=new DataView(buf.buffer),dec=new TextDecoder();
  if(buf.length<30||dv.getUint32(0,true)!==0x04034b50)throw new Error('ไฟล์นี้ไม่ใช่ .xlsx — ถ้าเป็น .xls รุ่นเก่า ให้เปิดใน Excel แล้วบันทึกเป็น .xlsx หรือ .csv');
  let e=-1;for(let i=buf.length-22;i>=Math.max(0,buf.length-65558);i--)if(dv.getUint32(i,true)===0x06054b50){e=i;break;}
  if(e<0)throw new Error('ไฟล์ .xlsx เสียหาย');
  const n=dv.getUint16(e+10,true),ent={};let p=dv.getUint32(e+16,true);
  for(let k=0;k<n;k++){const nl=dv.getUint16(p+28,true);ent[dec.decode(buf.subarray(p+46,p+46+nl))]={m:dv.getUint16(p+10,true),cs:dv.getUint32(p+20,true),lo:dv.getUint32(p+42,true)};
    p+=46+nl+dv.getUint16(p+30,true)+dv.getUint16(p+32,true);}
  const get=async nm=>{const f=ent[nm];if(!f)return null;const st=f.lo+30+dv.getUint16(f.lo+26,true)+dv.getUint16(f.lo+28,true),raw=buf.subarray(st,st+f.cs);
    if(f.m===0)return dec.decode(raw);if(f.m!==8)throw new Error('รูปแบบการบีบอัดของไฟล์ไม่รองรับ');
    if(typeof DecompressionStream==='undefined')throw new Error('เบราว์เซอร์นี้อ่าน .xlsx ไม่ได้ — อัปเดตเบราว์เซอร์ หรือบันทึกไฟล์เป็น .csv แล้วนำเข้าแทน');
    return await new Response(new Blob([raw]).stream().pipeThrough(new DecompressionStream('deflate-raw'))).text();};
  const X=t=>new DOMParser().parseFromString(t,'application/xml'),ss=[],sx=await get('xl/sharedStrings.xml');
  if(sx)[...X(sx).getElementsByTagName('si')].forEach(si=>ss.push([...si.getElementsByTagName('t')].map(t=>t.textContent).join('')));
  let path='xl/worksheets/sheet1.xml';
  try{const wb=X(await get('xl/workbook.xml')),s0=wb.getElementsByTagName('sheet')[0];
    const rid=s0&&(s0.getAttribute('r:id')||s0.getAttributeNS('http://schemas.openxmlformats.org/officeDocument/2006/relationships','id'));
    const rel=[...X(await get('xl/_rels/workbook.xml.rels')).getElementsByTagName('Relationship')].find(x=>x.getAttribute('Id')===rid);
    if(rel)path='xl/'+rel.getAttribute('Target').replace(/^\/?xl\//,'').replace(/^\//,'');}catch(x){}
  const ws=await get(path);if(!ws)throw new Error('ไม่พบแผ่นงานในไฟล์');const rows=[];
  [...X(ws).getElementsByTagName('row')].forEach((row,ri)=>{const arr=rows[(+row.getAttribute('r')||ri+1)-1]=[];let ci=0;
    [...row.getElementsByTagName('c')].forEach(c=>{const ref=c.getAttribute('r');if(ref)ci=colIdx(ref.replace(/\d+/g,''));
      const t=c.getAttribute('t'),v=c.getElementsByTagName('v')[0];
      arr[ci]=t==='s'?(ss[+(v&&v.textContent)]??''):t==='inlineStr'?[...c.getElementsByTagName('t')].map(x=>x.textContent).join(''):(v?v.textContent:'');ci++;});});
  for(let i=0;i<rows.length;i++)if(!rows[i])rows[i]=[];return rows;}

/* ---------- 11) นำทาง · คีย์ลัด ---------- */
function goTab(id){if(!$(id))return;dpClose();$('.nv').forEach(b=>b.classList.toggle('on',b.dataset.p===id));$('.pane').forEach(p=>p.classList.toggle('on',p.id===id));
  const u=lsGet(K.UI,{})||{};u.tab=id;lsSet(K.UI,u);if(typeof renderTab==='function')renderTab(id);
  const a=document.querySelector('.nv.on');if(a&&a.scrollIntoView)a.scrollIntoView({block:'nearest',inline:'nearest'});window.scrollTo({top:0,behavior:'smooth'});}
function navKey(e){const el=e.target;if(e.isComposing||!el||!/^(INPUT|SELECT)$/.test(el.tagName)||el.type==='checkbox'||el.type==='date')return;
  const tb=el.closest('tbody[data-nav]'),td=el.closest('td'),tr=el.closest('tr');if(!tb||!td||!tr)return;
  const ci=[...tr.children].indexOf(td),pick=c=>c&&c.querySelector('input:not([type=checkbox]):not([readonly]):not([disabled]),select:not([disabled])');
  const focus=t=>{if(!t)return false;t.focus();if(t.tagName==='INPUT'&&t.select)t.select();return true;};
  const vert=d=>{let r=d>0?tr.nextElementSibling:tr.previousElementSibling;while(r){if(focus(pick(r.children[ci])))return;r=d>0?r.nextElementSibling:r.previousElementSibling;}};
  const horz=d=>{for(let i=ci+d;i>=0&&i<tr.children.length;i+=d)if(focus(pick(tr.children[i])))return;};
  const k=e.key,isIn=el.tagName==='INPUT';
  if(k==='Enter'){e.preventDefault();vert(e.shiftKey?-1:1);}
  else if(isIn&&k==='ArrowDown'){e.preventDefault();vert(1);}
  else if(isIn&&k==='ArrowUp'){e.preventDefault();vert(-1);}
  else if(isIn&&k==='ArrowRight'&&el.selectionEnd===el.value.length){e.preventDefault();horz(1);}
  else if(isIn&&k==='ArrowLeft'&&el.selectionStart===0&&el.selectionEnd===0){e.preventDefault();horz(-1);}
  else if(isIn&&k==='ArrowLeft'&&el.selectionStart===0&&el.selectionEnd===el.value.length){e.preventDefault();horz(-1);}}
function hotKey(e){
  if(e.key==='Escape'){if(DP){dpClose();return;}if($('mov').classList.contains('on')){mClose();return;}}
  if(!(e.ctrlKey||e.metaKey))return;const k=(e.key||'').toLowerCase();if(k!=='z'&&k!=='y')return;
  if(!$('lgate').classList.contains('off')||!$('gate').classList.contains('off')||$('mov').classList.contains('on'))return;
  const t=e.target;if(t&&(t.tagName==='TEXTAREA'||t.isContentEditable||(t.tagName==='INPUT'&&!/checkbox|radio|button/.test(t.type))))return;
  e.preventDefault();if(k==='z'&&!e.shiftKey)doUndo();else doRedo();}

/* ---------- 12) คู่มือบทที่ 1–25 ---------- */
function manV7HTML(){const gt='<table><tr><th>คะแนนรวม</th><th>ระดับผลการเรียน</th><th>ความหมาย</th></tr>'+
  GRADE_CUT.map(([c,g],i)=>`<tr><td>${i?c+' – '+(GRADE_CUT[i-1][0]-1):'80 – 100'}</td><td><b>${g}</b></td><td>${GRADE_TXT[g]}</td></tr>`).join('')+'</table>';
  return `
<h3 class="g" id="m1">บทที่ 1 — ติดตั้งและเริ่มต้นใช้งาน</h3>
<ol class="step"><li>บันทึกไฟล์เป็น <code>grade-system-v1.html</code> (UTF-8) แล้วเปิดด้วย Google Chrome หรือ Microsoft Edge เวอร์ชันล่าสุด</li>
<li><b>เปิดครั้งแรก</b> จะพบหน้า <b>🎓 ตั้งค่าเริ่มต้นระบบ</b> → กรอกชื่อที่แสดง · ชื่อผู้ใช้ (ภาษาอังกฤษตัวเล็ก) · รหัสผ่านอย่างน้อย 6 ตัว → กด <b>✅ สร้างบัญชีและเริ่มใช้งาน</b> → ท่านเป็น<b>ผู้ดูแลระบบอัตโนมัติ</b></li>
<li>ครั้งถัดไปเข้าที่หน้า <b>🔑 เข้าใช้งานระบบ</b> (รายละเอียดบทที่ 29)</li>
<li>ลำดับงาน: 🎓 ตั้งปีการศึกษา → ⚙️ สร้างห้อง/รายวิชา → วางรายชื่อ → ✏️ กรอกคะแนน → ✅ ตรวจสอบ → 🖨 พิมพ์ → 🔒 ล็อกผล</li></ol>
<div class="note">ข้อมูลเก็บใน<b>เบราว์เซอร์ของเครื่องนี้</b> — เปิดด้วยเบราว์เซอร์อื่นหรือเครื่องอื่นจะไม่เห็นข้อมูล · อย่าใช้โหมดไม่ระบุตัวตน (Incognito) · สำรองไฟล์ .json เป็นประจำ · ใช้หลายเครื่องพร้อมกัน ดูบทที่ 18</div>

<h3 class="g" id="m2">บทที่ 2 — ปีการศึกษาและภาคเรียน</h3>
<p>แท็บ <b>🎓 ปีการศึกษา &amp; ประวัติ</b> → ใส่ปี พ.ศ. ภาคเรียน และวันสำคัญ → <b>📌 ใช้กับทุกรายวิชาในระบบ</b> · รายวิชาใหม่จะใช้ค่านี้อัตโนมัติ · ปรับรายวิชาเดียวได้ที่แท็บ ⚙️</p>

<h3 class="g" id="m3">บทที่ 3 — สร้างห้องเรียนและรายวิชา</h3>
<ol class="step"><li>แท็บ ⚙️ → เลือกระดับชั้น ห้อง กลุ่มสาระ ประเภท</li><li>กด <b>⚙️ สร้างรหัสอัตโนมัติ</b> หรือพิมพ์รหัสเอง → ใส่ชื่อรายวิชาและหน่วยกิต</li>
<li><b>🏫 สร้างห้องใหม่ + วิชานี้</b> (ห้องแรก) หรือ <b>➕ เพิ่มรายวิชาในห้องนี้</b> (วิชาถัดไป จะใช้รายชื่อนักเรียนจากวิชาแรกให้)</li>
<li>แก้ข้อมูลรายวิชาแล้วกด <b>💾 บันทึกข้อมูลรายวิชาที่เลือก</b> · <b>📋 คัดลอกโครงสร้างคะแนน</b> เพื่อใช้หัวข้อ/น้ำหนักเดียวกันทุกวิชา</li></ol>

<h3 class="g" id="m4">บทที่ 4 — โหมดตัดเกรดรายปี</h3>
<p>ติ๊ก <b>🎓 ตัดเกรดรายปี</b> ในการ์ด “📆 รูปแบบการตัดเกรด” → แต่ละภาครวม 50 คะแนน (เก็บ + กลางภาค + ปลายภาค) → ทั้งปี 100 · หัวข้อคะแนนเก็บแยกภาคได้ · ในแท็บ ✏️ สลับดู ภาค 1 / ภาค 2 / รวมทั้งปี · ล็อกเฉพาะภาค 1 ได้ (บทที่ 26)</p>

<h3 class="g" id="m5">บทที่ 5 — นำเข้ารายชื่อนักเรียน</h3>
<ol class="step"><li>คัดลอกคอลัมน์เลขประจำตัวจาก Excel วางในช่อง ① และคอลัมน์ชื่อวางในช่อง ② (บรรทัดต้องตรงกัน)</li>
<li><b>ไม่มีเลขประจำตัว</b> → เว้นบรรทัดในช่อง ① ว่างไว้ ระบบจะ<b>เว้นเลขประจำตัวว่าง ไม่รันเลขให้</b></li>
<li>กด <b>➕ เพิ่มต่อท้าย</b> หรือ <b>🔄 แทนที่ทั้งหมด</b> (คนที่เลขประจำตัวตรงกันจะคงคะแนนเดิม)</li>
<li>มีหลายวิชาในห้อง → <b>👥 คัดลอกรายชื่อไปทุกวิชา</b></li></ol>
<div class="tip">ถ้าวางเลขกับชื่อรวมกันในช่อง ② เช่น “3506 เด็กชาย…” กด <b>✂️ แยกเลขออกจากชื่อ</b> · นำเข้าจากไฟล์ .xlsx/.csv ได้ที่แท็บ ✏️ ปุ่ม 📂</div>

<h3 class="g" id="m6">บทที่ 6 — กรอกคะแนน</h3>
<p>แท็บ ✏️ → กรอกได้ทั้งเลขอารบิกและเลขไทย · กรอกเกินคะแนนเต็ม ช่องจะเป็นสีแดงและปรับเป็นคะแนนเต็มให้ · ใช้ตัวกรอง/เรียงลำดับเพื่อค้นหาเร็ว · เลือกผลพิเศษ (ร มส มก ผ มผ) ในคอลัมน์ท้าย</p>
${gt}
<p>⌨️ <span class="kbd">Enter</span>/<span class="kbd">↓</span> ลงแถว · <span class="kbd">Shift</span>+<span class="kbd">Enter</span>/<span class="kbd">↑</span> ขึ้นแถว · <span class="kbd">←</span> <span class="kbd">→</span> เลื่อนช่อง</p>

<h3 class="s" id="m7">บทที่ 7 — Undo / Redo</h3>
<p>ปุ่ม ↶ ↷ ที่แถบลอยด้านล่าง หรือ <span class="kbd">Ctrl</span>+<span class="kbd">Z</span> / <span class="kbd">Ctrl</span>+<span class="kbd">Y</span> (Mac: ⌘) เมื่อไม่ได้พิมพ์อยู่ในช่องกรอก · ย้อนได้ 40 ขั้น · ประวัติย้อนกลับถูกล้างเมื่อล็อกผลหรือออกจากระบบ · การย้อน<b>ไม่ปลดล็อก</b>รายวิชา</p>

<h3 class="c" id="m8">บทที่ 8 — บันทึกเวลาเรียน</h3>
<ol class="step"><li>แท็บ 🗓 → เลือกเดือน ปี และวันที่สอน → <b>➕ สร้างคาบเรียนทั้งเดือน</b> หรือเพิ่มทีละวันด้วย 📅</li>
<li>เลือก ม/ล/ป/ข ในตาราง หรือกด <b>✔️ ตั้ง “มา” ทั้งตาราง</b> แล้วแก้เฉพาะคนที่ขาด/ลา</li>
<li>ร้อยละคิดจากคาบที่บันทึกแล้วเท่านั้น ตามน้ำหนักที่ตั้ง (ค่าเริ่มต้น: มา = 1 · ลา/ป่วย/ขาด = 0)</li></ol>
<p>เอาติ๊ก “คำนวณ % อัตโนมัติ” ออก = ใช้ % ที่กรอกเองในแท็บ ✏️</p>

<h3 class="v" id="m9">บทที่ 9 — ประเมิน 3 ด้าน</h3>
<p>อ่านคิดวิเคราะห์เขียน และคุณลักษณะฯ ตัดระดับจากร้อยละ: ≥ 80 = 3 ดีเยี่ยม · ≥ 65 = 2 ดี · ≥ 50 = 1 ผ่าน · ต่ำกว่า = 0 ไม่ผ่าน · กิจกรรมพัฒนาผู้เรียนผ่านเมื่อถึงเกณฑ์ที่ตั้ง หรือกำหนดผลเองรายคน · แก้หัวข้อ/คะแนนเต็มได้</p>

<h3 class="r" id="m10">บทที่ 10 — ซ่อมเสริมและแก้ผล</h3>
<ol class="step"><li>แท็บ 🛠 → ติ๊กเงื่อนไขที่ต้องการ → ระบบแสดงรายชื่อพร้อมงานที่ต้องส่ง (นับเฉพาะงานที่สั่งไปแล้ว)</li>
<li>ตั้ง ⏰ กำหนดส่ง และสถานที่ → พิมพ์ใบตามงาน / รายชื่อติดบอร์ด / คัดลอกส่ง LINE</li>
<li>นักเรียนส่งงานแล้ว → กด 🛠 ที่ชื่อ → ติ๊กงาน ใส่คะแนนใหม่ ดูเกรดที่คาดการณ์ → <b>💾 บันทึกผลซ่อม</b> → พิมพ์ใบแก้ผลการเรียน</li></ol>

<h3 class="o" id="m11">บทที่ 11 — หน้าปกและลงชื่ออนุมัติ</h3>
<p>แท็บ 🖼 → อัปโหลดโลโก้ (ระบบย่อขนาดให้) กรอกข้อมูลโรงเรียน ผู้ลงนาม → ดูตัวอย่าง A4 ด้านล่าง · แถบวัดพื้นที่เป็นสีแดง = เกินหน้า → กด <b>📐 ปรับอัตโนมัติ</b> · ติ๊ก “แนบหน้าปกนำหน้าทุกรายงาน” เพื่อพิมพ์รวม</p>

<h3 class="c" id="m12">บทที่ 12 — รายงานประจำตัว + กรอกข้ามวิชา</h3>
<p>แท็บ 📚 → <b>⚡ กรอกข้ามวิชา</b> กรอกทั้งห้องได้ในหน้าเดียว 6 โหมด (คะแนนรวม · เกรด · คุณลักษณะ · อ่านคิดเขียน · กิจกรรม · ผลพิเศษ) · ค่าจากหน้านี้ใช้เมื่อวิชานั้นยังไม่มีคะแนนรายช่อง · ติ๊กเลือกนักเรียนแล้วพิมพ์รายงานประจำตัว (มีเกรดเฉลี่ยและหน่วยกิต)</p>

<h3 class="v" id="m13">บทที่ 13 — เปรียบเทียบพัฒนาการ</h3>
<p>ใช้กับรายวิชาโหมดรายปี · เทียบคะแนนภาค 1 กับภาค 2 (เต็มภาคละ 50) · นับเฉพาะคนที่มีคะแนนครบทั้ง 2 ภาค · ตั้งเกณฑ์ ± เพื่อแยก ดีขึ้น/คงที่/ลดลง · พิมพ์หรือ Export ได้</p>

<h3 class="s" id="m14">บทที่ 14 — ทะเบียนประวัติ</h3>
<p>แท็บ 🎓 การ์ด 🪪 → กรอกในตาราง บันทึกทันที · เลขบัตรประชาชนตรวจหลักสุดท้าย (กรอบแดง = ผิด) · คำนวณอายุจากวันเกิด · ข้อมูลผูกกับนักเรียน ใช้ร่วมทุกวิชาในห้อง</p>

<h3 class="g" id="m15">บทที่ 15 — ตรวจสอบก่อนประกาศผล</h3>
<p>แท็บ ✅ → เลือกขอบเขต → <b>🔍 เริ่มตรวจสอบ</b> · ระบบตรวจน้ำหนักคะแนน ช่องว่าง คะแนนเกินเต็ม เลขซ้ำ เวลาเรียนไม่ถึงแต่ยังไม่ให้ มส ฯลฯ · ไม่มีรายการ ❌ แล้วจึงกดล็อกได้</p>

<h3 class="s" id="m16">บทที่ 16 — บันทึก/โหลดไฟล์</h3>
<ul><li><b>💾 .json</b> (แท็บ ⚙️): สำรองทั้งระบบ / ห้อง / วิชา · เปิดกลับแบบ “รวมข้อมูล” หรือ “แทนที่ทั้งหมด” (ผู้ดูแลระบบ) · รับไฟล์จาก v7.0</li>
<li><b>💿 ไฟล์โปรแกรม + ข้อมูล</b>: ได้ไฟล์ .html ที่ฝังข้อมูลไว้ เปิดบนเครื่องใหม่แล้วข้อมูลมาเอง</li>
<li><b>📗 Excel</b>: Export คะแนน 3 แผ่นงาน · ไฟล์ที่ Export นำเข้ากลับได้ทันที</li></ul>

<h3 class="r" id="m17">บทที่ 17 — ล้างข้อมูลและรีเซ็ต</h3>
<p>การ์ด ⚠️ โซนอันตราย (ผู้ดูแลระบบ) · ระดับ 1 ล้างบางส่วน · ระดับ 2–3 ต้องพิมพ์คำยืนยัน · ระบบดาวน์โหลดไฟล์สำรอง บันทึกเวอร์ชัน และ Audit Log ก่อนลบทุกครั้ง · <b>บัญชีผู้ใช้ในเครื่องไม่ถูกลบ</b></p>

<h3 class="o" id="m18">บทที่ 18 — ทำงานร่วมกันผ่านคลาวด์</h3>
<p>ใช้ Firebase ซิงก์ข้อมูลหลายเครื่องแบบเรียลไทม์ ครูแต่ละคนแก้คนละวิชาพร้อมกันได้ · ต้องโฮสต์ไฟล์บนเว็บ https · ขั้นตอนดูบทที่ 31 · ถ้าไม่ใช้คลาวด์ ให้ส่งไฟล์ .json แล้วโหลดแบบ “รวมข้อมูล”</p>

<h3 class="s" id="m19">บทที่ 19 — พิมพ์ให้เหมือนกันทุกเครื่อง</h3>
<ol class="step"><li>ติดตั้งฟอนต์ <b>TH Sarabun New</b> (หรือเลือกฟอนต์ที่มีในเครื่องที่แท็บ 🖼)</li>
<li>หน้าต่างพิมพ์: กระดาษ A4 · Margins = Default · Scale = 100% · <b>ปิด Headers and footers</b> · เปิด Background graphics</li>
<li>ต้องการไฟล์ส่งต่อ → เลือก “Save as PDF”</li></ol>

<h3 class="s" id="m20">บทที่ 20 — ปัญหาที่พบบ่อย</h3>
<table><tr><th>อาการ</th><th>วิธีแก้</th></tr>
<tr><td>เปิดแล้วข้อมูลหาย</td><td>ตรวจว่าใช้เบราว์เซอร์/เครื่องเดิม · ไม่ได้ล้างข้อมูลเว็บไซต์ · โหลดไฟล์ .json สำรองกลับ</td></tr>
<tr><td>กดปุ่มแล้วไม่มีอะไรเกิดขึ้น</td><td>กด F12 → Console ดูข้อความสีแดง · ตรวจว่าวางโค้ดครบทุกส่วนตามลำดับ</td></tr>
<tr><td>ช่องกรอกเป็นสีเทา</td><td>รายวิชาถูกล็อก หรือไม่มีสิทธิ์ — ดูแถบแดงด้านบน</td></tr>
<tr><td>นำเข้า .xls ไม่ได้</td><td>เปิดใน Excel → บันทึกเป็น .xlsx หรือ .csv</td></tr>
<tr><td>พิมพ์แล้วตัวอักษรเพี้ยน</td><td>ติดตั้งฟอนต์ไทย หรือเปลี่ยนฟอนต์ที่แท็บ 🖼</td></tr>
<tr><td>พื้นที่เก็บข้อมูลเต็ม</td><td>ลบโลโก้ขนาดใหญ่ · ล้างประวัติเวอร์ชัน · ล้าง Audit Log รายการเก่า</td></tr></table>

<h3 class="c" id="m21">บทที่ 21 — แถบเลือกห้องกลาง</h3>
<p>แถบสีฟ้าด้านบนของทุกแท็บใช้สลับห้องได้ทันที · เลือกห้อง/วิชาที่แท็บใด ทุกแท็บจะเปลี่ยนตาม · ชิปรายวิชาแสดง 🔒 เมื่อถูกล็อก และ ⚠ จำนวนนักเรียนที่ต้องซ่อม</p>

<h3 class="s" id="m22">บทที่ 22 — เลขประจำตัวซ้ำ / รหัสภายใน</h3>
<p>นักเรียนทุกคนมี<b>รหัสภายใน</b>ที่ไม่ซ้ำกัน คะแนนผูกกับรหัสนี้ จึงไม่ปนกันแม้เลขประจำตัวซ้ำหรือว่าง · ระบบเตือนเลขซ้ำในแท็บ ✅ · คอลัมน์ “ที่” เป็นลำดับแสดงผลเท่านั้น</p>

<h3 class="s" id="m23">บทที่ 23 — ช่องศาสนา / สัญชาติ / หมู่เลือด</h3>
<p>ศาสนาและสัญชาติ พิมพ์เองหรือเลือกจากรายการแนะนำ · หมู่เลือดกดปุ่ม A/B/AB/O (กดซ้ำเพื่อยกเลิก)</p>

<h3 class="g" id="m24">บทที่ 24 — ใส่คะแนนเต็มทุกช่อง</h3>
<p>ปุ่ม <b>⚡ ใส่คะแนนเต็มทุกช่อง</b> ในแท็บ 📋 เติมคะแนนเต็มทั้งด้าน (แจ้งจำนวนช่องและคนที่จะถูกเขียนทับก่อน) → แก้เฉพาะคนที่ไม่เต็มภายหลัง · ย้อนได้ด้วย Ctrl+Z</p>

<h3 class="o" id="m25">บทที่ 25 — บล็อกลงชื่ออนุมัติ</h3>
<p>ปรับช่องว่างเหนือเส้น ความยาวเส้นจุดไข่ปลา และระยะเยื้องได้ที่แท็บ 🖼 · กด <b>🎯 จัดกึ่งกลาง</b> ให้อัตโนมัติ · ช่องชื่อที่เว้นว่างจะพิมพ์เป็นจุดไข่ปลาให้เซ็นมือ</p>`;}

/* ---------- 13) เริ่มต้น Core ---------- */
function coreInit(){
  let raw=lsGet(K.DB,null);
  if(!raw){for(const k of['gs7_db','gs_db']){const v=lsGet(k,null);if(v&&v.rooms){raw=v;setTimeout(()=>toast('📦 นำข้อมูลจากเวอร์ชันก่อนหน้ามาใช้แล้ว','ok',5000),1500);break;}}}
  DB=normalizeDB(raw||newDB());fixCur();
  const opt=(id,html)=>{const e=$(id);if(e)e.innerHTML=html;};
  opt('nvLv',LEVELS.map(l=>`<option>${l}</option>`).join(''));
  opt('svGrp',GROUPS.map(g=>`<option value="${esc(g.n)}">${esc(g.n)} (${g.c})</option>`).join(''));
  opt('fG','<option value="">— ทั้งหมด —</option>'+GRADES.map(g=>`<option>${g}</option>`).join(''));
  opt('cvFont',FONTS.map((f,i)=>`<option value="${i}">${esc(f.n)}</option>`).join(''));
  opt('atM',MON_L.map((m,i)=>`<option value="${i}">${m}</option>`).join(''));
  opt('atDows',[1,2,3,4,5,6,0].map(d=>`<label class="ckb" style="padding:5px 8px"><input type="checkbox" value="${d}"> ${DOW[d]}</label>`).join(''));
  const now=new Date();if($('atM'))$('atM').value=now.getMonth();if($('atY'))$('atY').value=now.getFullYear()+543;
  if($('manV7'))$('manV7').innerHTML=manV7HTML();
  if($('manLead'))$('manLead').textContent='ฉบับ v'+VER+' · บัญชีผู้ใช้ในเครื่อง + คลาวด์ Firebase';
  if(/Mac|iPhone|iPad/.test(navigator.platform||'')){if($('kbU'))$('kbU').textContent='⌘Z';if($('kbR'))$('kbR').textContent='⌘⇧Z';}
  $('.nv').forEach(b=>b.addEventListener('click',()=>goTab(b.dataset.p)));
  Object.values(DPC).forEach(c=>{const p=$(c.pop);if(p)p.addEventListener('click',dpClick);});
  document.addEventListener('mousedown',e=>{if(DP&&!e.target.closest('.dpWrap'))dpClose();});
  document.addEventListener('keydown',navKey);
  document.addEventListener('keydown',hotKey);
  $('mBody').addEventListener('keydown',e=>{if(e.key==='Enter'&&!e.isComposing&&e.target.tagName==='INPUT'&&e.target.type!=='checkbox'){
    const b=$('mFoot').lastElementChild;if(b&&b.tagName==='BUTTON'){e.preventDefault();b.click();}}});
  window.addEventListener('beforeunload',()=>{if(SAVE_T)persist();});
  document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='hidden'&&SAVE_T)persist();});
  window.addEventListener('resize',debounce(()=>{if(DP)dpClose();},150));
  uxUpdate();}

/* === SCRIPT PART 2 === */
/* =====================================================================
   ระบบตัดเกรดนักเรียน v1.0 — ส่วนที่ 4A/7
   สิทธิ์ 4 ระดับ · บัญชีในเครื่อง (คนแรก = ผู้ดูแลระบบ) · เข้า/ออกระบบ
   ล็อกผล · คำขอเปิดแก้ไข · Audit Log · จัดการผู้ใช้
   คลาวด์ Firebase (ซิงก์ · ผู้ใช้คลาวด์ · Security Rules · ประวัติบนคลาวด์)
   ===================================================================== *//* ---------- 1) ค่าคงที่ · สถานะ ---------- */
const IS_FILE=location.protocol==='file:';
const LU_KEY='gs8_lusers',LU_SESS='gs8_lsess',LU_REM='gs8_lrem',LU_AUTOC='gs8_autocloud';
const LU_USER_RE=/^[a-z0-9._-]{3,30}$/,LU_MINPW=6;
const ST_TXT={approved:'ใช้งานได้',pending:'รออนุมัติ',rejected:'ปฏิเสธ',disabled:'ระงับการใช้งาน'};
const LK_TXT={draft:'DRAFT',final:'FINAL',system:'SYSTEM'};
const LK_REASONS=['นักเรียนส่งงานซ่อมเพิ่มเติม','แก้คะแนนที่กรอกผิดพลาด','นักเรียนสอบแก้ตัว / สอบซ่อม','ปรับปรุงตามมติที่ประชุม / คำสั่งผู้บริหาร','อื่น ๆ'];
const SEC_DEF={open:true,verify:false,domainOn:false,domain:'',minPw:6};
const PERM={view:'admin academic teacher viewer',edit:'admin academic teacher',del:'admin',lock:'admin academic teacher',
  lockFinal:'admin academic',lockSystem:'admin',unlock:'admin academic',promote:'admin academic',danger:'admin',users:'admin',
  audit:'admin academic teacher',auditAll:'admin academic'};
const PERM_TXT=[['edit','กรอก/แก้คะแนน'],['lock','ล็อก DRAFT'],['lockFinal','ล็อก FINAL · อนุมัติคำขอ'],['lockSystem','ล็อก SYSTEM'],
  ['promote','เลื่อนชั้น · ย้อนเวอร์ชัน'],['auditAll','ดู Audit Log ทั้งหมด'],['del','ลบห้อง/วิชา'],['danger','โซนอันตราย'],['users','จัดการผู้ใช้']];
let ME=null,LOCAL_ME=null,USERS=[],LAST_ACT=Date.now(),AUD_PAGE=0,LK_LAST={id:'',st:''},LK_WARNED={},CLOUD_HIST=[];
let AUD=lsGet(K.AUDIT,[]);if(!Array.isArray(AUD))AUD=[];
let AQ=lsGet(K.AQ,[]);if(!Array.isArray(AQ))AQ=[];

/* ---------- 2) ตัวช่วย ---------- */
const tm=ts=>{const d=new Date(ts);return pad(d.getHours())+':'+pad(d.getMinutes());};
const curTab=()=>(document.querySelector('.pane.on')||{}).id||'p0';
const isCloud=()=>!!(ME&&ME.mode==='cloud');
const clone=o=>JSON.parse(JSON.stringify(o));
function roomOf(sh){const f=sh&&findSheet(sh.id);return f?f.room:null;}
function randHex(n){const a=new Uint8Array(n);try{crypto.getRandomValues(a);}catch(e){for(let i=0;i<n;i++)a[i]=Math.random()*256|0;}
  return[...a].map(x=>x.toString(16).padStart(2,'0')).join('');}
function hashFb(s){let a=0x811c9dc5,b=0x9747b28c;for(let r=0;r<2000;r++)for(let i=0;i<s.length;i++){const c=s.charCodeAt(i);
  a=Math.imul(a^c,16777619);b=Math.imul(b^c,2246822519)^(a>>>13);}return 'f'+(a>>>0).toString(16).padStart(8,'0')+(b>>>0).toString(16).padStart(8,'0');}
async function sha(s){try{if(window.crypto&&crypto.subtle){const b=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(s));
  return[...new Uint8Array(b)].map(x=>x.toString(16).padStart(2,'0')).join('');}}catch(e){}return hashFb(s);}
/* ใช้วิธีเข้ารหัสแบบเดียวกับที่บันทึกไว้ (กันกรณีเบราว์เซอร์รองรับไม่เท่ากัน) */
async function luHash(salt,pw,stored){const s=salt+':'+pw;return stored&&stored[0]==='f'?hashFb(s):sha(s);}
function h53(str){let h1=0xdeadbeef,h2=0x41c6ce57;for(let i=0;i<str.length;i++){const c=str.charCodeAt(i);h1=Math.imul(h1^c,2654435761);h2=Math.imul(h2^c,1597334677);}
  h1=Math.imul(h1^(h1>>>16),2246822507)^Math.imul(h2^(h2>>>13),3266489909);h2=Math.imul(h2^(h2>>>16),2246822507)^Math.imul(h1^(h1>>>13),3266489909);
  return(4294967296*(2097151&h2)+(h1>>>0)).toString(36);}
function clipCopy(t,ok){const p=navigator.clipboard&&window.isSecureContext?navigator.clipboard.writeText(t):Promise.reject();
  p.then(()=>toast(ok||'📋 คัดลอกแล้ว','ok'),()=>mOpen('📋 คัดลอกข้อความ',`<textarea class="mIn" rows="12" readonly onclick="this.select()">${esc(t)}</textarea><p class="hint">คลิกในกล่อง แล้วกด Ctrl+C (Mac: ⌘C)</p>`,[{t:'ปิด'}]));}
const roleOpts=cur=>Object.keys(ROLE_TXT).map(r=>`<option value="${r}"${r===cur?' selected':''}>${ROLE_TXT[r]}</option>`).join('');
function asgTxt(R,S){const a=(R||[]).map(id=>{const r=DB.rooms.find(x=>x.id===id);return r?'ห้อง '+roomLabel(r):null;}).filter(Boolean),
  b=(S||[]).map(id=>{const f=findSheet(id);return f?roomLabel(f.room)+' '+(f.sheet.code||f.sheet.name):null;}).filter(Boolean);
  return[...a,...b].join(', ')||'— ยังไม่ได้กำหนด —';}

/* ---------- 3) สิทธิ์ · ความเป็นเจ้าของ · สถานะล็อก ---------- */
function can(p){if(!ME||ME.status!=='approved')return false;const L=PERM[p];if(!L||!L.split(' ').includes(ME.role))return false;
  const sys=DB&&DB.locks&&DB.locks.system;if(sys&&p==='edit')return false;
  if(sys&&ME.role!=='admin'&&['lock','lockFinal','unlock','promote','del'].includes(p))return false;return true;}
const roleHas=p=>!!(ME&&PERM[p]&&PERM[p].split(' ').includes(ME.role));
function owns(sh){if(!ME||!sh)return false;if(ME.role==='admin'||ME.role==='academic')return true;if(ME.role!=='teacher')return false;
  if(sh.owner&&sh.owner===ME.uid)return true;if((ME.sheets||[]).includes(sh.id))return true;const r=roomOf(sh);return !!(r&&(ME.rooms||[]).includes(r.id));}
function stampOwner(s){if(ME&&s){s.owner=ME.uid;s.ownerName=ME.name;}return s;}
function lockOf(sh){if(DB&&DB.locks&&DB.locks.system)return{lv:'system',scope:'system',...DB.locks.system};return sh&&sh.lock?sh.lock:null;}
function openOf(sh){const L=sh&&sh.lock;return L&&L.open&&L.open.until>Date.now()?L.open:null;}
function lockState(sh){if(DB&&DB.locks&&DB.locks.system)return 'sys';if(!sh||!sh.lock)return 'none';return openOf(sh)?'open':'lock';}
function lockIcon(sh){return{sys:'🛑',lock:'🔒',open:'🔓',none:''}[lockState(sh)];}
function canOpen(sh){const o=openOf(sh);return !!(o&&ME&&(o.by===ME.uid||ME.role==='admin'||ME.role==='academic'));}
function canEditSheet(sh,term){if(!can('edit'))return false;if(!sh)return true;if(!owns(sh))return false;
  const L=sh.lock;if(!L)return true;if(L.scope==='term1'&&term===2)return true;return canOpen(sh);}
function lockMsg(sh){if(!ME)return 'กรุณาเข้าสู่ระบบก่อน';
  if(ME.role==='viewer')return '👁 สิทธิ์ผู้ดูอย่างเดียว — แก้ไขข้อมูลไม่ได้';
  if(DB.locks&&DB.locks.system)return `🛑 ระบบถูกล็อก SYSTEM โดย ${DB.locks.system.byName||'-'} — แก้ไขไม่ได้จนกว่าผู้ดูแลระบบจะปลดล็อก`;
  if(!sh)return 'ท่านไม่มีสิทธิ์ทำรายการนี้';
  if(!owns(sh))return '🔒 ไม่ใช่รายวิชาของท่าน — ให้ผู้ดูแลระบบกำหนดห้อง/วิชาให้ที่แท็บ 👤';
  const L=sh.lock;if(L){const o=openOf(sh);if(o)return `🔒 ${o.byName} กำลังเปิดแก้ไขรายวิชานี้ถึง ${tm(o.until)} น.`;
    if(L.scope==='term1')return '🔒 ภาคเรียนที่ 1 ถูกล็อกแล้ว — แก้ได้เฉพาะภาคเรียนที่ 2 (หรือกด “ขอเปิดแก้ไข”)';
    return `🔒 รายวิชานี้ถูกล็อก ${LK_TXT[L.lv]||''} โดย ${L.byName||'-'} — กด “🔓 ขอเปิดแก้ไข” พร้อมเหตุผล`;}
  return 'แก้ไขไม่ได้';}

/* ---------- 4) Audit Log ---------- */
const audSave=debounce(()=>{if(!lsSet(K.AUDIT,AUD)){AUD=AUD.slice(-5000);lsSet(K.AUDIT,AUD);}lsSet(K.AQ,AQ);},700);
const audPush=debounce(()=>{if(isCloud())auditSyncNow(true);},4000);
function auditAdd(e){if(!ME)return;const sh=e.sheetId?((findSheet(e.sheetId)||{}).sheet):null,op=sh&&openOf(sh),v=x=>x==null?'':(typeof x==='object'?JSON.stringify(x):x);
  const x={id:'a'+Date.now().toString(36)+randHex(3),t:Date.now(),by:ME.uid,byName:ME.name,role:ME.role,mode:ME.mode,type:e.type||'data',src:e.src||'manual',
    room:e.room||'',sheet:e.sheet||'',sheetId:e.sheetId||'',stuUid:e.stuUid||'',stu:e.stu||'',field:String(e.field||''),o:v(e.o),n:v(e.n),why:e.why||(op?op.why:'')||''};
  AUD.push(x);if(AUD.length>10000)AUD.splice(0,AUD.length-10000);if(isCloud()){AQ.push(x);audPush();}audSave();
  const b=$('navAd');if(b)b.textContent=audToday();}
function auditCell(sh,stu,field,o,n,src,type){const r=roomOf(sh);
  auditAdd({type:type||'score',src:src||'manual',room:r?roomLabel(r):'',sheet:sheetLabel(sh),sheetId:sh.id,stuUid:stu&&stu.uid,stu:stu?(stu.name||stu.id||''):'',field,o,n});}
function audVisible(){if(!ME||!roleHas('audit'))return[];return roleHas('auditAll')?AUD:AUD.filter(x=>x.by===ME.uid);}
function audToday(){const t0=new Date();t0.setHours(0,0,0,0);const L=audVisible();let n=0;for(let i=L.length-1;i>=0&&L[i].t>=+t0;i--)n++;return n;}
function audFilter(){const L=audVisible(),f=parseISO($('afFrom').value),to=parseISO($('afTo').value),u=$('afUser').value,sh=$('afSheet').value,
  ty=$('afType').value,sr=$('afSrc').value,q=$('afQ').value.trim().toLowerCase(),chg=$('afChg').checked,t0=f?+f:0,t1=to?+to+864e5:Infinity;
  return L.filter(x=>x.t>=t0&&x.t<t1&&(!u||x.by===u)&&(!sh||x.sheetId===sh)&&(!ty||x.type===ty)&&(!sr||x.src===sr)&&(!chg||String(x.o)!==String(x.n))
    &&(!q||[x.byName,x.stu,x.field,x.why,x.sheet,x.room].join(' ').toLowerCase().includes(q)));}
function audRow(x){const o=String(x.o??''),n=String(x.n??''),no=num(o),nn=num(n);let cls='';
  if(x.type==='lock')cls=/ปลด|เปิด/.test(x.field)?'aUn':'aLk';else if(no!=null&&nn!=null)cls=nn>no?'aUp':nn<no?'aDn':'';else if(o!==''&&n==='')cls='aDn';
  const df=o===''&&n===''?'':`<span class="aDiff">${o===''?'':`<span class="o">${esc(o)}</span> → `}<span class="n">${n===''?'(ว่าง)':esc(n)}</span></span>`;
  return `<tr class="${cls}"><td>${thDT(x.t)}</td><td style="text-align:left">${esc(x.byName)}</td><td><span class="rbg r-${esc(x.role)}">${ROLE_TXT[x.role]||esc(x.role)}</span></td>
    <td style="text-align:left">${esc([x.room,x.sheet].filter(Boolean).join(' · '))}</td><td style="text-align:left">${esc(x.stu)}</td>
    <td style="text-align:left;white-space:normal;min-width:150px">${esc(x.field)}</td><td>${df}</td><td><span class="aSrc ${esc(x.src)}">${esc(x.src)}</span></td>
    <td style="text-align:left;white-space:normal;min-width:140px">${esc(x.why)}</td></tr>`;}
function renderAudit(){const box=$('aBody');if(!box)return;
  if(!roleHas('audit')){box.innerHTML='<tr><td colspan="9" style="padding:16px;color:var(--mut)">สิทธิ์ผู้ดูอย่างเดียวไม่สามารถดู Audit Log</td></tr>';$('aPager').innerHTML='';return;}
  const V=audVisible(),now=new Date(),d0=new Date(now.getFullYear(),now.getMonth(),now.getDate()).getTime(),m0=new Date(now.getFullYear(),now.getMonth(),1).getTime(),M=V.filter(x=>x.t>=m0);
  const top=L=>{const c={};L.forEach(v=>{if(v)c[v]=(c[v]||0)+1;});const b=Object.entries(c).sort((a,b)=>b[1]-a[1])[0];return b?`${b[0]} (${b[1]})`:'—';};
  $('aToday').textContent=V.filter(x=>x.t>=d0).length;$('aMonth').textContent=M.length;$('aTopUser').textContent=top(M.map(x=>x.byName));
  $('aTopSheet').textContent=top(M.map(x=>x.sheet?[x.room,x.sheet].filter(Boolean).join(' · '):''));
  $('aLockN').textContent=V.filter(x=>x.type==='lock').length;$('aTotal').textContent=V.length.toLocaleString();$('aPend').textContent=AQ.length;
  const fu=$('afUser'),cu=fu.value,us={};V.forEach(x=>us[x.by]=x.byName);
  fu.innerHTML='<option value="">ทุกคน</option>'+Object.entries(us).map(([k,v])=>`<option value="${esc(k)}">${esc(v)}</option>`).join('');fu.value=us[cu]!=null?cu:'';
  const fs=$('afSheet'),cs=fs.value;fs.innerHTML='<option value="">ทั้งหมด</option>'+allSheets().map(({room,sheet})=>`<option value="${sheet.id}">${esc(roomLabel(room)+' · '+sheetLabel(sheet))}</option>`).join('');
  fs.value=cs&&findSheet(cs)?cs:'';
  const F=audFilter().slice().reverse(),PG=100,pages=Math.max(1,Math.ceil(F.length/PG));AUD_PAGE=clamp(AUD_PAGE,0,pages-1);
  $('aInfo').textContent=`พบ ${F.length.toLocaleString()} รายการ`+(roleHas('auditAll')?'':' (เฉพาะของท่าน)');
  box.innerHTML=F.slice(AUD_PAGE*PG,AUD_PAGE*PG+PG).map(audRow).join('')||'<tr><td colspan="9" style="padding:16px;color:var(--mut)">ไม่พบรายการตามตัวกรอง</td></tr>';
  $('aPager').innerHTML=pages>1?`<button type="button" class="b2 nolk" ${AUD_PAGE?'':'disabled'} onclick="audPage(-1)">◀ ก่อนหน้า</button><span class="cnt" style="padding:0 10px">หน้า ${AUD_PAGE+1}/${pages}</span><button type="button" class="b2 nolk" ${AUD_PAGE<pages-1?'':'disabled'} onclick="audPage(1)">ถัดไป ▶</button>`:'';}
function clearAuditFilter(){['afFrom','afTo','afUser','afSheet','afType','afSrc','afQ'].forEach(i=>$(i).value='');$('afChg').checked=false;AUD_PAGE=0;renderAudit();}
function auditRows(){return[['วัน/เวลา','ผู้แก้ไข','สิทธิ์','ห้อง','รายวิชา','นักเรียน','ช่อง','ค่าเดิม','ค่าใหม่','ที่มา','เหตุผล']]
  .concat(audFilter().slice().reverse().map(x=>[thDT(x.t),x.byName,ROLE_TXT[x.role]||x.role,x.room,x.sheet,x.stu,x.field,x.o,x.n,x.src,x.why]));}
function exportAudit(kind){if(!roleHas('audit')){toast('ไม่มีสิทธิ์','er');return;}const R=auditRows(),nm='AuditLog_'+todayISO();
  if(kind==='csv')exportCSVRows(nm,R);else exportXlsx(nm,[{name:'Audit Log',rows:R}]);A({type:'data',src:'manual',field:`Export Audit Log (${R.length-1} รายการ)`});}
function printAudit(){if(!roleHas('audit'))return;const R=auditRows().slice(0,1501);if(R.length<2){toast('ไม่มีรายการให้พิมพ์','wn');return;}
  doPrint(`<div class="doc aud"><h3>รายงานประวัติการแก้ไขข้อมูล (Audit Log)</h3><div class="ct">${schP()} · พิมพ์ ${R.length-1} รายการล่าสุดตามตัวกรอง</div>
    <table><tr>${R[0].map(h=>`<th>${h}</th>`).join('')}</tr>${R.slice(1).map(r=>`<tr>${r.map((v,j)=>`<td${j===7||j===8?' class="dif"':''}>${esc(v)}</td>`).join('')}</tr>`).join('')}</table>
    <div class="foot"><span>${schP()} · ระบบตัดเกรด v${VER}</span><span>พิมพ์เมื่อ ${thDT(Date.now())} โดย ${esc(ME.name)}</span></div></div>`,{land:true,margin:'8mm'});}
function purgeAudit(){if(!can('users')){toast('ใช้ได้เฉพาะผู้ดูแลระบบ','er');return;}
  mOpen('🧹 ล้าง Audit Log รายการเก่า (ในเครื่องนี้)',`<div class="mFg"><label>ลบรายการที่เก่ากว่า</label><select class="mIn" id="pgD"><option value="90">90 วัน</option><option value="180" selected>180 วัน</option><option value="365">1 ปี</option></select></div>
    <p class="hint" style="margin:0">ล้างเฉพาะสำเนาในเครื่องนี้ · Audit Log บนคลาวด์ลบไม่ได้ · ควร Export Excel เก็บไว้ก่อน</p>`,
    [{t:'ยกเลิก'},{t:'🧹 ล้าง',cls:'dan',fn:()=>{const t=Date.now()-(+$('pgD').value)*864e5,n=AUD.filter(x=>x.t<t).length;
      AUD=AUD.filter(x=>x.t>=t);lsSet(K.AUDIT,AUD);A({type:'data',src:'wipe',field:`ล้าง Audit Log ในเครื่อง ${n} รายการ (เก่ากว่า ${$('pgD').value} วัน)`});renderAudit();toast(`🧹 ล้างแล้ว ${n} รายการ`,'ok');}}]);}
function auSyncUpd(){const e=$('auSyncTxt');if(!e)return;e.textContent=`รอซิงก์ Audit ${AQ.length} รายการ`;$('auSyncSt').className='st '+(AQ.length?'ro':isCloud()?'ok':'');}
let AUD_SYNCING=false;
async function auditSyncNow(silent){if(!isCloud()){if(!silent)toast('ยังไม่ได้เชื่อมบัญชีคลาวด์ — Audit Log เก็บในเครื่องนี้','wn');auSyncUpd();return;}
  if(AUD_SYNCING)return;AUD_SYNCING=true;
  try{const mine=AQ.filter(x=>x.by===ME.uid).slice(0,400);
    if(mine.length){const up={};mine.forEach(x=>up[x.id]=clone(x));await FB.root.child('audit').update(up);const ids=new Set(mine.map(x=>x.id));AQ=AQ.filter(x=>!ids.has(x.id));audSave();
      if(AQ.some(x=>x.by===ME.uid))setTimeout(()=>auditSyncNow(true),600);}
    if(!silent&&roleHas('auditAll')){const s=await FB.root.child('audit').orderByChild('t').limitToLast(3000).once('value'),have=new Set(AUD.map(x=>x.id));let n=0;
      s.forEach(c=>{const x=c.val();if(x&&!have.has(x.id||c.key)){AUD.push({...x,id:x.id||c.key});n++;}});
      if(n){AUD.sort((a,b)=>a.t-b.t);if(AUD.length>10000)AUD.splice(0,AUD.length-10000);audSave();}
      toast(`📜 ซิงก์ Audit Log แล้ว${n?` · รับจากคลาวด์ ${n} รายการ`:''}`,'ok');}
    else if(!silent)toast('📜 ส่ง Audit Log ขึ้นคลาวด์แล้ว','ok');}
  catch(e){if(!silent)toast('ซิงก์ Audit Log ไม่สำเร็จ: '+fbErr(e),'er',5000);}
  finally{AUD_SYNCING=false;auSyncUpd();if(curTab()==='p14')renderAudit();}}

/* ---------- 5) ล็อกผลการเรียน ---------- */
const lockCfg=()=>({min:60,warn:5,idle:0,auto:true,minLen:true,...objOf(lsGet(K.LOCKCFG,{}))});
function saveLockCfg(){const c={min:+$('lkDefMin').value,warn:+$('lkWarn').value,idle:+$('lkIdle').value,auto:$('lkAuto').checked,minLen:$('lkMinLen').checked};
  lsSet(K.LOCKCFG,c);A({type:'lock',src:'lock',field:'ตั้งค่าการปลดล็อก',n:`เปิด ${c.min} นาที · ออกเมื่อไม่ใช้งาน ${c.idle?c.idle+' นาที':'ปิด'}`});toast('💾 บันทึกการตั้งค่าแล้ว','ok');}
function lockDone(){if(typeof renderAll==='function')renderAll();else v8Refresh();}
function lockTargets(scope){const r=curRoom(),s=curSheet();if(scope==='sheet'||scope==='term1')return s?[{room:r,sheet:s}]:[];
  if(scope==='room')return r?r.sheets.map(x=>({room:r,sheet:x})):[];if(scope==='all')return allSheets();return[];}
function openLock(scope){if(!ME)return;
  if(scope==='system'){if(!can('lockSystem')){toast('ล็อก SYSTEM ได้เฉพาะผู้ดูแลระบบ','er');return;}
    if(DB.locks.system){toast('ระบบถูกล็อก SYSTEM อยู่แล้ว','wn');goTab('p13');return;}
    mOpen('🛑 ล็อกทั้งระบบ (SYSTEM)',`<div class="alert" style="margin-top:0">ทุกคน (รวมผู้ดูแลระบบ) จะแก้ไขข้อมูลไม่ได้จนกว่าผู้ดูแลระบบจะปลดล็อก · ดู พิมพ์ และ Export ได้ตามปกติ</div>
      <div class="mFg"><label>หมายเหตุ</label><input class="mIn" id="lkNote" placeholder="เช่น ปิดระบบสิ้นปีการศึกษา"></div>`,
      [{t:'ยกเลิก'},{t:'🛑 ล็อกทั้งระบบ',cls:'dan',fn:()=>{const note=$('lkNote').value.trim();if(typeof histAdd==='function')histAdd('ก่อนล็อก SYSTEM','lock');
        DB.locks.system={by:ME.uid,byName:ME.name,t:Date.now(),note};undoClear();saveNow();A({type:'lock',src:'lock',field:'ล็อกทั้งระบบ (SYSTEM)',n:'SYSTEM',why:note});
        lockDone();toast('🛑 ล็อกทั้งระบบแล้ว','ok');}}]);return;}
  if(!can('lock')){toast(lockMsg(null),'er',3600);return;}
  const T=lockTargets(scope);if(!T.length){toast('ยังไม่มีรายวิชาให้ล็อก','wn');return;}
  if(scope==='term1'&&!T[0].sheet.yearMode){toast('ล็อกเฉพาะภาค 1 ใช้ได้กับรายวิชาโหมดรายปีเท่านั้น','wn');return;}
  const fin=can('lockFinal'),lb={sheet:'รายวิชา '+sheetLabel(T[0].sheet),term1:'ภาคเรียนที่ 1 ของ '+sheetLabel(T[0].sheet),room:'ทุกวิชาในห้อง '+roomLabel(T[0].room),all:'ทุกรายวิชาในระบบ'}[scope];
  mOpen('🔒 ล็อกผลการเรียน',`<p style="margin-top:0">ขอบเขต: <b>${esc(lb)}</b> (${T.length} วิชา)</p>
    <div class="mFg"><label>ระดับการล็อก</label><select class="mIn" id="lkLv"><option value="draft">DRAFT — ส่งผลให้วิชาการตรวจ</option>${fin?'<option value="final" selected>FINAL — หลังประกาศผล</option>':''}</select></div>
    <div class="mFg"><label>หมายเหตุ</label><input class="mIn" id="lkNote" placeholder="เช่น ประกาศผลภาคเรียนที่ 1"></div>
    <p class="hint" style="margin:0">ระบบบันทึกเวอร์ชันสำรองก่อนล็อก · ประวัติ Undo จะถูกล้าง · รายวิชาที่ท่านไม่มีสิทธิ์จะถูกข้าม</p>`,
    [{t:'ยกเลิก'},{t:'🔒 ล็อก',cls:'dan',fn:()=>doLock(T,scope,$('lkLv').value,$('lkNote').value.trim())}]);}
function doLock(T,scope,lv,note){if(lv==='final'&&!can('lockFinal'))lv='draft';
  const ok=T.filter(({sheet})=>owns(sheet)&&!(sheet.lock&&sheet.lock.lv==='final'&&!can('lockFinal'))),skip=T.length-ok.length;
  if(!ok.length){toast('ไม่มีรายวิชาที่ท่านล็อกได้','er');return false;}
  if(typeof histAdd==='function')histAdd(`ก่อนล็อก ${LK_TXT[lv]} (${ok.length} วิชา)`,'lock');
  ok.forEach(({room,sheet})=>{sheet.lock={lv,scope:scope==='term1'?'term1':'sheet',by:ME.uid,byName:ME.name,t:Date.now(),note};
    A({type:'lock',src:'lock',room:roomLabel(room),sheet:sheetLabel(sheet),sheetId:sheet.id,field:scope==='term1'?'ล็อกภาคเรียนที่ 1':'ล็อกผลการเรียน',n:LK_TXT[lv],why:note});});
  undoClear();saveNow();lockDone();toast(`🔒 ล็อก ${LK_TXT[lv]} แล้ว ${ok.length} วิชา${skip?` · ข้าม ${skip} วิชา`:''}`,'ok',4000);}
function quickLock(){openLock('sheet');}
function lockAfterVerify(){const sc=(typeof VF!=='undefined'&&VF&&VF.scope)||'sheet';openLock(sc==='all'?'all':sc==='room'?'room':'sheet');}
function canUnlockFull(sh){const L=sh&&sh.lock;if(!L||!ME)return false;if(can('unlock'))return true;return L.lv==='draft'&&owns(sh)&&can('lock');}
function whyModal(title,html,okTxt,fn){const c=lockCfg();
  mOpen(title,`${html}<div class="mFg"><label>เหตุผล${c.minLen?' (อย่างน้อย 10 ตัวอักษร)':''} — บันทึกใน Audit Log</label><input class="mIn" id="whyIn"></div>`,
    [{t:'ยกเลิก'},{t:okTxt,cls:'pri',fn:()=>{const w=$('whyIn').value.trim();if(w.length<(c.minLen?10:1)){toast(c.minLen?'กรุณาระบุเหตุผลอย่างน้อย 10 ตัวอักษร':'กรุณาระบุเหตุผล','er');$('whyIn').focus();return false;}fn(w);}}]);}
function unlockSheet(id){const f=findSheet(id);if(!f||!f.sheet.lock)return;const sh=f.sheet;
  if(DB.locks.system){toast(lockMsg(sh),'er',4000);return;}
  if(!canUnlockFull(sh)){toast('ปลดล็อก FINAL ได้เฉพาะวิชาการ/ผู้ดูแลระบบ — กด “ขอเปิดแก้ไข” แทน','er',4000);return;}
  whyModal('🔓 ปลดล็อกถาวร — '+sheetLabel(sh),'<p style="margin-top:0">รายวิชาจะกลับเป็น “ยังไม่ล็อก” ทุกคนที่มีสิทธิ์แก้ได้ทันที</p>','🔓 ปลดล็อก',w=>{
    const o=LK_TXT[sh.lock.lv];sh.lock=null;saveNow();A({type:'lock',src:'lock',room:roomLabel(f.room),sheet:sheetLabel(sh),sheetId:sh.id,field:'ปลดล็อกถาวร',o,n:'ไม่ล็อก',why:w});
    lockDone();toast('🔓 ปลดล็อกแล้ว','ok');});}
function unlockRoomAll(){if(!can('unlock')){toast('ใช้ได้เฉพาะวิชาการ/ผู้ดูแลระบบ','er');return;}const r=curRoom(),L=r?r.sheets.filter(s=>s.lock):[];
  if(!L.length){toast('ห้องนี้ไม่มีรายวิชาที่ล็อก','wn');return;}
  whyModal('🔓 ปลดล็อกทุกวิชาในห้อง '+roomLabel(r),`<p style="margin-top:0">ปลดล็อก ${L.length} วิชา</p>`,'🔓 ปลดล็อกทั้งห้อง',w=>{
    L.forEach(s=>{const o=LK_TXT[s.lock.lv];s.lock=null;A({type:'lock',src:'lock',room:roomLabel(r),sheet:sheetLabel(s),sheetId:s.id,field:'ปลดล็อกถาวร (ทั้งห้อง)',o,n:'ไม่ล็อก',why:w});});
    saveNow();lockDone();toast(`🔓 ปลดล็อก ${L.length} วิชาแล้ว`,'ok');});}
function unlockSystem(){if(!can('lockSystem')){toast('ปลดล็อก SYSTEM ได้เฉพาะผู้ดูแลระบบ','er');return;}if(!DB.locks.system)return;
  whyModal('🔓 ปลดล็อกทั้งระบบ (SYSTEM)','<p style="margin-top:0">ทุกคนจะกลับมาแก้ไขได้ตามสิทธิ์และสถานะล็อกรายวิชา</p>','🔓 ปลดล็อก SYSTEM',w=>{
    DB.locks.system=null;saveNow();A({type:'lock',src:'lock',field:'ปลดล็อกทั้งระบบ (SYSTEM)',o:'SYSTEM',n:'ไม่ล็อก',why:w});lockDone();toast('🔓 ปลดล็อก SYSTEM แล้ว','ok');});}
function openNow(f,by,byName,m,why){f.sheet.lock.open={by,byName,until:Date.now()+m*60000,why,t:Date.now(),appr:ME.name};saveNow();
  A({type:'lock',src:'lock',room:roomLabel(f.room),sheet:sheetLabel(f.sheet),sheetId:f.sheet.id,field:'เปิดแก้ไขชั่วคราว'+(by!==ME.uid?' ให้ '+byName:''),n:m+' นาที',why});lockDone();}
function openUnlock(sid){const f=sid?findSheet(sid):(curSheet()?{room:curRoom(),sheet:curSheet()}:null),sh=f&&f.sheet;
  if(!ME||!sh){toast('ยังไม่ได้เลือกรายวิชา','wn');return;}
  if(DB.locks.system){if(can('lockSystem'))unlockSystem();else toast(lockMsg(sh),'er',4000);return;}
  if(ME.role==='viewer'){toast(lockMsg(sh),'er');return;}if(!sh.lock){toast('รายวิชานี้ไม่ได้ล็อก','wn');return;}
  if(!owns(sh)){toast(lockMsg(sh),'er',4000);return;}if(canOpen(sh)){toast('รายวิชานี้เปิดแก้ไขอยู่แล้ว','wn');return;}
  const direct=can('unlock')||sh.lock.lv==='draft',pend=DB.lockReq.find(q=>q.sheetId===sh.id&&q.by===ME.uid&&q.status==='pending');
  if(!direct&&pend){toast('ท่านส่งคำขอสำหรับรายวิชานี้แล้ว — รอวิชาการ/ผู้ดูแลระบบอนุมัติ','wn',4000);goTab('p13');return;}
  const c=lockCfg(),mins=[[30,'30 นาที'],[60,'1 ชั่วโมง'],[180,'3 ชั่วโมง'],[480,'8 ชั่วโมง']];
  mOpen(direct?'🔓 เปิดแก้ไขชั่วคราว':'📨 ขอเปิดแก้ไข (ล็อก FINAL)',`<p style="margin-top:0"><b>${esc(sheetLabel(sh))}</b> · ห้อง ${esc(roomLabel(f.room))} · ล็อก ${LK_TXT[sh.lock.lv]} โดย ${esc(sh.lock.byName||'-')}</p>
    <div class="mFg"><label>เหตุผล</label><select class="mIn" id="ulR">${LK_REASONS.map(x=>`<option>${x}</option>`).join('')}</select></div>
    <div class="mFg"><label>รายละเอียด${c.minLen?' (อย่างน้อย 10 ตัวอักษร)':''}</label><textarea class="mIn" id="ulD" rows="3" placeholder="เช่น ด.ช.ตัวอย่าง ส่งงานที่ 3 เพิ่ม"></textarea></div>
    <div class="mFg"><label>ระยะเวลา</label><select class="mIn" id="ulM">${mins.map(([v,t])=>`<option value="${v}"${v===c.min?' selected':''}>${t}</option>`).join('')}</select></div>
    ${direct?'':'<div class="note" style="margin:0">ล็อก FINAL — คำขอจะไปที่วิชาการ/ผู้ดูแลระบบให้อนุมัติที่แท็บ 🔒</div>'}`,
    [{t:'ยกเลิก'},{t:direct?'🔓 เปิดแก้ไข':'📨 ส่งคำขอ',cls:'pri',fn:()=>{const r=$('ulR').value,d=$('ulD').value.trim(),m=+$('ulM').value;
      if(c.minLen&&d.length<10){toast('กรุณาระบุรายละเอียดอย่างน้อย 10 ตัวอักษร','er');$('ulD').focus();return false;}const why=r+(d?': '+d:'');
      if(direct){openNow(f,ME.uid,ME.name,m,why);toast(`🔓 เปิดแก้ไขแล้ว ${m} นาที`,'ok');return;}
      DB.lockReq.push({id:uid('q'),t:Date.now(),by:ME.uid,byName:ME.name,sheetId:sh.id,room:roomLabel(f.room),sheet:sheetLabel(sh),reason:r,detail:d,min:m,status:'pending'});
      if(DB.lockReq.length>200)DB.lockReq.splice(0,DB.lockReq.length-200);saveNow();
      A({type:'lock',src:'lock',room:roomLabel(f.room),sheet:sheetLabel(sh),sheetId:sh.id,field:'ส่งคำขอเปิดแก้ไข',n:m+' นาที',why});lockDone();toast('📨 ส่งคำขอแล้ว — รอการอนุมัติ','ok',4000);}}]);}
function relockNow(sid){const f=sid?findSheet(sid):(curSheet()?{room:curRoom(),sheet:curSheet()}:null),sh=f&&f.sheet;if(!sh||!sh.lock||!sh.lock.open)return;
  if(!(sh.lock.open.by===ME.uid||can('unlock'))){toast('ล็อกกลับได้เฉพาะผู้ที่เปิด หรือวิชาการ/ผู้ดูแลระบบ','er');return;}
  delete sh.lock.open;undoClear();saveNow();A({type:'lock',src:'lock',room:roomLabel(f.room),sheet:sheetLabel(sh),sheetId:sh.id,field:'ล็อกกลับ'});lockDone();toast('🔒 ล็อกกลับแล้ว','ok');}
function reqDecide(id,ok){if(!can('unlock'))return;const q=DB.lockReq.find(x=>x.id===id);if(!q||q.status!=='pending')return;const f=findSheet(q.sheetId);
  if(ok&&(!f||!f.sheet.lock)){q.status='void';saveNow();lockDone();toast('รายวิชานี้ไม่ได้ล็อกแล้ว — ปิดคำขอให้','wn');return;}
  const done=note=>{q.status=ok?'approved':'rejected';q.decBy=ME.name;q.decT=Date.now();q.decNote=note||'';
    if(ok)openNow(f,q.by,q.byName,q.min,q.reason+(q.detail?': '+q.detail:'')+' (อนุมัติโดย '+ME.name+')');
    else{saveNow();A({type:'lock',src:'lock',room:q.room,sheet:q.sheet,sheetId:q.sheetId,field:'ปฏิเสธคำขอเปิดแก้ไขของ '+q.byName,why:note});lockDone();}
    toast(ok?'✅ อนุมัติแล้ว':'✖ ปฏิเสธคำขอแล้ว','ok');};
  if(ok)done();else mOpen('✖ ปฏิเสธคำขอ',`<div class="mFg"><label>เหตุผลที่ปฏิเสธ (ไม่บังคับ)</label><input class="mIn" id="rjW"></div>`,[{t:'ยกเลิก'},{t:'✖ ปฏิเสธ',cls:'dan',fn:()=>done($('rjW').value.trim())}]);}
function reqCancel(id){const q=DB.lockReq.find(x=>x.id===id);if(!q||q.by!==ME.uid||q.status!=='pending')return;q.status='cancel';saveNow();
  A({type:'lock',src:'lock',room:q.room,sheet:q.sheet,sheetId:q.sheetId,field:'ยกเลิกคำขอเปิดแก้ไข'});lockDone();}
function lkStatus(sh){const st=lockState(sh);return st==='sys'?'<span class="rbg l-system">🛑 SYSTEM</span>':st==='open'?'<span class="rbg l-open">🔓 เปิดชั่วคราว</span>'
  :st==='lock'?`<span class="rbg l-${sh.lock.lv}">🔒 ล็อก</span>`:'<span class="rbg l-none">ยังไม่ล็อก</span>';}
function reqBadge(q){return{pending:'<span class="rbg s-pending">รออนุมัติ</span>',approved:'<span class="rbg s-approved">อนุมัติ</span>',rejected:'<span class="rbg s-rejected">ปฏิเสธ</span>',
  cancel:'<span class="rbg l-none">ยกเลิก</span>',void:'<span class="rbg l-none">ปิดคำขอ</span>'}[q.status]||esc(q.status);}
function renderLockPane(){if(!$('lkBody')||!ME)return;const S=allSheets(),r=curRoom(),all=$('lkShowAll').checked,P=DB.lockReq.filter(q=>q.status==='pending');
  $('lkNAll').textContent=S.length;$('lkNOn').textContent=S.filter(x=>x.sheet.lock).length;$('lkNOpen').textContent=S.filter(x=>openOf(x.sheet)).length;
  $('lkNFree').textContent=S.filter(x=>!x.sheet.lock).length;$('lkNReq').textContent=P.length;$('lkRoomT').textContent=all?'ทุกห้อง':r?'ห้อง '+roomLabel(r):'—';
  const c=lockCfg();$('lkDefMin').value=c.min;$('lkWarn').value=c.warn;$('lkIdle').value=c.idle;$('lkAuto').checked=c.auto;$('lkMinLen').checked=c.minLen;
  const L=all?S:(r?r.sheets.map(s=>({room:r,sheet:s})):[]);let h='';
  if(DB.locks.system){const y=DB.locks.system;h+=`<tr style="background:#faf5ff"><td colspan="4" style="text-align:left"><b>🛑 ทั้งระบบ</b></td><td>${lkStatus(null)}</td><td>SYSTEM</td><td>${esc(y.byName||'')}</td><td>${thDT(y.t)}</td><td>—</td><td style="text-align:left;white-space:normal">${esc(y.note||'')}</td><td>${can('lockSystem')?'<button type="button" class="b2 nolk" onclick="unlockSystem()">🔓 ปลด SYSTEM</button>':''}</td></tr>`;}
  h+=L.map(({room,sheet:s})=>{const k=s.lock,o=openOf(s),btn=[];
    if(!k){if(can('lock')&&owns(s))btn.push(`<button type="button" class="b4 nolk" onclick="selSheet('${s.id}');openLock('sheet')">🔒 ล็อก</button>`);}
    else if(!DB.locks.system){if(o){if(o.by===ME.uid||can('unlock'))btn.push(`<button type="button" class="b4 nolk" onclick="relockNow('${s.id}')">🔒 ล็อกกลับ</button>`);}
      else if(ME.role!=='viewer'&&owns(s))btn.push(`<button type="button" class="b3 nolk" onclick="openUnlock('${s.id}')">🔓 ${can('unlock')||k.lv==='draft'?'เปิดชั่วคราว':'ขอเปิดแก้ไข'}</button>`);
      if(canUnlockFull(s))btn.push(`<button type="button" class="b2 nolk" onclick="unlockSheet('${s.id}')">ปลดล็อกถาวร</button>`);}
    return `<tr><td>${esc(roomLabel(room))}</td><td>${esc(s.code)}</td><td style="text-align:left">${esc(s.name)}</td><td style="text-align:left">${esc(s.tea||s.ownerName||'')}</td>
      <td>${lkStatus(s)}</td><td>${k?LK_TXT[k.lv]+(k.scope==='term1'?'<br><small>ภาค 1</small>':''):'—'}</td><td>${esc(k?k.byName||'':'')}</td><td>${k?thDT(k.t):''}</td>
      <td>${o?tm(o.until)+' น.<br><small>'+esc(o.byName)+'</small>':'—'}</td><td style="text-align:left;white-space:normal;min-width:160px">${esc(o?o.why:(k&&k.note)||'')}</td><td><div class="uAct">${btn.join('')}</div></td></tr>`;}).join('');
  $('lkBody').innerHTML=h||'<tr><td colspan="11" style="padding:16px;color:var(--mut)">ยังไม่มีรายวิชา</td></tr>';
  const Q=[...DB.lockReq].sort((a,b)=>b.t-a.t).filter(q=>can('unlock')||roleHas('unlock')||q.by===ME.uid).slice(0,100);$('lkReqCnt').textContent=P.length;
  $('lkReqBody').innerHTML=Q.map(q=>`<tr><td>${thDT(q.t)}</td><td>${esc(q.byName)}</td><td style="text-align:left">${esc(q.room)} · ${esc(q.sheet)}</td>
    <td colspan="2" style="text-align:left;white-space:normal;min-width:200px"><b>${esc(q.reason)}</b>${q.detail?'<br>'+esc(q.detail):''}${q.decNote?'<br><small>ผู้อนุมัติ: '+esc(q.decNote)+'</small>':''}</td>
    <td>${q.min} นาที</td><td>${reqBadge(q)}</td><td><div class="uAct">${q.status==='pending'?(can('unlock')?`<button type="button" class="b3 nolk" onclick="reqDecide('${q.id}',true)">✅ อนุมัติ</button><button type="button" class="b4 nolk" onclick="reqDecide('${q.id}',false)">✖ ปฏิเสธ</button>`:'')
      +(q.by===ME.uid?`<button type="button" class="b2 nolk" onclick="reqCancel('${q.id}')">ยกเลิก</button>`:''):esc(q.decBy||'')}</div></td></tr>`).join('')
    ||'<tr><td colspan="8" style="padding:14px;color:var(--mut)">ไม่มีคำขอเปิดแก้ไข</td></tr>';}
/* นาฬิกาเปิดแก้ไข · ล็อกกลับอัตโนมัติ · ออกเมื่อไม่ใช้งาน (ทุก 1 วินาที) */
function lockTick(){if(!ME||!DB)return;const now=Date.now(),c=lockCfg();
  if(c.idle>0&&now-LAST_ACT>c.idle*60000){doLogout(true,'idle');return;}
  let ch=false;allSheets().forEach(({room,sheet})=>{const o=sheet.lock&&sheet.lock.open;if(o&&o.until<=now&&o.by===ME.uid){delete sheet.lock.open;ch=true;
    A({type:'lock',src:'lock',room:roomLabel(room),sheet:sheetLabel(sheet),sheetId:sheet.id,field:'ล็อกกลับอัตโนมัติ (หมดเวลาเปิดแก้ไข)'});}});
  const sh=curSheet(),o=sh&&openOf(sh),cd=$('cdown');
  if(o&&canOpen(sh)){const left=Math.max(0,o.until-now),s=Math.floor(left/1000);$('cdT').textContent=pad(Math.floor(s/60))+':'+pad(s%60);cd.className='on'+(left<60000?' urg':'');
    const wk=sh.id+':'+o.until;if(c.warn>0&&left<=c.warn*60000&&!LK_WARNED[wk]){LK_WARNED[wk]=1;toast(`⏰ เวลาเปิดแก้ไข ${sheetLabel(sh)} เหลือไม่ถึง ${c.warn} นาที`,'wn',6000);}}
  else cd.className='';
  if(ch){undoClear();saveNow();}
  const id=sh?sh.id:'',st=sh?lockState(sh)+(o?o.by:''):'';
  if(ch||(id===LK_LAST.id&&st!==LK_LAST.st))lockDone();LK_LAST={id,st};}

/* ---------- 6) แสดงผลตามสิทธิ์ · แถบล็อก · ป้ายเมนู ---------- */
function applyPerm(){$('[data-perm]').forEach(e=>e.classList.toggle('permX',!roleHas(e.dataset.perm)));}
function lkbarUpd(){const b=$('lkbar'),sh=curSheet();if(!b)return;if(!ME){b.className='';document.body.classList.remove('lk');return;}
  let show=false,cls='',T='',M='',req=false,re=false;
  if(ME.role==='viewer'){show=true;cls='inf';T='👁 สิทธิ์ผู้ดูอย่างเดียว';M='ดู พิมพ์ และ Export ได้ · แก้ไขข้อมูลไม่ได้';}
  else if(DB.locks.system){const y=DB.locks.system;show=true;T='🛑 ระบบถูกล็อก SYSTEM';M=`โดย ${y.byName||'-'} เมื่อ ${thDT(y.t)}${y.note?' · '+y.note:''}`;req=can('lockSystem');}
  else if(sh&&!owns(sh)){show=true;cls='inf';T='🔒 ไม่ใช่รายวิชาของท่าน';M='ดูได้อย่างเดียว — ให้ผู้ดูแลระบบกำหนดห้อง/วิชาให้ที่แท็บ 👤';}
  else if(sh&&sh.lock){const k=sh.lock,o=openOf(sh);
    if(o&&canOpen(sh)){show=true;cls='opn';T=`🔓 เปิดแก้ไขชั่วคราวถึง ${tm(o.until)} น.`;M=`${o.byName} · ${o.why}`;re=o.by===ME.uid||can('unlock');}
    else if(o){show=true;T=`🔒 ${o.byName} กำลังเปิดแก้ไขถึง ${tm(o.until)} น.`;M='ท่านแก้ไม่ได้ระหว่างนี้';}
    else if(k.scope==='term1'){show=true;cls='inf';T=`🔒 ภาคเรียนที่ 1 ล็อกแล้ว (${LK_TXT[k.lv]})`;M='แก้ได้เฉพาะภาคเรียนที่ 2 · ต้องแก้ภาค 1 ให้กด “ขอเปิดแก้ไข”';req=true;}
    else{show=true;T=`🔒 รายวิชานี้ล็อก ${LK_TXT[k.lv]} โดย ${k.byName||'-'}`;M=`${thDT(k.t)}${k.note?' · '+k.note:''}`;req=true;}}
  b.className=show?('on '+cls).trim():'';$('lkT').textContent=T;$('lkM').textContent=M;
  $('lkReq').style.display=req?'':'none';
  $('lkReq').textContent=DB.locks.system?'🔓 ปลดล็อก SYSTEM':(sh&&sh.lock&&(can('unlock')||sh.lock.lv==='draft')?'🔓 เปิดแก้ไขชั่วคราว (ระบุเหตุผล)':'🔓 ขอเปิดแก้ไข (ระบุเหตุผล)');
  $('lkRe').style.display=re?'':'none';
  const lk=sh?!(canEditSheet(sh)||(sh.lock&&sh.lock.scope==='term1'&&canEditSheet(sh,2))):!can('edit');document.body.classList.toggle('lk',lk);}
function navBadges(){const n=allSheets().filter(x=>x.sheet.lock).length,b=$('navLk');if(b){b.textContent=n+(DB.locks.system?' 🛑':'');b.className='bd'+(n||DB.locks.system?'':' ok');}
  const a=$('navAd');if(a)a.textContent=audToday();
  const u=$('navUs');if(u){const p=isCloud()&&can('users')?USERS.filter(x=>x.status==='pending').length:0;u.textContent=p;u.style.display=p?'':'none';}
  const nvA=document.querySelector('.nv[data-p="p14"]');if(nvA)nvA.style.display=roleHas('audit')?'':'none';}
function v8AfterRender(){if(!DB||!ME)return;applyPerm();lkbarUpd();navBadges();updateUserUI();
  const t=$('lkTermBtn');if(t){const s=curSheet();t.style.display=s&&s.yearMode&&roleHas('lockFinal')?'':'none';}}
function v8Render(id){if(!ME)return;if(id==='p11')renderCloudPane();else if(id==='p13')renderLockPane();else if(id==='p14')renderAudit();
  else if(id==='p15'){renderMe();renderUsers();secLoad();}}
function v8Refresh(){if(typeof renderAll==='function')renderAll();else{v8AfterRender();v8Render(curTab());}}
function updateUserUI(){if(!ME)return;const r=ME.role;$('uAv').textContent=(ME.name||'?').trim().charAt(0)||'?';$('uName').textContent=ME.name;
  $('uRole').className='rbg r-'+r;$('uRole').textContent=ROLE_TXT[r]||r;
  $('uMeta').textContent=isCloud()?`${ME.email} · บัญชีคลาวด์${LOCAL_ME?' · เข้าเครื่องด้วย '+LOCAL_ME.user:''}`:`ชื่อผู้ใช้: ${ME.user} · บัญชีในเครื่องนี้`;
  $('uMode').className='st '+(isCloud()?'ok':'');$('uModeTxt').textContent=isCloud()?'คลาวด์':'ในเครื่อง';}
function renderMe(){if(!ME)return;$('meAv').textContent=$('uAv').textContent;$('meName').textContent=ME.name;$('meRole').className='rbg r-'+ME.role;$('meRole').textContent=ROLE_TXT[ME.role];
  $('meMeta').textContent=(isCloud()?`อีเมล: ${ME.email} · บัญชีคลาวด์`:`ชื่อผู้ใช้: ${ME.user} · บัญชีในเครื่องนี้`)+(ME.role==='teacher'?` · ดูแล: ${asgTxt(ME.rooms,ME.sheets)} + วิชาที่สร้างเอง`:'');
  $('myPerm').innerHTML=PERM_TXT.map(([p,t])=>{const y=roleHas(p);return `<span class="${y?'y':'n'}">${y?'✅':'—'} ${t}</span>`;}).join('');}

/* ---------- 7) บัญชีผู้ใช้ในเครื่อง ---------- */
const luAll=()=>{const a=lsGet(LU_KEY,[]);return Array.isArray(a)?a:[];};
const luSave=a=>lsSet(LU_KEY,a);
const luFind=id=>luAll().find(u=>u.id===id);
const luAdmins=L=>(L||luAll()).filter(u=>u.role==='admin'&&u.status==='approved').length;
function luSessSet(id,rem){try{sessionStorage.setItem(LU_SESS,id);}catch(e){}if(rem)lsSet(LU_REM,{id,exp:Date.now()+364*864e5});else localStorage.removeItem(LU_REM);}
function luSessGet(){let id=null;try{id=sessionStorage.getItem(LU_SESS);}catch(e){}if(!id){const r=lsGet(LU_REM,null);if(r&&r.exp>Date.now())id=r.id;}return id;}
function luSessClr(){try{sessionStorage.removeItem(LU_SESS);}catch(e){}localStorage.removeItem(LU_REM);}
function lgMsg(id,html,type){const e=$(id);if(!e)return;e.className='lgMsg on '+(type||'er');e.innerHTML=html;}
function lgClr(){$('#lgate .lgMsg').forEach(m=>{m.className='lgMsg';m.innerHTML='';});$('#lgate .lgIn').forEach(i=>i.classList.remove('bad'));}
function lgBad(id,msgId,msg){const e=$(id);if(e){e.classList.remove('bad');void e.offsetWidth;e.classList.add('bad');e.focus();}lgMsg(msgId,msg);return false;}
function lgBusy(id,on,txt){const b=$(id);if(!b)return;b.disabled=on;b.classList.toggle('busy',on);if(txt)b.lastElementChild.textContent=txt;}
function lgEye(id,b){const e=$(id);e.type=e.type==='password'?'text':'password';b.textContent=e.type==='password'?'👁':'🙈';}
const togglePw=lgEye;
function lgView(v){$('lgvSetup').classList.toggle('on',v==='setup');$('lgvLogin').classList.toggle('on',v==='login');lgClr();
  if(v==='login'){const sn=schoolName();$('llSub').textContent=(sn?sn+' · ':'')+'ระบบตัดเกรดนักเรียน v'+VER;$('llFoot').textContent=`บัญชีผู้ใช้ในเครื่องนี้ ${luAll().length} บัญชี`;}
  setTimeout(()=>{const f=$(v==='setup'?'lsName':'llUser');if(f&&!$('lgate').classList.contains('off'))f.focus();},80);}
function showGate(msg,type){$('gate').classList.add('off');$('lgate').classList.remove('off');$('ubar').classList.remove('on');
  lgView(luAll().length?'login':'setup');if(msg)lgMsg('llMsg',msg,type||'wn');}
async function lgSetup(){lgClr();
  if(luAll().length){lgView('login');lgMsg('llMsg','เครื่องนี้มีบัญชีผู้ดูแลระบบแล้ว — กรุณาเข้าใช้งาน','wn');return;}
  const name=$('lsName').value.trim().replace(/\s+/g,' '),user=$('lsUser').value.trim().toLowerCase(),pw=$('lsPw').value,pw2=$('lsPw2').value;
  if(name.length<2)return lgBad('lsName','lsMsg','กรุณากรอกชื่อที่แสดง');
  if(!LU_USER_RE.test(user))return lgBad('lsUser','lsMsg','ชื่อผู้ใช้ต้องเป็นภาษาอังกฤษตัวเล็ก ตัวเลข หรือ . _ - ยาว 3–30 ตัว');
  if(pw.length<LU_MINPW)return lgBad('lsPw','lsMsg',`รหัสผ่านต้องยาวอย่างน้อย ${LU_MINPW} ตัวอักษร`);
  if(pw!==pw2)return lgBad('lsPw2','lsMsg','ยืนยันรหัสผ่านไม่ตรงกัน');
  lgBusy('lsBtn',true,'กำลังสร้างบัญชี…');
  try{const salt=randHex(16),u={id:uid('L'),name,user,role:'admin',status:'approved',salt,hash:await luHash(salt,pw),rooms:[],sheets:[],
      created:Date.now(),by:'ระบบ (บัญชีแรก)',tries:0,until:0,lastSeen:0};
    if(luAll().length){lgView('login');return;}
    if(!luSave([u])){lgMsg('lsMsg','บันทึกบัญชีไม่สำเร็จ — เบราว์เซอร์อาจบล็อกการเก็บข้อมูล (โหมดไม่ระบุตัวตน?)');return;}
    ['lsPw','lsPw2'].forEach(i=>$(i).value='');luSessSet(u.id,false);luEnter(u,true);}
  catch(e){lgMsg('lsMsg','สร้างบัญชีไม่สำเร็จ: '+esc(e&&e.message||e));}
  finally{lgBusy('lsBtn',false,'✅ สร้างบัญชีและเริ่มใช้งาน');}}
async function lgLogin(){lgClr();const user=$('llUser').value.trim().toLowerCase(),pw=$('llPw').value,now=Date.now();
  if(!user)return lgBad('llUser','llMsg','กรุณากรอกชื่อผู้ใช้');if(!pw)return lgBad('llPw','llMsg','กรุณากรอกรหัสผ่าน');
  const L=luAll(),u=L.find(x=>x.user===user);
  if(!u){$('llPw').value='';return lgBad('llPw','llMsg','ชื่อผู้ใช้หรือรหัสผ่านไม่ถูกต้อง');}
  if(u.until>now)return lgMsg('llMsg',`ใส่รหัสผิดหลายครั้ง — ลองใหม่ได้ใน ${Math.ceil((u.until-now)/60000)} นาที`);
  lgBusy('llBtn',true,'กำลังตรวจสอบ…');
  try{if(await luHash(u.salt,pw,u.hash)!==u.hash){u.tries=(u.tries||0)+1;let m;
      if(u.tries>=5){u.until=now+5*60000;u.tries=0;m='ใส่รหัสผิด 5 ครั้ง — ระงับบัญชีนี้ชั่วคราว 5 นาที';}else m=`ชื่อผู้ใช้หรือรหัสผ่านไม่ถูกต้อง (เหลือ ${5-u.tries} ครั้ง)`;
      luSave(L);$('llPw').value='';return lgBad('llPw','llMsg',m);}
    if(u.status!=='approved')return lgMsg('llMsg','บัญชีนี้ถูกระงับการใช้งาน — ติดต่อผู้ดูแลระบบ');
    $('llPw').value='';luSessSet(u.id,$('llRem').checked);luEnter(u);}
  finally{lgBusy('llBtn',false,'เข้าใช้งาน');}}
function luEnter(u,first,silent){const L=luAll(),x=L.find(y=>y.id===u.id);if(x){x.lastSeen=Date.now();x.tries=0;x.until=0;luSave(L);}
  ME={mode:'local',lid:u.id,uid:u.id,user:u.user,name:u.name,email:'',role:u.role,status:'approved',rooms:[...(u.rooms||[])],sheets:[...(u.sheets||[])]};
  LOCAL_ME=clone(ME);enterApp(silent);
  if(first)setTimeout(()=>toast('👑 สร้างบัญชีผู้ดูแลระบบแล้ว — แนะนำให้เพิ่มผู้ดูแลระบบคนที่ 2 ที่แท็บ 👤 ผู้ใช้ & สิทธิ์','ok',7000),700);}
function enterApp(silent){$('lgate').classList.add('off');$('gate').classList.add('off');$('ubar').classList.add('on');LAST_ACT=Date.now();
  if(!silent)A({type:'user',src:'manual',field:'เข้าสู่ระบบ ('+ME.user+')'});setCloud('','ออฟไลน์ (เก็บในเครื่อง)');updateUserUI();
  const tab=(lsGet(K.UI,{})||{}).tab;if(tab&&$(tab))goTab(tab);v8Refresh();
  if($('fxBy')&&!$('fxBy').value)$('fxBy').value=ME.name;if(!silent)toast('👋 สวัสดี '+ME.name,'ok');autoCloud();}
function luSyncMe(){if(!LOCAL_ME)return;const u=luFind(LOCAL_ME.lid);if(!u)return;
  const p={name:u.name,role:u.role,user:u.user,rooms:[...(u.rooms||[])],sheets:[...(u.sheets||[])]};Object.assign(LOCAL_ME,p);
  if(ME&&ME.mode==='local'){Object.assign(ME,clone(p));v8Refresh();}}
function doLogout(silent,why){if(!ME){showGate();return;}
  const go=async()=>{if(lockCfg().auto)allSheets().forEach(({room,sheet})=>{const o=sheet.lock&&sheet.lock.open;if(o&&o.by===ME.uid){delete sheet.lock.open;
      A({type:'lock',src:'lock',room:roomLabel(room),sheet:sheetLabel(sheet),sheetId:sheet.id,field:'ล็อกกลับอัตโนมัติ (ออกจากระบบ)'});}});
    A({type:'user',src:'manual',field:why==='idle'?'ออกจากระบบอัตโนมัติ (ไม่ได้ใช้งาน)':'ออกจากระบบ'});saveNow();lsSet(K.AUDIT,AUD);lsSet(K.AQ,AQ);
    if(isCloud()){try{await pushChanged();await auditSyncNow(true);}catch(e){}}
    if(FB){fbDisconnect(true);[ME_REF,USERS_REF].forEach(r=>r&&r.off());ME_REF=USERS_REF=null;try{await FB.auth.signOut();}catch(e){}}
    luSessClr();ME=null;LOCAL_ME=null;USERS=[];undoClear();dpClose();mClose();
    document.body.classList.remove('lk');$('lkbar').className='';$('cdown').className='';setCloud('','ออฟไลน์ (เก็บในเครื่อง)');
    showGate(why==='idle'?'⏱ ออกจากระบบอัตโนมัติเพราะไม่ได้ใช้งานนาน':'','wn');};
  silent?go():mConfirm('🚪 ออกจากระบบ','ต้องการออกจากระบบหรือไม่?'+(isCloud()?' ข้อมูลที่ยังไม่ขึ้นคลาวด์จะถูกส่งก่อนออก':'')+(lockCfg().auto?' · รายวิชาที่ท่านเปิดแก้ไขไว้จะล็อกกลับ':''),'ออกจากระบบ',go);}

/* ---------- 8) 👤 จัดการผู้ใช้ (ในเครื่อง + คลาวด์) ---------- */
function luUI(local){const a=$('luAddBtn'),r=$('usRefresh');if(a)a.style.display=local?'':'none';if(r)r.style.display=local?'none':'';
  if($('usColId'))$('usColId').textContent=local?'ชื่อผู้ใช้':'อีเมล';if(!local&&$('luWarn'))$('luWarn').style.display='none';}
function asgModal(title,R,S,onSave){const rs=new Set(R||[]),ss=new Set(S||[]);
  const html=DB.rooms.length?'<div class="asg">'+DB.rooms.map(r=>`<label class="rm"><input type="checkbox" class="asR" value="${r.id}"${rs.has(r.id)?' checked':''}> 🏫 ${esc(roomLabel(r))} <small>(ทุกวิชาในห้อง รวมวิชาที่เพิ่มภายหลัง)</small></label>`
    +r.sheets.map(s=>`<label class="sh"><input type="checkbox" class="asS" value="${s.id}"${ss.has(s.id)?' checked':''}> ${esc(sheetLabel(s))}</label>`).join('')).join('')+'</div>'
    :'<p class="hint">ยังไม่มีห้องเรียน/รายวิชาในระบบ</p>';
  mOpen(title,'<p class="hint" style="margin-top:0">รายวิชาที่ครูสร้างเองเป็นของครูคนนั้นอัตโนมัติ</p>'+html,
    [{t:'ยกเลิก'},{t:'💾 บันทึก',cls:'pri',fn:()=>onSave($('.asR:checked').map(e=>e.value),$('.asS:checked').map(e=>e.value))}],{wide:true});}
function renderUsers(){if(!$('usBody')||!ME)return;if(!can('users')&&!roleHas('users'))return;if(isCloud()){luUI(false);renderCloudUsers();}else{luUI(true);renderLocalUsers();}}
function renderLocalUsers(){const L=luAll(),me=ME.lid;$('usPendCnt').textContent=0;
  $('usPendBody').innerHTML='<tr><td colspan="7" style="padding:14px;color:var(--mut);white-space:normal">บัญชีในเครื่องเพิ่มโดยผู้ดูแลระบบ จึงไม่มีผู้สมัครรออนุมัติ · ผู้สมัครผ่านคลาวด์จะแสดงที่นี่เมื่อเชื่อมบัญชีคลาวด์ (แท็บ ☁️)</td></tr>';
  const q=$('usQ').value.trim().toLowerCase(),rf=$('usRoleF').value,sf=$('usStF').value;
  const R=L.filter(u=>(!q||(u.name+' '+u.user).toLowerCase().includes(q))&&(!rf||u.role===rf)&&(!sf||u.status===sf)).sort((a,b)=>String(a.name).localeCompare(String(b.name),'th'));
  $('usCnt').textContent=`(${R.length}/${L.length} บัญชีในเครื่องนี้)`;
  $('usBody').innerHTML=R.map(u=>`<tr><td style="text-align:left"><b>${esc(u.name)}</b>${u.id===me?' <small>(ท่าน)</small>':''}</td><td class="email">${esc(u.user)}</td>
    <td><span class="rbg r-${u.role}">${ROLE_TXT[u.role]||u.role}</span></td>
    <td><span class="rbg s-${u.status==='approved'?'approved':'rejected'}">${ST_TXT[u.status]||u.status}</span>${u.until>Date.now()?'<br><small class="warn">ล็อกชั่วคราว (ใส่รหัสผิด)</small>':''}</td>
    <td style="text-align:left;white-space:normal">${u.role==='teacher'?esc(asgTxt(u.rooms,u.sheets)):'ทุกห้อง'}</td><td>${u.lastSeen?thDT(u.lastSeen):'—'}</td><td>${esc(u.by||'')}</td>
    <td><div class="uAct"><button type="button" class="b2 nolk" onclick="luEdit('${u.id}')">✏️ แก้ไข</button><button type="button" class="b2 nolk" onclick="luReset('${u.id}')">🔑 ตั้งรหัสใหม่</button>
      ${u.role==='teacher'?`<button type="button" class="b2 nolk" onclick="luAssign('${u.id}')">🏫 ห้อง/วิชา</button>`:''}${u.id!==me?`<button type="button" class="b4 nolk" onclick="luDel('${u.id}')" title="ลบผู้ใช้">🗑</button>`:''}</div></td></tr>`).join('')
    ||'<tr><td colspan="8" style="padding:14px;color:var(--mut)">ไม่พบผู้ใช้</td></tr>';
  const n=luAdmins(L),w=$('luWarn');if(w){w.style.display=n<2?'':'none';
    w.innerHTML=n<2?`⚠️ ตอนนี้มีผู้ดูแลระบบ <b>${n} ท่าน</b> — ถ้าลืมรหัสผ่านจะต้องล้างข้อมูลเบราว์เซอร์ แนะนำให้กด <b>➕ เพิ่มผู้ใช้</b> แล้วตั้งเป็นผู้ดูแลระบบอีก 1 ท่าน`:'';}}
function luAdd(){if(!can('users'))return;
  mOpen('➕ เพิ่มผู้ใช้ในเครื่องนี้',`<div class="mFg"><label>ชื่อ-สกุล (ชื่อที่แสดง)</label><input class="mIn" id="luN" placeholder="นางสาวตัวอย่าง ตัวอย่าง"></div>
    <div class="mFg"><label>ชื่อผู้ใช้ (login) — ภาษาอังกฤษตัวเล็ก ตัวเลข . _ -</label><input class="mIn" id="luU" autocapitalize="off" spellcheck="false" placeholder="teacher01"></div>
    <div class="mFg"><label>สิทธิ์</label><select class="mIn" id="luR">${roleOpts('teacher')}</select></div>
    <div class="mFg"><label>รหัสผ่านเริ่มต้น (อย่างน้อย ${LU_MINPW} ตัว)</label><input type="password" class="mIn" id="luP" autocomplete="new-password"></div>
    <div class="mFg"><label>ยืนยันรหัสผ่าน</label><input type="password" class="mIn" id="luP2" autocomplete="new-password"></div>
    <p class="hint" style="margin:0">ครูผู้สอน: เพิ่มแล้วกด 🏫 เพื่อกำหนดห้อง/วิชา · แจ้งชื่อผู้ใช้และรหัสผ่านให้ผู้ใช้ แล้วให้เปลี่ยนรหัสเองหลังเข้าใช้งาน</p>`,
    [{t:'ยกเลิก'},{t:'💾 เพิ่มผู้ใช้',cls:'pri',keep:true,fn:async()=>{
      const name=$('luN').value.trim().replace(/\s+/g,' '),user=$('luU').value.trim().toLowerCase(),role=$('luR').value,p=$('luP').value,L=luAll();
      if(name.length<2){toast('กรุณากรอกชื่อ-สกุล','er');return;}
      if(!LU_USER_RE.test(user)){toast('ชื่อผู้ใช้ต้องเป็นภาษาอังกฤษตัวเล็ก ตัวเลข . _ - ยาว 3–30 ตัว','er',4000);return;}
      if(L.some(x=>x.user===user)){toast('ชื่อผู้ใช้นี้มีอยู่แล้ว','er');return;}
      if(p.length<LU_MINPW||p!==$('luP2').value){toast(`รหัสผ่านต้องยาวอย่างน้อย ${LU_MINPW} ตัว และยืนยันให้ตรงกัน`,'er',4000);return;}
      const salt=randHex(16);L.push({id:uid('L'),name,user,role,status:'approved',salt,hash:await luHash(salt,p),rooms:[],sheets:[],created:Date.now(),by:ME.name,tries:0,until:0,lastSeen:0});
      luSave(L);A({type:'user',src:'manual',field:'เพิ่มผู้ใช้ในเครื่อง: '+user,n:ROLE_TXT[role]});mClose();renderUsers();toast(`➕ เพิ่ม ${name} (${ROLE_TXT[role]}) แล้ว`,'ok');}}]);}
function luEdit(id){const u=luFind(id);if(!u||!can('users'))return;
  mOpen('✏️ แก้ไขผู้ใช้',`<p class="hint" style="margin-top:0">ชื่อผู้ใช้: <b>${esc(u.user)}</b></p><div class="mFg"><label>ชื่อที่แสดง</label><input class="mIn" id="leN" value="${esc(u.name)}"></div>
    <div class="mFg"><label>สิทธิ์</label><select class="mIn" id="leR">${roleOpts(u.role)}</select></div>
    <div class="mFg"><label>สถานะ</label><select class="mIn" id="leS"><option value="approved"${u.status==='approved'?' selected':''}>ใช้งานได้</option><option value="disabled"${u.status!=='approved'?' selected':''}>ระงับการใช้งาน</option></select></div>`,
    [{t:'ยกเลิก'},{t:'💾 บันทึก',cls:'pri',fn:()=>{const L=luAll(),x=L.find(y=>y.id===id);if(!x)return;
      const name=$('leN').value.trim().replace(/\s+/g,' '),role=$('leR').value,st=$('leS').value;if(name.length<2){toast('ชื่อสั้นเกินไป','er');return false;}
      if(x.role==='admin'&&x.status==='approved'&&(role!=='admin'||st!=='approved')&&luAdmins(L)<=1){toast('ต้องมีผู้ดูแลระบบที่ใช้งานได้อย่างน้อย 1 ท่าน','er',4000);return false;}
      if(id===(LOCAL_ME&&LOCAL_ME.lid)&&st!=='approved'){toast('ระงับบัญชีของตนเองไม่ได้','er');return false;}
      const o=`${ROLE_TXT[x.role]}/${ST_TXT[x.status]}`;Object.assign(x,{name,role,status:st});luSave(L);
      A({type:'user',src:'manual',field:'แก้ไขผู้ใช้ในเครื่อง: '+x.user,o,n:`${ROLE_TXT[role]}/${ST_TXT[st]}`});luSyncMe();renderUsers();toast('💾 บันทึกแล้ว','ok');}}]);}
function luReset(id){const u=luFind(id);if(!u||!can('users'))return;
  mOpen('🔑 ตั้งรหัสผ่านใหม่ — '+u.name,`<div class="mFg"><label>รหัสผ่านใหม่ (อย่างน้อย ${LU_MINPW} ตัว)</label><input type="password" class="mIn" id="lrP" autocomplete="new-password"></div>
    <div class="mFg"><label>ยืนยันรหัสผ่านใหม่</label><input type="password" class="mIn" id="lrP2" autocomplete="new-password"></div>`,
    [{t:'ยกเลิก'},{t:'💾 ตั้งรหัสใหม่',cls:'pri',keep:true,fn:async()=>{const p=$('lrP').value;
      if(p.length<LU_MINPW||p!==$('lrP2').value){toast(`รหัสผ่านต้องยาวอย่างน้อย ${LU_MINPW} ตัว และยืนยันให้ตรงกัน`,'er',4000);return;}
      const L=luAll(),x=L.find(y=>y.id===id);if(!x)return;x.salt=randHex(16);x.hash=await luHash(x.salt,p);x.tries=0;x.until=0;luSave(L);
      A({type:'user',src:'manual',field:'ตั้งรหัสผ่านใหม่ให้ผู้ใช้ในเครื่อง: '+x.user});mClose();renderUsers();toast('🔑 ตั้งรหัสผ่านใหม่แล้ว — แจ้งผู้ใช้ให้เปลี่ยนเองหลังเข้าใช้งาน','ok',4500);}}]);}
function luDel(id){const L=luAll(),u=L.find(x=>x.id===id);if(!u||!can('users'))return;
  if(id===(LOCAL_ME&&LOCAL_ME.lid)){toast('ลบบัญชีของตนเองไม่ได้','er');return;}
  if(u.role==='admin'&&u.status==='approved'&&luAdmins(L)<=1){toast('ต้องมีผู้ดูแลระบบที่ใช้งานได้อย่างน้อย 1 ท่าน','er',4000);return;}
  mConfirm('🗑 ลบผู้ใช้',`ลบบัญชี <b>${esc(u.name)}</b> (${esc(u.user)}) ออกจากเครื่องนี้?<br><small>คะแนนและ Audit Log ที่ผู้ใช้นี้เคยบันทึกไม่ถูกลบ</small>`,'ลบ',()=>{
    luSave(luAll().filter(x=>x.id!==id));A({type:'user',src:'wipe',field:'ลบผู้ใช้ในเครื่อง: '+u.user});renderUsers();toast('ลบผู้ใช้แล้ว','ok');},true);}
function luAssign(id){const u=luFind(id);if(!u||!can('users'))return;
  asgModal('🏫 ห้อง/รายวิชาที่ดูแล — '+u.name,u.rooms,u.sheets,(R,S)=>{const L=luAll(),x=L.find(y=>y.id===id);if(!x)return;x.rooms=R;x.sheets=S;luSave(L);
    A({type:'user',src:'manual',field:'กำหนดห้อง/วิชาให้ '+x.user,n:asgTxt(R,S)});luSyncMe();renderUsers();toast('💾 บันทึกแล้ว','ok');});}
/* ผู้ใช้บนคลาวด์ */
const mapOf=a=>{const o={};(a||[]).forEach(k=>o[k]=true);return Object.keys(o).length?o:null;};
function renderCloudUsers(){const P=USERS.filter(u=>u.status==='pending');$('usPendCnt').textContent=P.length;
  $('usPendBody').innerHTML=P.map(u=>`<tr><td>${thDT(u.created)}</td><td style="text-align:left">${esc(u.name)}</td><td class="email">${esc(u.email)}</td><td>${ROLE_TXT[u.reqRole]||'-'}</td>
    <td><select id="pr_${u.uid}" class="nolk">${roleOpts(u.reqRole&&u.reqRole!=='admin'?u.reqRole:'teacher')}</select></td><td style="text-align:left;white-space:normal">${esc(asgTxt(u.rooms,u.sheets))}</td>
    <td><div class="uAct"><button type="button" class="b3 nolk" onclick="cuApprove('${u.uid}')">✅ อนุมัติ</button><button type="button" class="b2 nolk" onclick="cuAssign('${u.uid}')">🏫</button><button type="button" class="b4 nolk" onclick="cuSet('${u.uid}',{status:'rejected'},'ปฏิเสธผู้สมัคร')">✖ ปฏิเสธ</button></div></td></tr>`).join('')
    ||'<tr><td colspan="7" style="padding:14px;color:var(--mut)">ไม่มีผู้สมัครรออนุมัติ</td></tr>';
  const q=$('usQ').value.trim().toLowerCase(),rf=$('usRoleF').value,sf=$('usStF').value;
  const R=USERS.filter(u=>(!q||(u.name+' '+u.email).toLowerCase().includes(q))&&(!rf||u.role===rf)&&(!sf||u.status===sf)).sort((a,b)=>String(a.name).localeCompare(String(b.name),'th'));
  $('usCnt').textContent=`(${R.length}/${USERS.length} บัญชีบนคลาวด์)`;
  $('usBody').innerHTML=R.map(u=>`<tr><td style="text-align:left"><b>${esc(u.name)}</b>${u.uid===ME.uid?' <small>(ท่าน)</small>':''}</td><td class="email">${esc(u.email)}</td>
    <td><span class="rbg r-${u.role}">${ROLE_TXT[u.role]||u.role}</span></td><td><span class="rbg s-${u.status==='approved'?'approved':u.status==='pending'?'pending':'rejected'}">${ST_TXT[u.status]||u.status}</span></td>
    <td style="text-align:left;white-space:normal">${u.role==='teacher'?esc(asgTxt(u.rooms,u.sheets)):'ทุกห้อง'}</td><td>${u.lastSeen?thDT(u.lastSeen):'—'}</td><td>${esc(u.by||'')}</td>
    <td><div class="uAct"><button type="button" class="b2 nolk" onclick="cuEdit('${u.uid}')">✏️ แก้ไข</button>${u.role==='teacher'?`<button type="button" class="b2 nolk" onclick="cuAssign('${u.uid}')">🏫 ห้อง/วิชา</button>`:''}</div></td></tr>`).join('')
    ||'<tr><td colspan="8" style="padding:14px;color:var(--mut)">ไม่พบผู้ใช้</td></tr>';}
async function cuSet(id,patch,label){if(!isCloud()||!can('users'))return false;const u=USERS.find(x=>x.uid===id);if(!u)return false;
  const nx={...u,...patch},wasAdm=u.role==='admin'&&u.status==='approved',isAdm=nx.role==='admin'&&nx.status==='approved';
  if(wasAdm&&!isAdm&&USERS.filter(x=>x.role==='admin'&&x.status==='approved').length<=1){toast('ต้องมีผู้ดูแลระบบบนคลาวด์อย่างน้อย 1 ท่าน','er',4000);return false;}
  if(id===ME.uid&&patch.status&&patch.status!=='approved'){toast('ระงับบัญชีของตนเองไม่ได้','er');return false;}
  const up={...patch};if('rooms' in patch)up.rooms=mapOf(patch.rooms);if('sheets' in patch)up.sheets=mapOf(patch.sheets);
  try{await FB.root.child('users/'+id).update(up);
    A({type:'user',src:'manual',field:(label||'แก้ไขผู้ใช้คลาวด์')+': '+u.email,o:`${ROLE_TXT[u.role]}/${ST_TXT[u.status]}`,n:`${ROLE_TXT[nx.role]}/${ST_TXT[nx.status]}`});toast('💾 บันทึกแล้ว','ok');return true;}
  catch(e){toast('บันทึกไม่สำเร็จ: '+fbErr(e),'er',5000);return false;}}
function cuApprove(id){const s=$('pr_'+id);cuSet(id,{status:'approved',role:s?s.value:'teacher',by:ME.name,appr:Date.now()},'อนุมัติผู้ใช้คลาวด์');}
function cuEdit(id){const u=USERS.find(x=>x.uid===id);if(!u)return;
  mOpen('✏️ แก้ไขผู้ใช้คลาวด์',`<p class="hint" style="margin-top:0">${esc(u.name)} · ${esc(u.email)}</p><div class="mFg"><label>สิทธิ์</label><select class="mIn" id="ceR">${roleOpts(u.role)}</select></div>
    <div class="mFg"><label>สถานะ</label><select class="mIn" id="ceS">${['approved','pending','rejected','disabled'].map(s=>`<option value="${s}"${s===u.status?' selected':''}>${ST_TXT[s]}</option>`).join('')}</select></div>`,
    [{t:'ยกเลิก'},{t:'💾 บันทึก',cls:'pri',fn:()=>cuSet(id,{role:$('ceR').value,status:$('ceS').value,by:ME.name},'แก้ไขผู้ใช้คลาวด์')}]);}
function cuAssign(id){const u=USERS.find(x=>x.uid===id);if(!u)return;asgModal('🏫 ห้อง/รายวิชาที่ดูแล — '+u.name,u.rooms,u.sheets,(R,S)=>cuSet(id,{rooms:R,sheets:S},'กำหนดห้อง/วิชา'));}
function watchUsers(){if(!FB||!can('users'))return;if(USERS_REF)USERS_REF.off();USERS_REF=FB.root.child('users');
  USERS_REF.on('value',s=>{USERS=Object.entries(s.val()||{}).map(([k,v])=>({uid:k,...v,rooms:Object.keys(v.rooms||{}),sheets:Object.keys(v.sheets||{})}));
    if(curTab()==='p15')renderUsers();navBadges();},()=>{});}
function refreshUsers(){if(isCloud())watchUsers();renderUsers();toast('🔄 รีเฟรชแล้ว');}
function exportUsers(){if(!can('users'))return;const cl=isCloud(),L=cl?USERS:luAll();
  exportXlsx((cl?'ผู้ใช้คลาวด์_':'ผู้ใช้ในเครื่อง_')+todayISO(),[{name:'ผู้ใช้',rows:[['ชื่อ-สกุล',cl?'อีเมล':'ชื่อผู้ใช้','สิทธิ์','สถานะ','ห้อง/วิชาที่ดูแล','เข้าใช้ล่าสุด','เพิ่ม/อนุมัติโดย']]
    .concat(L.map(u=>[u.name,cl?u.email:u.user,ROLE_TXT[u.role]||u.role,ST_TXT[u.status]||u.status,u.role==='teacher'?asgTxt(u.rooms,u.sheets):'ทุกห้อง',u.lastSeen?thDT(u.lastSeen):'',u.by||'']))}]);}
function openChangePw(){if(!ME)return;const cl=isCloud();
  mOpen('🔑 เปลี่ยนรหัสผ่าน'+(cl?' (บัญชีคลาวด์)':''),`<div class="mFg"><label>รหัสผ่านปัจจุบัน</label><input type="password" class="mIn" id="cpO" autocomplete="current-password"></div>
    <div class="mFg"><label>รหัสผ่านใหม่ (อย่างน้อย ${LU_MINPW} ตัว)</label><input type="password" class="mIn" id="cpN" autocomplete="new-password"></div>
    <div class="mFg"><label>ยืนยันรหัสผ่านใหม่</label><input type="password" class="mIn" id="cpN2" autocomplete="new-password"></div>`,
    [{t:'ยกเลิก'},{t:'💾 เปลี่ยน',cls:'pri',keep:true,fn:async()=>{const o=$('cpO').value,n=$('cpN').value;
      if(n.length<LU_MINPW||n!==$('cpN2').value){toast(`รหัสใหม่ต้องยาวอย่างน้อย ${LU_MINPW} ตัว และยืนยันให้ตรงกัน`,'er',4000);return;}
      if(cl){try{const u=FB.auth.currentUser;await u.reauthenticateWithCredential(firebase.auth.EmailAuthProvider.credential(u.email,o));await u.updatePassword(n);}
        catch(e){toast(fbErr(e),'er',5000);return;}}
      else{const L=luAll(),x=L.find(y=>y.id===ME.lid);if(!x)return;if(await luHash(x.salt,o,x.hash)!==x.hash){toast('รหัสผ่านปัจจุบันไม่ถูกต้อง','er');return;}
        x.salt=randHex(16);x.hash=await luHash(x.salt,n);luSave(L);}
      A({type:'user',src:'manual',field:'เปลี่ยนรหัสผ่าน'+(cl?' (บัญชีคลาวด์)':' (บัญชีในเครื่อง)')});mClose();toast('🔑 เปลี่ยนรหัสผ่านแล้ว','ok');}}]);}
function openEditMe(){if(!ME)return;
  mOpen('✏️ แก้ไขชื่อที่แสดง',`<div class="mFg"><label>ชื่อ-สกุล</label><input class="mIn" id="emN" value="${esc(ME.name)}"></div>`,
    [{t:'ยกเลิก'},{t:'💾 บันทึก',cls:'pri',fn:async()=>{const n=$('emN').value.trim().replace(/\s+/g,' ');if(n.length<2){toast('ชื่อสั้นเกินไป','er');return false;}const o=ME.name;
      if(isCloud()){try{await FB.root.child('users/'+ME.uid+'/name').set(n);}catch(e){toast(fbErr(e),'er');return false;}ME.name=n;}
      else{const L=luAll(),x=L.find(y=>y.id===ME.lid);if(!x)return;x.name=n;luSave(L);luSyncMe();}
      A({type:'user',src:'manual',field:'แก้ชื่อที่แสดง',o,n});v8Refresh();toast('บันทึกแล้ว','ok');}}]);}

/* ---------- 9) ☁️ Firebase: เชื่อมต่อ · บัญชีคลาวด์ ---------- */
let FB=null,ME_REF=null,USERS_REF=null,PRES_REF=null,DATA_REF=null,WHO_REF=null;
const SYNC={on:false,sig:{},pend:null,conf:new Set(),busy:false,again:false,warned:0};
const SCR={};
const fbCfg=()=>{const c=lsGet(K.FB,null);return c&&c.apiKey&&c.databaseURL?c:null;};
const cleanSid=s=>String(s||'school01').trim().replace(/[.#$\[\]\/\s]/g,'_')||'school01';
function fbErr(e){const c=(e&&e.code)||'',M={'auth/invalid-email':'รูปแบบอีเมลไม่ถูกต้อง','auth/user-not-found':'ไม่พบบัญชีนี้','auth/wrong-password':'รหัสผ่านไม่ถูกต้อง',
  'auth/invalid-credential':'อีเมลหรือรหัสผ่านไม่ถูกต้อง','auth/invalid-login-credentials':'อีเมลหรือรหัสผ่านไม่ถูกต้อง','auth/email-already-in-use':'อีเมลนี้สมัครแล้ว — ใช้แท็บเข้าสู่ระบบ',
  'auth/weak-password':'รหัสผ่านสั้นเกินไป','auth/too-many-requests':'ลองผิดหลายครั้ง — รอสักครู่แล้วลองใหม่','auth/network-request-failed':'เชื่อมต่ออินเทอร์เน็ตไม่ได้',
  'auth/operation-not-allowed':'ยังไม่ได้เปิด Email/Password ใน Firebase Console','auth/unauthorized-domain':'โดเมนนี้ยังไม่ได้เพิ่มใน Authorized domains',
  'auth/requires-recent-login':'กรุณาออกแล้วเข้าสู่ระบบคลาวด์ใหม่ก่อน','PERMISSION_DENIED':'ไม่มีสิทธิ์ (ตรวจ Security Rules / สิทธิ์ผู้ใช้)'};
  if(M[c])return M[c];const m=String((e&&e.message)||e);return /permission/i.test(m)?M.PERMISSION_DENIED:m;}
function loadScript(src){if(SCR[src])return SCR[src];SCR[src]=new Promise((ok,no)=>{const s=document.createElement('script');s.src=src;s.onload=ok;
  s.onerror=()=>{delete SCR[src];s.remove();no(new Error('โหลดสคริปต์ไม่สำเร็จ (ตรวจอินเทอร์เน็ต)'));};document.head.appendChild(s);});return SCR[src];}
async function ensureFb(){if(FB)return FB;if(IS_FILE)throw new Error('คลาวด์ใช้ได้เมื่อเปิดผ่านเว็บ https');const c=fbCfg();if(!c)throw new Error('ยังไม่ได้ตั้งค่าการเชื่อมต่อ Firebase');
  const V='https://www.gstatic.com/firebasejs/9.23.0/';
  if(!window.firebase||!firebase.auth||!firebase.database){await loadScript(V+'firebase-app-compat.js');await loadScript(V+'firebase-auth-compat.js');await loadScript(V+'firebase-database-compat.js');}
  const app=firebase.apps.length?firebase.app():firebase.initializeApp({apiKey:c.apiKey,authDomain:c.authDomain,databaseURL:c.databaseURL}),sid=cleanSid(c.sid);
  FB={app,auth:firebase.auth(),db:firebase.database(),sid,root:firebase.database().ref('schools/'+sid)};return FB;}
function setCloud(cls,txt){[['clStat','clTxt'],['fbSt','fbTxt']].forEach(([a,b])=>{if($(a)){$(a).className='st '+(cls||'');$(b).textContent=txt;}});}
function gMsg(id,t,type){const e=$(id);if(e){e.className='gMsg on '+(type||'er');e.innerHTML=t;}}
function gShow(id){$('#gate .gForm').forEach(f=>f.classList.toggle('on',f.id===id));$('#gTabs .gTab').forEach(t=>t.classList.toggle('on',t.dataset.g===id));
  $('gTabs').style.display=['gLogin','gReg','gForgot'].includes(id)?'':'none';$('gCfgLink').style.display=id==='gCfg'||id==='gWait'||!roleHas('users')?'none':'';
  $('gBackApp').style.display=ME&&id!=='gWait'?'':'none';$('#gate .gMsg').forEach(m=>{m.className='gMsg';m.textContent='';});
  const c=fbCfg();$('gMode').textContent=c?`รหัสโรงเรียน: ${cleanSid(c.sid)} · บัญชีนี้แยกจากบัญชีในเครื่อง`:'ยังไม่ได้ตั้งค่าการเชื่อมต่อ Firebase';
  if(id==='gCfg'&&c){$('gApiKey').value=c.apiKey||'';$('gAuthDom').value=c.authDomain||'';$('gDbUrl').value=c.databaseURL||'';$('gSchoolId').value=c.sid||'';}
  setTimeout(()=>{const i=$(id)&&$(id).querySelector('input');if(i)i.focus();},60);}
function openCloudLogin(){if(!ME)return;
  if(IS_FILE){toast('บัญชีคลาวด์ใช้ได้เมื่อเปิดผ่านเว็บ https (GitHub Pages / Firebase Hosting) — เปิดจากไฟล์ในเครื่องใช้ได้เฉพาะบัญชีในเครื่อง','wn',6500);return;}
  if(isCloud()){goTab('p11');return;}
  if(!fbCfg()&&!roleHas('users')){toast('ผู้ดูแลระบบยังไม่ได้ตั้งค่า Firebase','wn');return;}
  $('gate').classList.remove('off');gShow(fbCfg()?'gLogin':'gCfg');}
function gShowCfg(){if(!roleHas('users')){toast('ตั้งค่าได้เฉพาะผู้ดูแลระบบ','er');return;}if(IS_FILE){toast('ตั้งค่าได้เมื่อเปิดผ่านเว็บ https','wn',4000);return;}$('gate').classList.remove('off');gShow('gCfg');}
function closeCloudGate(){$('gate').classList.add('off');if(FB&&FB.auth.currentUser&&!isCloud()){if(ME_REF){ME_REF.off();ME_REF=null;}FB.auth.signOut().catch(()=>{});}}
function saveFbCfg(){const c={apiKey:$('gApiKey').value.trim(),authDomain:$('gAuthDom').value.trim(),databaseURL:$('gDbUrl').value.trim().replace(/\/+$/,''),sid:cleanSid($('gSchoolId').value)};
  if(!c.apiKey||!c.authDomain)return gMsg('gCfgMsg','กรอก apiKey และ authDomain');
  if(!/^https:\/\/.+(firebaseio\.com|firebasedatabase\.app)$/.test(c.databaseURL))return gMsg('gCfgMsg','databaseURL ต้องขึ้นต้นด้วย https:// และลงท้ายด้วย firebaseio.com หรือ firebasedatabase.app');
  const old=fbCfg(),changed=old&&(old.apiKey!==c.apiKey||old.databaseURL!==c.databaseURL);lsSet(K.FB,c);
  if(FB&&!changed)FB.sid=c.sid,FB.root=FB.db.ref('schools/'+c.sid);
  A({type:'data',src:'manual',field:'ตั้งค่าการเชื่อมต่อ Firebase',n:'รหัสโรงเรียน '+c.sid});
  if(changed&&window.firebase&&firebase.apps.length){gMsg('gCfgMsg','บันทึกแล้ว — กรุณารีโหลดหน้า (F5) เพื่อใช้ค่าใหม่','wn');return;}
  gShow('gLogin');gMsg('gLoginMsg','💾 บันทึกค่าเชื่อมต่อแล้ว — สมัครหรือเข้าสู่ระบบคลาวด์ได้เลย','ok');}
function pwStrength(v){let s=0;if(v.length>=8)s++;if(/[A-Za-z]/.test(v)&&/\d/.test(v))s++;if(v.length>=12||/[^A-Za-z0-9]/.test(v))s++;
  $('gStr').className='str'+(v?' w'+Math.max(1,s):'');$('gStrT').textContent=!v?'ยังไม่ได้กรอกรหัสผ่าน':['อ่อน','อ่อน','ปานกลาง','แข็งแรง'][s];}
async function readSec(){try{return{...SEC_DEF,...((await FB.root.child('settings/sec').once('value')).val()||{})};}catch(e){return{...SEC_DEF};}}
async function doLogin(){const em=$('gEmail').value.trim(),pw=$('gPw').value;if(!em||!pw){gMsg('gLoginMsg','กรอกอีเมลและรหัสผ่าน');return;}
  const b=$('gLoginBtn');b.disabled=true;b.textContent='กำลังเข้าสู่ระบบ…';
  try{await ensureFb();await FB.auth.setPersistence($('gRemember').checked?firebase.auth.Auth.Persistence.LOCAL:firebase.auth.Auth.Persistence.SESSION);
    const c=await FB.auth.signInWithEmailAndPassword(em,pw);$('gPw').value='';await loadMe(c.user);}
  catch(e){gMsg('gLoginMsg',esc(fbErr(e)));}finally{b.disabled=false;b.textContent='เข้าสู่ระบบคลาวด์';}}
async function doRegister(){const name=$('gRName').value.trim().replace(/\s+/g,' '),em=$('gREmail').value.trim().toLowerCase(),pw=$('gRPw').value,role=$('gRRole').value;
  if(name.length<2)return gMsg('gRegMsg','กรอกชื่อ-สกุล');if(!/^\S+@\S+\.\S+$/.test(em))return gMsg('gRegMsg','รูปแบบอีเมลไม่ถูกต้อง');
  if(pw!==$('gRPw2').value)return gMsg('gRegMsg','ยืนยันรหัสผ่านไม่ตรงกัน');
  try{await ensureFb();const sec=await readSec();
    if(sec.open===false)return gMsg('gRegMsg','ผู้ดูแลระบบปิดรับสมัครบัญชีคลาวด์ชั่วคราว');
    if(sec.domainOn&&sec.domain&&!em.endsWith('@'+String(sec.domain).replace(/^@/,'')))return gMsg('gRegMsg','ต้องใช้อีเมล @'+esc(sec.domain));
    if(pw.length<(+sec.minPw||6))return gMsg('gRegMsg',`รหัสผ่านต้องยาวอย่างน้อย ${+sec.minPw||6} ตัว`);
    gMsg('gRegMsg','กำลังสมัคร…','wn');const c=await FB.auth.createUserWithEmailAndPassword(em,pw),u=c.user;try{await u.updateProfile({displayName:name});}catch(e){}
    let first=false;try{const t=await FB.root.child('meta/firstAdmin').transaction(v=>v==null?u.uid:undefined);first=!!(t.committed&&t.snapshot.val()===u.uid);}catch(e){}
    await FB.root.child('users/'+u.uid).set(first?{name,email:em,role:'admin',status:'approved',created:Date.now(),by:'ระบบ (ผู้สมัครคนแรก)'}
      :{name,email:em,role:role==='admin'?'teacher':role,reqRole:role,status:'pending',created:Date.now()});
    if(sec.verify&&!first){try{await u.sendEmailVerification();}catch(e){}}
    ['gRPw','gRPw2'].forEach(i=>$(i).value='');await loadMe(u);}
  catch(e){gMsg('gRegMsg',esc(fbErr(e)));}}
async function doForgot(){const em=$('gFEmail').value.trim();if(!em)return gMsg('gForgotMsg','กรอกอีเมล');
  try{await ensureFb();await FB.auth.sendPasswordResetEmail(em);gMsg('gForgotMsg','✉️ ส่งลิงก์แล้ว — ตรวจกล่องจดหมาย (และ Spam)','ok');}catch(e){gMsg('gForgotMsg',esc(fbErr(e)));}}
function gateWait(html){$('gate').classList.remove('off');gShow('gWait');$('gWaitInfo').innerHTML=html;}
async function checkApproval(){const u=FB&&FB.auth.currentUser;if(!u){gShow('gLogin');return;}try{await u.reload();await loadMe(FB.auth.currentUser);}catch(e){toast(fbErr(e),'er');}}
async function loadMe(u,quiet){await ensureFb();const ref=FB.root.child('users/'+u.uid);let rec=(await ref.once('value')).val();
  if(!rec){rec={name:u.displayName||u.email,email:u.email,role:'teacher',reqRole:'teacher',status:'pending',created:Date.now()};await ref.set(rec);}
  const sec=await readSec();
  if(rec.status==='pending'){if(quiet)return;watchMe(u.uid);gateWait(`บัญชี <b>${esc(u.email)}</b> สมัครแล้ว <b>รอผู้ดูแลระบบอนุมัติ</b><br>ระหว่างนี้ใช้บัญชีในเครื่องต่อได้ · หน้านี้จะเปลี่ยนเองเมื่อได้รับอนุมัติ`);return;}
  if(rec.status!=='approved'){await FB.auth.signOut();if(!quiet){$('gate').classList.remove('off');gShow('gLogin');gMsg('gLoginMsg','บัญชีคลาวด์นี้ “'+(ST_TXT[rec.status]||rec.status)+'” — ติดต่อผู้ดูแลระบบ');}return;}
  if(sec.verify&&rec.role!=='admin'&&!u.emailVerified){if(quiet)return;try{await u.sendEmailVerification();}catch(e){}
    gateWait(`กรุณายืนยันอีเมล <b>${esc(u.email)}</b> (ตรวจกล่องจดหมาย/Spam) แล้วกด 🔄 ตรวจสอบสถานะอีกครั้ง`);return;}
  setCloudMe(u,rec,quiet);}
function setCloudMe(u,rec,quiet){
  ME={mode:'cloud',uid:u.uid,user:LOCAL_ME?LOCAL_ME.user:'',name:rec.name||u.email,email:u.email,role:rec.role,status:'approved',rooms:Object.keys(rec.rooms||{}),sheets:Object.keys(rec.sheets||{})};
  $('gate').classList.add('off');FB.root.child('users/'+u.uid+'/lastSeen').set(Date.now()).catch(()=>{});watchMe(u.uid);if(can('users'))watchUsers();
  A({type:'user',src:'manual',field:'เชื่อมบัญชีคลาวด์ ('+ME.email+')'});v8Refresh();
  toast(`☁️ เชื่อมบัญชีคลาวด์แล้ว — สิทธิ์บนคลาวด์: ${ROLE_TXT[ME.role]||ME.role}`,'ok',quiet?3000:4500);fbConnect();}
function watchMe(id){if(ME_REF)ME_REF.off();ME_REF=FB.root.child('users/'+id);ME_REF.on('value',s=>onMeChange(s.val()),()=>{});}
function onMeChange(rec){const u=FB&&FB.auth.currentUser;if(!u)return;
  if(!isCloud()){if(rec&&rec.status==='approved'&&$('gWait').classList.contains('on')&&!$('gate').classList.contains('off'))loadMe(u);return;}
  if(!rec||rec.status!=='approved'){toast('บัญชีคลาวด์ถูกเปลี่ยนสถานะเป็น “'+(ST_TXT[rec&&rec.status]||'ถูกลบ')+'” — กลับไปใช้บัญชีในเครื่อง','er',6000);cloudSignOut(true);return;}
  const nr=Object.keys(rec.rooms||{}),ns=Object.keys(rec.sheets||{}),was=ME.role;
  if(rec.role!==ME.role||rec.name!==ME.name||nr.join()!==ME.rooms.join()||ns.join()!==ME.sheets.join()){
    Object.assign(ME,{role:rec.role,name:rec.name||ME.name,rooms:nr,sheets:ns});if(can('users'))watchUsers();else if(USERS_REF){USERS_REF.off();USERS_REF=null;USERS=[];}
    v8Refresh();if(was!==rec.role)toast('🔐 สิทธิ์ของท่านเปลี่ยนเป็น '+ROLE_TXT[rec.role],'wn',5000);}}
async function cloudSignOut(silent){if(!FB){closeCloudGate();return;}const wasCloud=isCloud();
  if(wasCloud){A({type:'user',src:'manual',field:'ออกจากบัญชีคลาวด์ ('+ME.email+')'});try{await pushChanged();await auditSyncNow(true);}catch(e){}}
  fbDisconnect(true);[ME_REF,USERS_REF].forEach(r=>r&&r.off());ME_REF=USERS_REF=null;try{await FB.auth.signOut();}catch(e){}USERS=[];$('gate').classList.add('off');
  if(wasCloud){ME=LOCAL_ME?clone(LOCAL_ME):null;if(!ME){showGate();return;}setCloud('','ออฟไลน์ (เก็บในเครื่อง)');v8Refresh();
    if(!silent)toast('⏏ ออกจากบัญชีคลาวด์แล้ว — ใช้บัญชีในเครื่องต่อ','ok');}}
async function autoCloud(){if(IS_FILE||!fbCfg()||lsGet(LU_AUTOC,true)===false)return;try{await ensureFb();}catch(e){return;}
  const un=FB.auth.onAuthStateChanged(u=>{un();if(u&&ME&&ME.mode==='local')loadMe(u,true).catch(()=>{});});}

/* ---------- 10) ☁️ ซิงก์ข้อมูล (แยกเป็นรายห้อง/รายวิชา) ---------- */
/* Firebase ตัดค่า null/ว่างออก และเก็บอาร์เรย์ที่มีช่องว่างเป็นอ็อบเจกต์ → เทียบแบบรูปแบบกลาง และแปลงกลับตามตำแหน่งเดิม */
function canon(v){if(v==null)return undefined;if(typeof v!=='object')return typeof v==='number'&&!isFinite(v)?undefined:v;
  const o={};Object.keys(v).sort().forEach(k=>{const c=canon(v[k]);if(c!==undefined)o[k]=c;});return Object.keys(o).length?o:undefined;}
const sigOf=v=>{const c=canon(v);return c===undefined?'':h53(JSON.stringify(c));};
function deGap(v){if(Array.isArray(v))return v.map(deGap);if(!v||typeof v!=='object')return v;const ks=Object.keys(v);
  if(ks.length&&ks.every(k=>/^\d+$/.test(k))){const a=[];ks.forEach(k=>a[+k]=deGap(v[k]));return a;}const o={};ks.forEach(k=>o[k]=deGap(v[k]));return o;}
const nodePath=k=>k.startsWith('r:')?'rooms/'+k.slice(2):k.startsWith('s:')?'sheets/'+k.slice(2):k;
function nodeName(k){if(k.startsWith('s:')){const f=findSheet(k.slice(2));return f?sheetLabel(f.sheet):'รายวิชา';}
  if(k.startsWith('r:')){const r=DB.rooms.find(x=>x.id===k.slice(2));return r?'ห้อง '+roomLabel(r):'ห้อง';}return{cfg:'การตั้งค่า',prof:'ทะเบียนประวัติ',locks:'ล็อก SYSTEM',lockReq:'คำขอเปิดแก้ไข'}[k]||k;}
function localNodes(){const N={cfg:DB.cfg,prof:DB.prof,locks:DB.locks,lockReq:DB.lockReq};
  DB.rooms.forEach((r,i)=>{N['r:'+r.id]={lv:r.lv,rm:r.rm,ord:i,sheets:r.sheets.map(s=>s.id)};r.sheets.forEach(s=>{N['s:'+s.id]={...s,roomId:r.id};});});return N;}
function nodesFromRemote(v){v=v||{};const N={};['cfg','prof','locks','lockReq'].forEach(k=>{if(v[k]!=null)N[k]=v[k];});
  Object.entries(v.rooms||{}).forEach(([id,x])=>{if(x)N['r:'+id]=x;});Object.entries(v.sheets||{}).forEach(([id,x])=>{if(x)N['s:'+id]=x;});return N;}
function buildFromNodes(N){const g=k=>N[k]!=null?deGap(clone(N[k])):null,S={};
  Object.keys(N).filter(k=>k.startsWith('s:')).forEach(k=>{const s=g(k);if(s){s.id=k.slice(2);S[s.id]=s;}});
  const R=Object.keys(N).filter(k=>k.startsWith('r:')).map(k=>({...g(k),id:k.slice(2)})).sort((a,b)=>(a.ord||0)-(b.ord||0));
  const rooms=R.map(r=>{const ids=toArr(r.sheets),list=ids.map(id=>S[id]).filter(Boolean);
    Object.values(S).forEach(s=>{if(s.roomId===r.id&&!list.includes(s))list.push(s);});list.forEach(s=>{delete S[s.id];delete s.roomId;});return{id:r.id,lv:r.lv,rm:r.rm,sheets:list};});
  const logo=DB.cfg.logo,nd=normalizeDB({cfg:g('cfg')||DB.cfg,prof:g('prof')||{},locks:g('locks')||{system:null},lockReq:toArr(g('lockReq')),cur:DB.cur,rooms});
  if(!g('cfg'))nd.cfg.logo=logo;DB=nd;fixCur();}
const sigKey=()=>'gs8_sig_'+(FB?FB.sid:'x');
const sigSave=debounce(()=>lsSet(sigKey(),SYNC.sig),800);
function setSigAll(R){SYNC.sig={};Object.entries(R).forEach(([k,v])=>{const s=sigOf(v);if(s)SYNC.sig[k]=s;});}
function userTyping(){const a=document.activeElement;return !!(a&&/^(INPUT|TEXTAREA|SELECT)$/.test(a.tagName)&&a.closest('.pane'));}
function showPull(){$('pull').style.display='block';}
function fbQueue(){clearTimeout(window.__fbq);window.__fbq=setTimeout(()=>{if(SYNC.on&&isCloud()&&(!$('cbAuto')||$('cbAuto').checked))pushChanged();},1200);}
async function pushChanged(force){if(!SYNC.on||!isCloud())return;if(SYNC.busy){SYNC.again=true;return;}SYNC.busy=true;
  try{const L=localNodes(),keys=new Set([...Object.keys(L),...Object.keys(SYNC.sig)]),jobs=[],bad=[];
    keys.forEach(k=>{if(SYNC.conf.has(k)&&!force)return;const has=k in L,s=has?sigOf(L[k]):'';if(!force&&s===(SYNC.sig[k]||''))return;if(!has&&!SYNC.sig[k])return;
      jobs.push(FB.root.child('data/'+nodePath(k)).set(has&&s?clone(L[k]):null).then(()=>{if(s)SYNC.sig[k]=s;else delete SYNC.sig[k];SYNC.conf.delete(k);},e=>{bad.push(nodeName(k));throw e;}));});
    if(!jobs.length){setCloud('ok','ซิงก์แล้ว '+tm(Date.now())+' น.');return;}
    setCloud('ro',`กำลังส่ง ${jobs.length} รายการ…`);await Promise.allSettled(jobs);sigSave();
    if(bad.length){setCloud('er',`ส่งไม่สำเร็จ ${bad.length} รายการ`);if(Date.now()-SYNC.warned>60000){SYNC.warned=Date.now();
      toast(`☁️ ส่งขึ้นคลาวด์ไม่สำเร็จ ${bad.length} รายการ (${bad.slice(0,3).join(', ')}) — อาจไม่มีสิทธิ์ หรือรายวิชาถูกล็อกบนคลาวด์`,'er',7000);}}
    else setCloud('ok','ซิงก์แล้ว '+tm(Date.now())+' น.');}
  catch(e){setCloud('er','ซิงก์ไม่สำเร็จ');}
  finally{SYNC.busy=false;if(SYNC.again){SYNC.again=false;setTimeout(()=>pushChanged(),300);}}}
function applyNodes(T){const N=localNodes();Object.entries(T).forEach(([k,v])=>{if(v==null)delete N[k];else N[k]=v;const s=v==null?'':sigOf(v);
  if(s)SYNC.sig[k]=s;else delete SYNC.sig[k];SYNC.conf.delete(k);});buildFromNodes(N);persist();sigSave();v8Refresh();}
function mergeRemote(R){const L=localNodes(),keys=new Set([...Object.keys(R),...Object.keys(SYNC.sig)]),take={},conf={};
  keys.forEach(k=>{const rs=k in R?sigOf(R[k]):'',bs=SYNC.sig[k]||'';if(rs===bs){SYNC.conf.delete(k);return;}
    const ls=k in L?sigOf(L[k]):'';if(ls===rs){if(rs)SYNC.sig[k]=rs;else delete SYNC.sig[k];SYNC.conf.delete(k);return;}
    if(ls===bs)take[k]=k in R?R[k]:null;else conf[k]=k in R?R[k]:null;});
  const tk=Object.keys(take);
  if(tk.length){if(userTyping()&&tk.includes('s:'+DB.cur.sheet)){SYNC.pend={...(SYNC.pend||{}),...take};showPull();}else applyNodes(take);}
  if(Object.keys(conf).length){Object.keys(conf).forEach(k=>SYNC.conf.add(k));SYNC.pend={...(SYNC.pend||{}),...conf};showPull();}sigSave();}
function applyPending(){const P=SYNC.pend;if(!P){$('pull').style.display='none';return;}const C=Object.keys(P).filter(k=>SYNC.conf.has(k));
  const go=()=>{if(C.length&&typeof histAdd==='function')histAdd('ก่อนรับข้อมูลจากเพื่อนร่วมงาน','auto');SYNC.pend=null;$('pull').style.display='none';applyNodes(P);
    A({type:'data',src:'import',field:`รับข้อมูลจากคลาวด์ ${Object.keys(P).length} รายการ`});toast('🔄 โหลดข้อมูลใหม่แล้ว','ok');};
  C.length?mConfirm('🔄 รับข้อมูลจากเพื่อนร่วมงาน',`รายการต่อไปนี้ท่านแก้ไว้ด้วย และจะถูก<b>แทนด้วยข้อมูลบนคลาวด์</b>: ${C.map(k=>esc(nodeName(k))).join(', ')}<br><small>ระบบบันทึกเวอร์ชันของท่านไว้ก่อน (แท็บ 🕘)</small>`,'รับข้อมูล',go,true):go();}
function askFirst(nL,nR){return new Promise(res=>{let done=false;const fin=v=>{if(!done){done=true;res(v);}};
  mOpen('☁️ เชื่อมคลาวด์ครั้งแรกบนเครื่องนี้',`<p style="margin-top:0">พบข้อมูลทั้ง<b>ในเครื่อง</b> (${nL} วิชา) และ<b>บนคลาวด์</b> (${nR} วิชา) — เลือกวิธีใช้ข้อมูล:</p>
    <ul style="padding-left:20px"><li><b>☁️ ใช้ข้อมูลบนคลาวด์</b> — ข้อมูลในเครื่องถูกแทนที่</li><li><b>🔀 รวมข้อมูล</b> — รายวิชาที่มีทั้งสองที่ใช้ของในเครื่อง · รายวิชาที่มีที่เดียวเก็บไว้ทั้งหมด</li></ul>
    <p class="hint" style="margin:0">ระบบดาวน์โหลดไฟล์ .json สำรองข้อมูลในเครื่องให้ก่อนเสมอ</p>`,
    [{t:'ยกเลิก',fn:()=>fin('cancel')},{t:'🔀 รวมข้อมูล',fn:()=>fin('local')},{t:'☁️ ใช้ข้อมูลบนคลาวด์',cls:'pri',fn:()=>fin('cloud')}]);
  const iv=setInterval(()=>{if(!$('mov').classList.contains('on')){clearInterval(iv);setTimeout(()=>fin('cancel'),50);}},400);});}
async function fbConnect(){if(!isCloud()){openCloudLogin();return;}if(SYNC.on){await pushChanged();toast('🔄 ซิงก์แล้ว','ok');return;}
  setCloud('ro','กำลังเชื่อมต่อ…');
  try{const R=nodesFromRemote((await FB.root.child('data').once('value')).val()),nR=Object.keys(R).filter(k=>k.startsWith('s:')).length,nL=allSheets().length;
    SYNC.sig=objOf(lsGet(sigKey(),{}));SYNC.conf.clear();SYNC.pend=null;
    if(nR&&!nL){buildFromNodes(R);setSigAll(R);persist();v8Refresh();toast(`☁️ โหลดข้อมูลจากคลาวด์แล้ว (${nR} วิชา)`,'ok');}
    else if(nR&&nL&&!Object.keys(SYNC.sig).length){const p=await askFirst(nL,nR);
      if(p==='cancel'){setCloud('','เชื่อมบัญชีแล้ว · ยังไม่ซิงก์');return;}
      if(typeof saveJSON==='function')saveJSON('all','สำรองก่อนเชื่อมคลาวด์_'+todayISO());
      if(p==='cloud'){buildFromNodes(R);setSigAll(R);}
      else{const L=localNodes();buildFromNodes({...R,...L});SYNC.sig={};Object.keys(R).forEach(k=>{if(!(k in L)){const s=sigOf(R[k]);if(s)SYNC.sig[k]=s;}});}
      persist();undoClear();A({type:'data',src:'import',field:p==='cloud'?'ใช้ข้อมูลบนคลาวด์ (เชื่อมครั้งแรก)':'รวมข้อมูลในเครื่องกับคลาวด์ (เชื่อมครั้งแรก)'});v8Refresh();}
    else if(nR)mergeRemote(R);
    SYNC.on=true;sigSave();if(DATA_REF)DATA_REF.off();DATA_REF=FB.root.child('data');
    DATA_REF.on('value',s=>{if(SYNC.on)mergeRemote(nodesFromRemote(s.val()));},e=>{setCloud('er','อ่านข้อมูลคลาวด์ไม่ได้');toast('อ่านข้อมูลคลาวด์ไม่ได้: '+fbErr(e),'er',6000);});
    presStart();await pushChanged();auditSyncNow(true);if(curTab()==='p11')renderCloudPane();}
  catch(e){SYNC.on=false;setCloud('er','เชื่อมต่อไม่สำเร็จ');toast('เชื่อมต่อคลาวด์ไม่สำเร็จ: '+fbErr(e),'er',6000);}}
function fbDisconnect(silent){if(DATA_REF){DATA_REF.off();DATA_REF=null;}if(WHO_REF){WHO_REF.off();WHO_REF=null;}if(PRES_REF){PRES_REF.remove().catch(()=>{});PRES_REF=null;}
  SYNC.on=false;SYNC.pend=null;SYNC.conf.clear();$('pull').style.display='none';setCloud('',isCloud()?'เชื่อมบัญชีแล้ว · หยุดซิงก์':'ออฟไลน์ (เก็บในเครื่อง)');
  if($('who'))$('who').innerHTML='';if(!silent)toast('⏹ หยุดซิงก์แล้ว — ข้อมูลยังอยู่ในเครื่อง');}
function fbPullNow(){if(!isCloud()){toast('ต้องเชื่อมบัญชีคลาวด์ก่อน (แท็บ ☁️)','wn');return;}
  mConfirm('⬇️ ดึงข้อมูลล่าสุดจากคลาวด์ทับ','ข้อมูลในเครื่องนี้ทั้งหมดจะถูกแทนด้วยข้อมูลบนคลาวด์ · ระบบดาวน์โหลดไฟล์สำรองให้ก่อน','ดึงข้อมูล',async()=>{
    try{if(typeof saveJSON==='function')saveJSON('all','สำรองก่อนดึงคลาวด์_'+todayISO());const R=nodesFromRemote((await FB.root.child('data').once('value')).val());
      buildFromNodes(R);setSigAll(R);SYNC.conf.clear();SYNC.pend=null;$('pull').style.display='none';sigSave();persist();undoClear();
      A({type:'data',src:'import',field:'ดึงข้อมูลทั้งหมดจากคลาวด์'});v8Refresh();toast('⬇️ ดึงข้อมูลจากคลาวด์แล้ว','ok');}
    catch(e){toast('ดึงข้อมูลไม่สำเร็จ: '+fbErr(e),'er');}},true);}
function fbPush(){if(!isCloud()){toast('ต้องเชื่อมบัญชีคลาวด์ก่อน (แท็บ ☁️)','wn');return;}if(!SYNC.on){fbConnect();return;}
  mConfirm('⬆️ ส่งข้อมูลขึ้นคลาวด์ทั้งหมด','ข้อมูลในเครื่องนี้จะ<b>เขียนทับ</b>ข้อมูลบนคลาวด์ในส่วนที่ท่านมีสิทธิ์ (รวมรายการที่ขัดกับเพื่อนร่วมงาน)','ส่งข้อมูล',async()=>{
    SYNC.pend=null;$('pull').style.display='none';await pushChanged(true);A({type:'data',src:'manual',field:'ส่งข้อมูลขึ้นคลาวด์ทั้งหมด'});toast('⬆️ ส่งข้อมูลแล้ว','ok');},true);}
function presStart(){if(!isCloud())return;PRES_REF=FB.root.child('presence/'+ME.uid);
  PRES_REF.set({name:ME.name,role:ME.role,t:firebase.database.ServerValue.TIMESTAMP}).catch(()=>{});PRES_REF.onDisconnect().remove();
  WHO_REF=FB.root.child('presence');WHO_REF.on('value',s=>{const L=Object.entries(s.val()||{}).filter(([k])=>k!==ME.uid).map(([,x])=>x),w=$('who');
    if(w)w.innerHTML=L.length?'<span style="background:#eff6ff;border-color:#bfdbfe;color:#1e40af">🟢 ออนไลน์อยู่:</span>'+L.map(x=>`<span>${esc(x.name)}</span>`).join(''):'';},()=>{});}
/* ประวัติเวอร์ชันบนคลาวด์ (ส่วน 4B-1 เรียก fbHistPush อัตโนมัติ) */
function fbHistPush(e){if(!isCloud()||!SYNC.on||!e)return;
  FB.root.child('hist/h'+e.t.toString(36)+randHex(2)).set({t:e.t,by:ME.uid,byName:ME.name,src:e.src,note:e.note,rooms:e.rooms,sheets:e.sheets,stu:e.stu,db:e.db}).catch(()=>{});}
async function loadCloudHist(){if(!isCloud()){toast('ต้องเชื่อมบัญชีคลาวด์ก่อน (แท็บ ☁️)','wn');return;}
  try{const s=await FB.root.child('hist').orderByChild('t').limitToLast(20).once('value'),L=[];s.forEach(c=>{L.push({k:c.key,...c.val()});});CLOUD_HIST=L.reverse();
    mOpen('☁️ ประวัติเวอร์ชันบนคลาวด์',CLOUD_HIST.length?'<div class="tw" style="max-height:60vh"><table><thead><tr><th>วัน/เวลา</th><th>ผู้บันทึก</th><th>หมายเหตุ</th><th>วิชา</th><th>นักเรียน</th><th>จัดการ</th></tr></thead><tbody>'
      +CLOUD_HIST.map((h,i)=>`<tr><td>${thDT(h.t)}</td><td>${esc(h.byName||'')}</td><td style="text-align:left;white-space:normal">${esc(h.note||'')}</td><td>${h.sheets??''}</td><td>${h.stu??''}</td>
        <td><div class="uAct"><button type="button" class="b3 nolk" onclick="cloudHistDl(${i})">💾</button>${can('promote')?`<button type="button" class="b2 nolk" onclick="cloudHistRestore(${i})">↺ ย้อน</button>`:''}</div></td></tr>`).join('')
      +'</tbody></table></div>':'<p>ยังไม่มีเวอร์ชันบนคลาวด์</p>',[{t:'ปิด'}],{wide:true});}
  catch(e){toast('โหลดไม่สำเร็จ: '+fbErr(e),'er');}}
function cloudHistDl(i){const h=CLOUD_HIST[i];if(h&&h.db)downloadBlob(new Blob([h.db],{type:'application/json'}),safeName('เวอร์ชันคลาวด์_'+thDT(h.t))+'.json');}
function cloudHistRestore(i){const h=CLOUD_HIST[i];if(!h||!h.db||!can('promote'))return;
  mConfirm('↺ ย้อนเป็นเวอร์ชันบนคลาวด์',`${thDT(h.t)} · ${esc(h.note||'')}<br><small>ระบบบันทึกเวอร์ชันปัจจุบันไว้ก่อน · สถานะล็อกปัจจุบันไม่ถูกย้อน</small>`,'ย้อนกลับ',()=>{
    if(typeof histAdd==='function')histAdd('ก่อนย้อนเวอร์ชันคลาวด์ '+thDT(h.t),'auto');snap('ย้อนเวอร์ชันคลาวด์');_restore(h.db);saveNow();
    A({type:'data',src:'undo',field:'ย้อนเวอร์ชันคลาวด์ '+thDT(h.t),why:h.note});mClose();v8Refresh();toast('↺ ย้อนเวอร์ชันแล้ว','ok');},true);}

/* ---------- 11) ☁️ หน้าแท็บคลาวด์ · ลิงก์เชิญ · Security Rules · ความปลอดภัยการสมัคร ---------- */
function renderCloudPane(){if(!$('lcSt'))return;const c=fbCfg(),cl=isCloud();
  $('lcSt').className='st '+(cl?'ok':IS_FILE?'ro':'');
  $('lcTxt').textContent=cl?`เชื่อมแล้ว: ${ME.email} (${ROLE_TXT[ME.role]})`:IS_FILE?'เปิดจากไฟล์ในเครื่อง — ใช้คลาวด์ไม่ได้':c?'ยังไม่ได้เชื่อมบัญชีคลาวด์':'ยังไม่ได้ตั้งค่า Firebase';
  $('lcIn').style.display=cl?'none':'';$('lcIn').disabled=IS_FILE;$('lcOut').style.display=cl?'':'none';$('lcAuto').checked=lsGet(LU_AUTOC,true)!==false;
  $('fbSchTxt').textContent='รหัสโรงเรียน: '+(c?cleanSid(c.sid):'—');$('fbAccTxt').textContent='บัญชี: '+(cl?ME.email:ME?'ในเครื่อง ('+ME.user+')':'—');
  auSyncUpd();if($('rulesBox'))$('rulesBox').textContent=rulesText();}
function copyInvite(){const c=fbCfg();if(!c){toast('ตั้งค่าการเชื่อมต่อ Firebase ก่อน','wn');return;}if(IS_FILE){toast('ลิงก์เชิญใช้ได้เมื่อโฮสต์ไฟล์บนเว็บ https','wn',4000);return;}
  const code=encodeURIComponent(btoa(unescape(encodeURIComponent(JSON.stringify({apiKey:c.apiKey,authDomain:c.authDomain,databaseURL:c.databaseURL,sid:c.sid})))));
  clipCopy(location.origin+location.pathname+'#cfg='+code,'🔗 คัดลอกลิงก์เชิญแล้ว — ส่งให้ครูเปิดลิงก์นี้');}
function copyRules(){clipCopy(rulesText(),'📋 คัดลอก Security Rules แล้ว — วางในแท็บ Rules ของ Realtime Database แล้วกด Publish');}
function rulesText(){const S="root.child('schools').child($sid)",U=`${S}.child('users').child(auth.uid)`,R=`${U}.child('role').val()`,
  OK=`auth != null && ${U}.child('status').val() === 'approved'`,ADM=`(${OK} && ${R} === 'admin')`,MGR=`(${OK} && (${R} === 'admin' || ${R} === 'academic'))`,
  ED=`(${OK} && ${R} !== 'viewer')`,SYS=`${S}.child('data').child('locks').child('system').exists()`,FREE=`(${ED} && !${SYS})`,
  OWN=`(data.child('owner').val() === auth.uid || (!data.exists() && newData.child('owner').val() === auth.uid) || ${U}.child('sheets').child($shid).exists() || (newData.child('roomId').exists() && ${U}.child('rooms').child(newData.child('roomId').val()).exists()))`,
  LOCKOK=`(!data.child('lock').exists() || (data.child('lock').child('open').child('by').val() === auth.uid && data.child('lock').child('open').child('until').val() > now) || (data.child('lock').child('lv').val() === 'draft' && data.child('owner').val() === auth.uid))`;
  return JSON.stringify({rules:{schools:{$sid:{
    meta:{firstAdmin:{'.read':'auth != null','.write':"auth != null && !data.exists() && newData.val() === auth.uid"}},
    settings:{'.read':true,'.write':ADM},
    users:{'.read':ADM,$uid:{'.read':`auth != null && (auth.uid === $uid || ${ADM})`,
      '.write':`${ADM} || (auth != null && auth.uid === $uid && !data.exists() && ((newData.child('status').val() === 'pending' && newData.child('role').val() !== 'admin') || (newData.child('role').val() === 'admin' && newData.child('status').val() === 'approved' && ${S}.child('meta').child('firstAdmin').val() === auth.uid)))`,
      name:{'.write':'auth != null && auth.uid === $uid'},lastSeen:{'.write':'auth != null && auth.uid === $uid'}}},
    data:{'.read':OK,cfg:{'.write':`${ADM} || ${FREE}`},prof:{'.write':`${ADM} || ${FREE}`},lockReq:{'.write':ED},locks:{'.write':ADM},
      rooms:{$rid:{'.write':`${ADM} || ${FREE}`}},sheets:{$shid:{'.write':`${ADM} || (${MGR} && !${SYS}) || (${FREE} && ${OWN} && ${LOCKOK})`}}},
    presence:{'.read':OK,$uid:{'.write':'auth != null && auth.uid === $uid'}},
    audit:{'.read':MGR,'.indexOn':['t'],$id:{'.write':"auth != null && !data.exists() && newData.child('by').val() === auth.uid"}},
    hist:{'.read':OK,'.indexOn':['t'],$id:{'.write':`${ED} && !data.exists()`}}}}}},null,2);}
async function secLoad(){if(!$('secOpenReg'))return;const ids=['secOpenReg','secVerify','secDomainOn','secDomain','secMinPw'],cl=isCloud()&&can('users');
  ids.forEach(i=>$(i).disabled=!cl);let s={...SEC_DEF};if(cl){s=await readSec();}
  $('secOpenReg').checked=s.open!==false;$('secVerify').checked=!!s.verify;$('secDomainOn').checked=!!s.domainOn;$('secDomain').value=s.domain||'';$('secMinPw').value=String(s.minPw||6);}
async function saveSecCfg(){if(!isCloud()||!can('users')){toast('ตั้งค่านี้ได้เมื่อเชื่อมบัญชีคลาวด์ในสิทธิ์ผู้ดูแลระบบ','wn',4000);return;}
  const s={open:$('secOpenReg').checked,verify:$('secVerify').checked,domainOn:$('secDomainOn').checked,domain:$('secDomain').value.trim().replace(/^@/,''),minPw:+$('secMinPw').value};
  try{await FB.root.child('settings/sec').set(s);A({type:'user',src:'manual',field:'ตั้งค่าความปลอดภัยการสมัครคลาวด์',n:`สมัคร ${s.open?'เปิด':'ปิด'} · รหัส ≥ ${s.minPw}`});toast('💾 บันทึกแล้ว','ok');}
  catch(e){toast('บันทึกไม่สำเร็จ: '+fbErr(e),'er');}}

/* ---------- 12) ผูกเหตุการณ์ · เริ่มระบบ ---------- */
function bindAuthUI(){if(window.__AUTHB)return;window.__AUTHB=true;
  const nx={lsName:'lsUser',lsUser:'lsPw',lsPw:'lsPw2'};
  ['lsName','lsUser','lsPw','lsPw2'].forEach(i=>$(i).addEventListener('keydown',e=>{if(e.key==='Enter'&&!e.isComposing){e.preventDefault();i==='lsPw2'?lgSetup():$(nx[i]).focus();}}));
  ['llUser','llPw'].forEach(i=>$(i).addEventListener('keydown',e=>{if(e.key==='Enter'&&!e.isComposing){e.preventDefault();i==='llUser'?$('llPw').focus():lgLogin();}}));
  ['lsUser','llUser'].forEach(i=>$(i).addEventListener('input',e=>{const v=e.target.value.toLowerCase().replace(/\s/g,'');if(v!==e.target.value)e.target.value=v;}));
  $('#lgate .lgIn').forEach(i=>i.addEventListener('input',()=>i.classList.remove('bad')));
  $('#gTabs .gTab').forEach(b=>b.addEventListener('click',()=>gShow(b.dataset.g)));
  [['gEmail','gPw',doLogin],['gPw',null,doLogin],['gRPw2',null,doRegister],['gFEmail',null,doForgot]].forEach(([i,n,f])=>$(i).addEventListener('keydown',e=>{
    if(e.key==='Enter'&&!e.isComposing){e.preventDefault();n?$(n).focus():f();}}));
  $('lcAuto').addEventListener('change',e=>lsSet(LU_AUTOC,e.target.checked));
  ['mousemove','keydown','click','touchstart','wheel'].forEach(ev=>document.addEventListener(ev,()=>{LAST_ACT=Date.now();},{passive:true}));
  setInterval(lockTick,1000);
  window.addEventListener('beforeunload',()=>{lsSet(K.AUDIT,AUD);lsSet(K.AQ,AQ);});}
function authBoot(){bindAuthUI();
  const m=/[#&]cfg=([^&]+)/.exec(location.hash);
  if(m){try{const c=JSON.parse(decodeURIComponent(escape(atob(decodeURIComponent(m[1])))));if(c.apiKey&&c.databaseURL){lsSet(K.FB,c);
      setTimeout(()=>toast('🔗 รับค่าเชื่อมต่อคลาวด์จากลิงก์เชิญแล้ว — เข้าโปรแกรม แล้วไปแท็บ ☁️ เพื่อสมัครบัญชีคลาวด์','ok',7000),600);}}catch(e){}
    try{history.replaceState(null,'',location.pathname+location.search);}catch(e){}}
  const id=luSessGet(),u=id&&luFind(id);
  if(u&&u.status==='approved'){luEnter(u,false,true);return;}if(id)luSessClr();showGate();}
/* boot ตัวเต็มอยู่ในส่วนที่ 3 (4B-1) */
/* === SCRIPT PART 3 === */
/* =====================================================================
   ระบบตัดเกรดนักเรียน v1.0 — ส่วนที่ 4B-1/7
   แถบห้อง/วิชา · ⚙️ ตั้งค่า & รายชื่อ · ✏️ กรอกคะแนน · 🗓 เวลาเรียน
   📋 ประเมิน 3 ด้าน · 🛠 ซ่อม/แก้ผล · ประวัติเวอร์ชัน · renderAll · boot()
   ===================================================================== *//* ---------- 1) ตัวช่วยทั่วไป ---------- */
const thDigits=s=>String(s??'').replace(/[๐-๙]/g,d=>'๐๑๒๓๔๕๖๗๘๙'.indexOf(d));
const PRE_RE=/^\s*([0-9๐-๙]{1,12})[\s.\-_:)\]]*(?=[^\s0-9๐-๙])/;
const lines=id=>$(id).value.replace(/\r/g,'').split('\n');
const trimEnd=a=>{while(a.length&&!String(a[a.length-1]).trim())a.pop();return a;};
const KIND_TXT={rd:'อ่าน คิดวิเคราะห์ เขียน',ch:'คุณลักษณะอันพึงประสงค์',ac:'กิจกรรมพัฒนาผู้เรียน'};
const SEL=new Set(),RSEL=new Set();
let UI_C=null,SEL_SID=null,FORM_SID=null,FORM_RID=null,SHOWN=0;
function UIP(){if(!UI_C)UI_C=objOf(lsGet(K.UI,{}));return UI_C;}
function uiSet(k,v){const u=objOf(lsGet(K.UI,{}));u[k]=v;lsSet(K.UI,u);UI_C=u;}
function getP(o,p){return String(p).split('.').reduce((a,k)=>a==null?undefined:a[k],o);}
function setP(o,p,v){const ks=String(p).split('.'),last=ks.pop();let t=o;ks.forEach(k=>{if(!t[k]||typeof t[k]!=='object')t[k]={};t=t[k];});t[last]=v;}
const stuName=s=>s?(s.name||(s.id?'เลขประจำตัว '+s.id:'(ยังไม่มีชื่อ)')):'';
function AU(sh){const r=roomOf(sh);return{room:r?roomLabel(r):'',sheet:sheetLabel(sh),sheetId:sh?sh.id:''};}
function needSheet(){const s=curSheet();if(!s){toast('ยังไม่ได้เลือกรายวิชา — สร้าง/เลือกที่แท็บ ⚙️','wn');return null;}return s;}
function canMake(){if(!can('edit')){toast(lockMsg(null),'er');return false;}return true;}
const edAny=sh=>canEditSheet(sh,sh&&sh.yearMode?2:undefined);
function flash(el){if(!el)return;el.classList.remove('filled');void el.offsetWidth;el.classList.add('filled');}
function overFx(el){if(!el)return;el.classList.remove('over');void el.offsetWidth;el.classList.add('over');setTimeout(()=>el.classList.remove('over'),1500);}
function overLive(e){const el=e.target;if(!el||el.tagName!=='INPUT'||el.dataset.max==null)return;const v=num(thDigits(el.value.trim()));
  el.classList.toggle('over',v!=null&&(v<0||v>num(el.dataset.max)));}
const emptyRow=(n,msg)=>`<tr><td colspan="${n}" style="padding:20px;color:var(--mut);white-space:normal;text-align:center">${msg}</td></tr>`;
function sortRooms(){DB.rooms.sort((a,b)=>LEVELS.indexOf(a.lv)-LEVELS.indexOf(b.lv)||(num(a.rm)??0)-(num(b.rm)??0)||String(a.rm).localeCompare(String(b.rm)));}
/* แก้เล็ก (ไม่วาดทั้งหน้าใหม่ — โฟกัสไม่หลุดขณะกรอกต่อเนื่อง) */
function lite(label,fn){snap(label);try{fn();}catch(e){console.error(e);const x=UNDO.u.pop();if(x)_restore(x.s);uxUpdate();toast('⚠️ แก้ไขไม่สำเร็จ: '+e.message,'er',5000);return false;}save();softNav();return true;}
const softNav=debounce(()=>{if(!DB)return;renderChips();navRiskUpd();if(ME)v8AfterRender();},350);

/* ---------- 2) คะแนนตามคีย์ (t:i · t2:i · mid · fin · mid2 · fin2 · att) ---------- */
const termOfKey=(sh,k)=>sh&&sh.yearMode&&(/^t2:/.test(k)||k==='mid2'||k==='fin2')?2:1;
function getScore(r,k){r=r||{};if(/^t2?:/.test(k)){const a=k.startsWith('t2:')?'t2':'t';return num(toArr(r[a])[+k.split(':')[1]]);}return num(r[k]);}
function putScore(r,k,v){if(/^t2?:/.test(k)){const a=k.startsWith('t2:')?'t2':'t',i=+k.split(':')[1];r[a]=toArr(r[a]).slice();r[a][i]=v==null?null:v;
    for(let j=0;j<r[a].length;j++)if(r[a][j]===undefined)r[a][j]=null;while(r[a].length&&r[a][r[a].length-1]==null)r[a].pop();if(!r[a].length)delete r[a];return;}
  if(v==null)delete r[k];else r[k]=v;}
function maxOf(sh,k){if(k==='att')return 100;if(k.startsWith('t2:'))return n0((sh.tasks2[+k.slice(3)]||{}).m);if(k.startsWith('t:'))return n0((sh.tasks[+k.slice(2)]||{}).m);
  const W=/2$/.test(k)?sh.t2:(sh.yearMode?sh.t1:sh);return n0(W[k.replace(/2$/,'')]);}
function fieldLabel(sh,k){const P=sh.yearMode?`ภาค ${termOfKey(sh,k)} · `:'';
  if(/^t2?:/.test(k)){const T=k.startsWith('t2:')?sh.tasks2:sh.tasks,i=+k.split(':')[1];return P+((T[i]||{}).n||'งานที่ '+(i+1));}
  return({mid:P+'กลางภาค',mid2:P+'กลางภาค',fin:P+'ปลายภาค',fin2:P+'ปลายภาค',att:'เวลาเรียน (%)',sp:'ผลพิเศษ'})[k]||k;}
function moveUid(sh,a,b){[sh.sc,sh.fix,sh.att.rec,sh.rd.sc,sh.rd.q,sh.ch.sc,sh.ch.q,sh.ac.sc,sh.ac.man].forEach(m=>{if(m&&a in m){if(!(b in m))m[b]=m[a];delete m[a];}});}
function purgeUid(sh,u){sh.stu=sh.stu.filter(x=>x.uid!==u);[sh.sc,sh.fix,sh.att.rec,sh.rd.sc,sh.rd.q,sh.ch.sc,sh.ch.q,sh.ac.sc,sh.ac.man].forEach(m=>{if(m)delete m[u];});SEL.delete(u);RSEL.delete(u);}

/* ---------- 3) เวลาเรียน: เคารพปุ่ม “คำนวณ % อัตโนมัติ” ---------- */
function sesPct(sh,u){const S=(sh.att&&sh.att.ses)||[];if(!S.length)return null;const rec=(sh.att.rec||{})[u]||{},W={...ATT_W_DEF,...(sh.att.w||{})};let g=0,t=0;
  S.forEach(x=>{const v=rec[x.d];if(!v)return;const h=num(x.h)??1;t+=h;g+=h*n0(W[v]);});return t?r2(g/t*100):null;}
attPct=function(sh,u){const r=(sh.sc||{})[u]||{};if(sh.att&&sh.att.ses.length&&sh.att.auto!==false){const p=sesPct(sh,u);return p!=null?p:num(r.att);}return num(r.att);};
function attCounts(sh,u){const c={'ม':0,'ล':0,'ป':0,'ข':0},rec=(sh.att.rec||{})[u]||{};sh.att.ses.forEach(x=>{const v=rec[x.d];if(v in c)c[v]++;});return c;}
const attCls=v=>v==='ข'?'lv0':(v==='ล'||v==='ป')?'lv1':'';

/* ---------- 4) ประวัติเวอร์ชัน (ไม่เก็บโลโก้ซ้ำ) ---------- */
const _nz0=normalizeDB;
normalizeDB=function(o){const d=_nz0(o);if(d.cfg.logo==='@keep')d.cfg.logo=(DB&&DB.cfg&&DB.cfg.logo&&DB.cfg.logo!=='@keep')?DB.cfg.logo:'';return d;};
function histAdd(note,src){if(!DB)return null;let H=lsGet(K.HIST,[]);if(!Array.isArray(H))H=[];
  const e={t:Date.now(),by:ME?ME.name:'',src:src||'manual',note:String(note||''),rooms:DB.rooms.length,sheets:allSheets().length,
    stu:allSheets().reduce((a,x)=>a+x.sheet.stu.length,0),db:JSON.stringify({...DB,cfg:{...DB.cfg,logo:DB.cfg.logo?'@keep':''}})};
  H.unshift(e);H=H.slice(0,20);let size=H.reduce((a,h)=>a+String(h.db).length,0);while(H.length>1&&size>1.5e6){size-=String(H.pop().db).length;}
  while(H.length&&!lsSet(K.HIST,H))H.pop();if(!H.length)toast('⚠️ พื้นที่เก็บเต็ม — บันทึกเวอร์ชันไม่ได้ ควรสำรองไฟล์ .json','wn',5000);
  if(typeof fbHistPush==='function')fbHistPush(e);if(curTab()==='p12'&&typeof renderHist==='function')renderHist();return e;}

/* ---------- 5) หัวจอ · ชิป · แถบห้อง ---------- */
function renderHeader(){const sn=schoolName(),ay=DB.cfg.ay||{};$('schName').textContent=sn?'· '+sn:'';
  $('yrBadgeTxt').textContent=ay.year?`ปีการศึกษา ${ay.year} · ${ay.term==='0'?'ตลอดปี':'ภาค '+(ay.term||'1')}`:'ปีการศึกษา —';
  document.title=(sn?sn+' · ':'')+'ระบบตัดเกรดนักเรียน v'+VER;}
function renderChips(){const r=curRoom(),cr=$('chipRoom'),cs=$('chipSub');if(!cr)return;
  cr.innerHTML=DB.rooms.length?'<span class="lb">🏫 ห้อง</span>'+DB.rooms.map(x=>`<button type="button" class="chip${x.id===DB.cur.room?' on':''}" onclick="selRoom('${x.id}')">${esc(roomLabel(x))} <small>(${x.sheets.length} วิชา)</small></button>`).join(''):'';
  cs.innerHTML=r&&r.sheets.length?'<span class="lb">📗 วิชา</span>'+r.sheets.map(s=>{const n=riskList(s).length,lk=lockState(s)!=='none';
    return `<button type="button" class="chip sb${s.id===DB.cur.sheet?' on':''}${n?' rkon':''}${lk?' lkon':''}" onclick="selSheet('${s.id}')" title="${esc(s.name)}">${lockIcon(s)} ${esc(s.code||'—')} <small>${esc(s.name)}</small>${n?' ⚠'+n:''}</button>`;}).join(''):'';}
function renderRoomBars(){const r=curRoom(),sh=curSheet();
  const h=DB.rooms.length?`<span class="lbl">🏫 ห้อง:</span>${DB.rooms.map(x=>`<button type="button" class="rmc${x.id===DB.cur.room?' on':''}" onclick="selRoom('${x.id}')">${esc(roomLabel(x))}</button>`).join('')}`
    +(r&&r.sheets.length>1?`<select class="nolk" style="min-width:170px" onchange="selSheet(this.value)" aria-label="เลือกรายวิชา">${r.sheets.map(s=>`<option value="${s.id}"${s.id===DB.cur.sheet?' selected':''}>${esc((lockIcon(s)+' '+sheetLabel(s)).trim())}</option>`).join('')}</select>`:'')
    +`<span class="now">📗 ${sh?esc(sheetLabel(sh))+' '+lockIcon(sh):'ยังไม่มีรายวิชา'}</span>`
    :`<span class="lbl">🏫 ยังไม่มีห้องเรียน</span><button type="button" class="b1 nolk" onclick="goTab('p1')">⚙️ สร้างห้องเรียน &amp; รายวิชา</button>`;
  $('.roomBar').forEach(b=>b.innerHTML=h);}
function navRiskUpd(){const b=$('navRisk');if(!b)return;const n=riskList(curSheet()).length;b.textContent=n;b.className='bd'+(n?'':' ok');}

/* ---------- 6) ⚙️ ห้องเรียน & รายวิชา ---------- */
function subjForm(){const name=$('svName').value.trim().replace(/\s+/g,' ');if(!name){toast('กรุณากรอกชื่อรายวิชา','er');$('svName').focus();return null;}
  const credit=num(thDigits($('svCredit').value));if(credit==null||credit<0){toast('หน่วยกิตไม่ถูกต้อง','er');$('svCredit').focus();return null;}
  return{grp:$('svGrp').value,type:$('svType').value,code:$('svCode').value.trim().replace(/\s+/g,'')||genCode(),name,credit,tea:''};}
function addRoom(){if(!canMake())return;const lv=$('nvLv').value,rmN=num(thDigits($('nvRm').value));
  if(rmN==null||rmN<1){toast('เลขห้องไม่ถูกต้อง','er');return;}const rm=String(rmN),f=subjForm();if(!f)return;
  const ex=DB.rooms.find(x=>x.lv===lv&&String(x.rm)===rm);
  if(ex){mConfirm('🏫 มีห้องนี้แล้ว',`ห้อง <b>${esc(roomLabel(ex))}</b> มีอยู่แล้ว — เพิ่มรายวิชา “${esc(f.name)}” ในห้องนี้แทนหรือไม่?`,'➕ เพิ่มรายวิชา',()=>{DB.cur.room=ex.id;addSubject();});return;}
  let nr=null,ns=null;
  if(edit('สร้างห้อง '+lv+'/'+rm,()=>{nr=newRoom(lv,rm);ns=stampOwner(newSheet(f));nr.sheets.push(ns);DB.rooms.push(nr);sortRooms();DB.cur={room:nr.id,sheet:ns.id};
    A({type:'data',src:'manual',room:roomLabel(nr),sheet:sheetLabel(ns),sheetId:ns.id,field:'สร้างห้องเรียน + รายวิชา'});},{noGuard:true}))
    toast(`🏫 สร้างห้อง ${roomLabel(nr)} + ${sheetLabel(ns)} แล้ว — วางรายชื่อนักเรียนด้านล่างได้เลย`,'ok',4500);}
function addSubject(){if(!canMake())return;const r=curRoom();if(!r){toast('ยังไม่มีห้องเรียน — กด 🏫 สร้างห้องใหม่ก่อน','wn');return;}
  const f=subjForm();if(!f)return;if(r.sheets.some(s=>s.code===f.code)){toast(`รหัสวิชา ${f.code} มีในห้องนี้แล้ว — กด ⚙️ สร้างรหัสอัตโนมัติ`,'er',4000);return;}
  const base=r.sheets[0];
  if(edit('เพิ่มรายวิชา '+f.code,()=>{const s=stampOwner(newSheet(f));if(base)s.stu=base.stu.map(x=>({...x}));r.sheets.push(s);DB.cur.sheet=s.id;
    A({type:'data',src:'manual',...AU(s),field:'เพิ่มรายวิชา'});},{noGuard:true}))
    toast(`➕ เพิ่ม ${f.code} ${f.name}${base&&base.stu.length?` · ใช้รายชื่อ ${base.stu.length} คนจากวิชาแรก`:''}`,'ok',4500);}
function applySubj(){const sh=needSheet();if(!sh||!guard(sh))return;const f=subjForm();if(!f)return;const r=curRoom();
  if(r.sheets.some(s=>s!==sh&&s.code===f.code)){toast(`รหัสวิชา ${f.code} ซ้ำกับวิชาอื่นในห้องนี้`,'er');return;}
  const ch=['grp','type','code','name','credit'].filter(k=>String(sh[k])!==String(f[k]));if(!ch.length){toast('ข้อมูลรายวิชาไม่มีการเปลี่ยนแปลง');return;}
  if(edit('แก้ข้อมูลรายวิชา',()=>{const o=ch.map(k=>sh[k]).join(' · ');ch.forEach(k=>sh[k]=f[k]);A({type:'data',src:'manual',...AU(sh),field:'แก้ข้อมูลรายวิชา',o,n:ch.map(k=>sh[k]).join(' · ')});},{sheet:sh}))
    toast('💾 บันทึกข้อมูลรายวิชาแล้ว','ok');}
function delSheet(){if(!can('del')){toast('ลบรายวิชาได้เฉพาะผู้ดูแลระบบ','er');return;}const sh=needSheet();if(!sh)return;const r=curRoom();
  if(lockOf(sh)){toast('รายวิชานี้ถูกล็อก — ปลดล็อกก่อนลบ','er');return;}
  mTypeConfirm('🗑 ลบรายวิชา',`ลบ <b>${esc(sheetLabel(sh))}</b> ห้อง ${esc(roomLabel(r))} พร้อมคะแนน ${sh.stu.length} คน<br><small>ระบบบันทึกเวอร์ชันไว้ก่อน · ย้อนได้ด้วย Ctrl+Z หรือแท็บ 🕘</small>`,'ลบ',()=>{
    histAdd('ก่อนลบรายวิชา '+sheetLabel(sh),'auto');
    edit('ลบรายวิชา '+sheetLabel(sh),()=>{r.sheets=r.sheets.filter(x=>x.id!==sh.id);DB.cur.sheet=null;A({type:'data',src:'wipe',...AU(sh),field:'ลบรายวิชา'});},{noGuard:true});});}
function delRoom(){if(!can('del')){toast('ลบห้องได้เฉพาะผู้ดูแลระบบ','er');return;}const r=curRoom();if(!r){toast('ยังไม่มีห้องเรียน','wn');return;}
  if(r.sheets.some(s=>lockOf(s))){toast('มีรายวิชาที่ล็อกอยู่ในห้องนี้ — ปลดล็อกก่อนลบ','er',4000);return;}
  const n=new Set(r.sheets.flatMap(s=>s.stu.map(x=>x.uid))).size;
  mTypeConfirm('🗑 ลบทั้งห้องเรียน',`ลบห้อง <b>${esc(roomLabel(r))}</b> · ${r.sheets.length} รายวิชา · นักเรียน ${n} คน พร้อมคะแนนทั้งหมด<br><small>ระบบบันทึกเวอร์ชันไว้ก่อน · ทะเบียนประวัติไม่ถูกลบ</small>`,'ลบ',()=>{
    histAdd('ก่อนลบห้อง '+roomLabel(r),'auto');
    edit('ลบห้อง '+roomLabel(r),()=>{DB.rooms=DB.rooms.filter(x=>x.id!==r.id);DB.cur={room:null,sheet:null};fixCur();A({type:'data',src:'wipe',room:roomLabel(r),field:`ลบห้องเรียน (${r.sheets.length} วิชา)`});},{noGuard:true});});}
function copyRoster(){const sh=needSheet();if(!sh)return;const r=curRoom(),T=r.sheets.filter(x=>x!==sh);
  if(!T.length){toast('ห้องนี้มีรายวิชาเดียว','wn');return;}if(!sh.stu.length){toast('รายวิชานี้ยังไม่มีรายชื่อ','wn');return;}
  const ok=T.filter(x=>canEditSheet(x)),skip=T.length-ok.length;if(!ok.length){toast('ไม่มีรายวิชาที่ท่านแก้ได้','er');return;}
  mConfirm('👥 คัดลอกรายชื่อไปทุกวิชา',`ใช้รายชื่อ ${sh.stu.length} คนของ <b>${esc(sheetLabel(sh))}</b> กับอีก <b>${ok.length} วิชา</b>${skip?` (ข้าม ${skip} วิชาที่ล็อก/ไม่มีสิทธิ์)`:''}<br><small>คนที่เลขประจำตัว (หรือชื่อ) ตรงกันจะคงคะแนนเดิม · คนที่ไม่อยู่ในรายชื่อนี้จะถูกนำออกจากวิชานั้น · ย้อนได้ด้วย Ctrl+Z</small>`,'คัดลอก',()=>{
    if(edit('คัดลอกรายชื่อไปทุกวิชา',()=>{ok.forEach(t=>{const src=sh.stu.map(x=>({...x})),keep=new Set(src.map(x=>x.uid));
        t.stu.forEach(o=>{if(keep.has(o.uid))return;const m=src.find(x=>(o.id&&x.id===o.id)||(!o.id&&!x.id&&x.name===o.name));if(m)moveUid(t,o.uid,m.uid);});
        t.stu=src;A({type:'data',src:'import',...AU(t),field:`คัดลอกรายชื่อจาก ${sh.code||sh.name} (${src.length} คน)`});});},{noGuard:true}))
      toast(`👥 คัดลอกรายชื่อไป ${ok.length} วิชาแล้ว`,'ok');});}
function copyCfg(){const sh=needSheet();if(!sh)return;
  mOpen('📋 คัดลอกโครงสร้างคะแนน',`<p style="margin-top:0">ต้นฉบับ: <b>${esc(sheetLabel(sh))}</b></p>
    <div class="mFg"><label>คัดลอกไปที่</label><select class="mIn" id="ccTo"><option value="room">ทุกวิชาในห้อง ${esc(roomLabel(curRoom()))}</option><option value="all">ทุกวิชาในระบบ</option></select></div>
    <label class="ckb" style="display:flex"><input type="checkbox" id="ccW" checked> รูปแบบ (รายภาค/รายปี) + น้ำหนักคะแนน + หัวข้อคะแนนเก็บ</label>
    <label class="ckb" style="display:flex;margin-top:6px"><input type="checkbox" id="ccA" checked> หัวข้อประเมิน 3 ด้าน + เกณฑ์กิจกรรม</label>
    <label class="ckb" style="display:flex;margin-top:6px"><input type="checkbox" id="ccT"> เกณฑ์และน้ำหนักเวลาเรียน</label>
    <p class="hint">คะแนนที่กรอกไว้ไม่ถูกลบ · ถ้าคะแนนเต็มของหัวข้อเปลี่ยน ควรตรวจในแท็บ ✅ · รายวิชาที่ล็อก/ไม่มีสิทธิ์จะถูกข้าม</p>`,
    [{t:'ยกเลิก'},{t:'📋 คัดลอก',cls:'pri',fn:()=>{const all=$('ccTo').value==='all',w=$('ccW').checked,as=$('ccA').checked,at=$('ccT').checked;
      if(!w&&!as&&!at){toast('เลือกอย่างน้อย 1 รายการ','wn');return false;}
      const T=(all?allSheets().map(x=>x.sheet):curRoom().sheets).filter(x=>x!==sh),ok=T.filter(x=>canEditSheet(x)),skip=T.length-ok.length;
      if(!ok.length){toast('ไม่มีรายวิชาปลายทางที่ท่านแก้ได้','er');return false;}
      edit('คัดลอกโครงสร้างคะแนน',()=>{ok.forEach(t=>{
        if(w){t.yearMode=sh.yearMode;['wf','mid','fin'].forEach(k=>t[k]=sh[k]);t.t1={...sh.t1};t.t2={...sh.t2};t.tasks=cpItems(sh.tasks);t.tasks2=cpItems(sh.tasks2);}
        if(as){['rd','ch'].forEach(k=>t[k].items=cpItems(sh[k].items));t.ac.items=cpItems(sh.ac.items);['pass','att','auto'].forEach(k=>t.ac[k]=sh.ac[k]);}
        if(at){t.attMin=sh.attMin;t.att.w={...sh.att.w};}});
        A({type:'data',src:'manual',...AU(sh),field:`คัดลอกโครงสร้างคะแนนไป ${ok.length} วิชา`});},{noGuard:true});
      toast(`📋 คัดลอกแล้ว ${ok.length} วิชา${skip?` · ข้าม ${skip} วิชา`:''}`,'ok',4000);}}]);}

/* ---------- 7) ⚙️ รูปแบบการตัดเกรด · หัวข้อคะแนน ---------- */
const TV=()=>{const v=UIP().tv;return v===0||v===2?v:1;};
const ED=()=>UIP().ed===2?2:1;
function setTV(n){uiSet('tv',n);renderScore();}
function setED(n){uiSet('ed',n);renderSetup();}
const edTasks=sh=>sh.yearMode&&ED()===2?sh.tasks2:sh.tasks;
const edKey=sh=>sh.yearMode&&ED()===2?'t2':'t';
const SUBJ_F={iTerm:['term','s','ภาคเรียน'],iYear:['year','s','ปีการศึกษา'],iTea:['tea','s','ครูผู้สอน'],iAtt:['attMin','n','เกณฑ์เวลาเรียน'],
  iWF:['wf','n','คะแนนเก็บ'],iMid:['mid','n','กลางภาค'],iFin:['fin','n','ปลายภาค'],
  t1WF:['t1.wf','n','ภาค 1 คะแนนเก็บ'],t1Mid:['t1.mid','n','ภาค 1 กลางภาค'],t1Fin:['t1.fin','n','ภาค 1 ปลายภาค'],
  t2WF:['t2.wf','n','ภาค 2 คะแนนเก็บ'],t2Mid:['t2.mid','n','ภาค 2 กลางภาค'],t2Fin:['t2.fin','n','ภาค 2 ปลายภาค']};
function updSetupChecks(sh){const ok=(id,good,t)=>{const x=$(id);if(x){x.className='st '+(good?'ok':'er');x.textContent=t;}};
  if(!sh){['fullChk','t1Chk','t2Chk','yrChk'].forEach(i=>{$(i).className='st';$(i).textContent='—';});$('tkSum').textContent='';return;}
  const w=x=>r2(n0(x.wf)+n0(x.mid)+n0(x.fin));
  if(sh.yearMode){const a=w(sh.t1),b=w(sh.t2);ok('t1Chk',a===50,`รวม ${fmt(a)}/50`);ok('t2Chk',b===50,`รวม ${fmt(b)}/50`);ok('yrChk',a===50&&b===50,`รายปี · เต็ม ${fmt(a+b)}`);}
  else{const a=w(sh);ok('fullChk',a===100,`รวม ${fmt(a)}/100${a===100?' ✓':' — ต้องเท่ากับ 100'}`);ok('yrChk',a===100,'รายภาคเรียน · เต็ม '+fmt(a));}
  const T=edTasks(sh),W=sh.yearMode?(ED()===2?sh.t2:sh.t1):sh;$('tkSum').textContent=`${T.length} หัวข้อ · คะแนนดิบเต็ม ${fmt(sumM(T))} → คิดเป็นคะแนนเก็บ ${fmt(W.wf)} คะแนน`;}
function renderSetup(){const r=curRoom(),sh=curSheet(),act=document.activeElement,put=(id,v)=>{const e=$(id);if(e&&e!==act)e.value=v??'';};
  if(r&&FORM_RID!==r.id){FORM_RID=r.id;put('nvLv',r.lv);put('nvRm',r.rm);}
  if(sh&&FORM_SID!==sh.id){FORM_SID=sh.id;put('svGrp',sh.grp);put('svType',sh.type);put('svCode',sh.code);put('svName',sh.name);put('svCredit',sh.credit);}
  if(!sh){$('ckYear').checked=false;['iTerm','iYear','iTea','iAtt','iWF','iMid','iFin'].forEach(i=>put(i,''));$('semBox').style.display='';$('yearBox').style.display='none';$('tkTermBar').style.display='none';
    $('tasks').innerHTML='<p class="hint" style="margin:0">ยังไม่มีรายวิชา — กรอกข้อมูลด้านบนแล้วกด 🏫 สร้างห้องใหม่ + วิชานี้</p>';updSetupChecks(null);return;}
  $('ckYear').checked=!!sh.yearMode;put('iTerm',sh.term||'1');$('iTerm').disabled=!!sh.yearMode;put('iYear',sh.year);put('iTea',sh.tea);put('iAtt',fmt(sh.attMin));
  put('iWF',fmt(sh.wf));put('iMid',fmt(sh.mid));put('iFin',fmt(sh.fin));['t1','t2'].forEach(t=>{put(t+'WF',fmt(sh[t].wf));put(t+'Mid',fmt(sh[t].mid));put(t+'Fin',fmt(sh[t].fin));});
  $('semBox').style.display=sh.yearMode?'none':'';$('yearBox').style.display=sh.yearMode?'':'none';$('tkTermBar').style.display=sh.yearMode?'':'none';
  const ed=sh.yearMode?ED():1;$('edT1').classList.toggle('on',ed===1);$('edT2').classList.toggle('on',ed===2);
  const T=edTasks(sh),eT=canEditSheet(sh,sh.yearMode?ed:undefined),dis=eT?'':' disabled';
  $('tasks').innerHTML=T.map((t,i)=>`<div class="tk"><b>${i+1}</b><input class="n" data-ti="${i}" data-tf="n" value="${esc(t.n)}" aria-label="ชื่อหัวข้อที่ ${i+1}"${dis}><input class="m" data-ti="${i}" data-tf="m" inputmode="decimal" value="${fmt(t.m)}" title="คะแนนเต็ม" aria-label="คะแนนเต็มหัวข้อที่ ${i+1}"${dis}></div>`).join('');
  updSetupChecks(sh);}
function onSubjSet(el){const sh=curSheet(),F=SUBJ_F[el.id];if(!F)return;if(!sh){toast('ยังไม่ได้เลือกรายวิชา','wn');return;}
  const[p,t,lb]=F,o=getP(sh,p),term=p.startsWith('t2.')?2:p.startsWith('t1.')?1:undefined;
  if(!canEditSheet(sh,term)){toast(lockMsg(sh),'er');el.value=o??'';return;}
  const v=t==='n'?num(thDigits(el.value)):el.value.trim();
  if(t==='n'&&(v==null||v<0||(p==='attMin'&&v>100))){toast(lb+': ตัวเลขไม่ถูกต้อง','er');el.value=fmt(o);return;}
  if(p==='year'&&v&&!/^25\d\d$/.test(v)){toast('ปีการศึกษาต้องเป็น พ.ศ. 4 หลัก เช่น 2569','er');el.value=o??'';return;}
  if(String(o??'')===String(v))return;
  lite('ตั้งค่ารายวิชา: '+lb,()=>{setP(sh,p,v);A({type:'data',src:'manual',...AU(sh),field:'ตั้งค่ารายวิชา: '+lb,o:o??'',n:v});});flash(el);updSetupChecks(sh);}
function onYearToggle(e){const sh=curSheet(),on=e.target.checked;if(!sh){e.target.checked=false;toast('ยังไม่ได้เลือกรายวิชา','wn');return;}
  if(!guard(sh)){e.target.checked=!!sh.yearMode;return;}
  const go=()=>edit(on?'เปิดโหมดรายปี':'ปิดโหมดรายปี',()=>{sh.yearMode=on;if(on&&!sh.tasks2.length)sh.tasks2=cpItems(sh.tasks);
    A({type:'data',src:'manual',...AU(sh),field:'รูปแบบการตัดเกรด',o:on?'รายภาค':'รายปี',n:on?'รายปี (2 ภาค × 50)':'รายภาค'});},{sheet:sh});
  const hasT2=sh.stu.some(s=>{const r=sh.sc[s.uid]||{};return toArr(r.t2).some(v=>num(v)!=null)||num(r.mid2)!=null||num(r.fin2)!=null;});
  if(!on&&hasT2){e.target.checked=true;mConfirm('ปิดโหมดรายปี','รายวิชานี้มีคะแนนภาคเรียนที่ 2 แล้ว — เมื่อปิดโหมดรายปี คะแนนภาค 2 จะไม่ถูกนำมาคิด (ยังเก็บไว้ เปิดกลับได้)','ปิดโหมดรายปี',go,true);return;}
  go();}
function onTaskEdit(e){const el=e.target,sh=curSheet();if(!sh||el.dataset.ti==null)return;
  if(!canEditSheet(sh,sh.yearMode?ED():undefined)){toast(lockMsg(sh),'er');renderSetup();return;}
  const T=edTasks(sh),i=+el.dataset.ti,f=el.dataset.tf,t=T[i];if(!t)return;
  const v=f==='n'?el.value.trim().replace(/\s+/g,' '):num(thDigits(el.value));
  if(f==='n'&&!v){el.value=t.n;return;}if(f==='m'&&(v==null||v<=0)){toast('คะแนนเต็มต้องมากกว่า 0','er');el.value=fmt(t.m);return;}
  if(t[f]===v)return;const o=t[f];
  lite('แก้หัวข้อคะแนน',()=>{t[f]=v;A({type:'data',src:'manual',...AU(sh),field:`หัวข้อคะแนนเก็บ ${i+1} (${f==='n'?'ชื่อ':'คะแนนเต็ม'})`,o,n:v});});flash(el);updSetupChecks(sh);
  if(f==='m'){const a=edKey(sh),over=sh.stu.filter(s=>(num(toArr((sh.sc[s.uid]||{})[a])[i])??-1)>v).length;
    if(over)toast(`⚠️ มี ${over} คนได้คะแนนเกิน ${fmt(v)} ในหัวข้อนี้ — ตรวจที่แท็บ ✏️ หรือ ✅`,'wn',5000);}}
function taskOp(op){const sh=needSheet();if(!sh)return;if(!canEditSheet(sh,sh.yearMode?ED():undefined)){toast(lockMsg(sh),'er');return;}
  const a=edKey(sh),T=edTasks(sh),n=T.length,lb=sh.yearMode?` (ภาค ${ED()})`:'';
  const colHas=i=>sh.stu.some(s=>num(toArr((sh.sc[s.uid]||{})[a])[i])!=null),anyHas=sh.stu.some(s=>toArr((sh.sc[s.uid]||{})[a]).some(v=>num(v)!=null));
  const cut=len=>Object.values(sh.sc).forEach(r=>{if(r&&Array.isArray(r[a])&&r[a].length>len){r[a].length=len;if(!r[a].length)delete r[a];}});
  if(op==='add'){if(n>=40){toast('หัวข้อคะแนนเก็บได้สูงสุด 40 หัวข้อ','wn');return;}
    edit('เพิ่มหัวข้อคะแนน'+lb,()=>{T.push({n:'งานที่ '+(n+1),m:10});A({type:'data',src:'manual',...AU(sh),field:'เพิ่มหัวข้อคะแนนเก็บ'+lb,n:'งานที่ '+(n+1)});},{noGuard:true});return;}
  if(op==='del'){if(n<=1){toast('ต้องมีอย่างน้อย 1 หัวข้อ','wn');return;}
    const go=()=>edit('ลบหัวข้อคะแนน'+lb,()=>{const t=T.pop();cut(n-1);A({type:'data',src:'manual',...AU(sh),field:'ลบหัวข้อคะแนนเก็บ'+lb,o:t.n});},{noGuard:true});
    colHas(n-1)?mConfirm('➖ ลบหัวข้อสุดท้าย',`หัวข้อ “${esc(T[n-1].n)}” มีคะแนนแล้ว — คะแนนของหัวข้อนี้จะถูกลบ (ย้อนได้ด้วย Ctrl+Z)`,'ลบหัวข้อ',go,true):go();return;}
  mConfirm('↺ คืนค่าหัวข้อคะแนนเก็บ',`กลับเป็น “งานที่ 1–7” เต็มงานละ 10${anyHas?' — <b>คะแนนเก็บที่กรอกไว้จะถูกล้าง</b>':''}`,'คืนค่า',
    ()=>edit('คืนค่าหัวข้อคะแนน'+lb,()=>{T.splice(0,T.length,...defTasks());cut(0);A({type:'data',src:'manual',...AU(sh),field:'คืนค่าหัวข้อคะแนนเก็บ'+lb});},{noGuard:true}),anyHas);}
const addTask=()=>taskOp('add'),delTask=()=>taskOp('del'),resetTasks=()=>taskOp('reset');
function copyT1toT2(){const sh=needSheet();if(!sh)return;if(!sh.yearMode){toast('ใช้ได้เมื่อเปิดโหมดรายปี','wn');return;}
  if(!canEditSheet(sh,2)){toast(lockMsg(sh),'er');return;}const has=sh.stu.some(s=>toArr((sh.sc[s.uid]||{}).t2).some(v=>num(v)!=null));
  const go=()=>edit('คัดลอกหัวข้อภาค 1 → ภาค 2',()=>{sh.tasks2=cpItems(sh.tasks);sh.t2={...sh.t1};
    Object.values(sh.sc).forEach(r=>{if(r&&Array.isArray(r.t2)&&r.t2.length>sh.tasks2.length)r.t2.length=sh.tasks2.length;});
    A({type:'data',src:'manual',...AU(sh),field:'คัดลอกหัวข้อและน้ำหนักภาค 1 → ภาค 2'});},{noGuard:true});
  has?mConfirm('📑 คัดลอกหัวข้อภาค 1 → ภาค 2','ภาค 2 มีคะแนนแล้ว — ชื่อหัวข้อ คะแนนเต็ม และน้ำหนักของภาค 2 จะถูกแทนที่ (คะแนนที่กรอกยังอยู่ ควรตรวจคะแนนเกินเต็ม)','คัดลอก',go,true):go();}

/* ---------- 8) 👥 วางรายชื่อ (ไม่มีเลขประจำตัว = เว้นว่าง ไม่รันเลข) ---------- */
function doPaste(replace){const s=needSheet();if(!s||!guard(s))return;
  const ids=lines('pasteId'),nms=lines('pasteName'),strip=$('ckStrip').checked,nN=trimEnd(nms.slice()).length,nI=trimEnd(ids.slice()).length;
  if(!nN){toast('ยังไม่ได้วางชื่อนักเรียนในช่อง ②','wn');$('pasteName').focus();return;}
  const rows=[];let noId=0,orphan=0;
  for(let i=0;i<Math.max(nN,nI);i++){let nm=(nms[i]||'').replace(/\t/g,' ').trim(),id=thDigits((ids[i]||'').trim()).replace(/\s+/g,'');
    if(strip){const m=PRE_RE.exec(nm);if(m){if(!id)id=thDigits(m[1]);nm=nm.slice(m[0].length).trim();}}
    nm=nm.replace(/\s+/g,' ');
    if(!nm){if(id)orphan++;continue;}          /* บรรทัดชื่อว่าง = ข้าม (คู่อื่นไม่เลื่อน) */
    if(!id)noId++;                              /* ไม่มีเลข = เว้นว่างตามจริง */
    rows.push({id,name:nm});}
  if(!rows.length){toast('ไม่พบชื่อนักเรียนที่จะเพิ่ม','wn');return;}
  const idL=rows.map(x=>x.id).filter(Boolean),dup=idL.length-new Set(idL).size,numHead=strip?0:rows.filter(x=>/^[0-9๐-๙]/.test(x.name)).length;
  const run=()=>{const ok=edit(replace?'แทนที่รายชื่อ':'เพิ่มรายชื่อ',()=>{
      if(replace){const old=s.stu.slice(),used=new Set();
        s.stu=rows.map(x=>{const m=old.find(o=>!used.has(o.uid)&&((x.id&&o.id===x.id)||(o.name===x.name&&(!x.id||!o.id))));if(m)used.add(m.uid);return normStu({...x,uid:m?m.uid:undefined});});
        old.forEach(o=>{if(!used.has(o.uid)){SEL.delete(o.uid);RSEL.delete(o.uid);}});}
      else rows.forEach(x=>s.stu.push(normStu(x)));
      A({type:'data',src:'import',...AU(s),field:(replace?'แทนที่รายชื่อ ':'เพิ่มรายชื่อ ')+rows.length+' คน'+(noId?` (ไม่มีเลขประจำตัว ${noId} คน)`:'')});},{sheet:s});
    if(!ok)return;$('pasteId').value='';$('pasteName').value='';
    const msg=[`👥 ${replace?'แทนที่':'เพิ่ม'}รายชื่อ ${rows.length} คนแล้ว`];
    if(noId)msg.push(`ไม่มีเลขประจำตัว ${noId} คน — เว้นว่างไว้`);if(dup)msg.push(`เลขประจำตัวซ้ำ ${dup} รายการ`);
    if(orphan)msg.push(`มีเลข ${orphan} บรรทัดที่ไม่มีชื่อ — ข้ามไป (ตรวจว่าบรรทัดตรงกัน)`);
    if(numHead)msg.push(`ชื่อขึ้นต้นด้วยตัวเลข ${numHead} คน — กด 🧽 ตัดเลขที่ติดอยู่ในชื่อ`);
    if((curRoom()||{sheets:[]}).sheets.length>1)msg.push('มีหลายวิชาในห้อง → กด 👥 คัดลอกรายชื่อไปทุกวิชา');
    toast(msg.join(' · '),orphan||dup||numHead?'wn':'ok',7000);};
  if(replace&&s.stu.length)mConfirm('🔄 แทนที่รายชื่อทั้งหมด',`รายชื่อเดิม ${s.stu.length} คนจะถูกแทนที่ด้วย ${rows.length} คน<br><small>คนที่เลขประจำตัวตรงกัน (หรือไม่มีเลขแต่ชื่อตรงกัน) จะคงคะแนนเดิม · ย้อนได้ด้วย Ctrl+Z</small>`,'แทนที่',run,true);
  else run();}
function splitPaste(){const nms=trimEnd(lines('pasteName')),ids=lines('pasteId');if(!nms.length){toast('ยังไม่มีข้อความในช่อง ②','wn');return;}
  let n=0;const outI=[],outN=[];
  nms.forEach((x,i)=>{const t=x.replace(/\t/g,' '),m=PRE_RE.exec(t),cur=(ids[i]||'').trim();
    if(m){n++;outI.push(cur||thDigits(m[1]));outN.push(t.slice(m[0].length).trim());}else{outI.push(cur);outN.push(t.trim());}});
  if(!n){toast('ไม่พบเลขที่ขึ้นต้นชื่อ','wn');return;}$('pasteId').value=outI.join('\n');$('pasteName').value=outN.join('\n');
  toast(`✂️ แยกเลขออกแล้ว ${n} บรรทัด — ตรวจแล้วกด ➕ เพิ่มต่อท้าย`,'ok',4000);}
function clearPaste(){$('pasteId').value='';$('pasteName').value='';$('pasteName').focus();}
function cleanAllNames(){const sh=needSheet();if(!sh||!guard(sh))return;const L=sh.stu.filter(s=>PRE_RE.test(s.name));
  if(!L.length){toast('ไม่พบชื่อที่มีเลขติดอยู่ด้านหน้า','wn');return;}const fillId=$('ckStrip').checked;
  mConfirm('🧽 ตัดเลขที่ติดอยู่ในชื่อ',`พบ ${L.length} คน เช่น “${esc(L[0].name)}”<br>${fillId?'เลขที่ตัดออกจะใส่ในช่องเลขประจำตัว (เฉพาะคนที่ยังไม่มีเลข)':'ช่องเลขประจำตัว<b>ไม่ถูกแตะ</b> (ติ๊ก “ดึงเลข…” ถ้าต้องการให้ใส่เลขให้)'}`,'ตัดเลข',()=>{
    edit('ตัดเลขออกจากชื่อ',()=>{L.forEach(s=>{const m=PRE_RE.exec(s.name);if(!m)return;const nm=s.name.slice(m[0].length).trim();if(!nm)return;
      (roomOf(sh)||{sheets:[sh]}).sheets.forEach(x=>{const t=x.stu.find(y=>y.uid===s.uid);if(t&&(x===sh||canEditSheet(x))){t.name=nm;if(fillId&&!t.id)t.id=thDigits(m[1]);}});});
      A({type:'data',src:'manual',...AU(sh),field:`ตัดเลขออกจากชื่อ ${L.length} คน`});},{sheet:sh});});}
function addRow(){const sh=needSheet();if(!sh||!guard(sh))return;let nu='';
  if(!edit('เพิ่มแถวว่าง',()=>{const s=normStu({});nu=s.uid;sh.stu.push(s);A({type:'data',src:'manual',...AU(sh),field:'เพิ่มแถวนักเรียนว่าง'});},{sheet:sh}))return;
  if(curTab()!=='p2')goTab('p2');
  setTimeout(()=>{const e=document.querySelector(`#tbody input[data-u="${nu}"][data-f="name"]`);if(e){e.focus();e.scrollIntoView({block:'center'});}else toast('เพิ่มแถวแล้ว — กด ↺ ล้างตัวกรองเพื่อดูแถวใหม่','wn');},150);}
function delStu(u){const sh=needSheet();if(!sh||!guard(sh))return;const s=sh.stu.find(x=>x.uid===u);if(!s)return;
  const others=curRoom().sheets.filter(x=>x!==sh&&x.stu.some(y=>y.uid===u));
  const run=all=>{const T=all?[sh,...others.filter(x=>canEditSheet(x))]:[sh];
    edit('ลบนักเรียน '+stuName(s),()=>{T.forEach(x=>purgeUid(x,u));A({type:'data',src:'wipe',...AU(sh),stuUid:u,stu:stuName(s),field:all?`ลบนักเรียนออกจาก ${T.length} วิชา`:'ลบนักเรียนออกจากรายวิชา'});},{sheet:sh});};
  mOpen('🗑 ลบนักเรียน',`<p style="margin-top:0">ลบ <b>${esc(stuName(s))}</b>${s.id?' ('+esc(s.id)+')':''} พร้อมคะแนน เวลาเรียน และผลประเมิน?</p><p class="hint" style="margin:0">ย้อนได้ด้วย Ctrl+Z${others.length?` · นักเรียนคนนี้อยู่ในอีก ${others.length} วิชาของห้อง`:''}</p>`,
    [{t:'ยกเลิก'}].concat(others.length?[{t:'ลบทุกวิชาในห้อง',cls:'dan',fn:()=>run(true)}]:[]).concat([{t:'ลบเฉพาะวิชานี้',cls:others.length?'sec':'dan',fn:()=>run(false)}]));}

/* ---------- 9) ✏️ กรอกคะแนน ---------- */
function viewRows(sh){if(!sh)return[];const q=$('fQ').value.trim().toLowerCase(),g=$('fG').value,sp=$('fSp').value,at=$('fAtt').value,
  mn=num($('fMin').value),mx=num($('fMax').value),so=$('fSort').value,dir=$('fDir').value==='desc'?-1:1;
  let L=sh.stu.map((s,i)=>({s,c:calcStu(sh,s.uid),i}));
  L=L.filter(({s,c})=>{if(q&&!((s.name||'')+' '+(s.id||'')).toLowerCase().includes(q))return false;if(g&&c.grade!==g)return false;
    if(sp==='none'&&c.sp)return false;if(sp==='any'&&!c.sp)return false;if(sp==='อื่นๆ'&&(!c.sp||SPECIALS.includes(c.sp)))return false;
    if(sp&&!['none','any','อื่นๆ'].includes(sp)&&c.sp!==sp)return false;
    if(at==='low'&&!c.attLow)return false;if(at==='ok'&&(c.att==null||c.attLow))return false;if(at==='none'&&c.att!=null)return false;
    if(mn!=null&&(c.total==null||c.total<mn))return false;if(mx!=null&&(c.total==null||c.total>mx))return false;return true;});
  if(so!=='no'){const gv=x=>GRADES.includes(x)?+x:-1,KF={id:x=>x.s.id||'',name:x=>x.s.name||'',total:x=>x.c.total??-1,grade:x=>gv(x.c.grade),att:x=>x.c.att??-1}[so];
    L.sort((a,b)=>{const p=KF(a),q2=KF(b),d=typeof p==='string'?p.localeCompare(q2,'th',{numeric:true}):p-q2;return d*dir||a.i-b.i;});}
  else if(dir<0)L.reverse();return L;}
function calcVals(sh,c,tv){const P=tv===2?c.b:c.a,h=c.has&&!c.quick;
  return{p1:h?fmt(c.a.tot):'',p2:h&&c.b?fmt(c.b.tot):'',work:h&&P?fmt(P.work):'',term:h&&P?fmt(P.tot):'',tot:c.total==null?'':fmt(c.total),gd:c.grade||'',att:c.att==null?'':fmt(c.att)};}
function cntUpd(sh){sh=sh||curSheet();if(!sh){$('cnt').textContent='';return;}const f=fullOf(sh),n=sh.stu.filter(s=>SEL.has(s.uid)).length;
  $('cnt').textContent=`แสดง ${SHOWN}/${sh.stu.length} คน · เลือก ${n} คน · คะแนนเต็มรวม ${fmt(f.all)}${Math.abs(f.all-100)>.001?' ⚠️':''}`;}
function renderScore(){const sh=curSheet(),TH=$('thead'),TB=$('tbody');$('tvBar').style.display=sh&&sh.yearMode?'':'none';
  if(!sh){$('curTitle').textContent='';TH.innerHTML='';TB.innerHTML=emptyRow(1,'ยังไม่มีรายวิชา — ไปแท็บ ⚙️ เพื่อสร้างห้องเรียนและรายวิชา');$('cnt').textContent='';$('spLegend').innerHTML='';return;}
  const tv=sh.yearMode?TV():1,f=fullOf(sh),ed=canEditSheet(sh),edA=edAny(sh),autoAtt=sh.att.ses.length>0&&sh.att.auto!==false;
  if(sh.yearMode){[0,1,2].forEach(n=>$('tvT'+n).classList.toggle('on',n===tv));
    $('tvInfo').textContent=tv===0?'สรุปทั้งปี — แก้คะแนนที่มุมมองภาค 1 / ภาค 2':`กรอกคะแนนภาคเรียนที่ ${tv} (เต็ม ${fmt(tv===2?f.t2:f.t1)})`+(sh.lock&&sh.lock.scope==='term1'&&tv===1?' · 🔒 ภาค 1 ล็อกแล้ว':'');}
  $('curTitle').textContent=`· ห้อง ${roomLabel(curRoom())} · ${sheetLabel(sh)} ${lockIcon(sh)}`;
  const a=tv===2?'t2':'t',T=tv===2?sh.tasks2:sh.tasks,W=sh.yearMode?(tv===2?sh.t2:sh.t1):sh,mk=tv===2?'mid2':'mid',fk=tv===2?'fin2':'fin',edT=canEditSheet(sh,tv===2?2:1),sm=x=>`<br><small>/${fmt(x)}</small>`;
  let hd='<tr><th class="ckc">☑</th><th>ที่</th><th class="cid">เลขประจำตัว</th><th class="cnm">ชื่อ-สกุล</th>';
  if(tv===0)hd+=`<th>ภาค 1${sm(f.t1)}</th><th>ภาค 2${sm(f.t2)}</th>`;
  else{hd+=T.map(t=>`<th title="${esc(t.n)}">${esc(t.n)}${sm(t.m)}</th>`).join('')+`<th>เก็บ${sm(W.wf)}</th><th>กลางภาค${sm(W.mid)}</th><th>ปลายภาค${sm(W.fin)}</th>`;
    if(sh.yearMode)hd+=`<th>รวมภาค ${tv}${sm(tv===2?f.t2:f.t1)}</th>`;}
  hd+=`<th>รวม${sm(f.all)}</th><th>เกรด</th><th>เวลาเรียน<br><small>%${autoAtt?' (อัตโนมัติ)':''}</small></th><th>ผลพิเศษ</th><th>ลบ</th></tr>`;TH.innerHTML=hd;
  const nCol=(hd.match(/<th/g)||[]).length,L=viewRows(sh);
  if(!sh.stu.length)TB.innerHTML=emptyRow(nCol,'ยังไม่มีรายชื่อนักเรียน — วางรายชื่อที่แท็บ ⚙️ หรือกด ➕ แถวว่าง');
  else if(!L.length)TB.innerHTML=emptyRow(nCol,'ไม่พบนักเรียนตามตัวกรอง — กด ↺ ล้างตัวกรอง');
  else TB.innerHTML=L.map((x,n)=>{const s=x.s,c=x.c,u=s.uid,r=sh.sc[u]||{},v=calcVals(sh,c,tv);
    const inp=(k,val,mx,e)=>`<td><input class="w" inputmode="decimal" data-u="${u}" data-k="${k}" data-max="${mx}" value="${fmt(num(val))}"${e?'':' disabled'}></td>`;
    let h=`<tr data-u="${u}"><td class="ckc"><input type="checkbox" class="bigck nolk" data-sel="${u}"${SEL.has(u)?' checked':''} aria-label="เลือก"></td><td>${n+1}</td>
      <td><input class="cid" data-u="${u}" data-f="id" value="${esc(s.id)}" placeholder="—"${ed?'':' disabled'}></td>
      <td class="cnm"><input data-u="${u}" data-f="name" value="${esc(s.name)}" placeholder="(ยังไม่มีชื่อ)"${ed?'':' disabled'}></td>`;
    if(tv===0)h+=`<td class="calc t1c" data-c="p1">${v.p1}</td><td class="calc t2c" data-c="p2">${v.p2}</td>`;
    else{h+=T.map((t,j)=>inp(a+':'+j,toArr(r[a])[j],n0(t.m),edT)).join('')+`<td class="calc" data-c="work">${v.work}</td>`+inp(mk,r[mk],n0(W.mid),edT)+inp(fk,r[fk],n0(W.fin),edT);
      if(sh.yearMode)h+=`<td class="calc ${tv===2?'t2c':'t1c'}" data-c="term">${v.term}</td>`;}
    h+=`<td class="calc" data-c="tot">${v.tot}</td><td class="gd ${gCls(v.gd)}" data-c="gd">${esc(v.gd)}</td>`;
    h+=autoAtt?`<td class="calc${c.attLow?' warn':''}" data-c="att" title="คำนวณจากแท็บ 🗓">${v.att}</td>`
      :`<td class="cAttI${c.attLow?' warn':''}"><input class="w" inputmode="decimal" data-u="${u}" data-k="att" data-max="100" value="${fmt(num(r.att))}"${edA?'':' disabled'}></td>`;
    const spv=r.sp||'',opts=['',...SPECIALS];if(spv&&!opts.includes(spv))opts.push(spv);
    h+=`<td><select data-u="${u}" data-f="sp"${edA?'':' disabled'} aria-label="ผลพิเศษ">${opts.map(o=>`<option value="${esc(o)}"${o===spv?' selected':''}>${esc(o)}</option>`).join('')}</select></td>`;
    h+=`<td>${ed?`<button type="button" class="b2" style="padding:3px 8px" onclick="delStu('${u}')" title="ลบนักเรียน" aria-label="ลบนักเรียน">🗑</button>`:''}</td></tr>`;return h;}).join('');
  SHOWN=L.length;cntUpd(sh);
  $('spLegend').innerHTML='<b>ผลพิเศษ:</b> '+SPECIALS.map(x=>`<span class="tg b">${x}</span>${esc(SP_TXT[x])}`).join(' · ');}
function updRow(tr,sh,u){if(!tr)return;const c=calcStu(sh,u),v=calcVals(sh,c,sh.yearMode?TV():1);
  tr.querySelectorAll('[data-c]').forEach(td=>{const k=td.dataset.c;td.textContent=v[k]??'';if(k==='gd')td.className='gd '+gCls(v.gd);if(k==='att')td.classList.toggle('warn',!!c.attLow);});
  const ai=tr.querySelector('.cAttI');if(ai)ai.classList.toggle('warn',!!c.attLow);}
function setStuField(sh,s,el){const f=el.dataset.f,u=s.uid;
  if(f==='sp'){if(!edAny(sh)){toast(lockMsg(sh),'er');el.value=(sh.sc[u]||{}).sp||'';return;}const o=(sh.sc[u]||{}).sp||'',v=el.value;if(o===v)return;
    snap('ผลพิเศษ · '+stuName(s));const r=sh.sc[u]||(sh.sc[u]={});if(v)r.sp=v;else delete r.sp;if(!Object.keys(r).length)delete sh.sc[u];
    auditCell(sh,s,'ผลพิเศษ',o,v,'manual','special');save();updRow(el.closest('tr'),sh,u);softNav();return;}
  if(!canEditSheet(sh)){toast(lockMsg(sh),'er');el.value=s[f];return;}
  const v=f==='id'?thDigits(el.value.trim()).replace(/\s+/g,''):el.value.trim().replace(/\s+/g,' ');
  if(f==='name'&&!v){toast('ชื่อนักเรียนว่างไม่ได้ — ถ้าต้องการลบให้กด 🗑','wn');el.value=s.name;return;}
  el.value=v;if(v===s[f])return;const o=s[f];snap((f==='id'?'เลขประจำตัว':'ชื่อ')+' · '+stuName(s));let n=0;
  (roomOf(sh)||{sheets:[sh]}).sheets.forEach(x=>{const t=x.stu.find(y=>y.uid===u);if(t&&(x===sh||canEditSheet(x))){t[f]=v;n++;}});
  auditCell(sh,s,f==='id'?'เลขประจำตัว':'ชื่อ-สกุล',o,v,'manual','data');save();flash(el);
  if(f==='id'&&v&&sh.stu.some(y=>y.uid!==u&&y.id===v))toast('⚠️ เลขประจำตัวนี้ซ้ำกับนักเรียนคนอื่นในวิชานี้','wn',4000);
  if(n>1)toast(`ปรับในทุกวิชาของห้องแล้ว (${n} วิชา)`);softNav();}
function onScoreChange(e){const el=e.target,sh=curSheet();if(!sh||!el)return;
  if(el.dataset.sel){el.checked?SEL.add(el.dataset.sel):SEL.delete(el.dataset.sel);cntUpd(sh);return;}
  const u=el.dataset.u,s=u&&sh.stu.find(x=>x.uid===u);if(!s)return;if(el.dataset.f){setStuField(sh,s,el);return;}
  const k=el.dataset.k;if(!k)return;const r0=sh.sc[u]||{},okE=k==='att'?edAny(sh):canEditSheet(sh,termOfKey(sh,k));
  if(!okE){toast(lockMsg(sh),'er');el.value=fmt(getScore(r0,k));return;}
  const raw=thDigits(el.value.trim());let v=raw===''?null:num(raw);
  if(raw!==''&&v==null){overFx(el);toast('กรอกได้เฉพาะตัวเลข','er');el.value=fmt(getScore(r0,k));return;}
  const mx=maxOf(sh,k);if(v!=null){if(v<0)v=0;if(v>mx){overFx(el);toast(`⚠️ ${fieldLabel(sh,k)} เต็ม ${fmt(mx)} — ปรับเป็นคะแนนเต็มให้แล้ว`,'wn');v=mx;}v=r2(v);}
  const o=getScore(r0,k);el.value=v==null?'':fmt(v);if(o===v){el.classList.remove('over');return;}
  snap(fieldLabel(sh,k)+' · '+stuName(s));const r=sh.sc[u]||(sh.sc[u]={});putScore(r,k,v);if(!Object.keys(r).length)delete sh.sc[u];
  auditCell(sh,s,fieldLabel(sh,k),o??'',v??'','manual',k==='att'?'attend':'score');save();flash(el);updRow(el.closest('tr'),sh,u);softNav();}
function selAll(v){const sh=needSheet();if(!sh)return;viewRows(sh).forEach(x=>v?SEL.add(x.s.uid):SEL.delete(x.s.uid));renderScore();}
function selInvert(){const sh=needSheet();if(!sh)return;viewRows(sh).forEach(x=>SEL.has(x.s.uid)?SEL.delete(x.s.uid):SEL.add(x.s.uid));renderScore();}
function resetFilter(){['fQ','fG','fSp','fAtt','fMin','fMax'].forEach(i=>$(i).value='');$('fSort').value='no';$('fDir').value='asc';renderScore();}

/* ---------- 10) 🗓 เวลาเรียน ---------- */
const ATT_OPT='<option value=""></option><option value="ม">ม</option><option value="ล">ล</option><option value="ป">ป</option><option value="ข">ข</option>';
function renderAttend(){const sh=curSheet(),H=$('atHead'),B=$('atBody');
  if(!sh){$('atTitle').textContent='';H.innerHTML='';B.innerHTML=emptyRow(1,'ยังไม่มีรายวิชา');$('atInfo').textContent='';return;}
  const S=sh.att.ses,W={...ATT_W_DEF,...sh.att.w},ed=edAny(sh),act=document.activeElement;
  $('atTitle').textContent=`· ห้อง ${roomLabel(curRoom())} · ${sheetLabel(sh)}`;
  [['atWm','ม'],['atWl','ล'],['atWp','ป'],['atWx','ข']].forEach(([i,k])=>{if($(i)!==act)$(i).value=W[k];});$('atAuto').checked=sh.att.auto!==false;
  if(DP&&DP.k==='at')dpRender();
  H.innerHTML=`<tr><th>ที่</th><th class="cid">เลขประจำตัว</th><th class="cnm">ชื่อ-สกุล</th>${S.map(x=>{const d=parseISO(x.d);
    return `<th data-ses="${x.d}" title="${thD(x.d,true)} · ${fmt(x.h)} ชม. — คลิกเพื่อลบคาบนี้" style="cursor:pointer">${d?d.getDate():'?'}<br><small>${d?MON_S[d.getMonth()]:''}</small></th>`;}).join('')}<th>มา</th><th>ลา</th><th>ป่วย</th><th>ขาด</th><th>%</th></tr>`;
  if(!sh.stu.length)B.innerHTML=emptyRow(S.length+8,'ยังไม่มีรายชื่อนักเรียน — วางรายชื่อที่แท็บ ⚙️');
  else if(!S.length)B.innerHTML=emptyRow(8,'ยังไม่มีคาบเรียน — เลือกวันที่สอนแล้วกด ➕ สร้างคาบเรียนทั้งเดือน หรือเพิ่มทีละวันด้วย 📅 (ถ้าไม่ใช้คาบเรียน ให้กรอก % ในแท็บ ✏️)');
  else B.innerHTML=sh.stu.map((s,i)=>{const rec=sh.att.rec[s.uid]||{},c=attCounts(sh,s.uid),p=attPct(sh,s.uid);
    return `<tr data-u="${s.uid}"><td>${i+1}</td><td>${esc(s.id)}</td><td class="cnm">${esc(stuName(s))}</td>${S.map(x=>{const v=rec[x.d]||'';
      return `<td class="${attCls(v)}"><select data-u="${s.uid}" data-d="${x.d}"${ed?'':' disabled'} aria-label="${esc(stuName(s))} ${thD(x.d)}">${ATT_OPT.replace(`value="${v}"`,`value="${v}" selected`)}</select></td>`;}).join('')}
      <td data-c="ม">${c['ม']}</td><td data-c="ล">${c['ล']}</td><td data-c="ป">${c['ป']}</td><td data-c="ข">${c['ข']}</td><td class="calc${p!=null&&p<n0(sh.attMin)?' warn':''}" data-c="pct">${p==null?'':fmt(p)}</td></tr>`;}).join('');
  const low=sh.stu.filter(s=>{const p=attPct(sh,s.uid);return p!=null&&p<n0(sh.attMin);}).length,hrs=r2(S.reduce((a,x)=>a+(num(x.h)??1),0));
  $('atInfo').textContent=`${S.length} คาบ · ${fmt(hrs)} ชม. · เกณฑ์ ${fmt(sh.attMin)}%${low?` · ต่ำกว่าเกณฑ์ ${low} คน`:''}`;}
function updAttRow(tr,sh,u){if(!tr)return;const c=attCounts(sh,u),p=attPct(sh,u);['ม','ล','ป','ข'].forEach(k=>{const td=tr.querySelector(`[data-c="${k}"]`);if(td)td.textContent=c[k];});
  const t=tr.querySelector('[data-c="pct"]');if(t){t.textContent=p==null?'':fmt(p);t.classList.toggle('warn',p!=null&&p<n0(sh.attMin));}}
function onAttChange(e){const el=e.target,sh=curSheet();if(!sh||!el.dataset.d)return;const u=el.dataset.u,d=el.dataset.d,s=sh.stu.find(x=>x.uid===u);if(!s)return;
  if(!edAny(sh)){toast(lockMsg(sh),'er');renderAttend();return;}
  const o=(sh.att.rec[u]||{})[d]||'',v=el.value;if(o===v)return;snap('เวลาเรียน '+thD(d)+' · '+stuName(s));
  const rec=sh.att.rec[u]||(sh.att.rec[u]={});if(v)rec[d]=v;else delete rec[d];if(!Object.keys(rec).length)delete sh.att.rec[u];
  auditCell(sh,s,'เวลาเรียน '+thD(d,true),o,v,'manual','attend');save();el.parentElement.className=attCls(v);updAttRow(el.closest('tr'),sh,u);softNav();}
function genSessions(){const sh=needSheet();if(!sh)return;if(!edAny(sh)){toast(lockMsg(sh),'er');return;}
  const m=+$('atM').value,yb=num(thDigits($('atY').value));if(!yb||yb<2400||yb>2700){toast('ใส่ปี พ.ศ. เช่น 2569','er');return;}
  const y=yb-543,D=new Set($('#atDows input:checked').map(e=>+e.value)),h=num($('atHr').value)||1;if(!D.size){toast('เลือกวันที่สอนอย่างน้อย 1 วัน','wn');return;}
  uiSet('dows',[...D]);const have=new Set(sh.att.ses.map(x=>x.d)),add=[],days=new Date(y,m+1,0).getDate();
  for(let d=1;d<=days;d++){const dt=new Date(y,m,d);if(D.has(dt.getDay())){const iso=isoOf(dt);if(!have.has(iso))add.push({d:iso,h});}}
  if(!add.length){toast('ไม่มีวันใหม่ให้เพิ่ม (มีคาบครบแล้ว)','wn');return;}
  if(edit('สร้างคาบเรียน '+MON_L[m],()=>{sh.att.ses.push(...add);sh.att.ses.sort((a,b)=>a.d.localeCompare(b.d));
    A({type:'attend',src:'manual',...AU(sh),field:`สร้างคาบเรียน ${MON_L[m]} ${yb}`,n:add.length+' คาบ'});},{noGuard:true}))
    toast(`➕ สร้างคาบเรียน ${add.length} คาบ (${MON_L[m]} ${yb})`,'ok');}
function addOneSession(iso){const sh=curSheet();if(!sh||!iso)return;if(!edAny(sh)){toast(lockMsg(sh),'er');return;}
  if(sh.att.ses.some(x=>x.d===iso)){toast('มีคาบวันที่ '+thD(iso,true)+' แล้ว','wn');return;}const h=num($('atHr').value)||1;
  if(edit('เพิ่มคาบ '+thD(iso),()=>{sh.att.ses.push({d:iso,h});sh.att.ses.sort((a,b)=>a.d.localeCompare(b.d));A({type:'attend',src:'manual',...AU(sh),field:'เพิ่มคาบเรียน '+thD(iso,true)});},{noGuard:true}))
    toast('➕ เพิ่มคาบ '+thD(iso,true)+' แล้ว','ok');}
function delSession(d){const sh=curSheet();if(!sh)return;if(!edAny(sh)){toast(lockMsg(sh),'er');return;}const n=sh.stu.filter(s=>(sh.att.rec[s.uid]||{})[d]).length;
  mConfirm('🗑 ลบคาบเรียน',`ลบคาบวันที่ <b>${thD(d,true)}</b>${n?` (บันทึกแล้ว ${n} คน)`:''}?`,'ลบคาบ',()=>edit('ลบคาบ '+thD(d),()=>{sh.att.ses=sh.att.ses.filter(x=>x.d!==d);
    Object.values(sh.att.rec).forEach(r=>{if(r)delete r[d];});A({type:'attend',src:'manual',...AU(sh),field:'ลบคาบเรียน '+thD(d,true)});},{noGuard:true}),n>0);}
function clearSessions(){const sh=needSheet();if(!sh)return;if(!edAny(sh)){toast(lockMsg(sh),'er');return;}if(!sh.att.ses.length){toast('ยังไม่มีคาบเรียน','wn');return;}
  mConfirm('🗑 ล้างคาบทั้งหมด',`ลบคาบเรียน ${sh.att.ses.length} คาบ พร้อมการบันทึกมา/ลา/ขาดทั้งหมดของวิชานี้?<br><small>ย้อนได้ด้วย Ctrl+Z</small>`,'ล้างคาบ',
    ()=>edit('ล้างคาบเรียนทั้งหมด',()=>{const n=sh.att.ses.length;sh.att.ses=[];sh.att.rec={};A({type:'attend',src:'wipe',...AU(sh),field:'ล้างคาบเรียนทั้งหมด',o:n+' คาบ'});},{noGuard:true}),true);}
function fillAllAttend(v){const sh=needSheet();if(!sh)return;if(!edAny(sh)){toast(lockMsg(sh),'er');return;}const S=sh.att.ses;if(!S.length){toast('ยังไม่มีคาบเรียน — สร้างคาบก่อน','wn');return;}
  let n=0;sh.stu.forEach(s=>{const rec=sh.att.rec[s.uid]||{};S.forEach(x=>{if(!rec[x.d])n++;});});if(!n){toast('ทุกช่องบันทึกแล้ว','wn');return;}
  mConfirm('✔️ ตั้ง “มา” ทั้งตาราง',`เติม “มา” ลงช่องที่ยังว่าง <b>${n} ช่อง</b> (ช่องที่บันทึกแล้วไม่ถูกแก้)`,'เติม',()=>edit('ตั้ง “มา” ทั้งตาราง',()=>{
    sh.stu.forEach(s=>{const rec=sh.att.rec[s.uid]||(sh.att.rec[s.uid]={});S.forEach(x=>{if(!rec[x.d])rec[x.d]=v;});});
    A({type:'attend',src:'fill',...AU(sh),field:`ตั้ง “${v}” ช่องว่างทั้งตาราง`,n:n+' ช่อง'});},{noGuard:true}));}
function applyAttPercent(){const sh=needSheet();if(!sh)return;if(!edAny(sh)){toast(lockMsg(sh),'er');return;}if(!sh.att.ses.length){toast('ยังไม่มีคาบเรียน','wn');return;}
  const L=sh.stu.map(s=>({s,p:sesPct(sh,s.uid)})).filter(x=>x.p!=null);if(!L.length){toast('ยังไม่มีการบันทึกการมาเรียน','wn');return;}
  if(edit('คำนวณ % เวลาเรียน',()=>{L.forEach(({s,p})=>{(sh.sc[s.uid]||(sh.sc[s.uid]={})).att=p;});A({type:'attend',src:'fill',...AU(sh),field:`บันทึก % เวลาเรียนจากคาบเรียน ${L.length} คน`});},{noGuard:true}))
    toast(`🔄 บันทึก % เวลาเรียน ${L.length} คนลงช่องเวลาเรียนแล้ว`+(sh.att.auto!==false?' (ตอนนี้ใช้ % อัตโนมัติอยู่ ค่านี้จะใช้เมื่อปิดอัตโนมัติ)':''),'ok',5000);}
function onAttW(){const sh=curSheet();if(!sh)return;if(!edAny(sh)){toast(lockMsg(sh),'er');renderAttend();return;}
  const w={};let bad=false;[['atWm','ม'],['atWl','ล'],['atWp','ป'],['atWx','ข']].forEach(([i,k])=>{const v=num(thDigits($(i).value));if(v==null||v<0||v>1)bad=true;else w[k]=v;});
  if(bad){toast('น้ำหนักต้องอยู่ระหว่าง 0–1 เช่น 0.5','er');renderAttend();return;}
  const W0={...ATT_W_DEF,...sh.att.w},tx=o=>Object.entries(o).map(([k,v])=>k+'='+v).join(' ');if(tx(W0)===tx(w))return;
  lite('น้ำหนักเวลาเรียน',()=>{sh.att.w=w;A({type:'attend',src:'manual',...AU(sh),field:'น้ำหนักเวลาเรียน',o:tx(W0),n:tx(w)});});renderAttend();}
function onAttAuto(e){const sh=curSheet();if(!sh)return;if(!edAny(sh)){toast(lockMsg(sh),'er');e.target.checked=sh.att.auto!==false;return;}const v=e.target.checked;
  lite('คำนวณ % อัตโนมัติ',()=>{sh.att.auto=v;A({type:'attend',src:'manual',...AU(sh),field:'คำนวณ % เวลาเรียนอัตโนมัติ',o:v?'ปิด':'เปิด',n:v?'เปิด':'ปิด'});});renderAttend();}

/* ---------- 11) 📋 ประเมิน 3 ด้าน ---------- */
function acAutoTxt(sh,u){return acCalc({...sh,ac:{...sh.ac,man:{}}},u).txt;}
function asTot(sh,k,u){const a=k==='ac'?acCalc(sh,u):assessCalc(sh,k,u);return a.score==null?'':fmt(a.score);}
function asLast(sh,k,u,ed){if(k!=='ac'){const a=assessCalc(sh,k,u);return `<td data-c="lv" class="${a.lv==null?'':'lv'+a.lv}">${a.lv==null?'':a.lv+' '+esc(a.txt)}</td>`;}
  const a=acCalc(sh,u),mm=sh.ac.man[u],at=acAutoTxt(sh,u);
  return `<td data-c="pass" class="${a.pass==null?'':a.pass?'pass1':'pass0'}"><select data-acman="${u}"${ed?'':' disabled'} aria-label="ผลกิจกรรม"><option value="-1">อัตโนมัติ${at?' ('+at+')':''}</option><option value="1"${mm===1?' selected':''}>ผ่าน</option><option value="0"${mm===0?' selected':''}>ไม่ผ่าน</option></select></td>`;}
function asSumTxt(sh,k){const n=sh.stu.filter(s=>(k==='ac'?acCalc(sh,s.uid).pass:assessCalc(sh,k,s.uid).lv)!=null).length;
  return `<span class="st">เต็ม ${fmt(sumM(sh[k].items))} · ประเมินแล้ว ${n}/${sh.stu.length} คน</span>`;}
function renderAsItems(k){const sh=curSheet(),box=$(k+'Items');if(!box)return;if(!sh){box.innerHTML='';return;}const dis=edAny(sh)?'':' disabled';
  box.innerHTML=sh[k].items.map((t,i)=>`<div class="tk"><b>${i+1}</b><input class="n" data-kind="${k}" data-ii="${i}" data-if="n" value="${esc(t.n)}" aria-label="ชื่อหัวข้อ"${dis}><input class="m" data-kind="${k}" data-ii="${i}" data-if="m" inputmode="decimal" value="${fmt(t.m)}" title="คะแนนเต็ม" aria-label="คะแนนเต็ม"${dis}></div>`).join('');}
function renderAsPart(k){const sh=curSheet(),H=$(k+'Head'),B=$(k+'Body'),S=$(k+'Sum'),C=$(k+'Crit');
  if(!sh){H.innerHTML='';B.innerHTML=emptyRow(1,'ยังไม่มีรายวิชา');S.innerHTML='';if(C)C.innerHTML='';if(k==='ac')$('acChk').textContent='';return;}
  const X=sh[k],max=sumM(X.items),ed=edAny(sh);
  if(C){const c=DB.cfg.lvCut,sc=p=>fmt(r2(max*p/100));
    C.innerHTML=`<table><tr><th>เกณฑ์</th>${[3,2,1,0].map(l=>`<th>${l} ${LV_TXT[l]}</th>`).join('')}</tr><tr><td>ร้อยละ</td><td>≥ ${c[0]}</td><td>≥ ${c[1]}</td><td>≥ ${c[2]}</td><td>&lt; ${c[2]}</td></tr>
      <tr><td>คะแนน (เต็ม ${fmt(max)})</td><td>≥ ${sc(c[0])}</td><td>≥ ${sc(c[1])}</td><td>≥ ${sc(c[2])}</td><td>&lt; ${sc(c[2])}</td></tr></table>`;}
  if(k==='ac'){const st=$('acChk');st.className='st';st.textContent=`ผ่านเมื่อได้ ≥ ${fmt(X.pass)}% = ${fmt(r2(max*n0(X.pass)/100))}/${fmt(max)} คะแนน`;}
  H.innerHTML=`<tr><th>ที่</th><th class="cid">เลขประจำตัว</th><th class="cnm">ชื่อ-สกุล</th>${X.items.map(t=>`<th title="${esc(t.n)}">${esc(t.n)}<br><small>/${fmt(t.m)}</small></th>`).join('')}<th>รวม<br><small>/${fmt(max)}</small></th><th>${k==='ac'?'ผล':'ระดับ'}</th></tr>`;
  B.innerHTML=sh.stu.length?sh.stu.map((s,i)=>{const u=s.uid,arr=toArr(X.sc[u]);return `<tr data-u="${u}"><td>${i+1}</td><td>${esc(s.id)}</td><td class="cnm">${esc(stuName(s))}</td>`
    +X.items.map((t,j)=>`<td><input class="w" inputmode="decimal" data-as="${k}" data-u="${u}" data-ii="${j}" data-max="${n0(t.m)}" value="${fmt(num(arr[j]))}"${ed?'':' disabled'}></td>`).join('')
    +`<td class="calc" data-c="tot">${asTot(sh,k,u)}</td>${asLast(sh,k,u,ed)}</tr>`;}).join(''):emptyRow(X.items.length+5,'ยังไม่มีรายชื่อนักเรียน — วางรายชื่อที่แท็บ ⚙️');
  S.innerHTML=asSumTxt(sh,k);}
function renderAssess(){const sh=curSheet();['rd','ch','ac'].forEach(k=>{renderAsItems(k);renderAsPart(k);});
  if(sh){const a=document.activeElement;if($('acPass')!==a)$('acPass').value=fmt(sh.ac.pass);if($('acAtt')!==a)$('acAtt').value=fmt(sh.ac.att);$('acAuto').checked=sh.ac.auto!==false;}}
function updAsRow(tr,sh,k,u){if(!tr)return;const t=tr.querySelector('[data-c="tot"]');if(t)t.textContent=asTot(sh,k,u);
  if(k!=='ac'){const a=assessCalc(sh,k,u),c=tr.querySelector('[data-c="lv"]');if(c){c.className=a.lv==null?'':'lv'+a.lv;c.textContent=a.lv==null?'':a.lv+' '+a.txt;}}
  else{const a=acCalc(sh,u),c=tr.querySelector('[data-c="pass"]');if(c){c.className=a.pass==null?'':a.pass?'pass1':'pass0';const at=acAutoTxt(sh,u),o=c.querySelector('option');if(o)o.textContent='อัตโนมัติ'+(at?' ('+at+')':'');}}
  const S=$(k+'Sum');if(S)S.innerHTML=asSumTxt(sh,k);}
function onAsChange(e){const el=e.target,sh=curSheet();if(!sh||!el)return;
  if(el.dataset.acman){const u=el.dataset.acman,s=sh.stu.find(x=>x.uid===u);if(!s)return;if(!edAny(sh)){toast(lockMsg(sh),'er');renderAssess();return;}
    const T={'-1':'อัตโนมัติ','1':'ผ่าน','0':'ไม่ผ่าน'},o=sh.ac.man[u]??-1,v=+el.value;if(o===v)return;snap('กิจกรรมฯ · '+stuName(s));
    if(v<0)delete sh.ac.man[u];else sh.ac.man[u]=v;auditCell(sh,s,'กิจกรรมพัฒนาผู้เรียน (กำหนดผล)',T[o],T[v],'manual','assess');save();updAsRow(el.closest('tr'),sh,'ac',u);softNav();return;}
  const k=el.dataset.as;if(!k)return;const u=el.dataset.u,i=+el.dataset.ii,s=sh.stu.find(x=>x.uid===u);if(!s)return;
  if(!edAny(sh)){toast(lockMsg(sh),'er');renderAssess();return;}
  const X=sh[k],raw=thDigits(el.value.trim()),arr=toArr(X.sc[u]).slice(),o=num(arr[i]);let v=raw===''?null:num(raw);
  if(raw!==''&&v==null){overFx(el);toast('กรอกได้เฉพาะตัวเลข','er');el.value=fmt(o);return;}
  const mx=n0((X.items[i]||{}).m);if(v!=null){if(v<0)v=0;if(v>mx){overFx(el);toast(`⚠️ เต็ม ${fmt(mx)} — ปรับเป็นคะแนนเต็มให้แล้ว`,'wn');v=mx;}v=r2(v);}
  el.value=v==null?'':fmt(v);if(o===v){el.classList.remove('over');return;}snap(KIND_TXT[k]+' · '+stuName(s));
  arr[i]=v;for(let j=0;j<arr.length;j++)if(arr[j]===undefined)arr[j]=null;while(arr.length&&num(arr[arr.length-1])==null)arr.pop();
  if(arr.length)X.sc[u]=arr;else delete X.sc[u];auditCell(sh,s,KIND_TXT[k]+': '+((X.items[i]||{}).n||''),o??'',v??'','manual','assess');save();flash(el);updAsRow(el.closest('tr'),sh,k,u);softNav();}
function onItemEdit(e){const el=e.target,sh=curSheet(),k=el.dataset.kind;if(!sh||!k)return;if(!edAny(sh)){toast(lockMsg(sh),'er');renderAsItems(k);return;}
  const i=+el.dataset.ii,t=sh[k].items[i],f=el.dataset.if;if(!t)return;const v=f==='n'?el.value.trim().replace(/\s+/g,' '):num(thDigits(el.value));
  if(f==='n'&&!v){el.value=t.n;return;}if(f==='m'&&(v==null||v<=0)){toast('คะแนนเต็มต้องมากกว่า 0','er');el.value=fmt(t.m);return;}if(t[f]===v)return;const o=t[f];
  lite('แก้หัวข้อ '+KIND_TXT[k],()=>{t[f]=v;A({type:'assess',src:'manual',...AU(sh),field:`${KIND_TXT[k]}: หัวข้อ ${i+1} (${f==='n'?'ชื่อ':'คะแนนเต็ม'})`,o,n:v});});flash(el);renderAsPart(k);}
function itemOp(k,op){const sh=needSheet();if(!sh)return;if(!edAny(sh)){toast(lockMsg(sh),'er');return;}
  const X=sh[k],def={rd:RD_DEF,ch:CH_DEF,ac:AC_DEF}[k],n=X.items.length,has=i=>sh.stu.some(s=>num(toArr(X.sc[s.uid])[i])!=null),any=sh.stu.some(s=>toArr(X.sc[s.uid]).length);
  if(op==='add'){edit('เพิ่มหัวข้อ '+KIND_TXT[k],()=>{X.items.push({n:(k==='ac'?'กิจกรรมที่ ':'หัวข้อที่ ')+(n+1),m:k==='ch'?3:10});A({type:'assess',src:'manual',...AU(sh),field:'เพิ่มหัวข้อ '+KIND_TXT[k]});},{noGuard:true});return;}
  if(op==='del'){if(n<=1){toast('ต้องมีอย่างน้อย 1 หัวข้อ','wn');return;}
    const go=()=>edit('ลบหัวข้อ '+KIND_TXT[k],()=>{const t=X.items.pop();Object.values(X.sc).forEach(a=>{if(Array.isArray(a)&&a.length>=n)a.length=n-1;});
      A({type:'assess',src:'manual',...AU(sh),field:'ลบหัวข้อ '+KIND_TXT[k],o:t.n});},{noGuard:true});
    has(n-1)?mConfirm('➖ ลบหัวข้อสุดท้าย',`หัวข้อ “${esc(X.items[n-1].n)}” มีคะแนนแล้ว — คะแนนของหัวข้อนี้จะถูกลบ`,'ลบหัวข้อ',go,true):go();return;}
  mConfirm('↺ คืนค่าเริ่มต้น',`หัวข้อ${KIND_TXT[k]}จะกลับเป็นค่าเริ่มต้น ${def.length} หัวข้อ${any?' — <b>คะแนนที่กรอกไว้จะถูกล้าง</b>':''}`,'คืนค่า',
    ()=>edit('คืนค่าหัวข้อ '+KIND_TXT[k],()=>{X.items=cpItems(def);X.sc={};A({type:'assess',src:'manual',...AU(sh),field:'คืนค่าหัวข้อ '+KIND_TXT[k]});},{noGuard:true}),any);}
const addRd=()=>itemOp('rd','add'),delRd=()=>itemOp('rd','del'),resetRd=()=>itemOp('rd','reset'),
  addCh=()=>itemOp('ch','add'),delCh=()=>itemOp('ch','del'),resetCh=()=>itemOp('ch','reset'),
  addAc=()=>itemOp('ac','add'),delAc=()=>itemOp('ac','del'),resetAc=()=>itemOp('ac','reset');
function fillFull(k){const sh=needSheet();if(!sh)return;if(!edAny(sh)){toast(lockMsg(sh),'er');return;}if(!sh.stu.length){toast('ยังไม่มีรายชื่อ','wn');return;}
  const X=sh[k],full=X.items.map(t=>n0(t.m)),ow=sh.stu.filter(s=>toArr(X.sc[s.uid]).some((v,i)=>num(v)!=null&&num(v)!==full[i])).length;
  mConfirm('⚡ ใส่คะแนนเต็มทุกช่อง',`${KIND_TXT[k]} · ${sh.stu.length} คน × ${full.length} หัวข้อ = <b>${sh.stu.length*full.length} ช่อง</b>${ow?`<br><b style="color:var(--rd)">มี ${ow} คนที่กรอกคะแนนไว้แล้ว (ไม่เต็ม) จะถูกเขียนทับ</b>`:''}<br><small>ย้อนได้ด้วย Ctrl+Z</small>`,'ใส่คะแนนเต็ม',()=>{
    if(edit('ใส่คะแนนเต็ม '+KIND_TXT[k],()=>{sh.stu.forEach(s=>X.sc[s.uid]=full.slice());A({type:'assess',src:'fill',...AU(sh),field:'ใส่คะแนนเต็มทุกช่อง: '+KIND_TXT[k],n:sh.stu.length+' คน'});},{noGuard:true}))
      toast('⚡ ใส่คะแนนเต็มแล้ว — แก้เฉพาะคนที่ไม่เต็มได้เลย','ok');},ow>0);}
function clearFull(k){const sh=needSheet();if(!sh)return;if(!edAny(sh)){toast(lockMsg(sh),'er');return;}const X=sh[k];
  if(!Object.keys(X.sc).length&&!Object.keys(X.q||{}).length){toast('ด้านนี้ยังไม่มีคะแนน','wn');return;}
  mConfirm('🧹 ล้างคะแนน',`ล้างคะแนน${KIND_TXT[k]}ทั้งหมดของวิชานี้?<br><small>ย้อนได้ด้วย Ctrl+Z</small>`,'ล้างคะแนน',
    ()=>edit('ล้างคะแนน '+KIND_TXT[k],()=>{X.sc={};if(X.q)X.q={};A({type:'assess',src:'wipe',...AU(sh),field:'ล้างคะแนน '+KIND_TXT[k]});},{noGuard:true}),true);}
function acPassAll(v){const sh=needSheet();if(!sh)return;if(!edAny(sh)){toast(lockMsg(sh),'er');return;}
  edit(v<0?'กิจกรรมฯ กลับเป็นอัตโนมัติ':'กิจกรรมฯ '+(v?'ผ่าน':'ไม่ผ่าน')+'ทั้งห้อง',()=>{sh.stu.forEach(s=>{if(v<0)delete sh.ac.man[s.uid];else sh.ac.man[s.uid]=v;});
    A({type:'assess',src:'fill',...AU(sh),field:'กิจกรรมพัฒนาผู้เรียน ทั้งห้อง',n:v<0?'อัตโนมัติ':v?'ผ่าน':'ไม่ผ่าน'});},{noGuard:true});}
function onAcSet(el){const sh=curSheet();if(!sh)return;if(!edAny(sh)){toast(lockMsg(sh),'er');renderAssess();return;}
  const k={acPass:'pass',acAtt:'att',acAuto:'auto'}[el.id],o=sh.ac[k],v=k==='auto'?el.checked:num(thDigits(el.value));
  if(k!=='auto'&&(v==null||v<0||v>100)){toast('ร้อยละต้องอยู่ระหว่าง 0–100','er');el.value=fmt(o);return;}if(o===v)return;
  lite('ตั้งค่ากิจกรรมพัฒนาผู้เรียน',()=>{sh.ac[k]=v;A({type:'assess',src:'manual',...AU(sh),field:'กิจกรรมฯ: '+{pass:'เกณฑ์ผ่าน (%)',att:'เกณฑ์เวลาเข้าร่วม (%)',auto:'ตัดสินอัตโนมัติ'}[k],o,n:v});});renderAsPart('ac');}

/* ---------- 12) 🛠 ซ่อม / แก้ผล ---------- */
const RC_DEF={rc0:true,rcLow:false,rcSp:true,rcMiss:true,rcAtt:true,rcExam:true,rcAct:false};
function riskPref(sh){const u=UIP(),g=objOf(u.rk),s=sh?objOf(objOf(u.rkS)[sh.id]):{};
  return{c:{...RC_DEF,...objOf(g.c)},miss:num(g.miss)??0,pass:num(g.pass)??50,due:s.due||'',place:s.place||''};}
function rkSet(patch,sid){const u=UIP();if(sid){const m={...objOf(u.rkS)};m[sid]={...objOf(m[sid]),...patch};uiSet('rkS',m);}else uiSet('rk',{...objOf(u.rk),...patch});}
function startedCols(sh){const o={t:new Set(),t2:new Set()};if(!sh)return o;
  [['t',sh.tasks],['t2',sh.tasks2]].forEach(([a,T])=>T.forEach((t,i)=>{if(sh.stu.some(s=>num(toArr((sh.sc[s.uid]||{})[a])[i])!=null))o[a].add(i);}));return o;}
function riskList(sh){if(!sh)return[];const P=riskPref(sh),C=P.c,ST=startedCols(sh),W1=sh.yearMode?sh.t1:sh,out=[];
  const exS={};['mid','fin','mid2','fin2'].forEach(k=>exS[k]=sh.stu.some(s=>num((sh.sc[s.uid]||{})[k])!=null));
  sh.stu.forEach(s=>{const c=calcStu(sh,s.uid),r=sh.sc[s.uid]||{},tags=[],miss=[],ex=[],quickOnly=num(r.qt)!=null&&!hasAny(r);
    if(C.rc0&&c.grade==='0')tags.push(['ผลการเรียน 0','']);
    if(C.rcLow&&!c.sp&&c.total!=null&&c.total<P.pass&&c.grade!=='0')tags.push([`คะแนนต่ำกว่าเกณฑ์ (${fmt(c.total)})`,'y']);
    if(C.rcSp&&['ร','มส','มผ'].includes(c.sp))tags.push(['ติด '+c.sp,'']);
    if(C.rcMiss&&!quickOnly){const chk=(T,a,term)=>T.forEach((t,i)=>{if(!ST[a].has(i))return;const v=num(toArr(r[a])[i]),m=n0(t.m);
        if(v==null||(m>0&&v/m*100<=P.miss))miss.push({term,a,i,n:t.n,v,m});});
      chk(sh.tasks,'t',1);if(sh.yearMode)chk(sh.tasks2,'t2',2);if(miss.length)tags.push([`ขาดส่ง ${miss.length} งาน`,'y']);}
    if(C.rcAtt&&c.attLow&&c.sp!=='มส')tags.push([`เวลาเรียน ${fmt(c.att)}%`,'b']);
    if(C.rcExam&&!quickOnly){[['mid',W1.mid,'สอบกลางภาค'],['fin',W1.fin,'สอบปลายภาค']].concat(sh.yearMode?[['mid2',sh.t2.mid,'สอบกลางภาค (ภาค 2)'],['fin2',sh.t2.fin,'สอบปลายภาค (ภาค 2)']]:[])
      .forEach(([k,w,lb])=>{if(n0(w)>0&&exS[k]&&num(r[k])==null)ex.push(lb);});if(ex.length)tags.push(['ขาดสอบ','']);}
    if(C.rcAct&&acCalc(sh,s.uid).pass===0)tags.push(['กิจกรรมฯ ไม่ผ่าน','b']);
    if(tags.length)out.push({s,c,tags,miss,ex});});return out;}
function missPlain(sh,x){return[...x.miss.map(m=>(sh.yearMode?'ภ'+m.term+' ':'')+m.n+(m.v==null?' (ไม่ส่ง)':` (${fmt(m.v)}/${fmt(m.m)})`)),...x.ex].join(', ')||'-';}
function renderRisk(){const sh=curSheet(),P=riskPref(sh),a=document.activeElement;
  Object.keys(RC_DEF).forEach(k=>{if($(k))$(k).checked=!!P.c[k];});if($('rmMiss')!==a)$('rmMiss').value=P.miss;if($('rmPass')!==a)$('rmPass').value=P.pass;
  dpSet('due',P.due);if($('rmPlace')!==a)$('rmPlace').value=P.place;
  if(!sh){$('riskCnt').textContent='0 คน';$('riskInfo').textContent='';$('rhead').innerHTML='';$('rbody').innerHTML=emptyRow(1,'ยังไม่มีรายวิชา');$('fxStu').innerHTML='';renderFix();return;}
  const L=riskList(sh);$('riskCnt').textContent=L.length+' คน';
  $('riskInfo').textContent=`ขาดส่ง = ได้ ≤ ${fmt(P.miss)}% ของคะแนนเต็ม · นับเฉพาะงานที่สั่งแล้ว`;
  $('rhead').innerHTML='<tr><th class="ckc">☑</th><th>ที่</th><th class="cid">เลขประจำตัว</th><th class="cnm">ชื่อ-สกุล</th><th>คะแนนรวม</th><th>เกรด</th><th>เวลาเรียน</th><th>สาเหตุ</th><th>งานที่ต้องส่ง / แก้</th><th>บันทึกซ่อม</th></tr>';
  $('rbody').innerHTML=L.length?L.map((x,i)=>`<tr><td class="ckc"><input type="checkbox" class="bigck nolk" data-rsel="${x.s.uid}"${RSEL.has(x.s.uid)?' checked':''} aria-label="เลือก"></td><td>${i+1}</td><td>${esc(x.s.id)}</td><td class="cnm">${esc(stuName(x.s))}</td>
    <td>${x.c.total==null?'':fmt(x.c.total)}</td><td class="gd ${gCls(x.c.grade)}">${esc(x.c.grade)}</td><td${x.c.attLow?' class="warn"':''}>${x.c.att==null?'':fmt(x.c.att)+'%'}</td>
    <td class="mis">${x.tags.map(t=>`<span class="tg ${t[1]}">${esc(t[0])}</span>`).join('')}</td><td class="mis">${esc(missPlain(sh,x))}</td>
    <td><button type="button" class="b6 nolk" style="padding:4px 10px" onclick="fixPick('${x.s.uid}')">🛠 ซ่อม</button></td></tr>`).join('')
    :emptyRow(10,sh.stu.length?'🎉 ไม่มีนักเรียนที่ต้องซ่อมตามเงื่อนไขที่เลือก':'ยังไม่มีรายชื่อนักเรียน');
  const F=$('fxStu'),cur=F.value,rk=new Set(L.map(x=>x.s.uid)),lb=s=>esc(stuName(s))+(s.id?' ('+esc(s.id)+')':'');
  F.innerHTML='<option value="">— เลือกนักเรียน —</option>'+L.map(x=>`<option value="${x.s.uid}">⚠ ${lb(x.s)}</option>`).join('')+sh.stu.filter(s=>!rk.has(s.uid)).map(s=>`<option value="${s.uid}">${lb(s)}</option>`).join('');
  F.value=sh.stu.some(s=>s.uid===cur)?cur:'';renderFix();}
function onRiskPref(e){const el=e.target,id=el.id,sh=curSheet();
  if(id==='rmPlace'){if(sh)rkSet({place:el.value.trim()},sh.id);return;}
  if(id.startsWith('rc'))rkSet({c:{...riskPref(sh).c,[id]:el.checked}});
  else{const v=num(thDigits(el.value));if(v==null||v<0||v>100){toast('ร้อยละต้องอยู่ระหว่าง 0–100','er');renderRisk();return;}rkSet({[id==='rmMiss'?'miss':'pass']:v});}
  renderRisk();renderChips();navRiskUpd();}
function fixPick(u){$('fxStu').value=u;renderFix();$('fxPanel').scrollIntoView({behavior:'smooth',block:'center'});}
function fixKeys(sh){const L=[],W1=sh.yearMode?sh.t1:sh;sh.tasks.forEach((t,i)=>L.push('t:'+i));if(n0(W1.mid)>0)L.push('mid');if(n0(W1.fin)>0)L.push('fin');
  if(sh.yearMode){sh.tasks2.forEach((t,i)=>L.push('t2:'+i));if(n0(sh.t2.mid)>0)L.push('mid2');if(n0(sh.t2.fin)>0)L.push('fin2');}
  return L.map(k=>({k,max:maxOf(sh,k),label:fieldLabel(sh,k)}));}
function renderFix(){const sh=curSheet(),P=$('fxPanel');if(!P)return;if(!sh){P.innerHTML='<p class="hint" style="margin:0">ยังไม่มีรายวิชา</p>';return;}
  const u=$('fxStu').value,s=sh.stu.find(x=>x.uid===u);
  if(!s){P.innerHTML='<p class="hint" style="margin:0">👆 เลือกนักเรียนจากรายการ หรือกด <b>🛠 ซ่อม</b> ในตารางด้านบน</p>';return;}
  if(!$('fxDate').value)$('fxDate').value=todayISO();if(!$('fxBy').value&&ME)$('fxBy').value=ME.name;
  const r=sh.sc[u]||{},c=calcStu(sh,u),x=riskList(sh).find(y=>y.s.uid===u),mk=new Set((x?x.miss:[]).map(m=>m.a+':'+m.i)),H=toArr(sh.fix[u]);
  const rows=fixKeys(sh).map(f=>{const o=getScore(r,f.k),miss=mk.has(f.k)||(!!x&&x.ex.length>0&&/^(mid|fin)2?$/.test(f.k)&&o==null),e=canEditSheet(sh,termOfKey(sh,f.k));
    return `<tr${miss?' style="background:#fef9c3"':''}><td style="text-align:left">${esc(f.label)}${miss?' <span class="tg y">ค้าง</span>':''}</td><td>${fmt(f.max)}</td><td>${o==null?'<span class="warn">ไม่ส่ง</span>':fmt(o)}</td>
      <td><input class="w" inputmode="decimal" data-fk="${f.k}" data-max="${f.max}" placeholder="—"${e?'':' disabled title="ล็อกอยู่"'}></td></tr>`;}).join('');
  P.innerHTML=`<div class="row" style="margin-bottom:8px;align-items:center"><b>${esc(stuName(s))}</b>${s.id?`<span class="tg b">${esc(s.id)}</span>`:''}
    <span class="st">ผลการเรียนเดิม <b class="gd ${gCls(c.grade)}" style="padding:0 6px;border-radius:5px">${esc(c.grade||'-')}</b> → คาดว่า <b id="fxNew" class="gd ${gCls(c.grade)}" style="padding:0 6px;border-radius:5px">${esc(c.grade||'-')}</b></span>
    <span class="hint" style="margin:0">คะแนนรวม ${c.total==null?'-':fmt(c.total)} · ${x?esc(x.tags.map(t=>t[0]).join(', ')):'ไม่มีรายการค้าง'}</span></div>
    <div class="tw" style="max-height:340px"><table><thead><tr><th style="text-align:left">งาน / การสอบ</th><th>เต็ม</th><th>คะแนนเดิม</th><th>คะแนนใหม่</th></tr></thead><tbody data-nav="1">${rows}</tbody></table></div>
    ${H.length?`<p class="hint">🕘 ประวัติการซ่อม: ${H.map((h,i)=>`ครั้งที่ ${i+1} · ${esc(thD(h.date))} · ${toArr(h.items).length} รายการ · ${esc(h.g0||'-')} → ${esc(h.g1||'-')}`).join(' | ')}</p>`:''}`;}
function fixPredict(){const sh=curSheet(),u=$('fxStu').value,e=$('fxNew');if(!sh||!e)return;const r=clone(sh.sc[u]||{});
  $('#fxPanel [data-fk]').forEach(el=>{const v=num(thDigits(el.value.trim()));if(v==null)return;const mx=num(el.dataset.max);putScore(r,el.dataset.fk,r2(clamp(v,0,mx??v)));});
  const g=calcStu({...sh,sc:{...sh.sc,[u]:r}},u).grade||'-';e.textContent=g;e.className='gd '+gCls(g);}
function saveFix(){const sh=needSheet();if(!sh)return;const u=$('fxStu').value,s=sh.stu.find(x=>x.uid===u);if(!s){toast('เลือกนักเรียนก่อน','wn');return;}
  const r0=sh.sc[u]||{},items=[],bad=[];
  $('#fxPanel [data-fk]').forEach(el=>{const raw=thDigits(el.value.trim());if(raw==='')return;const k=el.dataset.fk;let v=num(raw);
    if(v==null){bad.push(fieldLabel(sh,k));return;}const mx=num(el.dataset.max);if(v<0)v=0;if(mx!=null&&v>mx)v=mx;v=r2(v);const o=getScore(r0,k);if(o===v)return;
    if(!canEditSheet(sh,termOfKey(sh,k))){bad.push(fieldLabel(sh,k)+' (ล็อก)');return;}items.push({k,label:fieldLabel(sh,k),o,n:v});});
  if(bad.length){toast('ตรวจช่อง: '+bad.join(', '),'er',5000);return;}if(!items.length){toast('ยังไม่ได้กรอกคะแนนใหม่ (หรือเท่าคะแนนเดิม)','wn');return;}
  const g0=calcStu(sh,u).grade;
  if(!edit('บันทึกผลซ่อม · '+stuName(s),()=>{const r=sh.sc[u]||(sh.sc[u]={});items.forEach(it=>{putScore(r,it.k,it.n);auditCell(sh,s,it.label+' (ซ่อม)',it.o??'',it.n,'fix','score');});
    const H=toArr(sh.fix[u]);H.push({t:Date.now(),date:$('fxDate').value||todayISO(),by:$('fxBy').value.trim()||ME.name,items:items.map(({label,o,n})=>({label,o:o??'',n})),g0,g1:calcStu(sh,u).grade});sh.fix[u]=H;},{noGuard:true}))return;
  toast(`💾 บันทึกผลซ่อมแล้ว ${items.length} รายการ · ผลการเรียน ${g0||'-'} → ${calcStu(sh,u).grade||'-'}`,'ok',5000);}
function clearFix(){const sh=needSheet();if(!sh||!guard(sh))return;const u=$('fxStu').value,s=sh.stu.find(x=>x.uid===u);
  if(s){if(!toArr(sh.fix[u]).length){toast('นักเรียนคนนี้ยังไม่มีประวัติซ่อม','wn');return;}
    mConfirm('↺ ล้างประวัติซ่อม',`ล้างประวัติซ่อมของ <b>${esc(stuName(s))}</b>?<br><small>คะแนนที่บันทึกไปแล้วไม่ถูกย้อน</small>`,'ล้าง',
      ()=>edit('ล้างประวัติซ่อม',()=>{delete sh.fix[u];A({type:'data',src:'wipe',...AU(sh),stuUid:u,stu:stuName(s),field:'ล้างประวัติซ่อม'});},{sheet:sh}),true);return;}
  const n=Object.keys(sh.fix).length;if(!n){toast('รายวิชานี้ยังไม่มีประวัติซ่อม','wn');return;}
  mConfirm('↺ ล้างประวัติซ่อมทั้งรายวิชา',`ล้างประวัติซ่อมของ ${n} คน?<br><small>คะแนนที่บันทึกไปแล้วไม่ถูกย้อน · ย้อนได้ด้วย Ctrl+Z</small>`,'ล้าง',
    ()=>edit('ล้างประวัติซ่อมทั้งรายวิชา',()=>{sh.fix={};A({type:'data',src:'wipe',...AU(sh),field:`ล้างประวัติซ่อม ${n} คน`});},{sheet:sh}),true);}
function exportRisk(){const sh=needSheet();if(!sh)return;const L=riskList(sh);if(!L.length){toast('ไม่มีนักเรียนที่ต้องซ่อม','wn');return;}
  exportXlsx(`ซ่อมเสริม_${sh.code}_${roomLabel(curRoom())}`,[{name:'ต้องซ่อม',rows:[['ที่','เลขประจำตัว','ชื่อ-สกุล','คะแนนรวม','ระดับผลการเรียน','เวลาเรียน %','สาเหตุ','งานที่ต้องส่ง/แก้']]
    .concat(L.map((x,i)=>[i+1,x.s.id,stuName(x.s),x.c.total??'',x.c.grade,x.c.att??'',x.tags.map(t=>t[0]).join(', '),missPlain(sh,x)]))}]);}
function copyRisk(){const sh=needSheet();if(!sh)return;const L=riskList(sh);if(!L.length){toast('ไม่มีนักเรียนที่ต้องซ่อม','wn');return;}const P=riskPref(sh);
  const head=['📢 รายชื่อนักเรียนที่ต้องส่งงาน/ซ่อมเสริม',`📗 ${sheetLabel(sh)} · ห้อง ${roomLabel(curRoom())}`];
  if(P.due)head.push('⏰ ส่งภายใน '+thD(P.due,true));if(P.place)head.push('📍 ส่งที่ '+P.place);
  clipCopy(head.concat(['']).concat(L.map((x,i)=>{const m=missPlain(sh,x);return `${i+1}. ${stuName(x.s)} — ${m!=='-'?m:x.tags.map(t=>t[0]).join(', ')}`;})).join('\n'),'📱 คัดลอกแล้ว — วางในกลุ่ม LINE ได้เลย');}

/* ---------- 13) วาดหน้าจอ · ลงทะเบียนแท็บ ---------- */
const TABS={p1:renderSetup,p2:renderScore,p3:renderAttend,p4:renderAssess,p5:renderRisk};
function renderTab(id){try{if(TABS[id])TABS[id]();if(ME)v8Render(id);}catch(e){console.error(e);toast('⚠️ แสดงผลแท็บไม่สำเร็จ: '+e.message,'er',6000);}}
function renderAll(){if(!DB)return;fixCur();const sid=DB.cur.sheet;if(sid!==SEL_SID){SEL.clear();RSEL.clear();SEL_SID=sid;}
  try{renderHeader();renderChips();renderRoomBars();navRiskUpd();}catch(e){console.error(e);}
  if(ME){renderTab(curTab());v8AfterRender();}uxUpdate();}

/* ---------- 14) ผูกเหตุการณ์ · เริ่มระบบ ---------- */
function bindUI(){if(window.__UIB1)return;window.__UIB1=true;const on=(id,ev,fn)=>{const e=document.getElementById(id);if(e)e.addEventListener(ev,fn);};
  on('tbody','change',onScoreChange);on('tbody','input',overLive);
  on('atBody','change',onAttChange);on('atHead','click',e=>{const th=e.target.closest('[data-ses]');if(th)delSession(th.dataset.ses);});
  ['rdBody','chBody','acBody'].forEach(i=>{on(i,'change',onAsChange);on(i,'input',overLive);});
  on('tasks','change',onTaskEdit);['rdItems','chItems','acItems'].forEach(i=>on(i,'change',onItemEdit));
  Object.keys(SUBJ_F).forEach(i=>on(i,'change',e=>onSubjSet(e.target)));on('ckYear','change',onYearToggle);
  ['atWm','atWl','atWp','atWx'].forEach(i=>on(i,'change',onAttW));on('atAuto','change',onAttAuto);
  ['acPass','acAtt','acAuto'].forEach(i=>on(i,'change',e=>onAcSet(e.target)));
  const rk=[...Object.keys(RC_DEF),'rmMiss','rmPass','rmPlace'];rk.forEach(i=>{on(i,'change',onRiskPref);const el=document.getElementById(i);if(el)el.classList.add('nolk');});
  on('rbody','change',e=>{const u=e.target.dataset.rsel;if(u){e.target.checked?RSEL.add(u):RSEL.delete(u);}});
  on('fxPanel','input',e=>{overLive(e);fixPredict();});
  on('fQ','input',debounce(()=>renderScore(),200));['fMin','fMax'].forEach(i=>on(i,'input',debounce(()=>renderScore(),300)));
  ['fG','fSp','fAtt','fSort','fDir'].forEach(i=>on(i,'change',()=>renderScore()));
  DPC.due.pick=iso=>{const sh=curSheet();if(sh)rkSet({due:iso},sh.id);};
  DPC.at.ok=()=>{const s=curSheet();if(!s){toast('ยังไม่ได้เลือกรายวิชา','wn');return false;}if(!edAny(s)){toast(lockMsg(s),'er');return false;}return true;};
  /* การ์ดสร้างห้อง/วิชาใช้ได้แม้รายวิชาปัจจุบันถูกล็อก (สิทธิ์ตรวจในฟังก์ชันอีกชั้น) */
  $('#p1 .card.sub input,#p1 .card.sub select').forEach(e=>e.classList.add('nolk'));
  $('#p1 .card.sub button').forEach(b=>{if(/addRoom|addSubject|genCode/.test(b.getAttribute('onclick')||''))b.classList.add('nolk');});
  const dw=UIP().dows;if(Array.isArray(dw))$('#atDows input').forEach(e=>e.checked=dw.includes(+e.value));}
function boot(){if(window.__BOOTED)return;window.__BOOTED=true;
  try{bindUI();}catch(e){console.error('bindUI',e);}
  try{if(typeof uiBind2==='function')uiBind2();}catch(e){console.error('uiBind2',e);}
  try{authBoot();}catch(e){console.error(e);toast('⚠️ เริ่มระบบไม่สมบูรณ์: '+e.message,'er',8000);try{showGate();}catch(x){}}}


/* === SCRIPT PART 4 === */
/* =====================================================================
   ระบบตัดเกรดนักเรียน v1.0 — ส่วนที่ 4B-2/1
   ตัวลงทะเบียน 4B-2 · โหลดข้อมูลที่ฝังในไฟล์ · คำนวณค่า “กรอกข้ามวิชา”
   ตัวช่วยงานพิมพ์ · 🖼 หน้าปก · 📗 Excel/CSV · 📂 นำเข้าไฟล์
   🖨 ประกาศผล · ใบคะแนน · เวลาเรียน · ประเมิน 3 ด้าน · ใบตามงาน · ใบแก้ผล
   ===================================================================== *//* ---------- 0) ตัวลงทะเบียนของส่วน 4B-2 (boot() ในส่วน 4B-1 เรียก uiBind2 ให้อัตโนมัติ) ---------- */
const UIB2=[];
function uiBind2(){UIB2.forEach(f=>{try{f();}catch(e){console.error('uiBind2',e);}});}

/* ---------- 1) โหลดข้อมูลที่ฝังมากับ “ไฟล์โปรแกรม + ข้อมูล” ---------- */
function loadEmbed(){const e=document.getElementById('gsEmbed');if(!e)return;
  try{const o=JSON.parse(e.textContent||'{}'),d=o&&o.data;
    if(d&&d.rooms&&!DB.rooms.length){DB=normalizeDB(d);fixCur();persist();
      setTimeout(()=>toast('📦 โหลดข้อมูลที่ฝังมากับไฟล์โปรแกรมแล้ว — สร้างบัญชี/เข้าใช้งาน แล้วตรวจข้อมูลได้เลย','ok',7000),1200);}
    else if(d&&d.rooms&&DB.rooms.length)
      setTimeout(()=>toast('ℹ️ เครื่องนี้มีข้อมูลอยู่แล้ว จึงไม่โหลดข้อมูลที่ฝังมากับไฟล์ — ถ้าต้องการ ใช้ “📂 เปิดไฟล์ .json” แบบรวมข้อมูล','wn',7000),1500);}
  catch(x){console.warn('อ่านข้อมูลที่ฝังไม่สำเร็จ',x);}}

/* ---------- 2) คำนวณเพิ่ม: ค่าจาก “⚡ กรอกข้ามวิชา” (ใช้เมื่อยังไม่มีคะแนนรายช่อง) ---------- */
const _calcStu0=calcStu;
calcStu=function(sh,u){const c=_calcStu0(sh,u);if(c.has)return c;const r=(sh.sc||{})[u]||{},qt=num(r.qt);
  if(qt!=null){c.total=qt;c.grade=c.sp||gradeOf(qt);c.quick=true;}
  else if(r.qg){c.grade=c.sp||r.qg;c.quick=true;}
  return c;};
const _asC0=assessCalc;
assessCalc=function(sh,kind,u){const a=_asC0(sh,kind,u);if(a.score!=null)return a;const q=objOf(sh[kind].q)[u];
  return[0,1,2,3].includes(q)?{...a,lv:q,txt:LV_TXT[q],quick:true}:a;};

/* ---------- 3) ตัวช่วยงานพิมพ์ ---------- */
const teaOf=sh=>(sh&&sh.tea)||DB.cfg.cvTeaName||'';
const dots=w=>`<span class="ln ${w||'m'}"></span>`;
const pFoot=()=>`<div class="foot"><span>${schP()} · ระบบตัดเกรด v${VER}</span><span>พิมพ์เมื่อ ${thDT(Date.now())}${ME?' โดย '+esc(ME.name):''}</span></div>`;
const subLine=(sh,r)=>`${esc(sheetLabel(sh))} · ห้อง ${esc(roomLabel(r))}${sh.year?' · ปีการศึกษา '+esc(sh.year):''}${sh.yearMode?' · รายปี':' · ภาคเรียนที่ '+esc(sh.term)}`;
const signBox=L=>`<div class="sign">${L.map(([t,n])=>`<div>ลงชื่อ ${dots('l')}<br>(${n?esc(n):dots('l')})<br>${esc(t)}</div>`).join('')}</div>`;
function pairUp(docs,n){if(n!==2)return docs.join('');let h='';for(let i=0;i<docs.length;i+=2)h+=`<div class="pair">${docs[i]}${docs[i+1]||''}</div>`;return h;}
function dist(sh){const D={n:sh.stu.length,g:{},sp:{},none:0,sum:0,cnt:0};GRADES.forEach(g=>D.g[g]=0);
  sh.stu.forEach(s=>{const c=calcStu(sh,s.uid);if(c.sp){D.sp[c.sp]=(D.sp[c.sp]||0)+1;return;}if(!c.grade){D.none++;return;}D.g[c.grade]++;D.sum+=+c.grade;D.cnt++;});
  D.avg=D.cnt?r2(D.sum/D.cnt):null;return D;}
const distTable=D=>`<table class="critT"><tr><th>จำนวน</th>${GRADES.map(g=>`<th>${g}</th>`).join('')}<th>ร</th><th>มส</th><th>ยังไม่มีผล</th><th>เฉลี่ย</th></tr>
  <tr><td>${D.n}</td>${GRADES.map(g=>`<td>${D.g[g]}</td>`).join('')}<td>${D.sp['ร']||0}</td><td>${D.sp['มส']||0}</td><td>${D.none}</td><td>${D.avg==null?'-':fmt(D.avg)}</td></tr></table>`;

/* ---------- 4) 🖼 หน้าปก + การตั้งค่าเอกสาร ---------- */
const CV_F={iSchool:['school','s'],cvLogoH:['logoH','n',10,60],cvTambon:['tambon','s'],cvAmphoe:['amphoe','s'],cvProvince:['province','s'],iOffice:['office','s'],
  cvTag:['cvTag','s'],cvTitle:['cvTitle','s'],cvHpw:['cvHpw','s'],cvHpt:['cvHpt','s'],cvTeaName:['cvTeaName','s'],cvAdv1:['cvAdv1','s'],cvAdv2:['cvAdv2','s'],
  cvHead:['cvHead','s'],cvMeas:['cvMeas','s'],cvAcad:['cvAcad','s'],cvDir:['cvDir','s'],cvSgTop:['cvSgTop','n',0,30],cvSgLn:['cvSgLn','n',30,110],cvSgShift:['cvSgShift','n',0,45],
  cvFont:['cvFont','i'],cvSize:['cvSize','n',10,24],cvLine:['cvLine','n',1,2.2],cvTSize:['cvTSize','n',12,32],cvTbSize:['cvTbSize','n',8,18],
  ckPretty:['pretty','b'],ckSumTb:['sumTb','b'],ckCover:['cover','b'],ckCover2:['cover','b'],
  rpTag:['rp.tag','s'],rpTagR:['rp.tagR','s'],rpTitle:['rp.title','s'],rpLogo:['rp.logo','b'],rpNo:['rp.no','b'],rpWord:['rp.word','b']};
const cfgOk=()=>!!(ME&&ME.role!=='viewer'&&!DB.locks.system);
function cfgDeny(){toast(ME&&ME.role==='viewer'?'👁 สิทธิ์ผู้ดูอย่างเดียว — แก้การตั้งค่าไม่ได้':lockMsg(null),'er');}
function renderCfgInputs(){const a=document.activeElement;
  Object.entries(CV_F).forEach(([id,[p,t]])=>{const e=$(id);if(!e||e===a)return;const v=getP(DB.cfg,p);
    if(t==='b')e.checked=p.startsWith('rp.')?v!==false:!!v;else if(t==='n')e.value=fmt(v);else e.value=v??'';});}
function onCfgSet(el){const F=CV_F[el.id];if(!F)return;const[p,t,mn,mx]=F,o=getP(DB.cfg,p);
  if(!cfgOk()){cfgDeny();renderCfgInputs();return;}
  let v;if(t==='b')v=el.checked;else if(t==='i')v=+el.value||0;
  else if(t==='n'){v=num(thDigits(el.value));if(v==null||v<mn||v>mx){toast(`ค่าต้องอยู่ระหว่าง ${mn}–${mx}`,'er');el.value=fmt(o);return;}}
  else{v=el.value.trim().replace(/\s+/g,' ');if(p==='school')v=v.replace(/^โรงเรียน\s*/,'');}
  const ov=p.startsWith('rp.')&&t==='b'?o!==false:o;if(ov===v||(o==null&&v===''))return;
  const lbE=(el.closest('.f')&&el.closest('.f').querySelector('label'))||el.closest('label'),lb=((lbE&&lbE.textContent)||p).trim().slice(0,60);
  const bt=x=>typeof x==='boolean'?(x?'เปิด':'ปิด'):(x??'');
  lite('ตั้งค่า: '+lb.slice(0,40),()=>{setP(DB.cfg,p,v);A({type:'data',src:'manual',field:'ตั้งค่าเอกสาร: '+lb,o:bt(o),n:bt(v)});});
  if(p==='pretty'){renderAll();return;}if(p==='school')renderHeader();
  if(curTab()==='p0')renderCover();else renderCfgInputs();}
function applyCvStyle(){const c=DB.cfg,f=(FONTS[c.cvFont]||FONTS[0]).f;
  $('cvStyle').textContent=`.cvBody{font-family:${f};font-size:${n0(c.cvSize)||16}pt;line-height:${n0(c.cvLine)||1.6};--sgTop:${n0(c.cvSgTop)}mm;--sgLn:${n0(c.cvSgLn)||72}mm;--apvShift:${n0(c.cvSgShift)}mm}
.cvBody .ttl{font-size:${n0(c.cvTSize)||20}pt}.cvBody .cvTb{font-size:${n0(c.cvTbSize)||11}pt}.cvBody .lg{height:${n0(c.logoH)||28}mm}`;}
function coverBody(sh,r){const c=DB.cfg,ay=c.ay||{},F=(v,w)=>v!==''&&v!=null?`<span class="fv">${esc(v)}</span>`:dots(w);
  const term=sh?(sh.yearMode?'รายปี':sh.term):(ay.term==='0'?'รายปี':ay.term),yr=sh?(sh.year||ay.year):ay.year,tea=c.cvTeaName||(sh&&sh.tea)||'';
  const sign=(role,name)=>`<div class="sgRow"><span class="sgL">ลงชื่อ</span><span class="sgD"></span><span class="sgR">${esc(role)}</span></div><div class="sgNm">( ${name?esc(name):'...................................'} )</div>`;
  let tb='';if(c.sumTb&&sh&&sh.stu.length){const D=dist(sh);
    tb=`<table class="cvTb"><tr><th>จำนวนนักเรียน</th>${GRADES.map(g=>`<th>${g}</th>`).join('')}<th>ร</th><th>มส</th></tr>
    <tr><td>${D.n}</td>${GRADES.map(g=>`<td>${D.g[g]}</td>`).join('')}<td>${D.sp['ร']||0}</td><td>${D.sp['มส']||0}</td></tr></table>`;}
  const addr=[c.tambon&&'ตำบล'+c.tambon,c.amphoe&&'อำเภอ'+c.amphoe,c.province&&'จังหวัด'+c.province].filter(Boolean).join(' ');
  return `<div class="cvBody"><div class="tagtop">${esc(c.cvTag||'')}</div>${c.logo?`<img class="lg" src="${c.logo}" alt="ตราโรงเรียน">`:''}
  <div class="ttl">${esc(c.cvTitle||'')}</div><div>${schoolName()?esc(schoolName()):'โรงเรียน'+dots('l')}</div>${addr?`<div>${esc(addr)}</div>`:''}${c.office?`<div>${esc(c.office)}</div>`:''}
  <div style="margin-top:3mm">รายวิชา ${F(sh&&sh.name,'l')} รหัสวิชา ${F(sh&&sh.code,'s')}</div><div>กลุ่มสาระการเรียนรู้ ${F(sh&&sh.grp,'l')}</div>
  <div>ชั้น ${F(r?roomLabel(r):'','s')} ภาคเรียน ${F(term,'s')} ปีการศึกษา ${F(yr,'s')}</div>
  <div>จำนวน ${F(sh?fmt(sh.credit):'','s')} หน่วยกิต เวลาเรียน ${F(c.cvHpw,'s')} ชั่วโมง/สัปดาห์ ${F(c.cvHpt,'s')} ชั่วโมง/ภาค</div>
  <div>ชื่อครูผู้สอน ${F(tea,'l')}</div><div>ชื่อครูที่ปรึกษา${c.cvAdv2?' 1':''} ${F(c.cvAdv1,'l')}</div>${c.cvAdv2?`<div>ชื่อครูที่ปรึกษา 2 ${F(c.cvAdv2,'l')}</div>`:''}${tb}
  <div class="apv"><div class="ttl2">การอนุมัติผลการเรียน</div><div class="apvWrap">
  ${sign('ครูผู้สอน',tea)}${sign('หัวหน้ากลุ่มสาระการเรียนรู้',c.cvHead)}${sign('หัวหน้างานวัดและประเมินผล',c.cvMeas)}${sign('หัวหน้าฝ่ายวิชาการ',c.cvAcad)}
  <div class="lead">เรียนเสนอเพื่อโปรดพิจารณาอนุมัติผลการเรียน</div><div class="chk"><span>☐ อนุมัติ</span><span>☐ ไม่อนุมัติ</span></div>
  ${sign('ผู้อำนวยการ'+(schoolName()||'โรงเรียน'),c.cvDir)}<div class="sgNm" style="margin-top:1mm">วันที่........ เดือน................... พ.ศ..............</div></div></div></div>`;}
function coverPre(sh,r,flag){const on=flag==null?!!DB.cfg.cover:flag;if(!on||!sh)return '';applyCvStyle();return `<div class="cover">${coverBody(sh,r)}</div>`;}
function coverFit(){const pg=$('cvPage'),inn=$('cvInner');if(!pg||!inn||!pg.offsetParent)return null;
  const ratio=inn.scrollHeight/((297-24)*pg.clientWidth/210),bar=$('fitBar');
  bar.style.width=Math.min(100,ratio*100)+'%';bar.style.background=ratio>1?'#dc2626':ratio>.93?'#f59e0b':'#10b981';
  $('fitInfo').textContent=`ใช้พื้นที่ ${Math.round(ratio*100)}%${ratio>1?' — เกินหน้า กด 📐 ปรับอัตโนมัติ':''}`;return ratio;}
function renderCover(){renderCfgInputs();applyCvStyle();const c=DB.cfg;
  $('logoBox').innerHTML=c.logo?`<img src="${c.logo}" alt="โลโก้">`:'<span class="hint" style="margin:0;text-align:center">ยังไม่มีโลโก้</span>';
  $('schPrev').textContent=schoolName()?'จะแสดงเป็น: '+schoolName():'';
  $('cvInner').innerHTML=coverBody(curSheet(),curRoom());
  $('#cvInner img').forEach(i=>{if(!i.complete)i.onload=coverFit;});requestAnimationFrame(coverFit);}
function autoFit(){if(!cfgOk()){cfgDeny();return;}if(curTab()!=='p0')goTab('p0');
  const c=DB.cfg,o={a:c.cvSize,b:c.cvLine,c:c.cvTSize,d:c.cvTbSize};let s=18,l=1.7,t=22,b=12,g=0;
  const test=()=>{Object.assign(c,{cvSize:s,cvLine:l,cvTSize:t,cvTbSize:b});applyCvStyle();return coverFit()||0;};
  while(test()>.97&&g++<60){if(l>1.15)l=r2(l-.05);if(g%2===0&&s>12){s-=.5;t=Math.max(14,t-.5);b=Math.max(9,b-.25);}if(l<=1.15&&s<=12)break;}
  const nv={s,l,t,b};Object.assign(c,{cvSize:o.a,cvLine:o.b,cvTSize:o.c,cvTbSize:o.d});
  lite('ปรับหน้าปกอัตโนมัติ',()=>{Object.assign(c,{cvSize:nv.s,cvLine:nv.l,cvTSize:nv.t,cvTbSize:nv.b});
    A({type:'data',src:'manual',field:'ปรับหน้าปกให้พอดี A4',n:`${nv.s}pt · ระยะบรรทัด ${nv.l}`});});
  renderCover();const fit=coverFit()||0;
  toast(fit>1?'⚠️ ย่อถึงขนาดต่ำสุดแล้ว ยังเกินหน้า — ลองปิดตารางสรุป หรือลดความสูงโลโก้':'📐 ปรับให้พอดี A4 แล้ว',fit>1?'wn':'ok',4500);}
function cfgBatch(label,patch){if(!cfgOk()){cfgDeny();return;}lite(label,()=>{Object.assign(DB.cfg,patch);A({type:'data',src:'manual',field:label});});renderCover();toast('✓ '+label,'ok');}
function centerSign(){const ln=n0(DB.cfg.cvSgLn)||72;cfgBatch('จัดกึ่งกลางบล็อกลงชื่อ',{cvSgShift:r2(clamp((182-(14+2+ln+48))/2,0,45))});}
const resetSign=()=>cfgBatch('คืนค่าบล็อกลงชื่อ',{cvSgTop:10,cvSgLn:72,cvSgShift:12});
const resetFont=()=>cfgBatch('คืนค่าฟอนต์หน้าปก',{cvFont:0,cvSize:16,cvLine:1.6,cvTSize:20,cvTbSize:11});
function upLogo(ev){const f=ev.target.files[0];ev.target.value='';if(!f)return;if(!cfgOk()){cfgDeny();return;}
  if(!/^image\//.test(f.type)){toast('ไฟล์ต้องเป็นรูปภาพ','er');return;}
  const rd=new FileReader();rd.onload=()=>{const img=new Image();
    img.onload=()=>{const k=Math.min(1,400/Math.max(img.width,img.height)),cv=document.createElement('canvas');
      cv.width=Math.max(1,Math.round(img.width*k));cv.height=Math.max(1,Math.round(img.height*k));cv.getContext('2d').drawImage(img,0,0,cv.width,cv.height);
      let d=cv.toDataURL('image/png');
      if(d.length>180000){const w=document.createElement('canvas');w.width=cv.width;w.height=cv.height;const x=w.getContext('2d');
        x.fillStyle='#fff';x.fillRect(0,0,w.width,w.height);x.drawImage(cv,0,0);d=w.toDataURL('image/jpeg',.85);}
      lite('อัปโหลดโลโก้',()=>{DB.cfg.logo=d;A({type:'data',src:'manual',field:'อัปโหลดโลโก้',n:Math.round(d.length/1024)+' KB'});});
      renderCover();toast(`🖼 อัปโหลดโลโก้แล้ว (${Math.round(d.length/1024)} KB)`,'ok');};
    img.onerror=()=>toast('อ่านรูปภาพไม่ได้','er');img.src=rd.result;};
  rd.readAsDataURL(f);}
function delLogo(){if(!cfgOk()){cfgDeny();return;}if(!DB.cfg.logo){toast('ยังไม่มีโลโก้','wn');return;}
  lite('ลบโลโก้',()=>{DB.cfg.logo='';A({type:'data',src:'manual',field:'ลบโลโก้'});});renderCover();}
function printCoverOnly(){applyCvStyle();doPrint(`<div class="cover" style="padding:12mm;box-sizing:border-box;break-after:auto;page-break-after:auto">${coverBody(curSheet(),curRoom())}</div>`,{margin:'0'});}

/* ---------- 5) ✏️ Excel / CSV / นำเข้าไฟล์ ---------- */
function scoreCols(sh){const C=[],P=sh.yearMode?'ภ1 ':'',W1=sh.yearMode?sh.t1:sh,add=(b,k,m)=>C.push({h:m!=null?`${b} (/${fmt(m)})`:b,b,k});
  sh.tasks.forEach((t,i)=>add(P+t.n,'t:'+i,t.m));add(P+'กลางภาค','mid',W1.mid);add(P+'ปลายภาค','fin',W1.fin);
  if(sh.yearMode){sh.tasks2.forEach((t,i)=>add('ภ2 '+t.n,'t2:'+i,t.m));add('ภ2 กลางภาค','mid2',sh.t2.mid);add('ภ2 ปลายภาค','fin2',sh.t2.fin);}
  add('เวลาเรียน %','att');add('ผลพิเศษ','sp');return C;}
function scoreRows(sh){const C=scoreCols(sh);
  return[['ที่','เลขประจำตัว','ชื่อ-สกุล',...C.map(c=>c.h),'รวม','ระดับผลการเรียน']].concat(sh.stu.map((s,i)=>{const r=sh.sc[s.uid]||{},c=calcStu(sh,s.uid);
    return[i+1,s.id,s.name,...C.map(x=>x.k==='sp'?(r.sp||''):x.k==='att'?(c.att??''):(getScore(r,x.k)??'')),c.total??'',c.grade||''];}));}
function exportExcel(){const sh=needSheet();if(!sh)return;const r=curRoom();
  const as=[['ที่','เลขประจำตัว','ชื่อ-สกุล','อ่าน คิดวิเคราะห์ เขียน','ระดับ','คุณลักษณะฯ','ระดับ','กิจกรรมฯ','ผล']].concat(sh.stu.map((s,i)=>{
    const a=assessCalc(sh,'rd',s.uid),b=assessCalc(sh,'ch',s.uid),c=acCalc(sh,s.uid);return[i+1,s.id,s.name,a.score??'',a.lv??'',b.score??'',b.lv??'',c.score??'',c.txt];}));
  const info=[['รายการ','ค่า'],['โรงเรียน',schoolName()],['ห้อง',roomLabel(r)],['รหัสวิชา',sh.code],['รายวิชา',sh.name],['กลุ่มสาระ',sh.grp],['หน่วยกิต',sh.credit],
    ['ครูผู้สอน',teaOf(sh)],['ปีการศึกษา',sh.year],['รูปแบบ',sh.yearMode?'รายปี':'ภาคเรียนที่ '+sh.term],['Export เมื่อ',thDT(Date.now())]];
  exportXlsx(`คะแนน_${sh.code||sh.name}_${roomLabel(r)}`,[{name:'คะแนน',rows:scoreRows(sh)},{name:'ประเมิน 3 ด้าน',rows:as},{name:'ข้อมูลรายวิชา',rows:info}]);
  A({type:'data',src:'manual',...AU(sh),field:'Export Excel คะแนน'});}
function exportCSV(){const sh=needSheet();if(!sh)return;exportCSVRows(`คะแนน_${sh.code||sh.name}_${roomLabel(curRoom())}`,scoreRows(sh));}
async function importFile(ev){const f=ev.target.files[0];ev.target.value='';if(!f)return;const sh=needSheet();if(!sh||!guard(sh))return;
  let rows;try{rows=/\.csv$/i.test(f.name)?parseCSV(await f.text()):await readXlsx(f);}catch(e){toast(e.message,'er',6000);return;}
  rows=rows.map(r=>(r||[]).map(v=>String(v??'').trim()));
  const norm=s=>String(s).replace(/\s*\(\/[\d.]+\)\s*$/,'').replace(/\s+/g,' ').trim();
  const hi=rows.findIndex(r=>r.some(v=>/ชื่อ/.test(v)));if(hi<0){toast('ไม่พบหัวคอลัมน์ “ชื่อ” ในไฟล์','er');return;}
  const H=rows[hi].map(norm),ni=H.findIndex(h=>/^ชื่อ/.test(h));if(ni<0){toast('ไม่พบคอลัมน์ “ชื่อ-สกุล” ในไฟล์','er');return;}
  const ii=H.findIndex(h=>/เลขประจำตัว|รหัสนักเรียน|^รหัส$|^id$/i.test(h)),C=scoreCols(sh),map=[];
  H.forEach((h,j)=>{const c=C.find(x=>norm(x.b)===h);if(c&&!map.some(m=>m.k===c.k))map.push({j,k:c.k});});
  const ti=map.some(m=>/^(t|t2|mid|fin)/.test(m.k))?-1:H.findIndex(h=>/^(คะแนน)?รวม$/.test(h));
  const plan=rows.slice(hi+1).filter(r=>(r[ni]||'')||(ii>=0&&(r[ii]||''))).map(r=>{
    const id=ii>=0?thDigits(r[ii]).replace(/\s+/g,''):'',name=(r[ni]||'').replace(/\s+/g,' ').trim();
    return{r,id,name,s:(id&&sh.stu.find(x=>x.id===id))||(name&&sh.stu.find(x=>x.name===name))||null};});
  if(!plan.length){toast('ไม่พบข้อมูลนักเรียนในไฟล์','wn');return;}
  const nNew=plan.filter(p=>!p.s&&p.name).length,nM=plan.filter(p=>p.s).length;
  mConfirm('📂 นำเข้าไฟล์',`ไฟล์ <b>${esc(f.name)}</b> · ${plan.length} แถว<br>• ตรงกับนักเรียนเดิม ${nM} คน<br>• นักเรียนใหม่ ${nNew} คน (ไม่มีเลขประจำตัว = เว้นว่าง ไม่รันเลข)<br>• คอลัมน์ที่จับคู่ได้ ${map.length} คอลัมน์${ti>=0?' + คะแนนรวม':''}
    <br><small>คะแนนเกินเต็มปรับเป็นคะแนนเต็ม · ช่องว่างในไฟล์ไม่ลบคะแนนเดิม · ย้อนได้ด้วย Ctrl+Z</small>`,'นำเข้า',()=>{let cells=0,over=0;
    const ok=edit('นำเข้าไฟล์ '+f.name,()=>{plan.forEach(p=>{let s=p.s;
        if(!s){if(!p.name)return;s=normStu({id:p.id,name:p.name});sh.stu.push(s);}else if(p.id&&!s.id)s.id=p.id;
        const R=()=>sh.sc[s.uid]||(sh.sc[s.uid]={});
        map.forEach(({j,k})=>{const raw=thDigits(p.r[j]||'');if(raw==='')return;
          if(k==='sp'){const x=R();if(raw!==(x.sp||'')){x.sp=raw;cells++;}return;}
          let v=num(raw);if(v==null)return;if(k!=='att'&&!canEditSheet(sh,termOfKey(sh,k)))return;
          const mx=maxOf(sh,k);if(v<0)v=0;if(v>mx){v=mx;over++;}v=r2(v);const x=R();if(getScore(x,k)!==v){putScore(x,k,v);cells++;}});
        if(ti>=0){const v=num(thDigits(p.r[ti]||''));if(v!=null){const x=R();if(!hasAny(x)){x.qt=r2(clamp(v,0,100));delete x.qg;cells++;}}}
        if(sh.sc[s.uid]&&!Object.keys(sh.sc[s.uid]).length)delete sh.sc[s.uid];});
      A({type:'data',src:'import',...AU(sh),field:'นำเข้าไฟล์ '+f.name,n:`ใหม่ ${nNew} คน · ${cells} ช่อง`});},{sheet:sh});
    if(ok)toast(`📂 นำเข้าแล้ว · นักเรียนใหม่ ${nNew} คน · ${cells} ช่อง${over?` · ปรับคะแนนเกินเต็ม ${over} ช่อง`:''}`,over?'wn':'ok',6000);});}

/* ---------- 6) 🖨 ประกาศผล · ใบคะแนน ---------- */
function printAnnounce(){const sh=needSheet();if(!sh)return;if(!sh.stu.length){toast('ยังไม่มีรายชื่อนักเรียน','wn');return;}const r=curRoom();
  doPrint(coverPre(sh,r)+`<div class="doc"><h3>ประกาศผลการเรียน</h3><div class="ct">${subLine(sh,r)}<br>${schP()}</div>
    <table><tr><th>ที่</th><th>เลขประจำตัว</th><th>ชื่อ-สกุล</th><th>คะแนนรวม (${fmt(fullOf(sh).all)})</th><th>ระดับผลการเรียน</th><th>หมายเหตุ</th></tr>
    ${sh.stu.map((s,i)=>{const c=calcStu(sh,s.uid);return `<tr><td>${i+1}</td><td>${esc(s.id)}</td><td style="text-align:left">${esc(stuName(s))}</td><td>${c.total==null?'':fmt(c.total)}</td><td><b>${esc(c.grade)}</b></td><td style="text-align:left">${c.sp?esc(SP_TXT[c.sp]||''):''}</td></tr>`;}).join('')}</table>
    ${distTable(dist(sh))}${signBox([['ครูผู้สอน',teaOf(sh)]])}${pFoot()}</div>`);}
function cardDoc(sh,r,s){const c=calcStu(sh,s.uid),x=sh.sc[s.uid]||{},L=t=>`<td style="text-align:left">${t}</td>`;
  const part=(T,a,W,mk,fk,P,lb)=>`<tr><th colspan="3" style="text-align:left">${lb}</th></tr>`
    +T.map((t,i)=>`<tr>${L(esc(t.n))}<td>${fmt(t.m)}</td><td>${fmt(num(toArr(x[a])[i]))}</td></tr>`).join('')
    +`<tr>${L('คะแนนเก็บ (คิดเป็น)')}<td>${fmt(W.wf)}</td><td>${P&&c.has?fmt(P.work):''}</td></tr><tr>${L('กลางภาค')}<td>${fmt(W.mid)}</td><td>${fmt(num(x[mk]))}</td></tr><tr>${L('ปลายภาค')}<td>${fmt(W.fin)}</td><td>${fmt(num(x[fk]))}</td></tr>`;
  let body='<tr><th>รายการ</th><th>เต็ม</th><th>ได้</th></tr>'+part(sh.tasks,'t',sh.yearMode?sh.t1:sh,'mid','fin',c.a,sh.yearMode?'ภาคเรียนที่ 1':'คะแนน');
  if(sh.yearMode)body+=part(sh.tasks2,'t2',sh.t2,'mid2','fin2',c.b,'ภาคเรียนที่ 2');
  return `<div class="doc"><h3>ใบแจ้งคะแนน</h3><div class="ct">${subLine(sh,r)}</div><div class="flex"><span>ชื่อ <b>${esc(stuName(s))}</b></span><span>เลขประจำตัว ${s.id?esc(s.id):dots('s')}</span></div>
    <table>${body}</table><div class="flex"><div class="big" style="flex:1">คะแนนรวม<b>${c.total==null?'-':fmt(c.total)}</b></div><div class="big" style="flex:1">ระดับผลการเรียน<b>${esc(c.grade||'-')}</b></div>
    <div class="big" style="flex:1">เวลาเรียน<b>${c.att==null?'-':fmt(c.att)+'%'}</b></div></div></div>`;}
function printCards(mode){const sh=needSheet();if(!sh)return;const L=mode==='sel'?sh.stu.filter(s=>SEL.has(s.uid)):viewRows(sh).map(x=>x.s);
  if(!L.length){toast(mode==='sel'?'ยังไม่ได้เลือกนักเรียน (ติ๊ก ☑ ในตาราง)':'ไม่มีนักเรียนตามตัวกรอง','wn');return;}const r=curRoom();
  doPrint(pairUp(L.map(s=>cardDoc(sh,r,s)),(sh.yearMode||sh.tasks.length>8)?1:2));}

/* ---------- 7) 🖨 เวลาเรียน · ประเมิน 3 ด้าน ---------- */
function printAttend(){const sh=needSheet();if(!sh)return;const S=sh.att.ses;if(!S.length){toast('ยังไม่มีคาบเรียน','wn');return;}
  const r=curRoom(),per=22,pg=Math.ceil(S.length/per),docs=[];
  for(let k=0;k<S.length;k+=per){const P=S.slice(k,k+per),last=k+per>=S.length;
    docs.push(`<div class="doc"><h3>แบบบันทึกเวลาเรียน</h3><div class="ct">${subLine(sh,r)} · หน้า ${k/per+1}/${pg}</div><table style="font-size:10pt"><tr><th>ที่</th><th>เลขประจำตัว</th><th>ชื่อ-สกุล</th>
      ${P.map(x=>{const d=parseISO(x.d);return `<th>${d?d.getDate():''}<br>${d?MON_S[d.getMonth()]:''}</th>`;}).join('')}${last?'<th>มา</th><th>ลา</th><th>ป่วย</th><th>ขาด</th><th>%</th>':''}</tr>
      ${sh.stu.map((s,i)=>{const rec=sh.att.rec[s.uid]||{},c=attCounts(sh,s.uid),p=attPct(sh,s.uid);
        return `<tr><td>${i+1}</td><td>${esc(s.id)}</td><td style="text-align:left;white-space:nowrap">${esc(stuName(s))}</td>${P.map(x=>`<td>${esc(rec[x.d]||'')}</td>`).join('')}
        ${last?`<td>${c['ม']}</td><td>${c['ล']}</td><td>${c['ป']}</td><td>${c['ข']}</td><td>${p==null?'':fmt(p)}</td>`:''}</tr>`;}).join('')}</table>
      <div class="plain">ม = มาเรียน · ล = ลา · ป = ป่วย · ข = ขาด · เกณฑ์ ${fmt(sh.attMin)}%</div>${last?signBox([['ครูผู้สอน',teaOf(sh)]]):''}${pFoot()}</div>`);}
  doPrint(docs.join(''),{land:true,margin:'8mm'});}
function asTable(sh,k){const X=sh[k],max=sumM(X.items);
  return `<div style="font-size:15pt;font-weight:700;margin-top:2mm">${KIND_TXT[k]}</div><table style="font-size:10.5pt"><tr><th>ที่</th><th>เลขประจำตัว</th><th>ชื่อ-สกุล</th>
  ${X.items.map(t=>`<th>${esc(t.n)}<br>(${fmt(t.m)})</th>`).join('')}<th>รวม (${fmt(max)})</th><th>${k==='ac'?'ผล':'ระดับ'}</th></tr>
  ${sh.stu.map((s,i)=>{const a=toArr(X.sc[s.uid]),z=k==='ac'?acCalc(sh,s.uid):assessCalc(sh,k,s.uid);
    return `<tr><td>${i+1}</td><td>${esc(s.id)}</td><td style="text-align:left;white-space:nowrap">${esc(stuName(s))}</td>${X.items.map((t,j)=>`<td>${fmt(num(a[j]))}</td>`).join('')}
    <td>${z.score==null?'':fmt(z.score)}</td><td>${k==='ac'?esc(z.txt):(z.lv==null?'':z.lv+' '+esc(z.txt))}</td></tr>`;}).join('')}</table>`;}
function printAssess(){const sh=needSheet();if(!sh)return;if(!sh.stu.length){toast('ยังไม่มีรายชื่อนักเรียน','wn');return;}const r=curRoom();
  doPrint(['rd','ch','ac'].map(k=>`<div class="doc"><h3>แบบบันทึกผลการประเมิน</h3><div class="ct">${subLine(sh,r)}</div>${asTable(sh,k)}${signBox([['ครูผู้สอน',teaOf(sh)]])}${pFoot()}</div>`).join(''),{land:true,margin:'8mm'});}

/* ---------- 8) 🖨 ซ่อม: ใบตามงาน · รายชื่อติดบอร์ด · ตารางงานค้าง · ใบแก้ผล ---------- */
function riskDoc(sh,r,x,P){const it=[...x.miss.map(m=>({n:(sh.yearMode?'ภาค '+m.term+' · ':'')+m.n,m:m.m,v:m.v})),...x.ex.map(e=>({n:e,m:'',v:null}))];
  const rows=it.length?it.map((t,i)=>`<tr><td>${i+1}</td><td style="text-align:left">${esc(t.n)}</td><td>${t.m===''?'':fmt(t.m)}</td><td>${t.v==null?'ไม่ส่ง':fmt(t.v)}</td><td><span class="sq"></span></td></tr>`).join('')
    :`<tr><td colspan="5">ติดต่อครูผู้สอน (${esc(x.tags.map(t=>t[0]).join(', '))})</td></tr>`;
  return `<div class="doc"><h3>ใบแจ้งงานค้าง / ซ่อมเสริม</h3><div class="ct">${subLine(sh,r)}</div>
    <div class="flex"><span>ชื่อ <b>${esc(stuName(x.s))}</b></span><span>เลขประจำตัว ${x.s.id?esc(x.s.id):dots('s')}</span><span>ผลการเรียนปัจจุบัน <b>${esc(x.c.grade||'-')}</b></span></div>
    <div class="plain">สาเหตุ: ${esc(x.tags.map(t=>t[0]).join(', '))}</div><table><tr><th>ที่</th><th>งาน / การสอบที่ต้องส่ง</th><th>เต็ม</th><th>ได้</th><th>ส่งแล้ว</th></tr>${rows}</table>
    <div class="warnbox">กำหนดส่งภายใน <b>${P.due?thD(P.due,true):dots('m')}</b> · สถานที่ ${P.place?esc(P.place):dots('l')}</div>
    <div class="sign"><div>ลงชื่อ ${dots('m')}<br>นักเรียน</div><div>ลงชื่อ ${dots('m')}<br>ผู้ปกครอง</div><div>ลงชื่อ ${dots('m')}<br>ครูผู้สอน</div></div></div>`;}
function printRisk(mode){const sh=needSheet();if(!sh)return;let L=riskList(sh);if(mode==='sel')L=L.filter(x=>RSEL.has(x.s.uid));
  if(!L.length){toast(mode==='sel'?'ยังไม่ได้เลือกนักเรียน (ติ๊ก ☑ ในตาราง)':'ไม่มีนักเรียนที่ต้องซ่อม','wn');return;}
  const r=curRoom(),P=riskPref(sh);doPrint(pairUp(L.map(x=>riskDoc(sh,r,x,P)),$('pMode').value==='2'?2:1));}
function printRiskList(){const sh=needSheet();if(!sh)return;const L=riskList(sh);if(!L.length){toast('ไม่มีนักเรียนที่ต้องซ่อม','wn');return;}const r=curRoom(),P=riskPref(sh);
  doPrint(`<div class="doc"><h3>ประกาศรายชื่อนักเรียนที่ต้องส่งงาน / ซ่อมเสริม</h3><div class="ct">${subLine(sh,r)}</div>
    <div class="warnbox">กำหนดส่งภายใน <b>${P.due?thD(P.due,true):dots('m')}</b> · สถานที่ ${P.place?esc(P.place):dots('l')}</div>
    <table style="font-size:13pt"><tr><th>ที่</th><th>ชื่อ-สกุล</th><th>งานที่ต้องส่ง / แก้</th></tr>${L.map((x,i)=>{const m=missPlain(sh,x);
      return `<tr><td>${i+1}</td><td style="text-align:left;white-space:nowrap">${esc(stuName(x.s))}</td><td style="text-align:left">${esc(m!=='-'?m:x.tags.map(t=>t[0]).join(', '))}</td></tr>`;}).join('')}</table>
    ${signBox([['ครูผู้สอน',teaOf(sh)]])}${pFoot()}</div>`);}
function printMissMatrix(){const sh=needSheet();if(!sh)return;if(!sh.stu.length){toast('ยังไม่มีรายชื่อนักเรียน','wn');return;}
  const ST=startedCols(sh),P=riskPref(sh),cols=[];
  [...ST.t].sort((a,b)=>a-b).forEach(i=>cols.push('t:'+i));if(sh.yearMode)[...ST.t2].sort((a,b)=>a-b).forEach(i=>cols.push('t2:'+i));
  ['mid','fin'].concat(sh.yearMode?['mid2','fin2']:[]).forEach(k=>{if(sh.stu.some(s=>num((sh.sc[s.uid]||{})[k])!=null))cols.push(k);});
  if(!cols.length){toast('ยังไม่มีงานที่สั่ง (ยังไม่มีใครได้คะแนน)','wn');return;}const r=curRoom();
  doPrint(`<div class="doc"><h3>ตารางเช็คงานค้าง</h3><div class="ct">${subLine(sh,r)} · ✗ = ยังไม่ส่ง · △ = ได้ไม่เกิน ${fmt(P.miss)}%</div>
    <table style="font-size:10pt"><tr><th>ที่</th><th>เลขประจำตัว</th><th>ชื่อ-สกุล</th>${cols.map(k=>`<th>${esc(fieldLabel(sh,k))}<br>(${fmt(maxOf(sh,k))})</th>`).join('')}<th>ค้าง</th></tr>
    ${sh.stu.map((s,i)=>{const x=sh.sc[s.uid]||{};let n=0;
      const td=cols.map(k=>{const v=getScore(x,k),m=maxOf(sh,k);if(v==null){n++;return '<td><b>✗</b></td>';}if(m>0&&v/m*100<=P.miss){n++;return `<td>△ ${fmt(v)}</td>`;}return `<td>${fmt(v)}</td>`;}).join('');
      return `<tr><td>${i+1}</td><td>${esc(s.id)}</td><td style="text-align:left;white-space:nowrap">${esc(stuName(s))}</td>${td}<td><b>${n||''}</b></td></tr>`;}).join('')}</table>${pFoot()}</div>`,{land:true,margin:'8mm'});}
function fixDoc(sh,r,s){const H=toArr(sh.fix[s.uid]),c=calcStu(sh,s.uid),g0=(H[0]&&H[0].g0)||'-',c0=DB.cfg;
  const rows=H.flatMap((h,i)=>toArr(h.items).map(it=>`<tr><td>${i+1}</td><td>${esc(thD(h.date,true))}</td><td style="text-align:left">${esc(it.label)}</td><td>${esc(fmt(it.o))}</td><td><b>${esc(fmt(it.n))}</b></td><td>${esc(h.by||'')}</td></tr>`)).join('');
  return `<div class="doc"><h3>บันทึกการแก้ผลการเรียน</h3><div class="ct">${subLine(sh,r)}<br>${schP()}</div>
    <div class="flex"><span>ชื่อ <b>${esc(stuName(s))}</b></span><span>เลขประจำตัว ${s.id?esc(s.id):dots('s')}</span></div>
    <table><tr><th>ครั้งที่</th><th>วันที่ส่ง</th><th>รายการ</th><th>คะแนนเดิม</th><th>คะแนนใหม่</th><th>ผู้รับงาน</th></tr>${rows}</table>
    <div class="flex"><div class="big" style="flex:1">ผลการเรียนเดิม<b>${esc(g0)}</b></div><div class="big" style="flex:1">ผลการเรียนหลังแก้<b>${esc(c.grade||'-')}</b></div><div class="big" style="flex:1">คะแนนรวม<b>${c.total==null?'-':fmt(c.total)}</b></div></div>
    ${signBox([['ครูผู้สอน',teaOf(sh)],['หัวหน้างานวัดและประเมินผล',c0.cvMeas]])}
    <div class="sign"><div><span class="sq"></span> อนุมัติ &nbsp; <span class="sq"></span> ไม่อนุมัติ<br>ลงชื่อ ${dots('l')}<br>(${c0.cvDir?esc(c0.cvDir):dots('l')})<br>ผู้อำนวยการ${esc(schoolName())}</div></div>${pFoot()}</div>`;}
function printFixOne(){const sh=needSheet();if(!sh)return;const s=sh.stu.find(x=>x.uid===$('fxStu').value);if(!s){toast('เลือกนักเรียนก่อน','wn');return;}
  if(!toArr(sh.fix[s.uid]).length){toast('นักเรียนคนนี้ยังไม่มีประวัติซ่อม — บันทึกผลซ่อมก่อน','wn');return;}doPrint(fixDoc(sh,curRoom(),s));}
function printFixAll(){const sh=needSheet();if(!sh)return;const L=sh.stu.filter(s=>toArr(sh.fix[s.uid]).length);
  if(!L.length){toast('ยังไม่มีประวัติซ่อมในรายวิชานี้','wn');return;}doPrint(L.map(s=>fixDoc(sh,curRoom(),s)).join(''));}

/* ---------- 9) ลงทะเบียนแท็บ 🖼 + ผูกเหตุการณ์ ---------- */
TABS.p0=renderCover;
UIB2.push(()=>{
  Object.keys(CV_F).forEach(id=>{const e=document.getElementById(id);if(!e)return;
    e.addEventListener('change',()=>onCfgSet(e));
    /* ช่องข้อความในแท็บหน้าปก: ตัวอย่างอัปเดตระหว่างพิมพ์ */
    if(e.closest('#p0')&&e.tagName==='INPUT'&&e.type==='text')e.addEventListener('input',debounce(()=>onCfgSet(e),700));});
  window.addEventListener('resize',debounce(()=>{if(curTab()==='p0')coverFit();},200));
});


/* === SCRIPT PART 5 === */
/* =====================================================================
   ระบบตัดเกรดนักเรียน v1.0 — ส่วนที่ 4B-2/2
   📊 สรุปทุกวิชา · 📚 รายงานประจำตัว + ⚡ กรอกข้ามวิชา
   📈 เปรียบเทียบพัฒนาการ · 🎓 ปีการศึกษา/เก็บถาวร/เลื่อนชั้น · 🪪 ทะเบียนประวัติ
   ===================================================================== *//* ---------- 1) 📊 สรุป & รายงาน ---------- */
function renderSummary(){const r=curRoom(),B=$('boxes');$('sumTitle').textContent=r?'· ห้อง '+roomLabel(r):'';$('ckCover2').checked=!!DB.cfg.cover;
  if(!r||!r.sheets.length){B.innerHTML='<p class="hint" style="margin:0">ยังไม่มีรายวิชา — สร้างที่แท็บ ⚙️</p>';return;}
  B.innerHTML=r.sheets.map(sh=>{const D=dist(sh),rk=riskList(sh).length,mx=Math.max(1,...GRADES.map(g=>D.g[g]));
    return `<div class="box"><div class="ttl">${lockIcon(sh)} ${esc(sheetLabel(sh))}</div>
      <div class="hint" style="margin:0 0 6px">${esc(teaOf(sh)||'-')} · ${D.n} คน · เฉลี่ย ${D.avg==null?'-':fmt(D.avg)} · ต้องซ่อม ${rk} คน</div>
      <table>${GRADES.map(g=>`<tr><td style="width:44px" class="gd ${gCls(g)}">${g}</td><td style="text-align:left"><span class="mini" style="width:100%"><i style="width:${D.g[g]/mx*100}%;background:#3b82f6"></i></span></td><td style="width:40px">${D.g[g]}</td></tr>`).join('')}
      <tr><td>อื่น ๆ</td><td colspan="2" style="text-align:left">ร ${D.sp['ร']||0} · มส ${D.sp['มส']||0} · ยังไม่มีผล ${D.none}</td></tr></table>
      <div class="row" style="margin-top:8px"><button type="button" class="b2 nolk" onclick="selSheet('${sh.id}');goTab('p2')">✏️ เปิดรายวิชา</button>
      <button type="button" class="b1 nolk" onclick="selSheet('${sh.id}');printAnnounce()">🖨 ประกาศผล</button></div></div>`;}).join('');}
function printOverview(){if(!allSheets().length){toast('ยังไม่มีรายวิชา','wn');return;}const c=DB.cfg;
  const rows=allSheets().map(({room,sheet})=>{const D=dist(sheet);return `<tr><td>${esc(roomLabel(room))}</td><td>${esc(sheet.code)}</td><td style="text-align:left">${esc(sheet.name)}</td><td style="text-align:left">${esc(teaOf(sheet))}</td><td>${D.n}</td>
    ${GRADES.map(g=>`<td>${D.g[g]}</td>`).join('')}<td>${D.sp['ร']||0}</td><td>${D.sp['มส']||0}</td><td>${D.none}</td><td>${D.avg==null?'-':fmt(D.avg)}</td></tr>`;}).join('');
  doPrint(coverPre(curSheet(),curRoom())+`<div class="doc"><h3>สรุปผลการเรียนทุกรายวิชา</h3><div class="ct">${schP()}${c.ay.year?' · ปีการศึกษา '+esc(c.ay.year):''}</div>
    <table style="font-size:10.5pt"><tr><th>ห้อง</th><th>รหัส</th><th>รายวิชา</th><th>ครูผู้สอน</th><th>จำนวน</th>${GRADES.map(g=>`<th>${g}</th>`).join('')}<th>ร</th><th>มส</th><th>ยังไม่มีผล</th><th>เฉลี่ย</th></tr>${rows}</table>
    ${signBox([['หัวหน้างานวัดและประเมินผล',c.cvMeas],['หัวหน้าฝ่ายวิชาการ',c.cvAcad],['ผู้อำนวยการ',c.cvDir]])}${pFoot()}</div>`,{land:!c.cover,margin:'10mm'});}
function printRiskAll(){const T=allSheets().map(x=>({...x,L:riskList(x.sheet)})).filter(x=>x.L.length);
  if(!T.length){toast('🎉 ไม่มีนักเรียนที่ต้องซ่อมในทุกวิชา','ok');return;}
  doPrint(`<div class="doc"><h3>รายชื่อนักเรียนที่ต้องซ่อม / แก้ผลการเรียน (ทุกรายวิชา)</h3><div class="ct">${schP()}</div>
    ${T.map(({room,sheet,L})=>`<div class="plain"><b>${esc(roomLabel(room))} · ${esc(sheetLabel(sheet))}</b> (${L.length} คน) — ${esc(teaOf(sheet))}</div>
    <table><tr><th>ที่</th><th>เลขประจำตัว</th><th>ชื่อ-สกุล</th><th>ผล</th><th>สาเหตุ</th><th>งานที่ต้องส่ง/แก้</th></tr>${L.map((x,i)=>`<tr><td>${i+1}</td><td>${esc(x.s.id)}</td><td style="text-align:left">${esc(stuName(x.s))}</td><td>${esc(x.c.grade)}</td>
    <td style="text-align:left">${esc(x.tags.map(t=>t[0]).join(', '))}</td><td style="text-align:left">${esc(missPlain(sheet,x))}</td></tr>`).join('')}</table>`).join('')}${pFoot()}</div>`);}

/* ---------- 2) 📚 รายงานประจำตัว ---------- */
const RPSEL=new Set();
const rpRoomObj=()=>DB.rooms.find(r=>r.id===UIP().rpRoom)||curRoom();
function onRpRoom(){uiSet('rpRoom',$('rpRoom').value);RPSEL.clear();renderRp();}
function roomStu(r){const m=new Map();(r?r.sheets:[]).forEach(sh=>sh.stu.forEach(s=>{if(!m.has(s.uid))m.set(s.uid,s);}));return[...m.values()];}
function stuSummary(r,u){let cr=0,pts=0,risk=0;const rows=[];
  r.sheets.forEach(sh=>{if(!sh.stu.some(x=>x.uid===u))return;const c=calcStu(sh,u),cd=n0(sh.credit);rows.push({sh,c});
    if(GRADES.includes(c.grade)&&!c.sp){cr+=cd;pts+=cd*(+c.grade);}if(c.grade==='0'||['ร','มส','มผ'].includes(c.sp))risk++;});
  return{rows,n:rows.length,cr:r2(cr),gpa:cr?r2(pts/cr):null,risk};}
function overallLv(r,k,u){const L=r.sheets.filter(sh=>sh.stu.some(x=>x.uid===u)).map(sh=>assessCalc(sh,k,u).lv).filter(v=>v!=null);
  return L.length?Math.floor(L.reduce((a,b)=>a+b,0)/L.length):null;}
function overallAc(r,u){const L=r.sheets.filter(sh=>sh.stu.some(x=>x.uid===u)).map(sh=>acCalc(sh,u).pass).filter(v=>v!=null);
  return L.length?(L.every(v=>v===1)?1:0):null;}
function rpInfoUpd(){const r=rpRoomObj(),S=r?roomStu(r):[];$('rpInfo').textContent=`· ${S.length} คน · เลือก ${S.filter(s=>RPSEL.has(s.uid)).length} คน`;}
function renderRp(){const r=rpRoomObj();
  $('rpRoom').innerHTML=DB.rooms.map(x=>`<option value="${x.id}"${r&&x.id===r.id?' selected':''}>${esc(roomLabel(x))}</option>`).join('')||'<option value="">— ยังไม่มีห้อง —</option>';
  renderCfgInputs();renderQuick();renderRpTable();}
function renderRpTable(){const r=rpRoomObj();if(!r){$('rpHead').innerHTML='';$('rpBody').innerHTML=emptyRow(1,'ยังไม่มีห้องเรียน');rpInfoUpd();return;}
  const S=roomStu(r),lv=v=>v==null?'':LV_TXT[v];
  $('rpHead').innerHTML='<tr><th class="ckc">☑</th><th>ที่</th><th class="cid">เลขประจำตัว</th><th class="cnm">ชื่อ-สกุล</th><th>จำนวนวิชา</th><th>หน่วยกิตที่ได้</th><th>เกรดเฉลี่ย</th><th>อ่านคิดเขียน</th><th>คุณลักษณะ</th><th>กิจกรรม</th><th>ต้องแก้</th></tr>';
  $('rpBody').innerHTML=S.length?S.map((s,i)=>{const m=stuSummary(r,s.uid),rd=overallLv(r,'rd',s.uid),ch=overallLv(r,'ch',s.uid),ac=overallAc(r,s.uid);
    return `<tr><td class="ckc"><input type="checkbox" class="bigck nolk" data-rp="${s.uid}"${RPSEL.has(s.uid)?' checked':''} aria-label="เลือก"></td><td>${i+1}</td><td>${esc(s.id)}</td><td class="cnm">${esc(stuName(s))}</td>
      <td>${m.n}</td><td>${fmt(m.cr)}</td><td class="gd">${m.gpa==null?'-':m.gpa.toFixed(2)}</td><td class="${rd==null?'':'lv'+rd}">${lv(rd)}</td><td class="${ch==null?'':'lv'+ch}">${lv(ch)}</td>
      <td class="${ac==null?'':ac?'pass1':'pass0'}">${ac==null?'':ac?'ผ่าน':'ไม่ผ่าน'}</td><td${m.risk?' class="warn"':''}>${m.risk||''}</td></tr>`;}).join('')
    :emptyRow(11,'ยังไม่มีรายชื่อนักเรียน');rpInfoUpd();}
function rpSel(v){const r=rpRoomObj();if(!r)return;roomStu(r).forEach(s=>v?RPSEL.add(s.uid):RPSEL.delete(s.uid));renderRpTable();}
function rpRanks(r,S){const g=S.map(s=>({u:s.uid,g:stuSummary(r,s.uid).gpa||0})).sort((a,b)=>b.g-a.g),M=new Map();let pv=null,pr=0;
  g.forEach((x,k)=>{if(x.g!==pv){pr=k+1;pv=x.g;}M.set(x.u,pr);});return M;}
function rpDoc(r,s,no,rank,total){const c=DB.cfg,rp=c.rp,m=stuSummary(r,s.uid),first=m.rows[0]&&m.rows[0].sh,
  yr=(first&&first.year)||c.ay.year||'',anyY=m.rows.some(x=>x.sh.yearMode),tm=!anyY&&first&&first.term&&first.term!=='0'?first.term:'';
  const lvT=v=>v==null?'-':rp.word!==false?LV_TXT[v]:String(v),rd=overallLv(r,'rd',s.uid),ch=overallLv(r,'ch',s.uid),ac=overallAc(r,s.uid);
  let bc=0,bg=0,ec=0,eg=0;
  const rows=m.rows.map(({sh,c:x})=>{const cd=n0(sh.credit),basic=sh.type!=='เพิ่มเติม',earned=GRADES.includes(x.grade)&&+x.grade>0;
    if(basic){bc+=cd;if(earned)bg+=cd;}else{ec+=cd;if(earned)eg+=cd;}
    const fx=toArr(sh.fix[s.uid]).length?(x.grade||''):'',cl=assessCalc(sh,'ch',s.uid).lv,rl=assessCalc(sh,'rd',s.uid).lv;
    return `<tr><td align="center">${esc(sh.code)}</td><td>${esc(sh.name)}</td><td align="center">${esc(sh.type||'พื้นฐาน')}</td><td align="center">${fmt(sh.credit)}</td>
      <td align="center">${x.total==null?'':fmt(x.total)}</td><td align="center"><b>${esc(x.grade||'')}</b></td><td align="center">${esc(fx)}</td>
      <td align="center">${lvT(cl)}</td><td align="center">${lvT(rl)}</td><td></td></tr>`;}).join('')
    ||'<tr><td colspan="10" align="center">— ยังไม่มีข้อมูลรายวิชา —</td></tr>';
  const sch=schoolName()?esc(schoolName()):'โรงเรียน ..............................';
  const head=`<div class="tagbar"><span>${esc(rp.tag||'')}</span><span>${esc(rp.tagR||'')}</span></div>
    <div class="hd">${rp.logo!==false&&c.logo?`<img src="${c.logo}" alt="">`:''}<div class="t1">${esc(rp.title||'แบบรายงานประจำตัวนักเรียน')}</div>
    <div>${sch}${c.amphoe?` &nbsp; อำเภอ ${esc(c.amphoe)}`:''}${c.province?` &nbsp; จังหวัด ${esc(c.province)}`:''}${c.office?' · '+esc(c.office):''}</div>
    <div>ชั้น ${esc(roomLabel(r))} &nbsp; ปีการศึกษา ${yr?esc(yr):'..........'}${tm?` &nbsp; ภาคเรียนที่ ${esc(tm)}`:''}</div></div>`;
  const info=`<div class="info"><div>ชื่อ ${esc(stuName(s))}</div><div>เลขประจำตัว ${s.id?esc(s.id):'..........'}</div><div>ห้อง ${esc(roomLabel(r))}</div>${rp.no!==false?`<div>เลขที่ ${no+1}</div>`:''}</div>`;
  const sum=`<table style="margin:0"><tr><th rowspan="2">สรุปผลการประเมิน</th><th colspan="2">ผลการเรียน</th></tr>
    <tr><th style="width:20mm">ที่เรียน</th><th style="width:20mm">ที่ได้</th></tr>
    <tr><td>จำนวนหน่วยกิต/น้ำหนักวิชาพื้นฐาน</td><td align="center">${fmt(bc)}</td><td align="center">${fmt(bg)}</td></tr>
    <tr><td>จำนวนหน่วยกิต/น้ำหนักวิชาเพิ่มเติม</td><td align="center">${fmt(ec)}</td><td align="center">${fmt(eg)}</td></tr>
    <tr><td>รวมจำนวนหน่วยกิต/น้ำหนัก</td><td align="center">${fmt(bc+ec)}</td><td align="center">${fmt(bg+eg)}</td></tr>
    <tr><td>ระดับผลการเรียนเฉลี่ย (GPA)</td><td colspan="2" align="center"><b>${m.gpa==null?'-':m.gpa.toFixed(2)}</b></td></tr>
    <tr><td>ลำดับที่ในห้องเรียน/ในชั้นเรียน</td><td colspan="2" align="center">${rank} / ${total}</td></tr>
    <tr><td>ผลการประเมินคุณลักษณะอันพึงประสงค์</td><td colspan="2" align="center"><b>${lvT(ch)}</b></td></tr>
    <tr><td>ผลการประเมินการอ่าน คิดวิเคราะห์ และเขียน</td><td colspan="2" align="center"><b>${lvT(rd)}</b></td></tr>
    <tr><td>ผลการประเมินกิจกรรมพัฒนาผู้เรียน</td><td colspan="2" align="center"><b>${ac==null?'-':ac?'ผ่าน':'ไม่ผ่าน'}</b></td></tr></table>`;
  const sg=(t,n)=>`<div>ลงชื่อ ....................................<br>${n?`(${esc(n)})<br>`:''}${t}</div>`;
  return `<div class="doc rp">${head}${info}
    <table><tr><th rowspan="2">รหัสวิชา</th><th rowspan="2">รายวิชา</th><th rowspan="2">ประเภท</th><th rowspan="2">หน่วยกิต</th><th colspan="3">การประเมินผลสัมฤทธิ์</th><th rowspan="2">คุณ<br>ลักษณะ</th><th rowspan="2">อ่านคิด<br>วิเคราะห์เขียน</th><th rowspan="2">หมายเหตุ</th></tr>
    <tr><th>คะแนน</th><th>ผลการเรียน</th><th>แก้ตัว</th></tr>${rows}</table>
    <div class="btm"><div class="lf">${sum}</div><div class="rt">${sg('ครูที่ปรึกษา',c.cvAdv1)}${sg('ผู้บริหารสถานศึกษา',c.cvDir)}${sg('ผู้ปกครอง','')}</div></div>
    <div class="foot"><div>${sch}</div><div>วันที่ : ${thD(todayISO(),true)}</div></div></div>`;}
function printReport(mode){const r=rpRoomObj();if(!r){toast('ยังไม่มีห้องเรียน','wn');return;}const S=roomStu(r),L=mode==='sel'?S.filter(s=>RPSEL.has(s.uid)):S;
  if(!L.length){toast(mode==='sel'?'ยังไม่ได้เลือกนักเรียน (ติ๊ก ☑)':'ยังไม่มีรายชื่อนักเรียน','wn');return;}
  const RK=rpRanks(r,S);doPrint(L.map(s=>rpDoc(r,s,S.indexOf(s),RK.get(s.uid),S.length)).join(''));}
function rpRows(r){const S=roomStu(r),SH=r.sheets;
  return[['ที่','เลขประจำตัว','ชื่อ-สกุล',...SH.map(s=>s.code||s.name),'หน่วยกิตที่ได้','เกรดเฉลี่ย','อ่านคิดเขียน','คุณลักษณะ','กิจกรรม']]
  .concat(S.map((s,i)=>{const m=stuSummary(r,s.uid),rd=overallLv(r,'rd',s.uid),ch=overallLv(r,'ch',s.uid),ac=overallAc(r,s.uid);
    return[i+1,s.id,stuName(s),...SH.map(sh=>sh.stu.some(x=>x.uid===s.uid)?(calcStu(sh,s.uid).grade||''):'-'),m.cr,m.gpa??'',rd??'',ch??'',ac==null?'':ac?'ผ่าน':'ไม่ผ่าน'];}));}
function printRpSummary(){const r=rpRoomObj();if(!r||!roomStu(r).length){toast('ยังไม่มีรายชื่อนักเรียน','wn');return;}const R=rpRows(r);
  doPrint(`<div class="doc"><h3>ตารางสรุปผลการเรียน ห้อง ${esc(roomLabel(r))}</h3><div class="ct">${schP()}${DB.cfg.ay.year?' · ปีการศึกษา '+esc(DB.cfg.ay.year):''}</div>
    <table style="font-size:10pt"><tr>${R[0].map(h=>`<th>${esc(h)}</th>`).join('')}</tr>${R.slice(1).map(x=>`<tr>${x.map((v,j)=>`<td${j===2?' style="text-align:left;white-space:nowrap"':''}>${esc(v)}</td>`).join('')}</tr>`).join('')}</table>
    ${signBox([['ครูประจำชั้น',DB.cfg.cvAdv1],['หัวหน้าฝ่ายวิชาการ',DB.cfg.cvAcad]])}${pFoot()}</div>`,{land:true,margin:'8mm'});}
function exportRp(){const r=rpRoomObj();if(!r){toast('ยังไม่มีห้องเรียน','wn');return;}exportXlsx('สรุปผลการเรียน_'+roomLabel(r),[{name:'สรุป '+roomLabel(r),rows:rpRows(r)}]);}

/* ---------- 3) ⚡ กรอกข้ามวิชา ---------- */
const QINFO={total:'กรอกคะแนนรวม 0–100 → ระบบตัดเกรดให้ · ใช้เมื่อวิชานั้นยังไม่มีคะแนนรายช่อง',grade:'เลือกระดับผลการเรียนโดยตรง (ใช้เมื่อไม่มีคะแนนรายช่องและคะแนนรวม)',
  ch:'ระดับคุณลักษณะอันพึงประสงค์ 0–3 (ใช้เมื่อยังไม่มีคะแนนรายหัวข้อ)',rd:'ระดับการอ่าน คิดวิเคราะห์ และเขียน 0–3 (ใช้เมื่อยังไม่มีคะแนนรายหัวข้อ)',
  ac:'ผลกิจกรรมพัฒนาผู้เรียน ผ่าน / ไม่ผ่าน',note:'ผลพิเศษ ร / มส / มก / ผ / มผ'};
const qCan=(sh,m)=>m==='total'||m==='grade'?canEditSheet(sh):edAny(sh);
function qToggle(id){const h=new Set(toArr(UIP().qHide));h.has(id)?h.delete(id):h.add(id);uiSet('qHide',[...h]);renderQuick();}
function qCell(sh,s,mode){const u=s.uid;if(!sh.stu.some(x=>x.uid===u))return '<td style="color:#cbd5e1">—</td>';const r=sh.sc[u]||{},det=hasAny(r),e=qCan(sh,mode);
  const A2=` data-qs="${sh.id}" data-u="${u}" data-qm="${mode}"${e?'':' disabled style="background:#f1f5f9"'}`;
  const opt=(L,v)=>L.map(([k,t])=>`<option value="${esc(k)}"${String(k)===String(v??'')?' selected':''}>${esc(t)}</option>`).join('');
  if(mode==='total'){if(det){const c=calcStu(sh,u);return `<td class="calc" title="มีคะแนนรายช่องแล้ว">${c.total==null?'':fmt(c.total)}</td>`;}
    return `<td><input class="w nolk" inputmode="decimal" data-max="100"${A2} value="${fmt(num(r.qt))}"></td>`;}
  if(mode==='grade'){if(det||num(r.qt)!=null){const c=calcStu(sh,u);return `<td class="gd ${gCls(c.grade)}" title="คิดจากคะแนน">${esc(c.grade)}</td>`;}
    return `<td><select class="nolk"${A2}>${opt([['',''],...GRADES.map(g=>[g,g])],r.qg)}</select></td>`;}
  if(mode==='ch'||mode==='rd'){const X=sh[mode];if(toArr(X.sc[u]).some(v=>num(v)!=null)){const a=assessCalc(sh,mode,u);return `<td class="${a.lv==null?'':'lv'+a.lv}" title="มีคะแนนรายหัวข้อแล้ว">${a.lv==null?'':a.lv}</td>`;}
    return `<td><select class="nolk"${A2}>${opt([['',''],[3,'3'],[2,'2'],[1,'1'],[0,'0']],X.q[u])}</select></td>`;}
  if(mode==='ac'){const m=sh.ac.man[u];return `<td><select class="nolk"${A2}>${opt([['','อัตโนมัติ'],[1,'ผ่าน'],[0,'ไม่ผ่าน']],m==null?'':m)}</select></td>`;}
  return `<td><select class="nolk"${A2}>${opt([['',''],...SPECIALS.map(x=>[x,x])],r.sp)}</select></td>`;}
function renderQuick(){const r=rpRoomObj(),mode=$('qMode').value,H=$('qHead'),B=$('qBody');$('qHeadInfo').textContent=QINFO[mode]||'';
  if(!r||!r.sheets.length){$('qChips').innerHTML='';H.innerHTML='';B.innerHTML=emptyRow(1,'ยังไม่มีรายวิชา');$('qInfo').textContent='';return;}
  const hide=new Set(toArr(UIP().qHide));
  $('qChips').innerHTML=r.sheets.map(sh=>`<button type="button" class="qchip nolk${hide.has(sh.id)?'':' on'}" onclick="qToggle('${sh.id}')">${lockIcon(sh)} ${esc(sh.code||'—')} <small>${esc(sh.name)}</small></button>`).join('');
  const V=r.sheets.filter(sh=>!hide.has(sh.id)),S=roomStu(r);
  H.innerHTML=`<tr><th>ที่</th><th class="cid">เลขประจำตัว</th><th class="cnm">ชื่อ-สกุล</th>${V.map(sh=>`<th title="${esc(sh.name)}">${lockIcon(sh)} ${esc(sh.code||'—')}<br><small>${esc(sh.name)}</small></th>`).join('')}</tr>`;
  B.innerHTML=S.length?S.map((s,i)=>`<tr><td>${i+1}</td><td>${esc(s.id)}</td><td class="cnm">${esc(stuName(s))}</td>${V.map(sh=>qCell(sh,s,mode)).join('')}</tr>`).join('')
    :emptyRow(3+V.length,'ยังไม่มีรายชื่อนักเรียน');
  $('qInfo').textContent=`${S.length} คน · ${V.length}/${r.sheets.length} วิชา`;}
function qApply(sh,u,mode,raw){const R=()=>sh.sc[u]||(sh.sc[u]={});
  if(mode==='total'){let v=raw===''?null:num(thDigits(raw));if(raw!==''&&v==null)throw new Error('กรอกได้เฉพาะตัวเลข');if(v!=null)v=r2(clamp(v,0,100));
    const x=R(),o=num(x.qt);if(o===v)return null;if(v==null)delete x.qt;else{x.qt=v;delete x.qg;}return{o,n:v,f:'คะแนนรวม (กรอกข้ามวิชา)',t:'score'};}
  if(mode==='grade'){const x=R(),o=x.qg||'';if(o===raw)return null;if(raw)x.qg=raw;else delete x.qg;return{o,n:raw,f:'ระดับผลการเรียน (กรอกข้ามวิชา)',t:'score'};}
  if(mode==='ch'||mode==='rd'){const X=sh[mode],o=X.q[u]??'',v=raw===''?'':+raw;if(String(o)===String(v))return null;
    if(v==='')delete X.q[u];else X.q[u]=v;return{o,n:v,f:KIND_TXT[mode]+' (ระดับ)',t:'assess'};}
  if(mode==='ac'){const o=sh.ac.man[u]??'',v=raw===''?'':+raw,T=x=>x===''?'อัตโนมัติ':x?'ผ่าน':'ไม่ผ่าน';if(String(o)===String(v))return null;
    if(v==='')delete sh.ac.man[u];else sh.ac.man[u]=v;return{o:T(o),n:T(v),f:'กิจกรรมพัฒนาผู้เรียน (กรอกข้ามวิชา)',t:'assess'};}
  const x=R(),o=x.sp||'';if(o===raw)return null;if(raw)x.sp=raw;else delete x.sp;return{o,n:raw,f:'ผลพิเศษ (กรอกข้ามวิชา)',t:'special'};}
const rpTableSoon=debounce(()=>{if(curTab()==='p7')renderRpTable();},400);
function onQuickChange(e){const el=e.target,f=el.dataset.qs&&findSheet(el.dataset.qs);if(!f)return;
  const sh=f.sheet,u=el.dataset.u,mode=el.dataset.qm,s=sh.stu.find(x=>x.uid===u);if(!s)return;
  if(!qCan(sh,mode)){toast(lockMsg(sh),'er');renderQuick();return;}const raw=el.value.trim();
  if(mode==='total'&&raw!==''){const v=num(thDigits(raw));
    if(v==null){overFx(el);toast('กรอกได้เฉพาะตัวเลข','er');el.value=fmt(num((sh.sc[u]||{}).qt));return;}
    if(v<0||v>100){overFx(el);toast('คะแนนรวมต้องอยู่ระหว่าง 0–100 — ปรับให้แล้ว','wn');}}
  snap('กรอกข้ามวิชา · '+stuName(s));let res;
  try{res=qApply(sh,u,mode,raw);}catch(x){UNDO.u.pop();uxUpdate();toast(x.message,'er');renderQuick();return;}
  if(sh.sc[u]&&!Object.keys(sh.sc[u]).length)delete sh.sc[u];
  if(!res){UNDO.u.pop();uxUpdate();return;}
  auditCell(sh,s,res.f,res.o??'',res.n??'','quick',res.t);save();
  if(mode==='total'){const v=num((sh.sc[u]||{}).qt);el.value=v==null?'':fmt(v);}flash(el);softNav();rpTableSoon();}
function qFillCol(){const v0=$('qFill').value.trim(),mode=$('qMode').value;if(!v0){toast('ใส่ค่าที่จะเติมก่อน เช่น 3 หรือ ผ่าน','wn');$('qFill').focus();return;}
  const raw=mode==='ac'?({'ผ่าน':'1','ไม่ผ่าน':'0'}[v0]??v0):thDigits(v0);
  const OK={total:v=>{const n=num(v);return n!=null&&n>=0&&n<=100;},grade:v=>GRADES.includes(v),ch:v=>/^[0-3]$/.test(v),rd:v=>/^[0-3]$/.test(v),ac:v=>v==='1'||v==='0',note:v=>SPECIALS.includes(v)};
  if(!OK[mode](raw)){toast('ค่านี้ใช้กับโหมดที่เลือกไม่ได้ — '+QINFO[mode],'er',5000);return;}
  const els=$('#qBody [data-qs]').filter(el=>!el.disabled&&el.value==='');if(!els.length){toast('ไม่มีช่องว่างที่กรอกได้','wn');return;}
  mConfirm('⬇️ เติมทั้งคอลัมน์',`เติม “<b>${esc(v0)}</b>” ลงช่องว่าง <b>${els.length} ช่อง</b> (เฉพาะวิชาที่แสดงและแก้ได้)<br><small>ย้อนได้ด้วย Ctrl+Z</small>`,'เติมค่า',()=>{let n=0;
    edit('เติมค่าข้ามวิชา',()=>{els.forEach(el=>{const f=findSheet(el.dataset.qs);if(!f)return;const sh=f.sheet,u=el.dataset.u,s=sh.stu.find(x=>x.uid===u);if(!s)return;
      const res=qApply(sh,u,mode,raw);if(sh.sc[u]&&!Object.keys(sh.sc[u]).length)delete sh.sc[u];if(res){n++;auditCell(sh,s,res.f,res.o??'',res.n??'','quick',res.t);}});},{noGuard:true});
    toast(`⬇️ เติมแล้ว ${n} ช่อง`,'ok');});}
function qSaveAll(){saveNow();if(isCloud())pushChanged();toast('💾 บันทึกแล้ว — ทุกช่องบันทึกทันทีที่กรอก','ok');}

/* ---------- 4) 📈 เปรียบเทียบพัฒนาการ ---------- */
const termHas=(r,t)=>t===1?(toArr(r.t).some(v=>num(v)!=null)||num(r.mid)!=null||num(r.fin)!=null)
  :(toArr(r.t2).some(v=>num(v)!=null)||num(r.mid2)!=null||num(r.fin2)!=null);
function cmpData(){const scope=$('cmScope').value,thr=num(thDigits($('cmDrop').value))??2,r=curRoom(),sh=curSheet();
  const Y=scope==='room'?(r?r.sheets.filter(s=>s.yearMode):[]):(sh&&sh.yearMode?[sh]:[]),S=scope==='room'?roomStu(r):(sh?sh.stu:[]),out=[];
  S.forEach(s=>{let a=0,b=0,k=0;Y.forEach(x=>{const rr=x.sc[s.uid];if(!rr||!termHas(rr,1)||!termHas(rr,2))return;const c=calcStu(x,s.uid);a+=c.a.tot;b+=c.b.tot;k++;});
    if(!k)return;const t1=r2(a/k),t2=r2(b/k),d=r2(t2-t1);out.push({s,t1,t2,d,tr:d>thr?'up':d<-thr?'dn':'eq'});});
  return{Y,out,thr,scope};}
const cmDl=x=>`<span class="delta ${x.tr}">${x.d>0?'▲ +':x.d<0?'▼ ':'● '}${fmt(x.d)}</span>`;
function renderCompare(){const{Y,out,thr,scope}=cmpData();$('cmWarn').style.display=Y.length?'none':'';const f=$('cmFilter').value,so=$('cmSort').value;
  const K={delta:(a,b)=>a.d-b.d,deltaD:(a,b)=>b.d-a.d,t1:(a,b)=>b.t1-a.t1,t2:(a,b)=>b.t2-a.t2,
    name:(a,b)=>String(a.s.name).localeCompare(b.s.name,'th'),id:(a,b)=>String(a.s.id).localeCompare(String(b.s.id),'th',{numeric:true})};
  const L=out.filter(x=>!f||x.tr===f).sort(K[so]||K.delta),n=t=>out.filter(x=>x.tr===t).length;
  $('cmUpTxt').textContent=`▲ ดีขึ้น ${n('up')} คน`;$('cmEqTxt').textContent=`● คงที่ ${n('eq')} คน`;$('cmDnTxt').textContent=`▼ ลดลง ${n('dn')} คน`;$('cmDown').textContent=`${n('dn')} คนคะแนนตก`;
  $('cmInfo').textContent=Y.length?`${scope==='room'?'เฉลี่ย '+Y.length+' วิชารายปี':sheetLabel(Y[0])} · นับเฉพาะคนที่มีคะแนนทั้ง 2 ภาค (${out.length} คน) · เกณฑ์ ± ${fmt(thr)}`:'';
  $('cmHead').innerHTML='<tr><th>ที่</th><th class="cid">เลขประจำตัว</th><th class="cnm">ชื่อ-สกุล</th><th>ภาค 1 (/50)</th><th>ภาค 2 (/50)</th><th>ผลต่าง</th><th>แนวโน้ม</th><th>ภาค 2</th></tr>';
  $('cmBody').innerHTML=L.length?L.map((x,i)=>`<tr><td>${i+1}</td><td>${esc(x.s.id)}</td><td class="cnm">${esc(stuName(x.s))}</td><td class="t1c">${fmt(x.t1)}</td><td class="t2c">${fmt(x.t2)}</td>
    <td>${x.d>0?'+':''}${fmt(x.d)}</td><td>${cmDl(x)}</td><td><span class="mini"><i style="width:${clamp(x.t2/50*100,0,100)}%;background:${x.tr==='dn'?'#ef4444':x.tr==='up'?'#10b981':'#94a3b8'}"></i></span></td></tr>`).join('')
    :emptyRow(8,Y.length?'ไม่มีนักเรียนตามเงื่อนไข (ต้องมีคะแนนทั้ง 2 ภาค)':'ยังไม่มีรายวิชาโหมดรายปี');
  const bar=(lb,cls,v)=>`<div class="brow"><span class="bl">${lb}</span><span class="btrack"><i class="${cls}" style="width:${clamp(v/50*100,0,100)}%"></i></span><span class="bv">${fmt(v)}</span></div>`;
  $('cmCards').innerHTML=$('cmCard').checked?L.map(x=>`<div class="cmpcard ${x.tr}"><div class="nm"><span>${esc(stuName(x.s))}</span>${cmDl(x)}</div>${bar('ภาค 1','i1',x.t1)}${bar('ภาค 2','i2',x.t2)}</div>`).join(''):'';}
function printCompare(){const{Y,out}=cmpData();if(!out.length){toast('ไม่มีข้อมูลเปรียบเทียบ','wn');return;}const L=[...out].sort((a,b)=>a.d-b.d);
  doPrint(`<div class="doc"><h3>รายงานเปรียบเทียบพัฒนาการ ภาคเรียนที่ 1 – 2</h3><div class="ct">ห้อง ${esc(roomLabel(curRoom()))} · ${Y.length===1?esc(sheetLabel(Y[0])):'เฉลี่ย '+Y.length+' วิชารายปี'}</div>
    <table><tr><th>ที่</th><th>เลขประจำตัว</th><th>ชื่อ-สกุล</th><th>ภาค 1</th><th>ภาค 2</th><th>ผลต่าง</th><th>แนวโน้ม</th></tr>${L.map((x,i)=>`<tr><td>${i+1}</td><td>${esc(x.s.id)}</td><td style="text-align:left">${esc(stuName(x.s))}</td>
    <td>${fmt(x.t1)}</td><td>${fmt(x.t2)}</td><td>${x.d>0?'+':''}${fmt(x.d)}</td><td>${{up:'ดีขึ้น',dn:'ลดลง',eq:'คงที่'}[x.tr]}</td></tr>`).join('')}</table>${pFoot()}</div>`);}
function exportCompare(){const{out}=cmpData();if(!out.length){toast('ไม่มีข้อมูลเปรียบเทียบ','wn');return;}
  exportXlsx('พัฒนาการ_'+roomLabel(curRoom()),[{name:'เปรียบเทียบ',rows:[['ที่','เลขประจำตัว','ชื่อ-สกุล','ภาค 1','ภาค 2','ผลต่าง','แนวโน้ม']]
    .concat(out.map((x,i)=>[i+1,x.s.id,stuName(x.s),x.t1,x.t2,x.d,{up:'ดีขึ้น',dn:'ลดลง',eq:'คงที่'}[x.tr]]))}]);}

/* ---------- 5) 🎓 ปีการศึกษา · เก็บถาวร · เลื่อนชั้น ---------- */
function renderYear(){const ay=DB.cfg.ay||{},a=document.activeElement;
  [['ayYear','year'],['ayTerm','term'],['ayOpen','open'],['ayClose','close'],['ayAnn','ann']].forEach(([i,k])=>{if($(i)!==a)$(i).value=ay[k]||(k==='term'?'1':'');});
  $('ayInfo').textContent=ay.year?`ปีการศึกษา ${ay.year} · ${ay.term==='0'?'ตลอดปี':'ภาคเรียนที่ '+(ay.term||1)}${ay.ann?' · ประกาศผล '+thD(ay.ann,true):''}`:'ยังไม่ได้ตั้งปีการศึกษา';
  renderProfile();}
function applyAY(){if(!cfgOk()){cfgDeny();return;}const y=thDigits($('ayYear').value.trim());
  if(y&&!/^25\d\d$/.test(y)){toast('ปีการศึกษาต้องเป็น พ.ศ. 4 หลัก เช่น 2569','er');return;}
  const ay={year:y,term:$('ayTerm').value,open:$('ayOpen').value,close:$('ayClose').value,ann:$('ayAnn').value},T=allSheets().map(x=>x.sheet),ok=T.filter(s=>canEditSheet(s)),skip=T.length-ok.length;
  if(edit('ตั้งปีการศึกษา',()=>{DB.cfg.ay=ay;ok.forEach(s=>{s.year=y;if(ay.term!=='0'&&!s.yearMode)s.term=ay.term;});
    A({type:'data',src:'manual',field:'ปีการศึกษา/ภาคเรียน',n:`${y||'-'} · ${ay.term==='0'?'ตลอดปี':'ภาค '+ay.term} · ${ok.length} วิชา`});},{noGuard:true}))
    toast(`📌 ใช้กับ ${ok.length} วิชาแล้ว${skip?` · ข้าม ${skip} วิชา (ล็อก/ไม่มีสิทธิ์)`:''}`,'ok',4500);}
function archiveYear(){if(!can('promote')){toast('ใช้ได้เฉพาะวิชาการ/ผู้ดูแลระบบ','er');return;}
  if(typeof saveJSON!=='function'){toast('ยังไม่ได้ต่อส่วน 4B-2/3 (ระบบบันทึกไฟล์)','er',5000);return;}
  const y=DB.cfg.ay.year||'ไม่ระบุปี';saveJSON('all','เก็บถาวร_ปีการศึกษา_'+y+'_'+todayISO());histAdd('เก็บถาวรปีการศึกษา '+y,'auto');
  A({type:'data',src:'manual',field:'เก็บถาวรปีการศึกษา '+y});toast('📦 ดาวน์โหลดไฟล์เก็บถาวรและบันทึกเวอร์ชันแล้ว — เก็บไฟล์ไว้ในที่ปลอดภัย','ok',5000);}
function promoteCode(code,lv){const m=/^([ก-ฮ])(\d)(\d)(\d)(\d\d)$/.exec(code||'');if(!m)return code;const n=+lv.slice(2),p=lv.startsWith('ป');
  return m[1]+(p?1:n<=3?2:3)+(p||n<=3?n:n-3)+m[4]+m[5];}
function promoteYear(){if(!can('promote')){toast('เลื่อนชั้นได้เฉพาะวิชาการ/ผู้ดูแลระบบ','er');return;}if(!DB.rooms.length){toast('ยังไม่มีห้องเรียน','wn');return;}
  if(typeof saveJSON!=='function'){toast('ยังไม่ได้ต่อส่วน 4B-2/3 (ระบบบันทึกไฟล์สำรอง)','er',5000);return;}
  const y0=num(DB.cfg.ay.year),hasM=DB.rooms.some(r=>r.lv.startsWith('ม'));
  mOpen('⏫ เลื่อนชั้นขึ้นปีการศึกษาใหม่',`<div class="alert" style="margin-top:0">ทุกห้องเลื่อนขึ้น 1 ระดับ · ปรับรหัสวิชาตามชั้นใหม่ · <b>ล้างคะแนน เวลาเรียน ผลประเมิน ประวัติซ่อม และสถานะล็อก</b> · คงรายชื่อ หัวข้อคะแนน และทะเบียนประวัติ · ระบบดาวน์โหลดไฟล์สำรองและบันทึกเวอร์ชันให้ก่อน</div>
    <div class="mFg"><label>ปีการศึกษาใหม่</label><input class="mIn" id="pmY" value="${y0?y0+1:''}" placeholder="2570"></div>
    <label class="ckb" style="display:flex"><input type="checkbox" id="pmP6"${hasM?'':' checked'}> ห้อง ป.6 จบการศึกษา (นำออกจากระบบ)</label>
    <label class="ckb" style="display:flex;margin-top:6px"><input type="checkbox" id="pmM3"> ห้อง ม.3 จบการศึกษา (นำออกจากระบบ)</label>
    <p class="hint">ห้อง ม.6 จบการศึกษาเสมอ · ย้อนได้ด้วย Ctrl+Z หรือแท็บ 🕘</p>
    <div class="mFg"><label>พิมพ์คำว่า <b style="color:var(--rd)">เลื่อนชั้น</b> เพื่อยืนยัน</label><input class="mIn" id="pmW" autocomplete="off"></div>`,
    [{t:'ยกเลิก'},{t:'⏫ เลื่อนชั้น',cls:'dan',fn:()=>{if($('pmW').value.trim()!=='เลื่อนชั้น'){toast('กรุณาพิมพ์ “เลื่อนชั้น”','er');return false;}
      const ny=thDigits($('pmY').value.trim());if(ny&&!/^25\d\d$/.test(ny)){toast('ปีการศึกษาไม่ถูกต้อง','er');return false;}
      doPromote(ny,$('pmP6').checked,$('pmM3').checked);}}]);}
function doPromote(ny,gP6,gM3){saveJSON('all','สำรองก่อนเลื่อนชั้น_'+todayISO());histAdd('ก่อนเลื่อนชั้น','auto');const grad=[];
  if(edit('เลื่อนชั้น',()=>{DB.rooms=DB.rooms.filter(r=>{const g=r.lv==='ม.6'||(gP6&&r.lv==='ป.6')||(gM3&&r.lv==='ม.3');if(g)grad.push(roomLabel(r));return !g;});
    DB.rooms.forEach(r=>{r.lv=LEVELS[Math.min(LEVELS.indexOf(r.lv)+1,LEVELS.length-1)];
      r.sheets.forEach(s=>{s.code=promoteCode(s.code,r.lv);s.sc={};s.fix={};s.att.ses=[];s.att.rec={};['rd','ch'].forEach(k=>{s[k].sc={};s[k].q={};});
        s.ac.sc={};s.ac.man={};s.lock=null;s.year=ny;s.term='1';});});
    DB.locks.system=null;DB.lockReq=[];DB.cfg.ay={...DB.cfg.ay,year:ny,term:'1',open:'',close:'',ann:''};sortRooms();DB.cur={room:null,sheet:null};fixCur();
    A({type:'data',src:'wipe',field:'เลื่อนชั้นขึ้นปีการศึกษาใหม่',n:`${ny||'-'} · จบการศึกษา: ${grad.join(', ')||'-'}`});},{noGuard:true}))
    toast(`⏫ เลื่อนชั้นแล้ว${grad.length?` · จบการศึกษา ${grad.length} ห้อง`:''}`,'ok',5000);}

/* ---------- 6) 🪪 ทะเบียนประวัติ ---------- */
const PF_F=[{k:'cid',l:'เลขบัตรประชาชน',w:150,sen:1},{k:'birth',l:'วันเกิด',w:150,ty:'date'},{k:'rel',l:'ศาสนา',w:100,list:'dlRel'},{k:'nat',l:'สัญชาติ',w:90,list:'dlNat'},
  {k:'blood',l:'หมู่เลือด',ty:'blood'},{k:'addr',l:'ที่อยู่',w:240,sen:1},{k:'phone',l:'เบอร์โทรผู้ปกครอง',w:130,sen:1},{k:'father',l:'ชื่อบิดา',w:170},
  {k:'mother',l:'ชื่อมารดา',w:170},{k:'guard',l:'ผู้ปกครอง',w:170},{k:'note',l:'หมายเหตุ',w:160}];
function validCid(v){if(!/^\d{13}$/.test(v))return false;let s=0;for(let i=0;i<12;i++)s+=+v[i]*(13-i);return(11-s%11)%10===+v[12];}
function ageOf(iso){const d=parseISO(iso);if(!d)return '';const n=new Date();let a=n.getFullYear()-d.getFullYear();
  if(n.getMonth()<d.getMonth()||(n.getMonth()===d.getMonth()&&n.getDate()<d.getDate()))a--;return a>=0&&a<120?a+' ปี':'';}
function maskV(k,v){if(!v)return '';v=String(v);if(k==='cid')return '•••••••••'+v.slice(-4);if(k==='phone')return '•••-•••-'+v.slice(-4);if(k==='addr')return v.slice(0,8)+'…';return v;}
const pfMask=()=>!!(ME&&ME.role==='viewer');
const pfRoomObj=()=>DB.rooms.find(r=>r.id===UIP().pfRoom)||curRoom();
function onPfRoom(){uiSet('pfRoom',$('pfRoom').value);uiSet('pfSrc','all');$('pfSrc').value='';renderProfile();}
function pfCan(r){if(!ME||ME.role==='viewer'||DB.locks.system||!can('edit'))return false;return ME.role!=='teacher'||r.sheets.some(s=>owns(s));}
function pfList(r){const sh=r.sheets.find(s=>s.id===$('pfSrc').value),q=$('pfQ').value.trim().toLowerCase(),S=sh?sh.stu:roomStu(r);
  return q?S.filter(s=>((s.name||'')+' '+(s.id||'')).toLowerCase().includes(q)):S;}
function pfShow(f,v){if(f.k==='birth')return v?thD(v,true):'';return pfMask()&&f.sen?maskV(f.k,v):v;}
function renderProfile(){const sel=$('pfRoom'),src=$('pfSrc');if(!sel)return;const r=pfRoomObj();
  sel.innerHTML=DB.rooms.map(x=>`<option value="${x.id}"${r&&x.id===r.id?' selected':''}>${esc(roomLabel(x))}</option>`).join('')||'<option value="">— ยังไม่มีห้อง —</option>';
  const cur=src.value||UIP().pfSrc||'all';
  src.innerHTML='<option value="all">ทุกวิชาในห้อง (รวมรายชื่อ)</option>'+(r?r.sheets.map(s=>`<option value="${s.id}">${esc(sheetLabel(s))}</option>`).join(''):'');
  src.value=r&&r.sheets.some(s=>s.id===cur)?cur:'all';if(UIP().pfSrc!==src.value)uiSet('pfSrc',src.value);
  const card=$('pfView').value==='card',H=$('pfHead'),B=$('pfBody');$('pfTableWrap').style.display=card?'none':'';$('pfCards').style.display=card?'':'none';
  if(!r){$('pfCnt').textContent='';H.innerHTML='';B.innerHTML=emptyRow(1,'ยังไม่มีห้องเรียน');$('pfCards').innerHTML='';return;}
  const L=pfList(r),ed=pfCan(r);$('pfCnt').textContent=`(${L.length} คน${ed?'':' · ดูอย่างเดียว'})`;
  if(card){$('pfCards').innerHTML=L.map((s,i)=>{const p=DB.prof[s.uid]||{};
    return `<div class="pcard"><div class="ph"><span>${i+1}. ${esc(stuName(s))}</span><span>${esc(s.id)}</span></div>
    ${PF_F.map(f=>{let v=pfShow(f,p[f.k]||'');if(f.k==='birth'&&p.birth)v+=' ('+ageOf(p.birth)+')';return `<div class="pr"><span>${f.l}</span><span>${esc(v)||'—'}</span></div>`;}).join('')}</div>`;}).join('')
    ||'<p class="hint">ไม่พบนักเรียน</p>';return;}
  H.innerHTML=`<tr><th>ที่</th><th class="cid">เลขประจำตัว</th><th class="cnm">ชื่อ-สกุล</th>${PF_F.map(f=>`<th>${f.l}</th>`+(f.k==='birth'?'<th>อายุ</th>':'')).join('')}</tr>`;
  B.innerHTML=L.length?L.map((s,i)=>{const p=DB.prof[s.uid]||{},u=s.uid;
    return `<tr><td>${i+1}</td><td>${esc(s.id)}</td><td class="cnm">${esc(stuName(s))}</td>${PF_F.map(f=>{const v=p[f.k]||'';let c;
      if(!ed)c=`<td style="text-align:left">${esc(pfShow(f,v))}</td>`;
      else if(f.ty==='blood')c=`<td><div class="bchips">${['A','B','AB','O'].map(b=>`<button type="button" class="bch${v===b?' on':''}" data-pfb="${u}" data-bv="${b}">${b}</button>`).join('')}</div></td>`;
      else{const bad=f.k==='cid'&&v&&!validCid(v);
        c=`<td><input data-pf="${u}" data-pk="${f.k}"${f.ty==='date'?' type="date"':''}${f.list?` list="${f.list}"`:''}${f.k==='cid'||f.k==='phone'?' inputmode="numeric"':''} value="${esc(v)}" aria-label="${f.l}" style="width:${f.w||120}px;text-align:left${bad?';border-color:#dc2626;background:#fef2f2':''}"></td>`;}
      return c+(f.k==='birth'?`<td data-age>${ageOf(v)}</td>`:'');}).join('')}</tr>`;}).join('')
    :emptyRow(4+PF_F.length,'ไม่พบนักเรียน');}
function pfSet(u,k,v){const r=pfRoomObj();if(!r||!pfCan(r)){toast('ไม่มีสิทธิ์แก้ทะเบียนประวัติของห้องนี้','er');return false;}
  const o=(DB.prof[u]||{})[k]||'';if(o===v)return false;const s=roomStu(r).find(x=>x.uid===u),f=PF_F.find(x=>x.k===k);
  /* Audit ไม่เก็บค่าจริงของข้อมูลส่วนบุคคล */
  return lite('ทะเบียนประวัติ · '+stuName(s),()=>{const P=DB.prof[u]||(DB.prof[u]={});if(v)P[k]=v;else delete P[k];if(!Object.keys(P).length)delete DB.prof[u];
    A({type:'profile',src:'manual',room:roomLabel(r),stuUid:u,stu:stuName(s),field:'ทะเบียนประวัติ: '+(f?f.l:k),o:o?'(มีข้อมูล)':'(ว่าง)',n:v?'(บันทึกแล้ว)':'(ลบ)'});});}
function onPfChange(e){const el=e.target,u=el.dataset.pf,k=el.dataset.pk;if(!u||!k)return;let v=el.value.trim().replace(/\s+/g,' ');
  if(k==='cid')v=thDigits(v).replace(/\D/g,'');if(k==='phone')v=thDigits(v).replace(/[^\d\-+ ]/g,'');
  const o=(DB.prof[u]||{})[k]||'';el.value=v;if(o===v)return;if(pfSet(u,k,v)===false){el.value=o;return;}
  if(k==='cid'){const bad=v&&!validCid(v);el.style.borderColor=bad?'#dc2626':'';el.style.background=bad?'#fef2f2':'';
    if(bad)toast('เลขบัตรประชาชนไม่ถูกต้อง (ตรวจหลักสุดท้ายไม่ผ่าน) — บันทึกไว้แล้ว กรุณาตรวจอีกครั้ง','wn',4500);}
  if(k==='birth'){const td=el.closest('tr').querySelector('[data-age]');if(td)td.textContent=ageOf(v);}flash(el);}
function onPfBlood(e){const b=e.target.closest('[data-pfb]');if(!b)return;const u=b.dataset.pfb,cur=(DB.prof[u]||{}).blood||'';
  if(pfSet(u,'blood',cur===b.dataset.bv?'':b.dataset.bv)!==false)renderProfile();}
function pfCopyFromRoster(){renderProfile();toast('🔄 ดึงรายชื่อล่าสุดแล้ว','ok');}
function pfRows(r){return[['ที่','เลขประจำตัว','ชื่อ-สกุล',...PF_F.map(f=>f.l),'อายุ']].concat(pfList(r).map((s,i)=>{const p=DB.prof[s.uid]||{};
  return[i+1,s.id,stuName(s),...PF_F.map(f=>pfShow(f,p[f.k]||'')),ageOf(p.birth)];}));}
function printProfileAll(){const r=pfRoomObj();if(!r){toast('ยังไม่มีห้องเรียน','wn');return;}const R=pfRows(r);if(R.length<2){toast('ไม่พบนักเรียน','wn');return;}
  doPrint(`<div class="doc"><h3>ทะเบียนประวัตินักเรียน</h3><div class="ct">ห้อง ${esc(roomLabel(r))} · ${schP()}</div><table style="font-size:9.5pt"><tr>${R[0].map(h=>`<th>${esc(h)}</th>`).join('')}</tr>
    ${R.slice(1).map(x=>`<tr>${x.map((v,j)=>`<td${j>=2?' style="text-align:left"':''}>${esc(v)}</td>`).join('')}</tr>`).join('')}</table>${pFoot()}</div>`,{land:true,margin:'8mm'});
  A({type:'profile',src:'manual',room:roomLabel(r),field:'พิมพ์ทะเบียนประวัติ'});}
function exportProfile(){const r=pfRoomObj();if(!r){toast('ยังไม่มีห้องเรียน','wn');return;}
  exportXlsx('ทะเบียนประวัติ_'+roomLabel(r),[{name:'ทะเบียนประวัติ',rows:pfRows(r)}]);A({type:'profile',src:'manual',room:roomLabel(r),field:'Export ทะเบียนประวัติ'});}

/* ---------- 7) ลงทะเบียนแท็บ + ผูกเหตุการณ์ ---------- */
TABS.p6=renderSummary;TABS.p7=renderRp;TABS.p8=renderCompare;TABS.p9=renderYear;
UIB2.push(()=>{const on=(id,ev,fn)=>{const e=document.getElementById(id);if(e)e.addEventListener(ev,fn);};
  on('qBody','change',onQuickChange);on('qBody','input',overLive);
  on('rpBody','change',e=>{const u=e.target.dataset.rp;if(u){e.target.checked?RPSEL.add(u):RPSEL.delete(u);rpInfoUpd();}});
  on('pfBody','change',onPfChange);on('pfBody','click',onPfBlood);
  on('qFill','keydown',e=>{if(e.key==='Enter'&&!e.isComposing){e.preventDefault();qFillCol();}});
  on('ayYear','keydown',e=>{if(e.key==='Enter'&&!e.isComposing){e.preventDefault();applyAY();}});
});


/* === SCRIPT PART 6 === */
/* =====================================================================
   ระบบตัดเกรดนักเรียน v1.0 — ส่วนที่ 4B-2/3 (สุดท้าย)
   ✅ ตรวจสอบก่อนประกาศผล · 🕘 ประวัติเวอร์ชัน · 💾 .json · 💿 ไฟล์โปรแกรม
   ⚠️ โซนอันตราย · 🌐 Google Drive · 📖 พิมพ์คู่มือ · ลงทะเบียนแท็บ
   ===================================================================== *//* ---------- 0) เก็บต้นฉบับไฟล์ (ก่อนหน้าจอถูกวาดข้อมูลลงไป) ---------- */
let APP_SRC = "";
function captureAppSrc(){ try{ const c=document.documentElement.cloneNode(true);
  c.querySelectorAll('#gsEmbed').forEach(e=>e.remove());['toast','print'].forEach(id=>{const e=c.querySelector('#'+id);if(e)e.innerHTML='';});
  return '<!DOCTYPE html>\n'+c.outerHTML; }catch(x){ return ""; } }

/* ---------- 1) ✅ ตรวจสอบก่อนประกาศผล ---------- */
let VF=null;
function vfSheets(sc){if(sc==='all')return allSheets();const r=curRoom();if(sc==='room')return r?r.sheets.map(s=>({room:r,sheet:s})):[];
  const s=curSheet();return s?[{room:r,sheet:s}]:[];}
function verifySheet(room,sh){const I=[],add=(lv,t,d)=>I.push({lv,t:`${roomLabel(room)} · ${sheetLabel(sh)} — ${t}`,d}),
  w=x=>r2(n0(x.wf)+n0(x.mid)+n0(x.fin)),nm=L=>L.slice(0,8).map(stuName).join(', ')+(L.length>8?' …':'');
  if(sh.yearMode){if(w(sh.t1)!==50||w(sh.t2)!==50)add('er','น้ำหนักคะแนนไม่ถูกต้อง',`ภาค 1 = ${fmt(w(sh.t1))} · ภาค 2 = ${fmt(w(sh.t2))} (ต้องภาคละ 50)`);}
  else if(w(sh)!==100)add('er','น้ำหนักคะแนนรวมไม่เท่ากับ 100',`เก็บ ${fmt(sh.wf)} + กลางภาค ${fmt(sh.mid)} + ปลายภาค ${fmt(sh.fin)} = ${fmt(w(sh))}`);
  if(!sh.code)add('wn','ยังไม่มีรหัสวิชา','ใส่รหัสวิชาที่แท็บ ⚙️');
  if(!sh.year)add('wn','ยังไม่ได้ระบุปีการศึกษา','ตั้งค่าได้ที่แท็บ 🎓 หรือ ⚙️');
  if(!teaOf(sh))add('wn','ยังไม่ได้ระบุครูผู้สอน','ใส่ชื่อครูที่แท็บ ⚙️');
  if(!sh.stu.length){add('er','ยังไม่มีรายชื่อนักเรียน','วางรายชื่อที่แท็บ ⚙️');return I;}
  const noName=sh.stu.filter(s=>!s.name);if(noName.length)add('er',`นักเรียนไม่มีชื่อ ${noName.length} คน`,'แก้ชื่อหรือลบแถวว่างที่แท็บ ✏️');
  const ids=sh.stu.map(s=>s.id).filter(Boolean),dup=[...new Set(ids.filter((x,i)=>ids.indexOf(x)!==i))];
  if(dup.length)add('wn',`เลขประจำตัวซ้ำ ${dup.length} เลข`,dup.slice(0,10).join(', '));
  const noId=sh.stu.filter(s=>!s.id).length;if(noId)add('wn',`ไม่มีเลขประจำตัว ${noId} คน`,'ถ้าตั้งใจเว้นว่างไว้ ประกาศผลได้ตามปกติ');
  const over=[];sh.stu.forEach(s=>{const r=sh.sc[s.uid]||{};scoreCols(sh).forEach(c=>{if(c.k==='sp'||c.k==='att')return;const v=getScore(r,c.k),m=maxOf(sh,c.k);
    if(v!=null&&v>m)over.push(`${stuName(s)} (${fieldLabel(sh,c.k)} ${fmt(v)}/${fmt(m)})`);});});
  if(over.length)add('er',`คะแนนเกินคะแนนเต็ม ${over.length} ช่อง`,over.slice(0,6).join(' · ')+(over.length>6?' …':''));
  const none=sh.stu.filter(s=>!calcStu(sh,s.uid).grade);if(none.length)add('er',`ยังไม่มีผลการเรียน ${none.length} คน`,nm(none));
  const ST=startedCols(sh),bl=new Set();let blank=0;
  sh.stu.forEach(s=>{const r=sh.sc[s.uid]||{};if(r.sp||(!hasAny(r)&&num(r.qt)!=null))return;
    [['t',ST.t],['t2',ST.t2]].forEach(([a,set])=>set.forEach(i=>{if(num(toArr(r[a])[i])==null){blank++;bl.add(s.uid);}}));});
  if(blank)add('wn',`ช่องคะแนนเก็บว่าง ${blank} ช่อง (${bl.size} คน)`,'นับเฉพาะงานที่สั่งแล้ว — ถ้านักเรียนไม่ส่งงานจริง ไม่ต้องแก้');
  ['mid','fin','mid2','fin2'].forEach(k=>{if(!sh.stu.some(s=>num((sh.sc[s.uid]||{})[k])!=null))return;
    const L=sh.stu.filter(s=>{const r=sh.sc[s.uid]||{};return !r.sp&&hasAny(r)&&num(r[k])==null;});if(L.length)add('wn',`ขาดสอบ${fieldLabel(sh,k)} ${L.length} คน`,nm(L));});
  const attL=sh.stu.filter(s=>{const c=calcStu(sh,s.uid);return c.attLow&&c.sp!=='มส';});
  if(attL.length)add('wn',`เวลาเรียนต่ำกว่า ${fmt(sh.attMin)}% แต่ยังไม่ให้ มส ${attL.length} คน`,nm(attL));
  const z=sh.stu.filter(s=>calcStu(sh,s.uid).grade==='0');if(z.length)add('wn',`ผลการเรียน 0 จำนวน ${z.length} คน`,'ดูรายชื่อและพิมพ์ใบตามงานที่แท็บ 🛠');
  ['rd','ch'].forEach(k=>{const n=sh.stu.filter(s=>assessCalc(sh,k,s.uid).lv==null).length;if(n)add('wn',`ยังไม่ได้ประเมิน${KIND_TXT[k]} ${n} คน`,'กรอกที่แท็บ 📋 หรือกรอกข้ามวิชาที่แท็บ 📚');});
  if(!I.some(x=>x.lv==='er'))add('ok','พร้อมประกาศผล',`${sh.stu.length} คน · ${lockState(sh)==='none'?'ยังไม่ล็อก — กด 🔒 เพื่อล็อกผล':'ล็อกแล้ว'}`);
  return I;}
function runVerify(){const sc=$('vfScope').value,T=vfSheets(sc);if(!T.length){toast('ยังไม่มีรายวิชา','wn');return;}
  VF={scope:sc,t:Date.now(),n:T.length,items:T.flatMap(x=>verifySheet(x.room,x.sheet))};renderVerify();const er=VF.items.filter(x=>x.lv==='er').length;
  A({type:'data',src:'manual',field:'ตรวจสอบก่อนประกาศผล ('+T.length+' วิชา)',n:er?'ต้องแก้ '+er+' รายการ':'ผ่าน'});
  toast(er?`❌ พบรายการต้องแก้ ${er} รายการ`:'✅ ไม่พบรายการที่ต้องแก้',er?'wn':'ok');}
function renderVerify(){if(!VF){$('vfScore').innerHTML='';$('vfList').innerHTML='<p class="hint" style="margin:0">เลือกขอบเขตแล้วกด 🔍 เริ่มตรวจสอบ</p>';
    $('vfLockBtn').disabled=true;$('vfTime').textContent='';return;}
  const c=l=>VF.items.filter(x=>x.lv===l).length,er=c('er'),ic={er:'❌',wn:'⚠️',ok:'✅'},ord={er:0,wn:1,ok:2};
  $('vfScore').innerHTML=`<span class="vpill er">❌ ต้องแก้ ${er}</span><span class="vpill wn">⚠️ คำเตือน ${c('wn')}</span><span class="vpill ok">✅ พร้อม ${c('ok')} วิชา</span>`;
  $('vfList').innerHTML=[...VF.items].sort((a,b)=>ord[a.lv]-ord[b.lv]).map(x=>`<div class="vitem ${x.lv}"><span class="vicon">${ic[x.lv]}</span><div><div class="vtitle">${esc(x.t)}</div>${x.d?`<div class="vdesc">${esc(x.d)}</div>`:''}</div></div>`).join('');
  $('vfTime').textContent=`ตรวจเมื่อ ${thDT(VF.t)} · ${VF.n} วิชา`;$('vfLockBtn').disabled=!!er||!roleHas('lock');$('vfScope').value=VF.scope;
  const b=$('navVf');if(b){b.textContent=er||'✓';b.className='bd'+(er?'':' ok');}}
function printVerify(){if(!VF){toast('กด 🔍 เริ่มตรวจสอบก่อน','wn');return;}const T={er:'ต้องแก้',wn:'คำเตือน',ok:'ผ่าน'};
  doPrint(`<div class="doc"><h3>ผลการตรวจสอบก่อนประกาศผล</h3><div class="ct">${schP()} · ตรวจเมื่อ ${thDT(VF.t)} · ${VF.n} วิชา</div>
    <table><tr><th>ที่</th><th>ระดับ</th><th>รายการ</th><th>รายละเอียด</th></tr>${VF.items.map((x,i)=>`<tr><td>${i+1}</td><td>${T[x.lv]}</td><td style="text-align:left">${esc(x.t)}</td><td style="text-align:left">${esc(x.d||'')}</td></tr>`).join('')}</table>${pFoot()}</div>`);}

/* ---------- 2) 🕘 ประวัติเวอร์ชัน ---------- */
const histGet=i=>{const H=lsGet(K.HIST,[]);return Array.isArray(H)?H[i]:null;};
function renderHist(){const H=lsGet(K.HIST,[]),L=Array.isArray(H)?H:[],ST={manual:['บันทึกเอง','manual'],auto:['อัตโนมัติ','fix'],lock:['ก่อนล็อก','lock']};
  $('hsCnt').textContent=`(${L.length}/20)`;
  $('hsBody').innerHTML=L.map((h,i)=>{const s=ST[h.src]||[h.src,''];return `<tr><td>${i+1}</td><td>${thDT(h.t)}</td><td>${esc(h.by||'')}</td><td><span class="aSrc ${s[1]}">${esc(s[0])}</span></td>
    <td style="text-align:left;white-space:normal;min-width:180px">${esc(h.note)}</td><td>${h.sheets??''}</td><td>${h.stu??''}</td>
    <td><div class="uAct"><button type="button" class="b3 nolk" onclick="histDl(${i})" title="ดาวน์โหลดเป็นไฟล์ .json">💾</button>${can('promote')?`<button type="button" class="b2 nolk" onclick="histRestore(${i})">↺ ย้อน</button>`:''}</div></td></tr>`;}).join('')
    ||emptyRow(8,'ยังไม่มีเวอร์ชันที่บันทึก — พิมพ์หมายเหตุแล้วกด 💾 บันทึกเวอร์ชันตอนนี้');}
function snapNow(){if(!ME)return;const n=$('hsNote').value.trim()||'บันทึกด้วยตนเอง';
  if(histAdd(n,'manual')){$('hsNote').value='';A({type:'data',src:'manual',field:'บันทึกเวอร์ชัน',n});renderHist();toast('💾 บันทึกเวอร์ชันแล้ว','ok');}}
function histDl(i){const h=histGet(i);if(!h)return;let d;try{d=JSON.parse(h.db);}catch(e){toast('เวอร์ชันนี้เสียหาย','er');return;}
  if(d.cfg&&d.cfg.logo==='@keep')d.cfg.logo=DB.cfg.logo||'';
  downloadBlob(new Blob([JSON.stringify({app:'grade-system',ver:VER,scope:'all',t:h.t,by:h.by,note:h.note,data:d})],{type:'application/json'}),safeName('เวอร์ชัน_'+thDT(h.t))+'.json');}
function histRestore(i){if(!can('promote')){toast('ย้อนเวอร์ชันได้เฉพาะวิชาการ/ผู้ดูแลระบบ','er');return;}const h=histGet(i);if(!h)return;
  mConfirm('↺ ย้อนเวอร์ชัน',`${thDT(h.t)} · ${esc(h.note)}<br><small>ระบบบันทึกเวอร์ชันปัจจุบันไว้ก่อน · สถานะล็อกปัจจุบันไม่ถูกย้อน · ย้อนกลับได้ด้วย Ctrl+Z</small>`,'ย้อนกลับ',()=>{
    histAdd('ก่อนย้อนเวอร์ชัน '+thDT(h.t),'auto');snap('ย้อนเวอร์ชัน '+thDT(h.t));
    try{_restore(h.db);}catch(e){UNDO.u.pop();uxUpdate();toast('ย้อนไม่สำเร็จ: '+e.message,'er');return;}
    saveNow();A({type:'data',src:'undo',field:'ย้อนเวอร์ชัน '+thDT(h.t),why:h.note});renderAll();toast('↺ ย้อนเวอร์ชันแล้ว','ok');},true);}
function clearHist(){wipe('hist');}

/* ---------- 3) ☁️ หยุดซิงก์ + ล้างจุดอ้างอิง (กันข้อมูลบนคลาวด์ถูกลบตาม) ---------- */
function stopCloudSync(){const was=!!(SYNC&&SYNC.on);if(was)fbDisconnect(true);SYNC.sig={};SYNC.conf.clear();SYNC.pend=null;
  try{Object.keys(localStorage).filter(k=>k.indexOf('gs8_sig_')===0).forEach(k=>localStorage.removeItem(k));}catch(e){}return was;}

/* ---------- 4) 💾 .json ---------- */
function payloadDB(o){if(!o||typeof o!=='object')throw new Error('ไฟล์ไม่ถูกต้อง');const d=o.data&&typeof o.data==='object'?o.data:o;
  if(!d.rooms||typeof d.rooms!=='object')throw new Error('ไม่พบข้อมูลห้องเรียนในไฟล์ — ไฟล์นี้อาจไม่ใช่ไฟล์สำรองของระบบตัดเกรด');return d;}
function jsonInfoUpd(){const e=$('jsonInfo');if(!e)return;const t=UIP().lastBk;
  if(!t){e.textContent='⚠️ ยังไม่เคยสำรองไฟล์ในเครื่องนี้';e.classList.add('warn');return;}
  const d=Math.floor((Date.now()-t)/864e5);e.textContent=`สำรองล่าสุด ${thDT(t)}${d>=7?` (${d} วันแล้ว — ควรสำรองใหม่)`:''}`;e.classList.toggle('warn',d>=7);}
function saveJSON(scope,fname){scope=scope||'all';let data,label;const withCfg=!$('jsCfg')||$('jsCfg').checked;
  if(scope==='all'){data=clone(DB);label='ทั้งระบบ';}
  else{const r=curRoom(),sh=curSheet();if(!r){toast('ยังไม่มีห้องเรียน','wn');return false;}if(scope==='sheet'&&!sh){toast('ยังไม่ได้เลือกรายวิชา','wn');return false;}
    const rooms=scope==='room'?[clone(r)]:[{id:r.id,lv:r.lv,rm:r.rm,sheets:[clone(sh)]}],prof={};
    rooms.forEach(x=>x.sheets.forEach(s=>s.stu.forEach(y=>{if(DB.prof[y.uid])prof[y.uid]=clone(DB.prof[y.uid]);})));
    data={ver:VER,rooms,prof,locks:{system:null},lockReq:[],cur:{room:null,sheet:null}};if(withCfg)data.cfg=clone(DB.cfg);
    label=scope==='room'?'ห้อง '+roomLabel(r):sheetLabel(sh);}
  downloadBlob(new Blob([JSON.stringify({app:'grade-system',ver:VER,scope,t:Date.now(),by:ME?ME.name:'',school:schoolName(),data})],{type:'application/json'}),
    safeName(fname||`สำรอง_${label}_${todayISO()}`)+'.json');
  uiSet('lastBk',Date.now());jsonInfoUpd();if(ME)A({type:'data',src:'manual',field:'บันทึกไฟล์ .json ('+label+')'});return true;}
function mergeInto(src,withCfg){const inc=normalizeDB(src),st={rooms:0,add:0,rep:0,skip:[]};
  inc.rooms.forEach(ir=>{let r=DB.rooms.find(x=>x.lv===ir.lv&&String(x.rm)===String(ir.rm));if(!r){r=newRoom(ir.lv,ir.rm);DB.rooms.push(r);st.rooms++;}
    ir.sheets.forEach(is=>{const ex=r.sheets.find(s=>s.id===is.id)||(is.code&&r.sheets.find(s=>s.code===is.code));
      if(ex){if(!canEditSheet(ex)||ex.lock){st.skip.push(sheetLabel(ex));return;}Object.assign(ex,is,{id:ex.id,lock:ex.lock,owner:ex.owner,ownerName:ex.ownerName});st.rep++;}
      else{if(findSheet(is.id))is.id=uid('s');is.lock=null;if(!is.owner)stampOwner(is);r.sheets.push(is);st.add++;}});});
  Object.assign(DB.prof,inc.prof);
  if(withCfg&&src.cfg){const logo=DB.cfg.logo;DB.cfg={...DB.cfg,...inc.cfg};if(!inc.cfg.logo)DB.cfg.logo=logo;}
  sortRooms();fixCur();return st;}
function importPayload(o,mode,withCfg,nm){let d;try{d=payloadDB(o);}catch(e){toast(e.message,'er',5000);return;}
  if(!ME||ME.role==='viewer'){toast('สิทธิ์ผู้ดูอย่างเดียวโหลดไฟล์ไม่ได้','er');return;}if(DB.locks.system){toast(lockMsg(null),'er');return;}
  const inc=normalizeDB(d),nS=inc.rooms.reduce((a,r)=>a+r.sheets.length,0),nP=inc.rooms.reduce((a,r)=>a+r.sheets.reduce((b,s)=>b+s.stu.length,0),0);
  const info=`ไฟล์ <b>${esc(nm||'')}</b> · ${inc.rooms.length} ห้อง · ${nS} วิชา · ${nP} รายชื่อ${o.t?` · บันทึกเมื่อ ${thDT(o.t)}`:''}`;
  if(mode==='replace'){if(!can('danger')){toast('“แทนที่ทั้งหมด” ใช้ได้เฉพาะผู้ดูแลระบบ — เลือก “รวมข้อมูล” แทน','er',4500);return;}
    const cl=!!(SYNC&&SYNC.on);
    mTypeConfirm('📂 แทนที่ข้อมูลทั้งหมด',info+'<br>ข้อมูลในเครื่องนี้ทั้งหมดจะถูกแทนที่ · ระบบบันทึกเวอร์ชันไว้ก่อน'+(cl?'<br>☁️ <b>ระบบจะหยุดซิงก์คลาวด์ก่อน</b> ข้อมูลบนคลาวด์จึงไม่ถูกลบ':''),'แทนที่',()=>{
      histAdd('ก่อนโหลดไฟล์ (แทนที่) '+(nm||''),'auto');const stopped=stopCloudSync();
      if(edit('โหลดไฟล์ (แทนที่ทั้งหมด)',()=>{const nd=normalizeDB(d);if(!withCfg||!d.cfg)nd.cfg=DB.cfg;nd.cur={room:null,sheet:null};DB=nd;fixCur();
        A({type:'data',src:'import',field:'โหลดไฟล์ .json (แทนที่ทั้งหมด) '+(nm||''),n:`${nS} วิชา`});},{noGuard:true}))
        toast('📂 แทนที่ข้อมูลแล้ว'+(stopped?' · หยุดซิงก์คลาวด์แล้ว (ข้อมูลบนคลาวด์ไม่ถูกลบ)':''),'ok',5500);});return;}
  mConfirm('📂 รวมข้อมูลจากไฟล์',info+'<br><small>รายวิชาที่ตรงกัน (รหัสเดียวกันในห้องเดียวกัน) จะใช้ข้อมูลจากไฟล์ · รายวิชาที่ล็อก/ไม่มีสิทธิ์จะถูกข้าม · ระบบบันทึกเวอร์ชันไว้ก่อน · ย้อนได้ด้วย Ctrl+Z</small>','รวมข้อมูล',()=>{
    histAdd('ก่อนโหลดไฟล์ (รวม) '+(nm||''),'auto');let st;
    if(edit('รวมข้อมูลจากไฟล์',()=>{st=mergeInto(d,withCfg);
      A({type:'data',src:'import',field:'โหลดไฟล์ .json (รวมข้อมูล) '+(nm||''),n:`ห้องใหม่ ${st.rooms} · วิชาใหม่ ${st.add} · แทนที่ ${st.rep} · ข้าม ${st.skip.length}`});},{noGuard:true}))
      toast(`📂 รวมข้อมูลแล้ว · ห้องใหม่ ${st.rooms} · วิชาใหม่ ${st.add} · แทนที่ ${st.rep}${st.skip.length?` · ข้าม ${st.skip.length} วิชา (ล็อก/ไม่มีสิทธิ์)`:''}`,st.skip.length?'wn':'ok',6500);});}
async function loadJSON(ev){const f=ev.target.files[0];ev.target.value='';if(!f)return;let o;
  try{o=JSON.parse(await f.text());}catch(e){toast('อ่านไฟล์ .json ไม่ได้ — ไฟล์อาจเสียหาย','er');return;}
  importPayload(o,$('jsMode').value,$('jsCfg').checked,f.name);}

/* ---------- 5) 💿 ไฟล์โปรแกรม (ไม่ฝังบัญชีผู้ใช้) ---------- */
function saveApp(withData){if(!APP_SRC){toast('สร้างไฟล์โปรแกรมไม่ได้ในเบราว์เซอร์นี้','er');return;}let html=APP_SRC;
  if(withData){const tag='<script id="gsEmbed" type="application/json">'+JSON.stringify({app:'grade-system',ver:VER,scope:'all',t:Date.now(),by:ME?ME.name:'',data:DB}).replace(/</g,'\\u003c')+'<\/script>';
    html=html.replace(/<body([^>]*)>/i,m=>m+'\n'+tag);}
  downloadBlob(new Blob([html],{type:'text/html;charset=utf-8'}),safeName(`ระบบตัดเกรด_v${VER}${withData?'_พร้อมข้อมูล_'+todayISO():''}`)+'.html');
  A({type:'data',src:'manual',field:withData?'บันทึกไฟล์โปรแกรม + ข้อมูล':'บันทึกไฟล์โปรแกรม (ไม่มีข้อมูล)'});
  toast(withData?'💿 บันทึกแล้ว — เปิดบนเครื่องใหม่จะขึ้นหน้า 🎓 ตั้งค่าเริ่มต้นระบบ และโหลดข้อมูลให้อัตโนมัติ (บัญชีผู้ใช้ไม่ถูกฝังไปด้วย)':'💿 บันทึกไฟล์โปรแกรมแล้ว','ok',6500);}

/* ---------- 6) ⚠️ โซนอันตราย ---------- */
const WIPE={scores:[1,'ล้างคะแนนวิชานี้','sheet'],assess:[1,'ล้างผลประเมิน 3 ด้าน','sheet'],attend:[1,'ล้างเวลาเรียน','sheet'],fix:[1,'ล้างประวัติซ่อมทั้งห้อง','room'],
  sheet:[2,'ล้างรายวิชานี้ทั้งหมด','sheet'],room:[2,'ล้างทั้งห้องเรียน','room'],hist:[2,'ล้างประวัติเวอร์ชัน',''],data:[3,'ลบข้อมูลนักเรียนทั้งระบบ',''],factory:[3,'รีเซ็ตโรงงาน','']};
const WIPE_TXT={scores:'ล้างคะแนนเก็บ กลางภาค ปลายภาค เวลาเรียน (%) ผลพิเศษ และค่าจากกรอกข้ามวิชา — รายชื่อยังอยู่',
  assess:'ล้างคะแนนอ่านคิดเขียน คุณลักษณะ และกิจกรรม — หัวข้อการประเมินยังอยู่',attend:'ล้างคาบเรียนและการบันทึกมา/ลา/ป่วย/ขาดทั้งหมด',
  fix:'ล้างประวัติซ่อมทุกวิชาในห้อง — คะแนนที่บันทึกไปแล้วไม่ถูกย้อน',sheet:'ล้างรายชื่อ คะแนน เวลาเรียน ผลประเมิน และประวัติซ่อม — โครงสร้างรายวิชายังอยู่',
  room:'ล้างรายชื่อและข้อมูลทุกรายวิชาในห้อง — ห้องและรายวิชายังอยู่',hist:'ลบเวอร์ชันที่บันทึกไว้ในเครื่องนี้ทั้งหมด (ย้อนกลับไม่ได้)',
  data:'ลบรายชื่อ คะแนน และทะเบียนประวัติทุกห้อง — ห้องเรียน รายวิชา และการตั้งค่ายังอยู่',
  factory:'ลบห้องเรียน รายวิชา ข้อมูลทั้งหมด และการตั้งค่าเอกสาร กลับเป็นค่าเริ่มต้น — บัญชีผู้ใช้ Audit Log ประวัติเวอร์ชัน และการตั้งค่า Firebase ยังอยู่'};
function clearSheetData(s,stu){s.sc={};s.fix={};s.att.ses=[];s.att.rec={};['rd','ch'].forEach(k=>{s[k].sc={};s[k].q={};});s.ac.sc={};s.ac.man={};if(stu)s.stu=[];}
function wipe(k){if(!can('danger')){toast('ใช้ได้เฉพาะผู้ดูแลระบบ','er');return;}const W=WIPE[k];if(!W)return;const[lv,lb,need]=W,sh=curSheet(),r=curRoom();
  if(DB.locks.system&&k!=='hist'){toast(lockMsg(null),'er');return;}
  if(need==='sheet'&&!sh){toast('ยังไม่ได้เลือกรายวิชา','wn');return;}if(need==='room'&&!r){toast('ยังไม่มีห้องเรียน','wn');return;}
  if(k==='hist'&&!(lsGet(K.HIST,[])||[]).length){toast('ยังไม่มีประวัติเวอร์ชัน','wn');return;}
  const scope=need==='sheet'?[sh]:need==='room'?r.sheets:(lv===3?allSheets().map(x=>x.sheet):[]),lk=scope.filter(s=>s.lock);
  if(lk.length){toast(`มีรายวิชาที่ล็อกอยู่ ${lk.length} วิชา (${lk.slice(0,3).map(sheetLabel).join(', ')}) — ปลดล็อกก่อน`,'er',5000);return;}
  const target=need==='sheet'?sheetLabel(sh)+' · ห้อง '+roomLabel(r):need==='room'?'ห้อง '+roomLabel(r):'ทั้งระบบ',cl=!!(SYNC&&SYNC.on);
  const msg=`<b>${esc(lb)}</b> — ${esc(target)}<br>${esc(WIPE_TXT[k])}`
    +(k!=='hist'?`<br><small>${$('wipeBk').checked?'💾 ดาวน์โหลดไฟล์สำรองก่อนลบ · ':''}บันทึกเวอร์ชันและ Audit Log ไว้ก่อน · ย้อนได้ด้วย Ctrl+Z</small>`:'')
    +(cl&&lv===3?'<br>☁️ <b>ระบบจะหยุดซิงก์คลาวด์ก่อนลบ</b> ข้อมูลบนคลาวด์ของเพื่อนร่วมงานจึงไม่ถูกลบ':'')
    +(cl&&lv<3&&k!=='hist'?'<br>☁️ ขณะซิงก์คลาวด์ การล้างนี้จะส่งขึ้นคลาวด์ด้วย':'');
  const go=()=>{if(k!=='hist'){if($('wipeBk').checked)saveJSON('all','สำรองก่อน_'+lb+'_'+todayISO());histAdd('ก่อน'+lb+' ('+target+')','auto');}doWipe(k,sh,r,lb,target,lv);};
  if(lv===1)mConfirm('⚠️ '+lb,msg,lb,go,true);else mTypeConfirm('☢️ '+lb,msg,lv===3?(k==='factory'?'รีเซ็ตโรงงาน':'ลบทั้งระบบ'):'ลบ',go);}
function doWipe(k,sh,r,lb,target,lv){
  if(k==='hist'){lsSet(K.HIST,[]);A({type:'data',src:'wipe',field:lb});renderHist();toast('🗑 ล้างประวัติเวอร์ชันแล้ว','ok');return;}
  const stopped=lv===3?stopCloudSync():false,au=['scores','assess','attend','sheet'].includes(k)?AU(sh):r&&k!=='data'&&k!=='factory'?{room:roomLabel(r)}:{};
  const ok=edit(lb+' ('+target+')',()=>{
    if(k==='scores')sh.sc={};
    else if(k==='assess'){['rd','ch'].forEach(x=>{sh[x].sc={};sh[x].q={};});sh.ac.sc={};sh.ac.man={};}
    else if(k==='attend'){sh.att.ses=[];sh.att.rec={};}
    else if(k==='fix')r.sheets.forEach(s=>{s.fix={};});
    else if(k==='sheet')clearSheetData(sh,true);
    else if(k==='room')r.sheets.forEach(s=>clearSheetData(s,true));
    else if(k==='data'){allSheets().forEach(x=>clearSheetData(x.sheet,true));DB.prof={};DB.lockReq=[];}
    else if(k==='factory'){DB=newDB();}
    A({type:k==='assess'?'assess':k==='attend'?'attend':'data',src:'wipe',...au,field:lb+' ('+target+')'});},{noGuard:true});
  if(!ok)return;SEL.clear();RSEL.clear();
  if(k==='factory'){lsSet(K.UI,{});UI_C=null;lsSet(K.LOCKCFG,{});FORM_SID=FORM_RID=null;VF=null;renderAll();}
  toast(`⚠️ ${lb} (${target}) เรียบร้อยแล้ว`+(stopped?' · หยุดซิงก์คลาวด์แล้ว ข้อมูลบนคลาวด์ไม่ถูกลบ':''),'ok',stopped?7000:4000);}

/* ---------- 7) 🌐 Google Drive (Google Identity Services + Drive API v3) ---------- */
const GD_KEY='gs8_gd',GD={tok:'',exp:0,cli:null,cid:'',wait:null};
function gdSt(cls,t){const st=document.getElementById('gdSt'),tx=document.getElementById('gdTxt');if(st)st.className='st '+(cls||'');if(tx)tx.textContent=t;}
function gdSaveCfg(){const gId=document.getElementById('gdId'),gFld=document.getElementById('gdFolder');lsSet(GD_KEY,{id:gId?gId.value.trim():'',folder:gFld?gFld.value.trim():''});}
function gdFolderId(){const gFld=document.getElementById('gdFolder');const v=gFld?gFld.value.trim():'';if(!v)return '';const m=/folders\/([\w-]+)/.exec(v)||/[?&]id=([\w-]+)/.exec(v);
  return m?m[1]:(/^[\w-]{10,}$/.test(v)?v:null);}
async function gdClient(){if(IS_FILE)throw new Error('ใช้ได้เมื่อเปิดผ่านเว็บ https — เปิดจากไฟล์ในเครื่องใช้ไม่ได้');
  const id=$('gdId')?$('gdId').value.trim():'';if(!/\.apps\.googleusercontent\.com$/.test(id))throw new Error('กรุณาใช้ปุ่ม Sign in with Google ในแท็บ ☁️ คลาวด์ หรือ 📂 อัปโหลดไฟล์');
  if(!(window.google&&google.accounts&&google.accounts.oauth2))await loadScript('https://accounts.google.com/gsi/client');
  if(!GD.cli||GD.cid!==id){GD.cid=id;GD.tok='';
    GD.cli=google.accounts.oauth2.initTokenClient({client_id:id,scope:'https://www.googleapis.com/auth/drive',
      callback:r=>{const f=GD.wait;GD.wait=null;if(!f)return;if(r.error){f.no(new Error(r.error_description||r.error));return;}
        GD.tok=r.access_token;GD.exp=Date.now()+(+r.expires_in||3600)*1000-60000;gdSt('ok','เชื่อมต่อ Google แล้ว');f.ok(GD.tok);},
      error_callback:e=>{const f=GD.wait;GD.wait=null;if(f)f.no(new Error(e&&e.type==='popup_closed'?'ปิดหน้าต่างเข้าสู่ระบบก่อนเสร็จ':'เปิดหน้าต่างเข้าสู่ระบบไม่ได้ (ตรวจการบล็อกป๊อปอัป)'));}});}
  return GD.cli;}
async function gdToken(force){if(!force&&GD.tok&&GD.exp>Date.now())return GD.tok;const c=await gdClient();
  return new Promise((ok,no)=>{GD.wait={ok,no};c.requestAccessToken({prompt:GD.tok?'':'consent'});});}
async function gdAuth(){gdSaveCfg();gdSt('ro','กำลังเชื่อมต่อ…');
  try{await gdToken(true);toast('🔑 เชื่อมต่อ Google Drive แล้ว','ok');}catch(e){gdSt('er','เชื่อมต่อไม่สำเร็จ');toast('Google Drive: '+e.message,'er',6000);}}
async function gdUp(kind){const fid=gdFolderId();if(fid===null){toast('ลิงก์หรือรหัสโฟลเดอร์ไม่ถูกต้อง','er');return;}
  if(kind==='xlsx'&&!allSheets().length){toast('ยังไม่มีรายวิชา','wn');return;}gdSaveCfg();
  try{const tok=await gdToken();gdSt('ro','กำลังอัปโหลด…');
    const nm=safeName(`${kind==='xlsx'?'คะแนนทุกวิชา':'สำรองทั้งระบบ'}_${schoolName()||'ระบบตัดเกรด'}_${todayISO()}`)+(kind==='xlsx'?'.xlsx':'.json');
    const blob=kind==='xlsx'?makeXlsx(allSheets().map(({room,sheet})=>({name:roomLabel(room)+' '+(sheet.code||sheet.name),rows:scoreRows(sheet)})))
      :new Blob([JSON.stringify({app:'grade-system',ver:VER,scope:'all',t:Date.now(),by:ME?ME.name:'',school:schoolName(),data:DB})],{type:'application/json'});
    const meta={name:nm,mimeType:blob.type};if(fid)meta.parents=[fid];
    const fd=new FormData();fd.append('metadata',new Blob([JSON.stringify(meta)],{type:'application/json'}));fd.append('file',blob);
    const res=await fetch('https://www.googleapis.com/upload/drive/v3/files?uploadType=multipart&fields=id,name&supportsAllDrives=true',{method:'POST',headers:{Authorization:'Bearer '+tok},body:fd});
    if(res.status===401){GD.tok='';throw new Error('สิทธิ์หมดอายุ — กด 🔑 เชื่อมต่อ Google แล้วลองใหม่');}
    if(!res.ok){let m='';try{m=(await res.json()).error.message;}catch(e){}
      throw new Error(res.status===404?'ไม่พบโฟลเดอร์ หรือแอปไม่มีสิทธิ์เขียนโฟลเดอร์นี้ — เว้นช่องโฟลเดอร์ว่างเพื่อบันทึกใน My Drive':m||'HTTP '+res.status);}
    const j=await res.json();gdSt('ok','อัปโหลดล่าสุด '+tm(Date.now())+' น.');A({type:'data',src:'manual',field:'อัปโหลดไป Google Drive',n:j.name});
    toast(`📤 อัปโหลด “${j.name}” แล้ว`,'ok',5000);}
  catch(e){gdSt('er','อัปโหลดไม่สำเร็จ');toast('Google Drive: '+e.message,'er',7000);}}
function gdOpen(){const f=gdFolderId(),u=f?'https://drive.google.com/drive/folders/'+f:'https://drive.google.com/drive/my-drive',a=document.createElement('a');a.href=u;a.target='_blank';a.rel='noopener noreferrer';document.body.appendChild(a);a.click();a.remove();}
function gdLogout(){try{if(GD.tok&&window.google&&google.accounts)google.accounts.oauth2.revoke(GD.tok,()=>{});}catch(e){}
  GD.tok='';GD.exp=0;gdSt('','ยังไม่ได้เชื่อมต่อ');toast('⏏ ยกเลิกการเชื่อมต่อ Google Drive แล้ว');}

/* ---------- 8) 📖 พิมพ์คู่มือ ---------- */
function printManual(){doPrint(`<div class="doc manual">${$('manualDoc').innerHTML}</div>`,{margin:'12mm'});}

/* ---------- 9) ลงทะเบียนแท็บ + ผูกเหตุการณ์ ---------- */
TABS.p10=renderVerify;TABS.p12=renderHist;
const _rsP1=TABS.p1;TABS.p1=()=>{_rsP1();jsonInfoUpd();};
UIB2.push(()=>{const c=objOf(lsGet(GD_KEY,{}));const gId=document.getElementById('gdId'),gFld=document.getElementById('gdFolder');
  if(gId)gId.value=c.id||'';if(gFld)gFld.value=c.folder||'';
  [gId,gFld].forEach(e=>{if(e)e.addEventListener('change',gdSaveCfg);});
  /* โหลดสคริปต์ Google ล่วงหน้า เฉพาะเมื่อมีการ์ดตั้งค่า GIS เดิม */
  if(!IS_FILE&&c.id&&gId)setTimeout(()=>loadScript('https://accounts.google.com/gsi/client').catch(()=>{}),3000);
  const hn=document.getElementById('hsNote');if(hn)hn.addEventListener('keydown',e=>{if(e.key==='Enter'&&!e.isComposing){e.preventDefault();snapNow();}});
});

/* ---------- 10) React & FileUploadCenter Integration Bridge ---------- */
function audPage(delta){AUD_PAGE+=delta;renderAudit();}
function resetAudPage(){AUD_PAGE=0;renderAudit();}

function importParsedRows(rawRows, sourceName){
  const sh=needSheet();if(!sh||!guard(sh))return false;
  if(!Array.isArray(rawRows)||!rawRows.length){toast('ไฟล์นี้ไม่มีข้อมูลตาราง','wn');return false;}
  const rows=rawRows.map(r=>(r||[]).map(v=>String(v??'').trim()));
  const norm=s=>String(s).replace(/\s*\(\/[\d.]+\)\s*$/,'').replace(/\s+/g,' ').trim();
  const hi=rows.findIndex(r=>r.some(v=>/ชื่อ/.test(v)));
  if(hi<0){toast('ไม่พบหัวคอลัมน์ “ชื่อ” ในตารางที่เลือก — ลองส่งเฉพาะรายชื่อไปแท็บ ⚙️ แทน','er',5000);return false;}
  const H=rows[hi].map(norm),ni=H.findIndex(h=>/^ชื่อ/.test(h));
  if(ni<0){toast('ไม่พบคอลัมน์ “ชื่อ-สกุล” ในตารางที่เลือก','er',4500);return false;}
  const ii=H.findIndex(h=>/เลขประจำตัว|รหัสนักเรียน|^รหัส$|^id$/i.test(h)),C=scoreCols(sh),map=[];
  H.forEach((h,j)=>{const c=C.find(x=>norm(x.b)===h);if(c&&!map.some(m=>m.k===c.k))map.push({j,k:c.k});});
  const ti=map.some(m=>/^(t|t2|mid|fin)/.test(m.k))?-1:H.findIndex(h=>/^(คะแนน)?รวม$/.test(h));
  const plan=rows.slice(hi+1).filter(r=>(r[ni]||'')||(ii>=0&&(r[ii]||''))).map(r=>{
    const id=ii>=0?thDigits(r[ii]).replace(/\s+/g,''):'',name=(r[ni]||'').replace(/\s+/g,' ').trim();
    return{r,id,name,s:(id&&sh.stu.find(x=>x.id===id))||(name&&sh.stu.find(x=>x.name===name))||null};});
  if(!plan.length){toast('ไม่พบแถวข้อมูลนักเรียนในตาราง','wn');return false;}
  const nNew=plan.filter(p=>!p.s&&p.name).length,nM=plan.filter(p=>p.s).length;
  mConfirm('📂 นำเข้าข้อมูลสู่รายวิชา '+sheetLabel(sh),`ไฟล์ <b>${esc(sourceName||'ไฟล์ที่อัปโหลด')}</b> · ${plan.length} แถว<br>• ตรงกับนักเรียนเดิม ${nM} คน<br>• นักเรียนใหม่ ${nNew} คน (ไม่มีเลขประจำตัว = เว้นว่าง ไม่รันเลข)<br>• คอลัมน์คะแนนที่จับคู่ได้ ${map.length} คอลัมน์${ti>=0?' + คะแนนรวม':''}
    <br><small>คะแนนเกินเต็มปรับเป็นคะแนนเต็ม · ช่องว่างในไฟล์ไม่ลบคะแนนเดิม · ย้อนได้ด้วย Ctrl+Z</small>`,'นำเข้า',()=>{
    let cells=0,over=0;
    const ok=edit('นำเข้าไฟล์ '+(sourceName||''),()=>{
      plan.forEach(p=>{
        let s=p.s;
        if(!s){if(!p.name)return;s=normStu({id:p.id,name:p.name});sh.stu.push(s);}else if(p.id&&!s.id)s.id=p.id;
        const R=()=>sh.sc[s.uid]||(sh.sc[s.uid]={});
        map.forEach(({j,k})=>{
          const raw=thDigits(p.r[j]||'');if(raw==='')return;
          if(k==='sp'){const x=R();if(raw!==(x.sp||'')){x.sp=raw;cells++;}return;}
          let v=num(raw);if(v==null)return;if(k!=='att'&&!canEditSheet(sh,termOfKey(sh,k)))return;
          const mx=maxOf(sh,k);if(v<0)v=0;if(v>mx){v=mx;over++;}v=r2(v);
          const x=R();if(getScore(x,k)!==v){putScore(x,k,v);cells++;}
        });
        if(ti>=0){const v=num(thDigits(p.r[ti]||''));if(v!=null){const x=R();if(!hasAny(x)){x.qt=r2(clamp(v,0,100));delete x.qg;cells++;}}}
        if(sh.sc[s.uid]&&!Object.keys(sh.sc[s.uid]).length)delete sh.sc[s.uid];
      });
      A({type:'data',src:'import',...AU(sh),field:'นำเข้าไฟล์ '+(sourceName||''),n:`ใหม่ ${nNew} คน · ${cells} ช่อง`});
    },{sheet:sh});
    if(ok){
      toast(`📂 นำเข้าแล้ว · นักเรียนใหม่ ${nNew} คน · ${cells} ช่อง${over?` · ปรับคะแนนเกินเต็ม ${over} ช่อง`:''}`,over?'wn':'ok',6000);
      goTab('p2');
    }
  });
  return true;
}

function fillPasteFromArrays(ids, names){
  const pId=$('pasteId'),pNm=$('pasteName');
  if(!pId||!pNm){toast('ไม่พบช่องวางรายชื่อ','er');return false;}
  pId.value=(ids||[]).map(x=>String(x??'').trim()).join('\n');
  pNm.value=(names||[]).map(x=>String(x??'').trim()).join('\n');
  goTab('p1');
  setTimeout(()=>{pNm.scrollIntoView({behavior:'smooth',block:'center'});},150);
  toast(`👥 ส่งรายชื่อ ${(names||[]).length} รายการไปแท็บ ⚙️ แล้ว — ตรวจแล้วกด “➕ เพิ่มต่อท้าย” หรือ “🔄 แทนที่ทั้งหมด”`,'ok',5500);
  return true;
}

function getFileImportContext(){
  if(!DB)return{loggedIn:false,canImport:false,canEditCurrent:false,roomLabel:'',sheetLabel:'',studentCount:0};
  const r=curRoom(),sh=curSheet();
  return{
    loggedIn:!!ME,
    canImport:!!(ME&&ME.role!=='viewer'&&!(DB.locks&&DB.locks.system)),
    canEditCurrent:!!(sh&&canEditSheet(sh)),
    roomLabel:r?roomLabel(r):'',
    sheetLabel:sh?sheetLabel(sh):'',
    studentCount:sh&&Array.isArray(sh.stu)?sh.stu.length:0
  };
}

function buildGradingBackupPayload(kind){
  if(!DB)throw new Error('ระบบยังโหลดข้อมูลไม่เสร็จ');
  if(kind==='xlsx'){
    const list=allSheets();
    if(!list.length)throw new Error('ยังไม่มีรายวิชาสำหรับสร้างไฟล์ Excel');
    const blob=makeXlsx(list.map(({room,sheet})=>({name:roomLabel(room)+' '+(sheet.code||sheet.name),rows:scoreRows(sheet)})));
    const fileName=safeName(`คะแนนทุกวิชา_${schoolName()||'ระบบตัดเกรด'}_${todayISO()}`)+'.xlsx';
    const stuSet=new Set();list.forEach(({sheet})=>sheet.stu.forEach(s=>stuSet.add(s.id||s.name||s.uid)));
    return{blob,fileName,mimeType:'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',schoolName:schoolName()||'',roomCount:DB.rooms.length,studentCount:stuSet.size};
  }
  const fileName=safeName(`สำรองทั้งระบบ_${schoolName()||'ระบบตัดเกรด'}_${todayISO()}`)+'.json';
  const blob=new Blob([JSON.stringify({app:'grade-system',ver:VER,scope:'all',t:Date.now(),by:ME?ME.name:'',school:schoolName(),data:DB})],{type:'application/json'});
  const stuSet=new Set();allSheets().forEach(({sheet})=>sheet.stu.forEach(s=>stuSet.add(s.id||s.name||s.uid)));
  return{blob,fileName,mimeType:'application/json',schoolName:schoolName()||'',roomCount:DB.rooms.length,studentCount:stuSet.size};
}

function attachWindowGlobals(){
  const fns={
    $,audPage,resetAudPage,selRoom,selSheet,delStu,fixPick,qToggle,histDl,histRestore,cloudHistDl,cloudHistRestore,
    unlockSheet,unlockSystem,reqDecide,reqCancel,cuApprove,cuAssign,cuEdit,cuSet,
    luEdit,luReset,luAssign,luDel,openUnlock,relockNow,goTab,openLock,renderAudit,
    lgEye,lgSetup,lgLogin,togglePw,doLogin,doRegister,pwStrength,doForgot,checkApproval,
    gShow,saveFbCfg,closeCloudGate,cloudSignOut,mClose,openChangePw,doLogout,
    upLogo,delLogo,centerSign,resetSign,autoFit,resetFont,printCoverOnly,
    addRoom,addSubject,applySubj,copyRoster,copyCfg,delSheet,delRoom,genCode,setED,
    addTask,delTask,resetTasks,copyT1toT2,doPaste,splitPaste,clearPaste,addRow,cleanAllNames,
    saveJSON,loadJSON,saveApp,wipe,setTV,resetFilter,selAll,selInvert,importFile,exportExcel,exportCSV,
    printAnnounce,printCards,quickLock,genSessions,clearSessions,fillAllAttend,applyAttPercent,
    printAttend,dpOpen,addRd,delRd,resetRd,addCh,delCh,resetCh,addAc,delAc,resetAc,
    fillFull,clearFull,acPassAll,printAssess,printRisk,printRiskList,printMissMatrix,
    exportRisk,copyRisk,renderFix,saveFix,printFixOne,printFixAll,clearFix,
    printOverview,printRiskAll,onRpRoom,renderQuick,qFillCol,qSaveAll,rpSel,printReport,
    printRpSummary,exportRp,renderCompare,printCompare,exportCompare,applyAY,archiveYear,promoteYear,
    onPfRoom,renderProfile,pfCopyFromRoster,printProfileAll,exportProfile,
    runVerify,printVerify,lockAfterVerify,openCloudLogin,fbConnect,fbDisconnect,fbPullNow,fbPush,
    auditSyncNow,loadCloudHist,gShowCfg,copyInvite,copyRules,gdAuth,gdUp,gdOpen,gdLogout,
    snapNow,clearHist,unlockRoomAll,renderLockPane,saveLockCfg,clearAuditFilter,exportAudit,
    printAudit,purgeAudit,openEditMe,renderUsers,luAdd,refreshUsers,exportUsers,saveSecCfg,
    printManual,applyPending,doUndo,doRedo,toast,importPayload,importParsedRows,fillPasteFromArrays,
    exportXlsx,exportCSVRows,getFileImportContext,buildGradingBackupPayload
  };
  Object.assign(window,fns);
}

export function initGradingApp(){
  if(window.__GS_INITED)return;
  window.__GS_INITED=true;
  attachWindowGlobals();
  coreInit();
  loadEmbed();
  APP_SRC=captureAppSrc();
  boot();
}

export {
  audPage,resetAudPage,selRoom,selSheet,delStu,fixPick,qToggle,histDl,histRestore,cloudHistDl,cloudHistRestore,
  unlockSheet,unlockSystem,reqDecide,reqCancel,cuApprove,cuAssign,cuEdit,cuSet,
  luEdit,luReset,luAssign,luDel,openUnlock,relockNow,goTab,openLock,renderAudit,
  lgEye,lgSetup,lgLogin,togglePw,doLogin,doRegister,pwStrength,doForgot,checkApproval,
  gShow,saveFbCfg,closeCloudGate,cloudSignOut,mClose,openChangePw,doLogout,
  upLogo,delLogo,centerSign,resetSign,autoFit,resetFont,printCoverOnly,
  addRoom,addSubject,applySubj,copyRoster,copyCfg,delSheet,delRoom,genCode,setED,
  addTask,delTask,resetTasks,copyT1toT2,doPaste,splitPaste,clearPaste,addRow,cleanAllNames,
  saveJSON,loadJSON,saveApp,wipe,setTV,resetFilter,selAll,selInvert,importFile,exportExcel,exportCSV,
  printAnnounce,printCards,quickLock,genSessions,clearSessions,fillAllAttend,applyAttPercent,
  printAttend,dpOpen,addRd,delRd,resetRd,addCh,delCh,resetCh,addAc,delAc,resetAc,
  fillFull,clearFull,acPassAll,printAssess,printRisk,printRiskList,printMissMatrix,
  exportRisk,copyRisk,renderFix,saveFix,printFixOne,printFixAll,clearFix,
  printOverview,printRiskAll,onRpRoom,renderQuick,qFillCol,qSaveAll,rpSel,printReport,
  printRpSummary,exportRp,renderCompare,printCompare,exportCompare,applyAY,archiveYear,promoteYear,
  onPfRoom,renderProfile,pfCopyFromRoster,printProfileAll,exportProfile,
  runVerify,printVerify,lockAfterVerify,openCloudLogin,fbConnect,fbDisconnect,fbPullNow,fbPush,
  auditSyncNow,loadCloudHist,gShowCfg,copyInvite,copyRules,gdAuth,gdUp,gdOpen,gdLogout,
  snapNow,clearHist,unlockRoomAll,renderLockPane,saveLockCfg,clearAuditFilter,exportAudit,
  printAudit,purgeAudit,openEditMe,renderUsers,luAdd,refreshUsers,exportUsers,saveSecCfg,
  printManual,applyPending,doUndo,doRedo,toast,importPayload,importParsedRows,fillPasteFromArrays,
  exportXlsx,exportCSVRows,getFileImportContext,buildGradingBackupPayload
};

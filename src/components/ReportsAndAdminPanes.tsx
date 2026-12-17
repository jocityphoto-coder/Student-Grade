import {
  applyAY,
  archiveYear,
  auditSyncNow,
  clearAuditFilter,
  clearHist,
  cloudSignOut,
  copyInvite,
  copyRules,
  exportAudit,
  exportCompare,
  exportProfile,
  exportRp,
  exportUsers,
  fbConnect,
  fbDisconnect,
  fbPullNow,
  fbPush,
  gShowCfg,
  gdAuth,
  gdLogout,
  gdOpen,
  gdUp,
  loadCloudHist,
  lockAfterVerify,
  luAdd,
  onPfRoom,
  onRpRoom,
  openChangePw,
  openCloudLogin,
  openEditMe,
  openLock,
  pfCopyFromRoster,
  printAudit,
  printCompare,
  printManual,
  printOverview,
  printProfileAll,
  printReport,
  printRiskAll,
  printRpSummary,
  printVerify,
  promoteYear,
  purgeAudit,
  qFillCol,
  qSaveAll,
  refreshUsers,
  renderCompare,
  renderLockPane,
  renderProfile,
  renderQuick,
  renderUsers,
  resetAudPage,
  rpSel,
  runVerify,
  saveLockCfg,
  saveSecCfg,
  snapNow,
  unlockRoomAll,
} from '../engine/gradingEngine.js';

export default function ReportsAndAdminPanes() {
  return (
    <>
      {/* ================= p6 : 📊 สรุป & รายงาน ================= */}
      <div className="pane" id="p6">
        <div className="roomBar" id="rbP6" />

        <div className="card">
          <h2>
            📊 สรุปผลการเรียนรายวิชา{' '}
            <span id="sumTitle" className="text-[13px] font-semibold text-[#0f172a]" />
          </h2>
          <div className="row mb-2.5">
            <button type="button" className="b1" onClick={() => printOverview()}>
              🖨 สรุปทุกรายวิชา / ทุกห้อง
            </button>
            <button type="button" className="b4" onClick={() => printRiskAll()}>
              🖨 นักเรียนที่ต้องซ่อม (ทุกวิชา)
            </button>
            <label className="ckb">
              <input type="checkbox" id="ckCover2" /> แนบหน้าปกนำหน้ารายงาน
            </label>
          </div>
          <div className="boxes" id="boxes" />
        </div>
      </div>

      {/* ================= p7 : 📚 รายงานประจำตัว ================= */}
      <div className="pane" id="p7">
        <div className="roomBar" id="rbP7" />

        <div className="card">
          <h2>📄 หัวเอกสารรายงานประจำตัว</h2>
          <div className="row">
            <div className="f">
              <label htmlFor="rpRoom">ห้องเรียน</label>
              <select
                id="rpRoom"
                className="nolk w-[150px]"
                onChange={() => onRpRoom()}
              />
            </div>
            <div className="f">
              <label htmlFor="rpTag">ป้ายมุมซ้าย</label>
              <input id="rpTag" className="w-[140px]" />
            </div>
            <div className="f">
              <label htmlFor="rpTagR">ป้ายมุมขวา</label>
              <input id="rpTagR" className="w-[110px]" />
            </div>
            <div className="f flex-[1_1_300px]">
              <label htmlFor="rpTitle">ชื่อรายงาน</label>
              <input id="rpTitle" />
            </div>
          </div>
          <div className="row mt-[9px]">
            <label className="ckb">
              <input type="checkbox" id="rpLogo" /> แสดงโลโก้
            </label>
            <label className="ckb">
              <input type="checkbox" id="rpNo" /> แสดงเลขที่
            </label>
            <label className="ckb">
              <input type="checkbox" id="rpWord" /> แสดงระดับประเมินเป็นคำ (ดีเยี่ยม/ดี/ผ่าน)
            </label>
          </div>
        </div>

        <div className="card">
          <h2 className="text-[#0e7490]">⚡ กรอกคะแนนข้ามวิชา (ทั้งห้องในหน้าเดียว)</h2>
          <div className="row mb-[9px]">
            <div className="f">
              <label htmlFor="qMode">โหมด</label>
              <select
                id="qMode"
                className="nolk w-[240px]"
                defaultValue="total"
                onChange={() => renderQuick()}
              >
                <option value="total">คะแนนรวม → ตัดเกรดอัตโนมัติ</option>
                <option value="grade">ระดับผลการเรียน (กำหนดตรง)</option>
                <option value="ch">ระดับคุณลักษณะอันพึงประสงค์</option>
                <option value="rd">ระดับอ่าน คิดวิเคราะห์ เขียน</option>
                <option value="ac">ผลกิจกรรมพัฒนาผู้เรียน</option>
                <option value="note">ผลพิเศษ (ร/มส/มก/ผ/มผ)</option>
              </select>
            </div>
            <div className="f">
              <label htmlFor="qFill">เติมค่าลงช่องว่างทั้งหมด</label>
              <input id="qFill" className="nolk w-[130px]" placeholder="เช่น 3 หรือ ผ่าน" />
            </div>
            <button type="button" className="b7 nolk" onClick={() => qFillCol()}>
              ⬇️ เติมทั้งคอลัมน์
            </button>
            <button type="button" className="b3 nolk" onClick={() => qSaveAll()}>
              💾 บันทึกทุกช่องที่กรอก
            </button>
            <span className="cnt ml-auto pb-2" id="qInfo" />
          </div>
          <div className="qhead" id="qHeadInfo" />
          <div className="qbar">
            <span className="lbl">แสดงรายวิชา:</span>
            <span id="qChips" className="flex gap-[5px] flex-wrap" />
          </div>
          <div className="qwrap">
            <table>
              <thead id="qHead" />
              <tbody id="qBody" data-nav="1" />
            </table>
          </div>
          <p className="hint">
            วิชาที่ล็อก หรือที่ท่านไม่มีสิทธิ์ จะเป็นสีเทา · ค่าที่กรอกจากหน้านี้ใช้เมื่อวิชานั้นยังไม่มีคะแนนรายช่อง
            (ไม่ทับคะแนนที่กรอกละเอียดไว้แล้ว)
          </p>
        </div>

        <div className="card">
          <h2>
            🖨 พิมพ์รายงานประจำตัว <span className="cnt" id="rpInfo" />
          </h2>
          <div className="row mb-[9px]">
            <button type="button" className="b2 nolk" onClick={() => rpSel(true)}>
              ☑ เลือกทั้งหมด
            </button>
            <button type="button" className="b2 nolk" onClick={() => rpSel(false)}>
              ☐ ยกเลิกเลือก
            </button>
            <button type="button" className="b1 nolk" onClick={() => printReport('all')}>
              🖨 รายงาน (ทุกคน)
            </button>
            <button type="button" className="b1 nolk" onClick={() => printReport('sel')}>
              🖨 รายงาน (ที่เลือก)
            </button>
            <button type="button" className="b5 nolk" onClick={() => printRpSummary()}>
              🖨 ตารางสรุปส่งวิชาการ
            </button>
            <button type="button" className="b3 nolk" onClick={() => exportRp()}>
              📗 Export Excel
            </button>
          </div>
          <div className="tw">
            <table>
              <thead id="rpHead" />
              <tbody id="rpBody" />
            </table>
          </div>
        </div>
      </div>

      {/* ================= p8 : 📈 เปรียบเทียบพัฒนาการ ================= */}
      <div className="pane" id="p8">
        <div className="roomBar" id="rbP8" />

        <div className="card cmp">
          <h2>
            📈 เปรียบเทียบพัฒนาการ ภาคเรียนที่ 1 ↔ 2 <span className="badge" id="cmpDown">0 คนคะแนนตก</span>
          </h2>
          <div className="note" id="cmWarn" style={{ display: 'none' }}>
            ⚠️ ใช้ได้กับรายวิชาที่เปิด <b>โหมดตัดเกรดรายปี</b> — เปิดได้ที่แท็บ ⚙️ การ์ด “📆 รูปแบบการตัดเกรด”
          </div>
          <div className="row">
            <div className="f">
              <label htmlFor="cmScope">ขอบเขต</label>
              <select
                id="cmScope"
                className="w-[220px]"
                defaultValue="sheet"
                onChange={() => renderCompare()}
              >
                <option value="sheet">รายวิชาปัจจุบัน</option>
                <option value="room">เฉลี่ยทุกวิชา (รายปี) ในห้อง</option>
              </select>
            </div>
            <div className="f">
              <label htmlFor="cmDrop">เกณฑ์ ± (คะแนน)</label>
              <input
                id="cmDrop"
                type="number"
                min="0"
                step="0.5"
                defaultValue="2"
                className="w-[110px]"
                onInput={() => renderCompare()}
              />
            </div>
            <div className="f">
              <label htmlFor="cmFilter">แสดง</label>
              <select
                id="cmFilter"
                className="w-[140px]"
                defaultValue=""
                onChange={() => renderCompare()}
              >
                <option value="">ทุกคน</option>
                <option value="dn">▼ ลดลง</option>
                <option value="up">▲ ดีขึ้น</option>
                <option value="eq">● คงที่</option>
              </select>
            </div>
            <div className="f">
              <label htmlFor="cmSort">เรียงตาม</label>
              <select
                id="cmSort"
                className="w-[170px]"
                defaultValue="delta"
                onChange={() => renderCompare()}
              >
                <option value="delta">ลดลงมากสุดก่อน</option>
                <option value="deltaD">ดีขึ้นมากสุดก่อน</option>
                <option value="t1">คะแนนภาค 1</option>
                <option value="t2">คะแนนภาค 2</option>
                <option value="name">ชื่อ</option>
                <option value="id">เลขประจำตัว</option>
              </select>
            </div>
            <label className="ckb">
              <input type="checkbox" id="cmCard" onChange={() => renderCompare()} /> แสดงการ์ดกราฟรายคน
            </label>
            <button type="button" className="b1" onClick={() => printCompare()}>
              🖨 พิมพ์รายงาน
            </button>
            <button type="button" className="b3" onClick={() => exportCompare()}>
              📗 Export Excel
            </button>
          </div>
          <div className="row my-2.5">
            <span className="tg g" id="cmUpTxt">
              ดีขึ้น 0 คน
            </span>
            <span className="tg b" id="cmEqTxt">
              คงที่ 0 คน
            </span>
            <span className="tg" id="cmDnTxt">
              ลดลง 0 คน
            </span>
            <span className="hint m-0" id="cmInfo" />
          </div>
          <div className="tw">
            <table>
              <thead id="cmHead" />
              <tbody id="cmBody" />
            </table>
          </div>
          <div className="cmpwrap" id="cmCards" />
        </div>
      </div>

      {/* ================= p9 : 🎓 ปีการศึกษา & ประวัติ ================= */}
      <div className="pane" id="p9">
        <div className="roomBar" id="rbP9" />

        <div className="card yr">
          <h2>
            🎓 ปีการศึกษา &amp; ภาคเรียน{' '}
            <span className="st bg-[#fef3c7] text-[#92400e]" id="ayInfo">
              —
            </span>
          </h2>
          <div className="row">
            <div className="f">
              <label htmlFor="ayYear">ปีการศึกษา (พ.ศ.)</label>
              <input id="ayYear" className="w-[110px]" placeholder="2569" inputMode="numeric" />
            </div>
            <div className="f">
              <label htmlFor="ayTerm">ภาคเรียน</label>
              <select id="ayTerm" className="w-[150px]" defaultValue="1">
                <option value="1">ภาคเรียนที่ 1</option>
                <option value="2">ภาคเรียนที่ 2</option>
                <option value="0">ตลอดปี (รายปี)</option>
              </select>
            </div>
            <div className="f">
              <label htmlFor="ayOpen">วันเปิดภาคเรียน</label>
              <input id="ayOpen" type="date" className="w-[160px]" />
            </div>
            <div className="f">
              <label htmlFor="ayClose">วันปิดภาคเรียน</label>
              <input id="ayClose" type="date" className="w-[160px]" />
            </div>
            <div className="f">
              <label htmlFor="ayAnn">วันประกาศผล</label>
              <input id="ayAnn" type="date" className="w-[160px]" />
            </div>
            <button type="button" className="b1" onClick={() => applyAY()}>
              📌 ใช้กับทุกรายวิชาในระบบ
            </button>
          </div>
          <p className="hint">
            รายวิชาที่ถูกล็อก หรือที่ท่านไม่มีสิทธิ์ จะถูกข้าม · แก้เฉพาะบางวิชาได้ที่แท็บ ⚙️ การ์ด “📆 รูปแบบการตัดเกรด”
          </p>
        </div>

        <div className="card" data-perm="promote">
          <h2>
            📦 สิ้นปีการศึกษา <span className="rbg r-academic">วิชาการ / ผู้ดูแลระบบ</span>
          </h2>
          <div className="row">
            <button type="button" className="b7 nolk" onClick={() => archiveYear()}>
              📦 เก็บถาวรปีการศึกษานี้
            </button>
            <button type="button" className="b6 nolk" onClick={() => promoteYear()}>
              ⏫ เลื่อนชั้นขึ้นปีการศึกษาใหม่
            </button>
          </div>
          <div className="note">
            ⏫ <b>เลื่อนชั้น</b> จะเลื่อนระดับทุกห้อง (ป.1 → ป.2 …) ปรับรหัสวิชาตามชั้นใหม่ และ
            <b>ล้างคะแนน/เวลาเรียน/ประเมิน/สถานะล็อก</b> · รายชื่อ หัวข้อคะแนน และทะเบียนประวัติยังอยู่ ·
            ระบบดาวน์โหลดไฟล์ .json สำรองและบันทึกเวอร์ชันให้ก่อนเสมอ
          </div>
        </div>

        <div className="card">
          <h2>
            🪪 ทะเบียนประวัตินักเรียน <span className="cnt" id="pfCnt" />
          </h2>
          <div className="row mb-[9px]">
            <div className="f">
              <label htmlFor="pfRoom">ห้องเรียน</label>
              <select
                id="pfRoom"
                className="nolk w-[150px]"
                onChange={() => onPfRoom()}
              />
            </div>
            <div className="f">
              <label htmlFor="pfSrc">รายชื่อจาก</label>
              <select
                id="pfSrc"
                className="nolk w-[260px]"
                onChange={() => renderProfile()}
              />
            </div>
            <div className="f flex-[1_1_180px]">
              <label htmlFor="pfQ">🔍 ค้นหา</label>
              <input id="pfQ" className="nolk" onInput={() => renderProfile()} />
            </div>
            <div className="f">
              <label htmlFor="pfView">มุมมอง</label>
              <select
                id="pfView"
                className="nolk w-[150px]"
                defaultValue="table"
                onChange={() => renderProfile()}
              >
                <option value="table">ตาราง (กรอกเร็ว)</option>
                <option value="card">การ์ดรายคน</option>
              </select>
            </div>
            <button type="button" className="b2 nolk" onClick={() => pfCopyFromRoster()}>
              🔄 ดึงรายชื่อล่าสุด
            </button>
            <button type="button" className="b1 nolk" onClick={() => printProfileAll()}>
              🖨 พิมพ์ทะเบียนประวัติ
            </button>
            <button type="button" className="b3 nolk" onClick={() => exportProfile()}>
              📗 Export Excel
            </button>
          </div>
          <div className="tw sl" id="pfTableWrap">
            <table>
              <thead id="pfHead" />
              <tbody id="pfBody" data-nav="1" />
            </table>
          </div>
          <div className="prof" id="pfCards" style={{ display: 'none' }} />
          <p className="hint">
            บันทึกอัตโนมัติทันทีที่กรอก · เลขบัตรประชาชนตรวจหลักสุดท้ายให้ (กรอบแดง = ไม่ถูกต้อง) ·
            ศาสนา/สัญชาติพิมพ์เองหรือเลือกจากรายการ · หมู่เลือดกดซ้ำเพื่อยกเลิก
            <br />
            🔒 สิทธิ์ “ผู้ดูอย่างเดียว” เห็นเลขบัตร ที่อยู่ และเบอร์โทรแบบปิดบางส่วน ·
            การแก้ข้อมูลส่วนบุคคลบันทึกใน Audit Log โดยไม่เก็บค่าจริง
          </p>
        </div>
      </div>

      {/* ================= p10 : ✅ ตรวจสอบก่อนประกาศผล ================= */}
      <div className="pane" id="p10">
        <div className="roomBar" id="rbP10" />

        <div className="card vf">
          <h2>
            ✅ ตรวจสอบความถูกต้องก่อนประกาศผล{' '}
            <span className="hint m-0 ml-auto" id="vfTime" />
          </h2>
          <div className="row">
            <div className="f">
              <label htmlFor="vfScope">ขอบเขต</label>
              <select id="vfScope" className="nolk w-[220px]" defaultValue="sheet">
                <option value="sheet">รายวิชาปัจจุบัน</option>
                <option value="room">ทุกรายวิชาในห้องนี้</option>
                <option value="all">ทั้งระบบ</option>
              </select>
            </div>
            <button type="button" className="b7 nolk" onClick={() => runVerify()}>
              🔍 เริ่มตรวจสอบ
            </button>
            <button type="button" className="b1 nolk" onClick={() => printVerify()}>
              🖨 พิมพ์ผลการตรวจ
            </button>
            <button
              type="button"
              className="b4 nolk"
              id="vfLockBtn"
              onClick={() => lockAfterVerify()}
              data-perm="lock"
              disabled
            >
              🔒 ผ่านแล้ว → ล็อกผลการเรียน
            </button>
          </div>
          <div className="vscore" id="vfScore" />
          <div className="vlist" id="vfList" />
          <p className="hint">
            ❌ ต้องแก้ = ห้ามประกาศผลจนกว่าจะแก้ · ⚠️ คำเตือน = ควรตรวจ แต่ประกาศได้ · ปุ่มล็อกจะกดได้เมื่อไม่มีรายการ ❌
          </p>
        </div>
      </div>

      {/* ================= p11 : ☁️ คลาวด์ ================= */}
      <div className="pane" id="p11">
        <div className="card ad" id="lcCloud">
          <h2>🔐 บัญชีคลาวด์ (Firebase)</h2>
          <div className="row">
            <span className="st" id="lcSt">
              <span className="dot" />
              <span id="lcTxt">ยังไม่ได้เชื่อมบัญชีคลาวด์</span>
            </span>
            <button type="button" className="b9 nolk" id="lcIn" onClick={() => openCloudLogin()}>
              ☁️ เข้าสู่ระบบ / สมัครบัญชีคลาวด์
            </button>
            <button
              type="button"
              className="b2 nolk"
              id="lcOut"
              onClick={() => void cloudSignOut()}
              style={{ display: 'none' }}
            >
              ⏏ ออกจากบัญชีคลาวด์ (ใช้บัญชีในเครื่องต่อ)
            </button>
            <label className="ckb">
              <input type="checkbox" id="lcAuto" className="nolk" defaultChecked />{' '}
              เชื่อมบัญชีคลาวด์อัตโนมัติหลังเข้าโปรแกรม
            </label>
          </div>
          <div className="note">
            🔐 <b>บัญชีในเครื่อง</b> ใช้ล็อกการเข้าโปรแกรม · <b>บัญชีคลาวด์</b> ใช้ซิงก์ข้อมูลหลายเครื่อง —
            ขณะเชื่อมคลาวด์ ระบบใช้สิทธิ์ตามที่ผู้ดูแลระบบกำหนดบนคลาวด์ และตรวจสิทธิ์ที่เซิร์ฟเวอร์ผ่าน
            Security Rules · เปิดจากไฟล์ในเครื่อง (file://) ใช้คลาวด์ไม่ได้ ต้องโฮสต์บนเว็บ https
          </div>
        </div>

        <div className="card">
          <h2>🔄 สถานะการซิงก์</h2>
          <div className="row">
            <span className="st" id="fbSt">
              <span className="dot" />
              <span id="fbTxt">ออฟไลน์ (เก็บในเครื่อง)</span>
            </span>
            <span className="st" id="fbSch">
              <span className="dot" />
              <span id="fbSchTxt">รหัสโรงเรียน: —</span>
            </span>
            <span className="st" id="fbAcc">
              <span className="dot" />
              <span id="fbAccTxt">บัญชี: —</span>
            </span>
            <span className="st" id="auSyncSt">
              <span className="dot" />
              <span id="auSyncTxt">รอซิงก์ 0 รายการ</span>
            </span>
          </div>
          <div className="row mt-[9px]">
            <button type="button" className="b3 nolk" onClick={() => void fbConnect()}>
              🔗 เชื่อมต่อ / ซิงก์
            </button>
            <button type="button" className="b2 nolk" onClick={() => fbDisconnect()}>
              ⏹ หยุดซิงก์
            </button>
            <button type="button" className="b7 nolk" onClick={() => fbPullNow()}>
              ⬇️ ดึงข้อมูลล่าสุดทับ
            </button>
            <button type="button" className="b1 nolk" onClick={() => fbPush()}>
              ⬆️ ส่งข้อมูลขึ้นทั้งหมด
            </button>
            <button type="button" className="b5 nolk" onClick={() => void auditSyncNow()}>
              📜 ซิงก์ Audit Log
            </button>
            <button type="button" className="b8 nolk" onClick={() => void loadCloudHist()}>
              🕘 ประวัติเวอร์ชันบนคลาวด์
            </button>
            <label className="ckb">
              <input type="checkbox" id="cbAuto" className="nolk" defaultChecked />{' '}
              ส่งขึ้นคลาวด์อัตโนมัติทุกครั้งที่แก้
            </label>
          </div>
          <div className="who" id="who" />
        </div>

        <div className="card" data-perm="users">
          <h2>⚙️ ตั้งค่า Firebase (ผู้ดูแลระบบ — ทำครั้งเดียว)</h2>
          <ol className="pl-5 text-[12.5px] leading-[1.9]">
            <li>
              เข้า <b>console.firebase.google.com</b> → สร้างโปรเจกต์ → เพิ่มแอป <b>Web (&lt;/&gt;)</b>
            </li>
            <li>
              <b>Authentication</b> → Sign-in method → เปิด <b>Email/Password</b> · แท็บ Settings →
              Authorized domains → เพิ่มโดเมนเว็บของโรงเรียน
            </li>
            <li>
              <b>Realtime Database</b> → Create database → แท็บ <b>Rules</b> → วางกฎจากกล่องด้านล่าง →{' '}
              <b>Publish</b>
            </li>
            <li>
              โฮสต์ไฟล์นี้บนเว็บ https (GitHub Pages / Firebase Hosting) → เปิดเว็บ → แท็บ ☁️ → กด ⚙️
              ด้านล่าง แล้วกรอก apiKey / authDomain / databaseURL
            </li>
            <li>
              สมัครบัญชีคลาวด์คนแรก (ได้สิทธิ์ผู้ดูแลระบบบนคลาวด์) → กด <b>🔗 คัดลอกลิงก์เชิญ</b> ส่งให้ครู
            </li>
          </ol>
          <div className="row mt-1.5">
            <button type="button" className="b9 nolk" onClick={() => gShowCfg()}>
              ⚙️ ตั้งค่าการเชื่อมต่อ
            </button>
            <button type="button" className="b3 nolk" onClick={() => copyInvite()}>
              🔗 คัดลอกลิงก์เชิญครู
            </button>
            <button type="button" className="b7 nolk" onClick={() => copyRules()}>
              📋 คัดลอก Security Rules
            </button>
          </div>
          <pre id="rulesBox" className="mt-[9px] max-h-[280px]" />
          <p className="hint">
            กฎนี้ให้เซิร์ฟเวอร์ตรวจว่า ครูเขียนได้เฉพาะรายวิชาของตน · รายวิชาที่ล็อกเขียนได้เฉพาะช่วงที่เปิดให้ ·
            ผู้สมัครตั้งสิทธิ์ให้ตนเองไม่ได้ · Audit Log ลบ/แก้ไม่ได้
          </p>
        </div>

        <div className="card">
          <h2>🌐 สำรองไฟล์ไป Google Drive</h2>
          <div className="row">
            <div className="f flex-[1_1_300px]">
              <label htmlFor="gdId">OAuth Client ID</label>
              <input
                id="gdId"
                className="nolk"
                placeholder="xxxxxxxx.apps.googleusercontent.com"
                spellCheck={false}
              />
            </div>
            <div className="f flex-[1_1_260px]">
              <label htmlFor="gdFolder">ลิงก์หรือรหัสโฟลเดอร์ (เว้นว่าง = My Drive)</label>
              <input id="gdFolder" className="nolk" spellCheck={false} />
            </div>
            <span className="st" id="gdSt">
              <span className="dot" />
              <span id="gdTxt">ยังไม่ได้เชื่อมต่อ</span>
            </span>
          </div>
          <div className="row mt-[9px]">
            <button type="button" className="b1 nolk" onClick={() => void gdAuth()}>
              🔑 เชื่อมต่อ Google
            </button>
            <button type="button" className="b3 nolk" onClick={() => void gdUp('json')}>
              📤 อัปโหลด .json ทั้งระบบ
            </button>
            <button type="button" className="b3 nolk" onClick={() => void gdUp('xlsx')}>
              📤 อัปโหลด Excel ทุกวิชา
            </button>
            <button type="button" className="b2 nolk" onClick={() => gdOpen()}>
              📁 เปิดโฟลเดอร์
            </button>
            <button type="button" className="b2 nolk" onClick={() => gdLogout()}>
              ⏏ ยกเลิกการเชื่อมต่อ
            </button>
          </div>
          <p className="hint">
            ใช้ได้เมื่อเปิดผ่านเว็บ https · ต้องสร้าง OAuth Client ID (Web) ใน Google Cloud Console และเพิ่มโดเมนเว็บใน
            Authorized JavaScript origins
          </p>
        </div>
      </div>

      {/* ================= p12 : 🕘 ประวัติเวอร์ชัน ================= */}
      <div className="pane" id="p12">
        <div className="card">
          <h2>
            🕘 ประวัติเวอร์ชัน (ในเครื่องนี้) <span className="cnt" id="hsCnt" />
          </h2>
          <div className="row mb-[9px]">
            <div className="f flex-[1_1_280px]">
              <label htmlFor="hsNote">หมายเหตุเวอร์ชัน</label>
              <input id="hsNote" className="nolk" placeholder="เช่น ก่อนประกาศผลภาคเรียนที่ 1" />
            </div>
            <button type="button" className="b3 nolk" onClick={() => snapNow()}>
              💾 บันทึกเวอร์ชันตอนนี้
            </button>
            <button type="button" className="b8 nolk" onClick={() => void loadCloudHist()}>
              ☁️ ประวัติบนคลาวด์
            </button>
            <button
              type="button"
              className="b4 nolk ml-auto"
              onClick={() => clearHist()}
              data-perm="danger"
            >
              🗑 ล้างประวัติทั้งหมด
            </button>
          </div>
          <div className="tw sl">
            <table>
              <thead>
                <tr>
                  <th>ที่</th>
                  <th>วัน/เวลา</th>
                  <th>ผู้บันทึก</th>
                  <th>ที่มา</th>
                  <th>หมายเหตุ</th>
                  <th>วิชา</th>
                  <th>นักเรียน</th>
                  <th>จัดการ</th>
                </tr>
              </thead>
              <tbody id="hsBody" />
            </table>
          </div>
          <p className="hint">
            เก็บ 20 เวอร์ชันล่าสุด · ระบบบันทึกให้อัตโนมัติก่อนล็อก ลบ เลื่อนชั้น และโหลดไฟล์ ·{' '}
            <b>↺ ย้อน</b> ใช้ได้เฉพาะวิชาการ/ผู้ดูแลระบบ (สถานะล็อกปัจจุบันไม่ถูกย้อน) · 💾 ดาวน์โหลดเวอร์ชันเป็นไฟล์ได้ทุกคน
          </p>
        </div>
      </div>

      {/* ================= p13 : 🔒 ล็อกผลการเรียน ================= */}
      <div className="pane" id="p13">
        <div className="roomBar" id="rbP13" />

        <div className="aGrid">
          <div className="aStat hi">
            <div className="n" id="lkNAll">
              0
            </div>
            <div className="l">รายวิชาทั้งหมด</div>
          </div>
          <div className="aStat">
            <div className="n text-[#b91c1c]" id="lkNOn">
              0
            </div>
            <div className="l">🔒 ล็อกแล้ว</div>
          </div>
          <div className="aStat">
            <div className="n text-[#166534]" id="lkNOpen">
              0
            </div>
            <div className="l">🔓 เปิดชั่วคราว</div>
          </div>
          <div className="aStat">
            <div className="n text-[#475569]" id="lkNFree">
              0
            </div>
            <div className="l">ยังไม่ล็อก</div>
          </div>
          <div className="aStat">
            <div className="n text-[#b45309]" id="lkNReq">
              0
            </div>
            <div className="l">📨 คำขอรออนุมัติ</div>
          </div>
        </div>

        <div className="card lk">
          <h2>🔒 ล็อกผลการเรียน</h2>
          <div className="row">
            <button type="button" className="b4 nolk" onClick={() => openLock('sheet')} data-perm="lock">
              🔒 ล็อกรายวิชานี้
            </button>
            <button type="button" className="b4 nolk" onClick={() => openLock('room')} data-perm="lock">
              🔒 ล็อกทุกวิชาในห้อง
            </button>
            <button
              type="button"
              className="b6 nolk"
              id="lkTermBtn"
              onClick={() => openLock('term1')}
              data-perm="lockFinal"
            >
              🔒 ล็อกเฉพาะภาคเรียนที่ 1
            </button>
            <button
              type="button"
              className="b4 nolk bg-[#7f1d1d]"
              onClick={() => openLock('all')}
              data-perm="lockFinal"
            >
              🔒 ล็อกทุกวิชาในระบบ
            </button>
            <button
              type="button"
              className="b5 nolk"
              onClick={() => openLock('system')}
              data-perm="lockSystem"
            >
              🛑 ล็อกทั้งระบบ (SYSTEM)
            </button>
            <button
              type="button"
              className="b2 nolk"
              onClick={() => unlockRoomAll()}
              data-perm="unlock"
            >
              🔓 ปลดล็อกทุกวิชาในห้อง
            </button>
          </div>
          <table className="mt-2.5 whitespace-normal text-[12px]">
            <thead>
              <tr>
                <th>ระดับ</th>
                <th>ใช้เมื่อ</th>
                <th>ใครล็อกได้</th>
                <th>ใครเปิดแก้ได้</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>
                  <span className="rbg l-draft">DRAFT</span>
                </td>
                <td className="text-left">ส่งผลให้วิชาการตรวจ</td>
                <td>ครูผู้สอน ขึ้นไป</td>
                <td className="text-left">ครูเจ้าของวิชาเปิดเองได้ (ระบุเหตุผล)</td>
              </tr>
              <tr>
                <td>
                  <span className="rbg l-final">FINAL</span>
                </td>
                <td className="text-left">หลังประกาศผล</td>
                <td>วิชาการ / ผู้ดูแลระบบ</td>
                <td className="text-left">ครูต้องส่งคำขอ → วิชาการอนุมัติ</td>
              </tr>
              <tr>
                <td>
                  <span className="rbg l-system">SYSTEM</span>
                </td>
                <td className="text-left">ปิดระบบทั้งหมด (สิ้นปี/ตรวจสอบ)</td>
                <td>ผู้ดูแลระบบ</td>
                <td className="text-left">ผู้ดูแลระบบเท่านั้น</td>
              </tr>
            </tbody>
          </table>
        </div>

        <div className="card">
          <h2>
            📋 สถานะรายวิชา — <span id="lkRoomT">—</span>
            <label className="ckb ml-auto">
              <input
                type="checkbox"
                id="lkShowAll"
                className="nolk"
                onChange={() => renderLockPane()}
              />{' '}
              แสดงทุกห้อง
            </label>
          </h2>
          <div className="tw rk">
            <table>
              <thead>
                <tr>
                  <th>ห้อง</th>
                  <th>รหัส</th>
                  <th>รายวิชา</th>
                  <th>ครูผู้สอน</th>
                  <th>สถานะ</th>
                  <th>ระดับ</th>
                  <th>ล็อกโดย</th>
                  <th>เมื่อ</th>
                  <th>เปิดถึง</th>
                  <th>เหตุผล/หมายเหตุ</th>
                  <th>จัดการ</th>
                </tr>
              </thead>
              <tbody id="lkBody" />
            </table>
          </div>
        </div>

        <div className="card">
          <h2>
            📨 คำขอเปิดแก้ไข <span className="badge" id="lkReqCnt">0</span>
          </h2>
          <div className="tw">
            <table>
              <thead>
                <tr>
                  <th>วัน/เวลา</th>
                  <th>ผู้ขอ</th>
                  <th>ห้อง · รายวิชา</th>
                  <th colSpan={2}>เหตุผล</th>
                  <th>ระยะเวลา</th>
                  <th>สถานะ</th>
                  <th>จัดการ</th>
                </tr>
              </thead>
              <tbody id="lkReqBody" />
            </table>
          </div>
        </div>

        <div className="card" data-perm="lockFinal">
          <h2>
            ⚙️ ตั้งค่าการปลดล็อก <span className="hint m-0">(มีผลกับเครื่องนี้)</span>
          </h2>
          <div className="row">
            <div className="f">
              <label htmlFor="lkDefMin">ระยะเวลาเปิดเริ่มต้น</label>
              <select id="lkDefMin" className="nolk w-[140px]" defaultValue="30">
                <option value="30">30 นาที</option>
                <option value="60">1 ชั่วโมง</option>
                <option value="180">3 ชั่วโมง</option>
                <option value="480">8 ชั่วโมง</option>
              </select>
            </div>
            <div className="f">
              <label htmlFor="lkWarn">เตือนก่อนหมดเวลา</label>
              <select id="lkWarn" className="nolk w-[140px]" defaultValue="0">
                <option value="0">ไม่เตือน</option>
                <option value="1">1 นาที</option>
                <option value="5">5 นาที</option>
                <option value="10">10 นาที</option>
              </select>
            </div>
            <div className="f">
              <label htmlFor="lkIdle">ออกจากระบบเมื่อไม่ใช้งาน</label>
              <select id="lkIdle" className="nolk w-[160px]" defaultValue="0">
                <option value="0">ไม่ออกอัตโนมัติ</option>
                <option value="15">15 นาที</option>
                <option value="30">30 นาที</option>
                <option value="60">1 ชั่วโมง</option>
                <option value="120">2 ชั่วโมง</option>
              </select>
            </div>
            <label className="ckb">
              <input type="checkbox" id="lkAuto" className="nolk" /> ล็อกกลับอัตโนมัติเมื่อหมดเวลา
            </label>
            <label className="ckb">
              <input type="checkbox" id="lkMinLen" className="nolk" /> บังคับเหตุผลอย่างน้อย 10 ตัวอักษร
            </label>
            <button type="button" className="b3 nolk" onClick={() => saveLockCfg()}>
              💾 บันทึก
            </button>
          </div>
        </div>
      </div>

      {/* ================= p14 : 📜 Audit Log ================= */}
      <div className="pane" id="p14">
        <div className="aGrid">
          <div className="aStat hi">
            <div className="n" id="aToday">
              0
            </div>
            <div className="l">แก้ไขวันนี้</div>
          </div>
          <div className="aStat">
            <div className="n" id="aMonth">
              0
            </div>
            <div className="l">เดือนนี้</div>
          </div>
          <div className="aStat">
            <div className="n text-[15px]" id="aTopUser">
              —
            </div>
            <div className="l">แก้ไขมากที่สุด</div>
          </div>
          <div className="aStat">
            <div className="n text-[15px]" id="aTopSheet">
              —
            </div>
            <div className="l">รายวิชาที่แก้มากที่สุด</div>
          </div>
          <div className="aStat">
            <div className="n" id="aLockN">
              0
            </div>
            <div className="l">เหตุการณ์ล็อก/ปลดล็อก</div>
          </div>
          <div className="aStat">
            <div className="n" id="aTotal">
              0
            </div>
            <div className="l">ทั้งหมดในเครื่อง</div>
          </div>
          <div className="aStat">
            <div className="n" id="aPend">
              0
            </div>
            <div className="l">รอซิงก์ขึ้นคลาวด์</div>
          </div>
        </div>

        <div className="card ad">
          <h2>📜 ประวัติการแก้ไขข้อมูล (Audit Log)</h2>
          <div className="aFil">
            <div className="f">
              <label htmlFor="afFrom">ตั้งแต่วันที่</label>
              <input id="afFrom" className="nolk" type="date" onChange={() => resetAudPage()} />
            </div>
            <div className="f">
              <label htmlFor="afTo">ถึงวันที่</label>
              <input id="afTo" className="nolk" type="date" onChange={() => resetAudPage()} />
            </div>
            <div className="f">
              <label htmlFor="afUser">ผู้แก้ไข</label>
              <select
                id="afUser"
                className="nolk w-[160px]"
                onChange={() => resetAudPage()}
              />
            </div>
            <div className="f">
              <label htmlFor="afSheet">ห้อง · รายวิชา</label>
              <select
                id="afSheet"
                className="nolk w-[220px]"
                onChange={() => resetAudPage()}
              />
            </div>
            <div className="f">
              <label htmlFor="afType">ประเภท</label>
              <select
                id="afType"
                className="nolk w-[150px]"
                defaultValue=""
                onChange={() => resetAudPage()}
              >
                <option value="">ทั้งหมด</option>
                <option value="score">คะแนน</option>
                <option value="assess">ประเมิน 3 ด้าน</option>
                <option value="attend">เวลาเรียน</option>
                <option value="special">ผลพิเศษ</option>
                <option value="profile">ทะเบียนประวัติ</option>
                <option value="lock">ล็อก/ปลดล็อก</option>
                <option value="user">ผู้ใช้/สิทธิ์</option>
                <option value="data">ข้อมูล/ระบบ</option>
              </select>
            </div>
            <div className="f">
              <label htmlFor="afSrc">ที่มา</label>
              <select
                id="afSrc"
                className="nolk w-[120px]"
                defaultValue=""
                onChange={() => resetAudPage()}
              >
                <option value="">ทั้งหมด</option>
                <option value="manual">manual</option>
                <option value="fill">fill</option>
                <option value="quick">quick</option>
                <option value="import">import</option>
                <option value="fix">fix</option>
                <option value="wipe">wipe</option>
                <option value="lock">lock</option>
                <option value="undo">undo</option>
              </select>
            </div>
            <div className="f flex-[1_1_180px]">
              <label htmlFor="afQ">🔍 ค้นหา (ชื่อ/ช่อง/เหตุผล)</label>
              <input id="afQ" className="nolk" onInput={() => resetAudPage()} />
            </div>
            <label className="ckb bg-white">
              <input type="checkbox" id="afChg" className="nolk" onChange={() => resetAudPage()} />{' '}
              เฉพาะที่ค่าเปลี่ยนจริง
            </label>
            <button type="button" className="b2 nolk" onClick={() => clearAuditFilter()}>
              ↺ ล้างตัวกรอง
            </button>
          </div>
          <div className="row mb-[9px]">
            <button type="button" className="b3 nolk" onClick={() => exportAudit('xlsx')}>
              📗 Export Excel
            </button>
            <button type="button" className="b2 nolk" onClick={() => exportAudit('csv')}>
              📄 CSV
            </button>
            <button type="button" className="b1 nolk" onClick={() => printAudit()}>
              🖨 พิมพ์
            </button>
            <button type="button" className="b5 nolk" onClick={() => void auditSyncNow()}>
              ☁️ ซิงก์กับคลาวด์
            </button>
            <button
              type="button"
              className="b4 nolk"
              onClick={() => purgeAudit()}
              data-perm="users"
            >
              🧹 ล้างรายการเก่าในเครื่อง
            </button>
            <span className="cnt ml-auto pb-2" id="aInfo" />
          </div>
          <div className="tw vs">
            <table>
              <thead>
                <tr>
                  <th>วัน/เวลา</th>
                  <th>ผู้แก้ไข</th>
                  <th>สิทธิ์</th>
                  <th>ห้อง · รายวิชา</th>
                  <th>นักเรียน</th>
                  <th>ช่อง</th>
                  <th>เดิม → ใหม่</th>
                  <th>ที่มา</th>
                  <th>เหตุผล</th>
                </tr>
              </thead>
              <tbody id="aBody" />
            </table>
          </div>
          <div className="row justify-center mt-[9px]" id="aPager" />
          <p className="hint">
            🟩 คะแนนเพิ่ม · 🟥 คะแนนลด/ลบ · ครูผู้สอนเห็นเฉพาะรายการของตน · วิชาการ/ผู้ดูแลระบบเห็นทั้งหมด ·
            การ Undo ไม่ลบประวัติ (บันทึกเป็นรายการใหม่ที่มา <span className="aSrc undo">undo</span>)
          </p>
        </div>
      </div>

      {/* ================= p15 : 👤 ผู้ใช้ & สิทธิ์ ================= */}
      <div className="pane" id="p15">
        <div className="card us">
          <h2>👤 ข้อมูลของฉัน</h2>
          <div className="row items-center">
            <div className="av w-[54px] h-[54px] text-[22px]" id="meAv">
              ?
            </div>
            <div className="flex-1 min-w-[200px]">
              <div className="text-[16px] font-extrabold flex gap-2 items-center flex-wrap">
                <span id="meName">—</span>
                <span className="rbg r-viewer" id="meRole">
                  —
                </span>
              </div>
              <div className="hint mt-0.5" id="meMeta" />
            </div>
            <button type="button" className="b2 nolk" onClick={() => openEditMe()}>
              ✏️ แก้ไขชื่อที่แสดง
            </button>
            <button type="button" className="b1 nolk" onClick={() => openChangePw()}>
              🔑 เปลี่ยนรหัสผ่าน
            </button>
          </div>
          <div className="myPerm" id="myPerm" />
        </div>

        <div className="card" data-perm="users">
          <h2>
            📨 ผู้สมัครรออนุมัติ (บัญชีคลาวด์) <span className="badge" id="usPendCnt">0</span>
          </h2>
          <div className="tw">
            <table>
              <thead>
                <tr>
                  <th>สมัครเมื่อ</th>
                  <th>ชื่อ-สกุล</th>
                  <th>อีเมล</th>
                  <th>ตำแหน่งที่ขอ</th>
                  <th>กำหนดสิทธิ์</th>
                  <th>ห้อง/วิชาที่ดูแล</th>
                  <th>จัดการ</th>
                </tr>
              </thead>
              <tbody id="usPendBody" />
            </table>
          </div>
        </div>

        <div className="card us" data-perm="users">
          <h2>
            👥 จัดการผู้ใช้ <span className="cnt" id="usCnt" />
          </h2>
          <div className="note" id="luWarn" style={{ display: 'none' }} />
          <div className="row mb-[9px]">
            <div className="f flex-[1_1_200px]">
              <label htmlFor="usQ">🔍 ค้นหา ชื่อ/ชื่อผู้ใช้</label>
              <input id="usQ" className="nolk" onInput={() => renderUsers()} />
            </div>
            <div className="f">
              <label htmlFor="usRoleF">สิทธิ์</label>
              <select
                id="usRoleF"
                className="nolk w-[150px]"
                defaultValue=""
                onChange={() => renderUsers()}
              >
                <option value="">ทั้งหมด</option>
                <option value="admin">ผู้ดูแลระบบ</option>
                <option value="academic">วิชาการ</option>
                <option value="teacher">ครูผู้สอน</option>
                <option value="viewer">ผู้ดูอย่างเดียว</option>
              </select>
            </div>
            <div className="f">
              <label htmlFor="usStF">สถานะ</label>
              <select
                id="usStF"
                className="nolk w-[150px]"
                defaultValue=""
                onChange={() => renderUsers()}
              >
                <option value="">ทั้งหมด</option>
                <option value="approved">ใช้งานได้</option>
                <option value="pending">รออนุมัติ</option>
                <option value="rejected">ปฏิเสธ</option>
                <option value="disabled">ระงับการใช้งาน</option>
              </select>
            </div>
            <button type="button" className="b3 nolk" id="luAddBtn" onClick={() => luAdd()}>
              ➕ เพิ่มผู้ใช้
            </button>
            <button type="button" className="b2 nolk" id="usRefresh" onClick={() => refreshUsers()}>
              🔄 รีเฟรช
            </button>
            <button type="button" className="b3 nolk" onClick={() => exportUsers()}>
              📗 Export รายชื่อผู้ใช้
            </button>
          </div>
          <div className="tw">
            <table>
              <thead>
                <tr>
                  <th>ชื่อ-สกุล</th>
                  <th id="usColId">ชื่อผู้ใช้</th>
                  <th>สิทธิ์</th>
                  <th>สถานะ</th>
                  <th>ห้อง/วิชาที่ดูแล</th>
                  <th>เข้าใช้ล่าสุด</th>
                  <th>เพิ่ม/อนุมัติโดย</th>
                  <th>จัดการ</th>
                </tr>
              </thead>
              <tbody id="usBody" />
            </table>
          </div>
          <p className="hint">
            ตอนใช้บัญชีในเครื่อง ตารางนี้แสดง<b>ผู้ใช้ในเครื่องนี้</b> · ตอนเชื่อมคลาวด์ จะแสดง<b>ผู้ใช้บนคลาวด์</b>ของโรงเรียน ·
            ระบบกันการลบ/ลดสิทธิ์ผู้ดูแลระบบคนสุดท้าย
          </p>
        </div>

        <div className="card">
          <h2>🔐 สิทธิ์แต่ละระดับ</h2>
          <div className="tw sl max-h-none">
            <table className="whitespace-normal">
              <thead>
                <tr>
                  <th className="text-left">ความสามารถ</th>
                  <th>ผู้ดูแลระบบ</th>
                  <th>วิชาการ</th>
                  <th>ครูผู้สอน</th>
                  <th>ผู้ดูอย่างเดียว</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td className="text-left">ดู · พิมพ์ · Export</td>
                  <td>✅</td>
                  <td>✅</td>
                  <td>✅</td>
                  <td>✅</td>
                </tr>
                <tr>
                  <td className="text-left">กรอก/แก้คะแนน</td>
                  <td>✅ ทุกวิชา</td>
                  <td>✅ ทุกวิชา</td>
                  <td>✅ วิชาที่ได้รับมอบหมาย/สร้างเอง</td>
                  <td>—</td>
                </tr>
                <tr>
                  <td className="text-left">ล็อก DRAFT</td>
                  <td>✅</td>
                  <td>✅</td>
                  <td>✅ วิชาของตน</td>
                  <td>—</td>
                </tr>
                <tr>
                  <td className="text-left">ล็อก FINAL · อนุมัติคำขอเปิดแก้ไข</td>
                  <td>✅</td>
                  <td>✅</td>
                  <td>—</td>
                  <td>—</td>
                </tr>
                <tr>
                  <td className="text-left">ล็อก SYSTEM</td>
                  <td>✅</td>
                  <td>—</td>
                  <td>—</td>
                  <td>—</td>
                </tr>
                <tr>
                  <td className="text-left">เลื่อนชั้น · เก็บถาวร · ย้อนเวอร์ชัน</td>
                  <td>✅</td>
                  <td>✅</td>
                  <td>—</td>
                  <td>—</td>
                </tr>
                <tr>
                  <td className="text-left">ดู Audit Log</td>
                  <td>✅ ทั้งหมด</td>
                  <td>✅ ทั้งหมด</td>
                  <td>✅ ของตน</td>
                  <td>—</td>
                </tr>
                <tr>
                  <td className="text-left">ลบห้อง/วิชา · โซนอันตราย · จัดการผู้ใช้</td>
                  <td>✅</td>
                  <td>—</td>
                  <td>—</td>
                  <td>—</td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>

        <div className="card" data-perm="users">
          <h2>🛡 ความปลอดภัยการสมัครบัญชีคลาวด์</h2>
          <div className="row">
            <label className="ckb">
              <input type="checkbox" id="secOpenReg" className="nolk" /> เปิดให้สมัครบัญชีคลาวด์
            </label>
            <label className="ckb">
              <input type="checkbox" id="secVerify" className="nolk" /> ต้องยืนยันอีเมลก่อนใช้งาน
            </label>
            <label className="ckb">
              <input type="checkbox" id="secDomainOn" className="nolk" /> จำกัดโดเมนอีเมล
            </label>
            <div className="f">
              <label htmlFor="secDomain">โดเมน</label>
              <input id="secDomain" className="nolk w-[180px]" placeholder="school.ac.th" />
            </div>
            <div className="f">
              <label htmlFor="secMinPw">รหัสผ่านขั้นต่ำ</label>
              <select id="secMinPw" className="nolk w-[110px]" defaultValue="6">
                <option value="6">6 ตัว</option>
                <option value="8">8 ตัว</option>
                <option value="10">10 ตัว</option>
                <option value="12">12 ตัว</option>
              </select>
            </div>
            <button type="button" className="b3 nolk" onClick={() => void saveSecCfg()}>
              💾 บันทึก
            </button>
          </div>
          <p className="hint">
            ใช้กับการสมัครผ่านคลาวด์เท่านั้น · บัญชีในเครื่องเพิ่มได้โดยผู้ดูแลระบบผ่านปุ่ม ➕ เพิ่มผู้ใช้ (รหัสผ่านขั้นต่ำ 6 ตัว)
          </p>
        </div>
      </div>

      {/* ================= p16 : 📖 คู่มือ ================= */}
      <div className="pane" id="p16">
        <div className="row mb-2.5">
          <button type="button" className="b1 nolk" onClick={() => printManual()}>
            🖨 พิมพ์คู่มือ
          </button>
        </div>
        <div className="man" id="manualDoc">
          <h2>📖 คู่มือการใช้งานระบบตัดเกรดนักเรียน</h2>
          <p className="text-center text-[var(--mut)]" id="manLead">
            ฉบับ v8.0
          </p>

          <div className="toc">
            <b>สารบัญ</b>
            <ul>
              <li>
                <a href="#m1">1. ติดตั้งและเริ่มต้นใช้งาน</a>
              </li>
              <li>
                <a href="#m2">2. ปีการศึกษาและภาคเรียน</a>
              </li>
              <li>
                <a href="#m3">3. สร้างห้องเรียนและรายวิชา</a>
              </li>
              <li>
                <a href="#m4">4. โหมดตัดเกรดรายปี</a>
              </li>
              <li>
                <a href="#m5">5. นำเข้ารายชื่อนักเรียน</a>
              </li>
              <li>
                <a href="#m6">6. กรอกคะแนน</a>
              </li>
              <li>
                <a href="#m7">7. Undo / Redo</a>
              </li>
              <li>
                <a href="#m8">8. บันทึกเวลาเรียน</a>
              </li>
              <li>
                <a href="#m9">9. ประเมิน 3 ด้าน</a>
              </li>
              <li>
                <a href="#m10">10. ซ่อมเสริมและแก้ผล</a>
              </li>
              <li>
                <a href="#m11">11. หน้าปกและลงชื่ออนุมัติ</a>
              </li>
              <li>
                <a href="#m12">12. รายงานประจำตัว + กรอกข้ามวิชา</a>
              </li>
              <li>
                <a href="#m13">13. เปรียบเทียบพัฒนาการ</a>
              </li>
              <li>
                <a href="#m14">14. ทะเบียนประวัติ</a>
              </li>
              <li>
                <a href="#m15">15. ตรวจสอบก่อนประกาศผล</a>
              </li>
              <li>
                <a href="#m16">16. บันทึก/โหลดไฟล์</a>
              </li>
              <li>
                <a href="#m17">17. ล้างข้อมูลและรีเซ็ต</a>
              </li>
              <li>
                <a href="#m18">18. ทำงานร่วมกันผ่านคลาวด์</a>
              </li>
              <li>
                <a href="#m19">19. พิมพ์ให้เหมือนกันทุกเครื่อง</a>
              </li>
              <li>
                <a href="#m20">20. ปัญหาที่พบบ่อย</a>
              </li>
              <li>
                <a href="#m21">21. แถบเลือกห้องกลาง</a>
              </li>
              <li>
                <a href="#m22">22. เลขประจำตัวซ้ำ / รหัสภายใน</a>
              </li>
              <li>
                <a href="#m23">23. ช่องศาสนา / สัญชาติ / หมู่เลือด</a>
              </li>
              <li>
                <a href="#m24">24. ใส่คะแนนเต็มทุกช่อง</a>
              </li>
              <li>
                <a href="#m25">25. บล็อกลงชื่ออนุมัติ</a>
              </li>
              <li>
                <a href="#m26">26. ★ ล็อกผลการเรียน</a>
              </li>
              <li>
                <a href="#m27">27. ★ Audit Log</a>
              </li>
              <li>
                <a href="#m28">28. ★ สิทธิ์ผู้ใช้ 4 ระดับ</a>
              </li>
              <li>
                <a href="#m29">29. ★ บัญชีผู้ใช้ในเครื่อง</a>
              </li>
              <li>
                <a href="#m30">30. ★ ปฏิทินเลือกวัน</a>
              </li>
              <li>
                <a href="#m31">31. ★ ตั้งค่าคลาวด์ Firebase</a>
              </li>
            </ul>
          </div>

          <div id="manV7" />

          <h3 className="l" id="m26">
            บทที่ 26 — ★ ล็อกผลการเรียน
          </h3>
          <ol className="step">
            <li>
              แท็บ <b>🔒 ล็อกผลการเรียน</b> หรือปุ่ม <b>🔒 ล็อกรายวิชานี้</b> ในแท็บ ✏️ หรือ{' '}
              <b>🔒 ผ่านแล้ว → ล็อก</b> ในแท็บ ✅
            </li>
            <li>
              เลือกขอบเขต: รายวิชา · ทั้งห้อง · <b>เฉพาะภาคเรียนที่ 1</b> (โหมดรายปี) · ทุกวิชา · ทั้งระบบ
            </li>
            <li>เลือกระดับ DRAFT / FINAL / SYSTEM และใส่หมายเหตุ → ระบบบันทึกเวอร์ชันสำรองก่อนล็อก</li>
            <li>
              ต้องแก้หลังล็อก: กด <b>🔓 ขอเปิดแก้ไข</b> → เลือกเหตุผล + รายละเอียด ≥ 10 ตัวอักษร + ระยะเวลา
            </li>
            <li>
              ระหว่างเปิดแก้ไข มีนาฬิกานับถอยหลังบนแถบผู้ใช้ · หมดเวลาหรือออกจากระบบ = ล็อกกลับอัตโนมัติ
            </li>
          </ol>
          <div className="note">
            ล็อก FINAL: ครูผู้สอนต้องส่งคำขอ → วิชาการ/ผู้ดูแลระบบกด ✅ อนุมัติ ในการ์ด “📨 คำขอเปิดแก้ไข” · การ Undo
            (Ctrl+Z) จะไม่ปลดล็อก
          </div>

          <h3 className="au" id="m27">
            บทที่ 27 — ★ Audit Log
          </h3>
          <p>
            ทุกการแก้ไขถูกบันทึก: <b>ใคร · เมื่อไร · ห้อง/วิชา · นักเรียน · ช่อง · ค่าเดิม → ค่าใหม่ · ที่มา · เหตุผล</b>{' '}
            (ถ้าแก้ระหว่างเปิดล็อก ระบบแนบเหตุผลการเปิดให้อัตโนมัติ)
          </p>
          <table>
            <tbody>
              <tr>
                <th>ที่มา</th>
                <th>ความหมาย</th>
              </tr>
              <tr>
                <td>
                  <span className="aSrc manual">manual</span>
                </td>
                <td>กรอกเองทีละช่อง</td>
              </tr>
              <tr>
                <td>
                  <span className="aSrc fill">fill</span>
                </td>
                <td>ใส่คะแนนเต็ม / เติมทั้งตาราง</td>
              </tr>
              <tr>
                <td>
                  <span className="aSrc quick">quick</span>
                </td>
                <td>กรอกข้ามวิชา</td>
              </tr>
              <tr>
                <td>
                  <span className="aSrc import">import</span>
                </td>
                <td>นำเข้าไฟล์ / วางรายชื่อ</td>
              </tr>
              <tr>
                <td>
                  <span className="aSrc fix">fix</span>
                </td>
                <td>บันทึกผลซ่อม</td>
              </tr>
              <tr>
                <td>
                  <span className="aSrc wipe">wipe</span>
                </td>
                <td>ล้าง/ลบข้อมูล</td>
              </tr>
              <tr>
                <td>
                  <span className="aSrc lock">lock</span>
                </td>
                <td>ล็อก/ปลดล็อก/คำขอ</td>
              </tr>
              <tr>
                <td>
                  <span className="aSrc undo">undo</span>
                </td>
                <td>ยกเลิก/ทำซ้ำ/ย้อนเวอร์ชัน</td>
              </tr>
            </tbody>
          </table>
          <p>
            เก็บในเครื่อง 10,000 รายการล่าสุด · เมื่อเชื่อมคลาวด์ จะส่งขึ้นคลาวด์แบบ<b>ลบ/แก้ไม่ได้</b> · กรอง พิมพ์ และ
            Export Excel/CSV ได้
          </p>

          <h3 className="a" id="m28">
            บทที่ 28 — ★ สิทธิ์ผู้ใช้ 4 ระดับ
          </h3>
          <p>
            ดูตารางเต็มที่แท็บ <b>👤 ผู้ใช้ &amp; สิทธิ์</b> · ปุ่มที่ไม่มีสิทธิ์จะถูกซ่อนอัตโนมัติ ·
            ครูผู้สอนแก้ได้เฉพาะรายวิชาที่<b>สร้างเอง</b> หรือที่ผู้ดูแลระบบ<b>กำหนดให้</b> (ปุ่ม 🏫 ในตารางผู้ใช้)
          </p>

          <h3 className="g" id="m29">
            บทที่ 29 — ★ บัญชีผู้ใช้ในเครื่อง
          </h3>
          <ol className="step">
            <li>
              <b>เปิดครั้งแรก</b> → หน้า <b>🎓 ตั้งค่าเริ่มต้นระบบ</b> → กรอกชื่อที่แสดง · ชื่อผู้ใช้ · รหัสผ่าน (≥ 6
              ตัว) → <b>✅ สร้างบัญชีและเริ่มใช้งาน</b> · <b>ผู้สร้างบัญชีแรกเป็นผู้ดูแลระบบอัตโนมัติ</b>
            </li>
            <li>
              <b>ครั้งถัดไป</b> → หน้า <b>🔑 เข้าใช้งานระบบ</b> · กด F5 ไม่ต้องเข้าใหม่ (จนกว่าจะปิดเบราว์เซอร์) ·
              ติ๊ก “จดจำ 14 วัน” ได้
            </li>
            <li>
              เพิ่มผู้ใช้: แท็บ 👤 → <b>➕ เพิ่มผู้ใช้</b> → เลือกสิทธิ์ → ครูผู้สอนกด 🏫 เพื่อกำหนดห้อง/วิชา
            </li>
            <li>
              สลับผู้ใช้: <b>🚪 ออกจากระบบ</b> → เข้าด้วยบัญชีอื่น (บัญชีไม่ถูกลบ)
            </li>
          </ol>
          <table>
            <tbody>
              <tr>
                <th>ปัญหา</th>
                <th>วิธีแก้</th>
              </tr>
              <tr>
                <td>ลืมรหัสผ่าน</td>
                <td>
                  ผู้ดูแลระบบท่านอื่นกด <b>🔑 ตั้งรหัสใหม่</b> ให้ที่แท็บ 👤
                </td>
              </tr>
              <tr>
                <td>ใส่รหัสผิด 5 ครั้ง</td>
                <td>บัญชีนั้นถูกระงับชั่วคราว 5 นาที</td>
              </tr>
              <tr>
                <td>ผู้ดูแลระบบคนเดียวลืมรหัส</td>
                <td>
                  ต้องล้างข้อมูลเบราว์เซอร์ แล้วโหลดไฟล์ .json สำรองกลับ —{' '}
                  <b>ควรมีผู้ดูแลระบบอย่างน้อย 2 ท่าน</b>
                </td>
              </tr>
            </tbody>
          </table>
          <div className="alert">
            บัญชีในเครื่องเป็นการล็อกหน้าจอบนเครื่องนี้ ไม่ใช่ระบบยืนยันตัวตนผ่านเซิร์ฟเวอร์ · รหัสผ่านเก็บแบบเข้ารหัสทางเดียว
            (SHA-256 + salt) · ถ้าต้องการให้เซิร์ฟเวอร์ตรวจสิทธิ์จริง ให้ใช้บัญชีคลาวด์ (บทที่ 31)
          </div>

          <h3 className="c" id="m30">
            บทที่ 30 — ★ ปฏิทินเลือกวัน
          </h3>
          <ul>
            <li>
              <b>🗓 เพิ่มทีละวัน</b> (แท็บเวลาเรียน): วันที่มีคาบแล้วเป็น<b>สีเขียว</b> · กดวันใดเพิ่มคาบวันนั้นทันที ·
              ใช้ไม่ได้เมื่อวิชาถูกล็อก
            </li>
            <li>
              <b>⏰ กำหนดส่งภายใน</b> (แท็บซ่อม): วันที่ผ่านไปแล้วเลือกไม่ได้ · ใช้ได้แม้วิชาถูกล็อก
              (เป็นค่าสำหรับใบพิมพ์)
            </li>
            <li>
              ◀ ▶ เปลี่ยนเดือน · คลิกชื่อเดือนเพื่อเลือกเดือน/ปี · ปุ่ม วันนี้ / ล้าง / ปิด · กด{' '}
              <span className="kbd">Esc</span> หรือคลิกนอกปฏิทินเพื่อปิด · เสาร์-อาทิตย์เป็นสีแดง
            </li>
          </ul>

          <h3 className="o" id="m31">
            บทที่ 31 — ★ ตั้งค่าคลาวด์ Firebase
          </h3>
          <ol className="step">
            <li>
              ผู้ดูแลระบบทำตามขั้นตอนในการ์ด <b>⚙️ ตั้งค่า Firebase</b> แท็บ ☁️ (สร้างโปรเจกต์ · เปิด
              Email/Password · วาง Security Rules)
            </li>
            <li>
              โฮสต์ไฟล์บนเว็บ https → เปิดเว็บ → เข้าโปรแกรมด้วยบัญชีในเครื่อง → แท็บ ☁️ →{' '}
              <b>☁️ เข้าสู่ระบบ / สมัครบัญชีคลาวด์</b>
            </li>
            <li>
              ผู้สมัครคลาวด์คนแรกเป็นผู้ดูแลระบบบนคลาวด์ → กด <b>🔗 คัดลอกลิงก์เชิญครู</b> ส่งให้ครู
            </li>
            <li>ครูเปิดลิงก์ → สร้างบัญชีในเครื่อง → สมัครบัญชีคลาวด์ → รอผู้ดูแลระบบอนุมัติที่แท็บ 👤</li>
            <li>
              เชื่อมแล้วข้อมูลซิงก์อัตโนมัติ · มีคนแก้พร้อมกันจะมีปุ่มสีส้ม “มีข้อมูลใหม่จากเพื่อนร่วมงาน”
            </li>
          </ol>
          <div className="tip">
            ครั้งแรกที่เชื่อม ถ้ามีข้อมูลทั้งในเครื่องและบนคลาวด์ ระบบจะให้เลือกว่าใช้ชุดไหน
            และดาวน์โหลดไฟล์สำรองให้ก่อนเสมอ · กด <b>⏏ ออกจากบัญชีคลาวด์</b> เพื่อกลับไปใช้บัญชีในเครื่องต่อได้ทันที
          </div>
        </div>
      </div>
    </>
  );
}

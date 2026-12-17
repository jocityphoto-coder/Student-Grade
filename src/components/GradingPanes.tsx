import {
  acPassAll,
  addAc,
  addCh,
  addRd,
  addRow,
  applyAttPercent,
  clearFix,
  clearFull,
  clearSessions,
  copyRisk,
  delAc,
  delCh,
  delRd,
  dpOpen,
  exportCSV,
  exportExcel,
  exportRisk,
  fillAllAttend,
  fillFull,
  genSessions,
  importFile,
  printAnnounce,
  printAssess,
  printAttend,
  printCards,
  printFixAll,
  printFixOne,
  printMissMatrix,
  printRisk,
  printRiskList,
  quickLock,
  renderFix,
  resetAc,
  resetCh,
  resetFilter,
  resetRd,
  saveFix,
  selAll,
  selInvert,
  setTV,
} from '../engine/gradingEngine.js';

export default function GradingPanes() {
  return (
    <>
      {/* ================= p2 : ✏️ กรอกคะแนน ================= */}
      <div className="pane" id="p2">
        <div className="roomBar" id="rbP2" />

        <div className="card">
          <h2>
            ✏️ กรอกคะแนน <span id="curTitle" className="text-[13px] font-semibold text-[#0f172a]" />
          </h2>

          <div className="termbar" id="tvBar" style={{ display: 'none' }}>
            <span className="lbl">มุมมอง:</span>
            <button type="button" className="tb on nolk" id="tvT1" onClick={() => setTV(1)}>
              ภาคเรียนที่ 1
            </button>
            <button type="button" className="tb nolk" id="tvT2" onClick={() => setTV(2)}>
              ภาคเรียนที่ 2
            </button>
            <button type="button" className="tb sumt nolk" id="tvT0" onClick={() => setTV(0)}>
              รวมทั้งปี
            </button>
            <span className="hint m-0 ml-auto" id="tvInfo" />
          </div>

          <div className="bar">
            <div className="row">
              <div className="f flex-[1_1_180px]">
                <label htmlFor="fQ">🔍 ค้นหา ชื่อ/เลขประจำตัว</label>
                <input id="fQ" className="nolk" />
              </div>
              <div className="f">
                <label htmlFor="fG">เกรด</label>
                <select id="fG" className="nolk w-[110px]" />
              </div>
              <div className="f">
                <label htmlFor="fSp">ผลพิเศษ</label>
                <select id="fSp" className="nolk w-[130px]" defaultValue="">
                  <option value="">— ทั้งหมด —</option>
                  <option value="none">ไม่มีผลพิเศษ</option>
                  <option value="any">มีผลพิเศษ</option>
                  <option>ร</option>
                  <option>มส</option>
                  <option>มก</option>
                  <option>ผ</option>
                  <option>มผ</option>
                  <option>อื่นๆ</option>
                </select>
              </div>
              <div className="f">
                <label htmlFor="fAtt">เวลาเรียน</label>
                <select id="fAtt" className="nolk w-[140px]" defaultValue="">
                  <option value="">— ทั้งหมด —</option>
                  <option value="low">ต่ำกว่าเกณฑ์</option>
                  <option value="ok">ผ่านเกณฑ์</option>
                  <option value="none">ยังไม่มีข้อมูล</option>
                </select>
              </div>
              <div className="f">
                <label htmlFor="fMin">คะแนนรวม ≥</label>
                <input id="fMin" className="nolk w-[90px]" type="number" />
              </div>
              <div className="f">
                <label htmlFor="fMax">คะแนนรวม ≤</label>
                <input id="fMax" className="nolk w-[90px]" type="number" />
              </div>
              <div className="f">
                <label htmlFor="fSort">เรียงตาม</label>
                <select id="fSort" className="nolk w-[130px]" defaultValue="no">
                  <option value="no">ลำดับเดิม</option>
                  <option value="id">เลขประจำตัว</option>
                  <option value="name">ชื่อ</option>
                  <option value="total">คะแนนรวม</option>
                  <option value="grade">เกรด</option>
                  <option value="att">เวลาเรียน</option>
                </select>
              </div>
              <div className="f">
                <label htmlFor="fDir">ทิศทาง</label>
                <select id="fDir" className="nolk w-[110px]" defaultValue="asc">
                  <option value="asc">น้อย → มาก</option>
                  <option value="desc">มาก → น้อย</option>
                </select>
              </div>
              <button type="button" className="b2 nolk" onClick={() => resetFilter()}>
                ↺ ล้างตัวกรอง
              </button>
            </div>
          </div>

          <div className="row mb-[9px]">
            <button type="button" className="b2 nolk" onClick={() => selAll(true)}>
              ☑ เลือกทั้งหมด
            </button>
            <button type="button" className="b2 nolk" onClick={() => selAll(false)}>
              ☐ ยกเลิกเลือก
            </button>
            <button type="button" className="b2 nolk" onClick={() => selInvert()}>
              ⇄ สลับการเลือก
            </button>
            <button type="button" className="b3" onClick={() => addRow()}>
              ➕ แถวว่าง
            </button>
            <label className="b8 px-[13px] py-2 rounded-[7px] cursor-pointer text-[12.5px] font-bold">
              📂 นำเข้าไฟล์ (.xlsx/.csv)
              <input type="file" accept=".xlsx,.csv" hidden onChange={(e) => void importFile(e)} />
            </label>
            <button type="button" className="b3 nolk" onClick={() => exportExcel()}>
              📗 Export Excel
            </button>
            <button type="button" className="b2 nolk" onClick={() => exportCSV()}>
              📄 CSV
            </button>
            <button type="button" className="b1 nolk" onClick={() => printAnnounce()}>
              🖨 ประกาศผล
            </button>
            <button type="button" className="b5 nolk" onClick={() => printCards('all')}>
              🖨 ใบคะแนน (ตามตัวกรอง)
            </button>
            <button type="button" className="b5 nolk" onClick={() => printCards('sel')}>
              🖨 ใบคะแนน (ที่เลือก)
            </button>
            <button type="button" className="b4 nolk" onClick={() => quickLock()} data-perm="lock">
              🔒 ล็อกรายวิชานี้
            </button>
            <span className="cnt ml-auto pb-2" id="cnt" />
          </div>

          <div className="tw">
            <table>
              <thead id="thead" />
              <tbody id="tbody" data-nav="1" />
            </table>
          </div>
          <div className="legend" id="spLegend" />
          <p className="hint">
            ⌨️ <span className="kbd">Enter</span> / <span className="kbd">↓</span> ลงแถวถัดไป ·{' '}
            <span className="kbd">←</span> <span className="kbd">→</span> เลื่อนช่อง ·
            กรอกเกินคะแนนเต็ม → ช่องเป็นสีแดงและปรับเป็นคะแนนเต็มให้ · ทุกช่องที่แก้บันทึกลง Audit Log
          </p>
        </div>
      </div>

      {/* ================= p3 : 🗓 เวลาเรียน ================= */}
      <div className="pane" id="p3">
        <div className="roomBar" id="rbP3" />

        <div className="card">
          <h2>🗓 สร้างคาบเรียน</h2>
          <div className="row">
            <div className="f">
              <label htmlFor="atM">เดือน</label>
              <select id="atM" className="w-[130px]" />
            </div>
            <div className="f">
              <label htmlFor="atY">ปี พ.ศ.</label>
              <input id="atY" type="number" className="w-[100px]" />
            </div>
            <div className="f">
              <label>วันที่สอน</label>
              <div id="atDows" className="flex gap-1 flex-wrap" />
            </div>
            <div className="f">
              <label htmlFor="atHr">ชั่วโมง/คาบ</label>
              <input id="atHr" type="number" min="0.5" step="0.5" defaultValue="1" className="w-[90px]" />
            </div>
            <button type="button" className="b1" onClick={() => genSessions()}>
              ➕ สร้างคาบเรียนทั้งเดือน
            </button>
            <div className="f">
              <label htmlFor="atOneTxt">📅 เพิ่มทีละวัน</label>
              <div className="dpWrap" id="dpAt">
                <input type="hidden" id="atOne" />
                <input
                  className="dpIn"
                  id="atOneTxt"
                  readOnly
                  placeholder="เลือกวันที่…"
                  onClick={() => dpOpen('at')}
                />
                <button
                  type="button"
                  className="dpBtn"
                  onClick={() => dpOpen('at')}
                  aria-label="เปิดปฏิทิน"
                >
                  📅
                </button>
                <div className="dpPop" id="dpPop_at" />
              </div>
            </div>
            <button type="button" className="b4" onClick={() => clearSessions()}>
              🗑 ล้างคาบทั้งหมด
            </button>
          </div>
        </div>

        <div className="card">
          <h2>
            📒 บันทึกการมาเรียน{' '}
            <span id="atTitle" className="text-[12.5px] font-semibold text-[#0f172a]" />
          </h2>
          <div className="row mb-[9px]">
            <span className="text-[12px] font-bold text-[var(--mut)] pb-2">น้ำหนัก:</span>
            <div className="f">
              <label htmlFor="atWm">ม (มา)</label>
              <input id="atWm" type="number" min="0" max="1" step="0.1" className="w-[72px]" />
            </div>
            <div className="f">
              <label htmlFor="atWl">ล (ลา)</label>
              <input id="atWl" type="number" min="0" max="1" step="0.1" className="w-[72px]" />
            </div>
            <div className="f">
              <label htmlFor="atWp">ป (ป่วย)</label>
              <input id="atWp" type="number" min="0" max="1" step="0.1" className="w-[72px]" />
            </div>
            <div className="f">
              <label htmlFor="atWx">ข (ขาด)</label>
              <input id="atWx" type="number" min="0" max="1" step="0.1" className="w-[72px]" />
            </div>
            <label className="ckb">
              <input type="checkbox" id="atAuto" defaultChecked /> คำนวณ % อัตโนมัติจากคาบเรียน
            </label>
            <button type="button" className="b3" onClick={() => fillAllAttend('ม')}>
              ✔️ ตั้ง “มา” ทั้งตาราง (ช่องว่าง)
            </button>
            <button type="button" className="b7" onClick={() => applyAttPercent()}>
              🔄 คำนวณ % ลงช่องเวลาเรียน
            </button>
            <button type="button" className="b1 nolk" onClick={() => printAttend()}>
              🖨 พิมพ์แบบบันทึกเวลาเรียน
            </button>
            <span className="cnt warn ml-auto pb-2" id="atInfo" />
          </div>
          <div className="tw gr">
            <table>
              <thead id="atHead" />
              <tbody id="atBody" data-nav="1" />
            </table>
          </div>
          <p className="hint">
            ม = มาเรียน · ล = ลา · ป = ป่วย · ข = ขาด · ช่องว่าง = ยังไม่บันทึก (ไม่นำมาคิด) ·
            คลิกวันที่ที่หัวตารางเพื่อลบคาบนั้น · วันในปฏิทินที่มีคาบแล้วเป็นสีเขียว
          </p>
        </div>
      </div>

      {/* ================= p4 : 📋 ประเมิน 3 ด้าน ================= */}
      <div className="pane" id="p4">
        <div className="roomBar" id="rbP4" />

        <div className="card">
          <h2>
            📗 การอ่าน คิดวิเคราะห์ และเขียน <span id="rdSum" />
          </h2>
          <div className="tasks" id="rdItems" />
          <div className="row my-[9px]">
            <button type="button" className="b3" onClick={() => addRd()}>
              ➕ เพิ่มหัวข้อ
            </button>
            <button type="button" className="b2" onClick={() => delRd()}>
              ➖ ลบหัวข้อสุดท้าย
            </button>
            <button type="button" className="b2" onClick={() => resetRd()}>
              ↺ คืนค่าเริ่มต้น
            </button>
            <button type="button" className="bFull" onClick={() => fillFull('rd')}>
              ⚡ ใส่คะแนนเต็มทุกช่อง <small>(ด้านนี้)</small>
            </button>
            <button type="button" className="b2" onClick={() => clearFull('rd')}>
              🧹 ล้างคะแนนด้านนี้
            </button>
          </div>
          <div className="crit" id="rdCrit" />
          <div className="tw gr">
            <table>
              <thead id="rdHead" />
              <tbody id="rdBody" data-nav="1" />
            </table>
          </div>
        </div>

        <div className="card">
          <h2>
            📕 คุณลักษณะอันพึงประสงค์ <span id="chSum" />
          </h2>
          <div className="tasks" id="chItems" />
          <div className="row my-[9px]">
            <button type="button" className="b3" onClick={() => addCh()}>
              ➕ เพิ่มหัวข้อ
            </button>
            <button type="button" className="b2" onClick={() => delCh()}>
              ➖ ลบหัวข้อสุดท้าย
            </button>
            <button type="button" className="b2" onClick={() => resetCh()}>
              ↺ คืนค่าเริ่มต้น
            </button>
            <button type="button" className="bFull" onClick={() => fillFull('ch')}>
              ⚡ ใส่คะแนนเต็มทุกช่อง <small>(ด้านนี้)</small>
            </button>
            <button type="button" className="b2" onClick={() => clearFull('ch')}>
              🧹 ล้างคะแนนด้านนี้
            </button>
          </div>
          <div className="crit" id="chCrit" />
          <div className="tw vs">
            <table>
              <thead id="chHead" />
              <tbody id="chBody" data-nav="1" />
            </table>
          </div>
        </div>

        <div className="card">
          <h2>
            🎯 กิจกรรมพัฒนาผู้เรียน <span id="acSum" />
          </h2>
          <div className="row mb-[9px]">
            <div className="f">
              <label htmlFor="acPass">เกณฑ์ผ่าน (%)</label>
              <input id="acPass" type="number" min="0" max="100" className="w-[100px]" />
            </div>
            <div className="f">
              <label htmlFor="acAtt">เกณฑ์เวลาเข้าร่วม (%)</label>
              <input id="acAtt" type="number" min="0" max="100" className="w-[130px]" />
            </div>
            <label className="ckb">
              <input type="checkbox" id="acAuto" defaultChecked /> ตัดสินผ่าน/ไม่ผ่านอัตโนมัติจากคะแนน
            </label>
            <span className="st" id="acChk" />
          </div>
          <div className="tasks" id="acItems" />
          <div className="row my-[9px]">
            <button type="button" className="b3" onClick={() => addAc()}>
              ➕ เพิ่มกิจกรรม
            </button>
            <button type="button" className="b2" onClick={() => delAc()}>
              ➖ ลบกิจกรรมสุดท้าย
            </button>
            <button type="button" className="b2" onClick={() => resetAc()}>
              ↺ คืนค่าเริ่มต้น
            </button>
            <button type="button" className="bFull" onClick={() => fillFull('ac')}>
              ⚡ ใส่คะแนนเต็มทุกช่อง <small>(ด้านนี้)</small>
            </button>
            <button type="button" className="b2" onClick={() => clearFull('ac')}>
              🧹 ล้างคะแนนด้านนี้
            </button>
            <span className="w-px h-[30px] bg-[var(--ln)]" />
            <button type="button" className="b3" onClick={() => acPassAll(1)}>
              ✅ ผ่านทั้งห้อง
            </button>
            <button type="button" className="b4" onClick={() => acPassAll(0)}>
              ✖ ไม่ผ่านทั้งห้อง
            </button>
            <button type="button" className="b2" onClick={() => acPassAll(-1)}>
              ↺ กลับเป็นอัตโนมัติ
            </button>
          </div>
          <div className="tw cy">
            <table>
              <thead id="acHead" />
              <tbody id="acBody" data-nav="1" />
            </table>
          </div>
        </div>

        <div className="row">
          <button type="button" className="b1 nolk" onClick={() => printAssess()}>
            🖨 พิมพ์แบบบันทึกผลการประเมิน 3 ด้าน
          </button>
        </div>
      </div>

      {/* ================= p5 : 🛠 ซ่อม / แก้ผล ================= */}
      <div className="pane" id="p5">
        <div className="roomBar" id="rbP5" />

        <div className="card risk">
          <h2>
            🚨 นักเรียนที่ต้องซ่อม / แก้ผลการเรียน <span className="badge" id="riskCnt">0 คน</span>
            <span className="hint m-0 ml-auto" id="riskInfo" />
          </h2>
          <div className="row">
            <label className="ckb">
              <input type="checkbox" id="rc0" /> ผลการเรียน 0
            </label>
            <label className="ckb">
              <input type="checkbox" id="rcLow" /> คะแนนต่ำกว่าเกณฑ์
            </label>
            <label className="ckb">
              <input type="checkbox" id="rcSp" /> ติด ร / มส / มผ
            </label>
            <label className="ckb">
              <input type="checkbox" id="rcMiss" /> ขาดส่งงาน
            </label>
            <label className="ckb">
              <input type="checkbox" id="rcAtt" /> เวลาเรียนไม่ถึงเกณฑ์
            </label>
            <label className="ckb">
              <input type="checkbox" id="rcExam" /> ขาดสอบ
            </label>
            <label className="ckb">
              <input type="checkbox" id="rcAct" /> กิจกรรมฯ ไม่ผ่าน
            </label>
          </div>
          <div className="row mt-[9px]">
            <div className="f">
              <label htmlFor="rmMiss">ถือว่าขาดส่งเมื่อได้ ≤ (%)</label>
              <input id="rmMiss" type="number" min="0" max="100" className="w-[150px]" />
            </div>
            <div className="f">
              <label htmlFor="rmPass">เกณฑ์คะแนนผ่าน</label>
              <input id="rmPass" type="number" min="0" max="100" className="w-[120px]" />
            </div>
            <div className="f">
              <label htmlFor="rmDueTxt">⏰ กำหนดส่งภายใน</label>
              <div className="dpWrap" id="dpDue">
                <input type="hidden" id="rmDue" />
                <input
                  className="dpIn nolk"
                  id="rmDueTxt"
                  readOnly
                  placeholder="เลือกวันที่…"
                  onClick={() => dpOpen('due')}
                />
                <button
                  type="button"
                  className="dpBtn nolk"
                  onClick={() => dpOpen('due')}
                  aria-label="เปิดปฏิทิน"
                >
                  📅
                </button>
                <div className="dpPop" id="dpPop_due" />
              </div>
            </div>
            <div className="f flex-[1_1_200px]">
              <label htmlFor="rmPlace">📍 สถานที่ส่งงาน</label>
              <input id="rmPlace" placeholder="ห้องพักครู อาคาร 2" />
            </div>
          </div>
          <div className="row mt-[9px]">
            <div className="f">
              <label htmlFor="pMode">รูปแบบใบตามงาน</label>
              <select id="pMode" className="nolk w-[150px]" defaultValue="1">
                <option value="1">หน้าละ 1 ใบ</option>
                <option value="2">หน้าละ 2 ใบ</option>
              </select>
            </div>
            <button type="button" className="b4 nolk" onClick={() => printRisk('all')}>
              🖨 ใบตามงาน (ทุกคน)
            </button>
            <button type="button" className="b4 nolk" onClick={() => printRisk('sel')}>
              🖨 ใบตามงาน (ที่เลือก)
            </button>
            <button type="button" className="b6 nolk" onClick={() => printRiskList()}>
              📢 รายชื่อติดบอร์ด
            </button>
            <button type="button" className="b8 nolk" onClick={() => printMissMatrix()}>
              📋 ตารางเช็คงานค้าง
            </button>
            <button type="button" className="b3 nolk" onClick={() => exportRisk()}>
              📗 Export Excel
            </button>
            <button type="button" className="b3 nolk bg-[#06c755]" onClick={() => copyRisk()}>
              📱 คัดลอกส่ง LINE
            </button>
          </div>
          <div className="tw rk mt-[9px]">
            <table>
              <thead id="rhead" />
              <tbody id="rbody" />
            </table>
          </div>
        </div>

        <div className="card">
          <h2>🛠 บันทึกผลหลังซ่อม</h2>
          <div className="row">
            <div className="f flex-[1_1_280px]">
              <label htmlFor="fxStu">นักเรียน</label>
              <select id="fxStu" className="nolk" onChange={() => renderFix()} />
            </div>
            <div className="f">
              <label htmlFor="fxDate">วันที่ส่งงาน</label>
              <input id="fxDate" className="nolk w-[160px]" type="date" />
            </div>
            <div className="f flex-[1_1_180px]">
              <label htmlFor="fxBy">ผู้รับงาน</label>
              <input id="fxBy" className="nolk" />
            </div>
          </div>
          <div className="fixP" id="fxPanel" />
          <div className="row mt-[9px]">
            <button type="button" className="b3" onClick={() => saveFix()}>
              💾 บันทึกผลซ่อม + คำนวณเกรดใหม่
            </button>
            <button type="button" className="b1 nolk" onClick={() => printFixOne()}>
              🖨 ใบแก้ผลการเรียน (คนนี้)
            </button>
            <button type="button" className="b1 nolk" onClick={() => printFixAll()}>
              🖨 ใบแก้ผลการเรียน (ทุกคน)
            </button>
            <button type="button" className="b2 ml-auto" onClick={() => clearFix()}>
              ↺ ล้างประวัติซ่อม
            </button>
          </div>
          <p className="hint">
            ถ้ารายวิชาถูกล็อก ให้กด “ขอเปิดแก้ไข” พร้อมเหตุผล “นักเรียนส่งงานซ่อมเพิ่มเติม”
            ก่อนบันทึกผลซ่อม
          </p>
        </div>
      </div>
    </>
  );
}

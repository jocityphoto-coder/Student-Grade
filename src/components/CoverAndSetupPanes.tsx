import {
  addRoom,
  addRow,
  addSubject,
  addTask,
  applySubj,
  autoFit,
  centerSign,
  cleanAllNames,
  clearPaste,
  copyCfg,
  copyRoster,
  copyT1toT2,
  delLogo,
  delRoom,
  delSheet,
  delTask,
  doPaste,
  genCode,
  loadJSON,
  printCoverOnly,
  resetFont,
  resetSign,
  resetTasks,
  saveApp,
  saveJSON,
  setED,
  splitPaste,
  upLogo,
  wipe,
} from '../engine/gradingEngine.js';

export default function CoverAndSetupPanes() {
  return (
    <>
      {/* Datalist กลาง (ใช้ในทะเบียนประวัติ) */}
      <datalist id="dlRel">
        <option value="พุทธ" />
        <option value="อิสลาม" />
        <option value="คริสต์" />
        <option value="ฮินดู" />
        <option value="ซิกข์" />
        <option value="ไม่นับถือศาสนา" />
      </datalist>
      <datalist id="dlNat">
        <option value="ไทย" />
        <option value="ลาว" />
        <option value="เมียนมา" />
        <option value="กัมพูชา" />
        <option value="จีน" />
        <option value="เวียดนาม" />
        <option value="อื่น ๆ" />
      </datalist>

      {/* ================= p0 : 🖼 หน้าปก ================= */}
      <div className="pane on" id="p0">
        <div className="roomBar" id="rbP0" />

        <div className="card">
          <h2>🏫 ข้อมูลโรงเรียน &amp; โลโก้</h2>
          <div className="row items-start">
            <div className="flex flex-col gap-1.5 items-center">
              <div className="logoBox" id="logoBox" />
              <label className="b1 px-[11px] py-1.5 rounded-[7px] cursor-pointer text-[12px] font-bold">
                🖼 อัปโหลดโลโก้
                <input type="file" accept="image/*" hidden onChange={(e) => upLogo(e)} />
              </label>
              <button
                type="button"
                className="b2 px-2.5 py-[5px] text-[11.5px]"
                onClick={() => delLogo()}
              >
                🗑 ลบโลโก้
              </button>
            </div>
            <div className="flex-1 min-w-[260px]">
              <div className="row">
                <div className="f flex-[1_1_260px]">
                  <label htmlFor="iSchool">
                    ชื่อโรงเรียน <span className="text-[var(--rd)]">(ไม่ต้องพิมพ์คำว่า “โรงเรียน”)</span>
                  </label>
                  <input id="iSchool" placeholder="บ้านตัวอย่าง" />
                </div>
                <div className="f">
                  <label htmlFor="cvLogoH">ความสูงโลโก้ (มม.)</label>
                  <input
                    id="cvLogoH"
                    type="number"
                    min="10"
                    max="60"
                    step="1"
                    className="w-[110px]"
                  />
                </div>
              </div>
              <div className="row mt-2">
                <div className="f">
                  <label htmlFor="cvTambon">ตำบล</label>
                  <input id="cvTambon" className="w-[150px]" />
                </div>
                <div className="f">
                  <label htmlFor="cvAmphoe">อำเภอ</label>
                  <input id="cvAmphoe" className="w-[150px]" />
                </div>
                <div className="f">
                  <label htmlFor="cvProvince">จังหวัด</label>
                  <input id="cvProvince" className="w-[150px]" />
                </div>
                <div className="f flex-[1_1_220px]">
                  <label htmlFor="iOffice">สังกัด / สพป. / สพม.</label>
                  <input id="iOffice" placeholder="สำนักงานเขตพื้นที่การศึกษา…" />
                </div>
              </div>
              <p className="hint" id="schPrev" />
            </div>
          </div>
        </div>

        <div className="card">
          <h2>📄 หัวเอกสาร &amp; ข้อมูลรายวิชาบนหน้าปก</h2>
          <div className="row">
            <div className="f">
              <label htmlFor="cvTag">ป้ายมุมขวาบน</label>
              <input id="cvTag" className="w-[110px]" placeholder="ปพ.5" />
            </div>
            <div className="f flex-[1_1_320px]">
              <label htmlFor="cvTitle">ชื่อเอกสาร</label>
              <input id="cvTitle" />
            </div>
            <div className="f">
              <label htmlFor="cvHpw">ชั่วโมง/สัปดาห์</label>
              <input id="cvHpw" className="w-[110px]" />
            </div>
            <div className="f">
              <label htmlFor="cvHpt">ชั่วโมง/ภาค(ปี)</label>
              <input id="cvHpt" className="w-[110px]" />
            </div>
          </div>
          <div className="row mt-2">
            <div className="f flex-[1_1_220px]">
              <label htmlFor="cvTeaName">ชื่อครูผู้สอน (เว้นว่าง = ใช้ชื่อในรายวิชา)</label>
              <input id="cvTeaName" />
            </div>
            <div className="f flex-[1_1_200px]">
              <label htmlFor="cvAdv1">ชื่อครูที่ปรึกษา 1</label>
              <input id="cvAdv1" />
            </div>
            <div className="f flex-[1_1_200px]">
              <label htmlFor="cvAdv2">ชื่อครูที่ปรึกษา 2</label>
              <input id="cvAdv2" />
            </div>
          </div>
        </div>

        <div className="card">
          <h2>✍️ ผู้ลงนามอนุมัติผลการเรียน</h2>
          <div className="row">
            <div className="f flex-[1_1_200px]">
              <label htmlFor="cvHead">หัวหน้ากลุ่มสาระฯ</label>
              <input id="cvHead" />
            </div>
            <div className="f flex-[1_1_200px]">
              <label htmlFor="cvMeas">หัวหน้างานวัดและประเมินผล</label>
              <input id="cvMeas" />
            </div>
            <div className="f flex-[1_1_200px]">
              <label htmlFor="cvAcad">หัวหน้าฝ่ายวิชาการ</label>
              <input id="cvAcad" />
            </div>
            <div className="f flex-[1_1_200px]">
              <label htmlFor="cvDir">ผู้อำนวยการโรงเรียน</label>
              <input id="cvDir" />
            </div>
          </div>
          <div className="row mt-2">
            <div className="f">
              <label htmlFor="cvSgTop">ช่องว่างเหนือเส้น (มม.)</label>
              <input id="cvSgTop" type="number" min="0" max="30" step="0.5" className="w-[130px]" />
            </div>
            <div className="f">
              <label htmlFor="cvSgLn">ความยาวเส้นจุดไข่ปลา (มม.)</label>
              <input id="cvSgLn" type="number" min="30" max="110" step="1" className="w-[150px]" />
            </div>
            <div className="f">
              <label htmlFor="cvSgShift">เยื้องจากซ้าย (มม.)</label>
              <input
                id="cvSgShift"
                type="number"
                min="0"
                max="45"
                step="0.5"
                className="w-[130px]"
              />
            </div>
            <button type="button" className="b7" onClick={() => centerSign()}>
              🎯 จัดกึ่งกลางหน้ากระดาษอัตโนมัติ
            </button>
            <button type="button" className="b2" onClick={() => resetSign()}>
              ↺ คืนค่า
            </button>
          </div>
          <p className="hint">ช่องชื่อที่เว้นว่าง จะพิมพ์เป็นจุดไข่ปลาให้เซ็นมือ</p>
        </div>

        <div className="card">
          <h2>🔤 ฟอนต์ ขนาด และการแสดงผล</h2>
          <div className="row">
            <div className="f">
              <label htmlFor="cvFont">ฟอนต์</label>
              <select id="cvFont" className="w-[230px]" />
            </div>
            <div className="f">
              <label htmlFor="cvSize">ขนาดเนื้อหา (pt)</label>
              <input id="cvSize" type="number" min="5" max="24" step="0.5" className="w-[110px]" />
            </div>
            <div className="f">
              <label htmlFor="cvLine">ระยะบรรทัด</label>
              <input id="cvLine" type="number" min="1" max="2.2" step="0.05" className="w-[100px]" />
            </div>
            <div className="f">
              <label htmlFor="cvTSize">ขนาดหัวเรื่อง (pt)</label>
              <input id="cvTSize" type="number" min="5" max="32" step="0.5" className="w-[110px]" />
            </div>
            <div className="f">
              <label htmlFor="cvTbSize">ขนาดตารางสรุป (pt)</label>
              <input id="cvTbSize" type="number" min="8" max="18" step="0.5" className="w-[120px]" />
            </div>
            <button type="button" className="b3" onClick={() => autoFit()}>
              📐 ปรับอัตโนมัติให้พอดี A4
            </button>
            <button type="button" className="b2" onClick={() => resetFont()}>
              ↺ คืนค่าฟอนต์
            </button>
          </div>
          <div className="row mt-[9px]">
            <label className="ckb">
              <input type="checkbox" id="ckPretty" /> แสดงห้องแบบย่อ (ป.6/1)
            </label>
            <label className="ckb">
              <input type="checkbox" id="ckSumTb" /> แสดงตารางสรุปผลบนหน้าปก
            </label>
            <label className="ckb">
              <input type="checkbox" id="ckCover" /> ✅ แนบหน้าปกนำหน้าทุกรายงาน
            </label>
          </div>
        </div>

        <div className="card">
          <h2>
            👁 ตัวอย่างหน้าปก (A4)
            <span className="ml-auto flex gap-2 items-center text-[12px] font-semibold text-[var(--mut)]">
              <span className="fitbar m-0">
                <i id="fitBar" />
              </span>
              <span id="fitInfo" />
            </span>
            <button type="button" className="b1 nolk" onClick={() => printCoverOnly()}>
              🖨 พิมพ์หน้าปก
            </button>
          </h2>
          <div className="cvWrap">
            <div className="cvPage" id="cvPage">
              <div id="cvInner" />
            </div>
          </div>
          <p className="hint">
            ตัวอย่างอัปเดตทันทีที่พิมพ์ · แถบสีเขียว = พอดีหน้า · สีเหลือง = เกือบเต็ม · สีแดง = เกินหน้า
          </p>
        </div>
      </div>

      {/* ================= p1 : ⚙️ ตั้งค่า & รายชื่อ ================= */}
      <div className="pane" id="p1">
        <div className="roomBar" id="rbP1" />

        <div className="card sub">
          <h2>🏫 ห้องเรียน &amp; รายวิชา</h2>
          <div className="row">
            <div className="f">
              <label htmlFor="nvLv">ระดับชั้น</label>
              <select id="nvLv" className="w-[110px]" />
            </div>
            <div className="f">
              <label htmlFor="nvRm">ห้องที่</label>
              <input id="nvRm" type="number" min="1" defaultValue="1" className="w-[80px]" />
            </div>
            <div className="f">
              <label htmlFor="svGrp">กลุ่มสาระการเรียนรู้</label>
              <select id="svGrp" className="w-[260px]" />
            </div>
            <div className="f">
              <label htmlFor="svType">ประเภท</label>
              <select id="svType" className="w-[120px]" defaultValue="พื้นฐาน">
                <option>พื้นฐาน</option>
                <option>เพิ่มเติม</option>
              </select>
            </div>
            <div className="f">
              <label htmlFor="svCode">รหัสวิชา</label>
              <input id="svCode" className="w-[110px]" placeholder="ว16101" />
            </div>
            <button
              type="button"
              className="b2 nolk"
              onClick={() => {
                const el = document.getElementById('svCode') as HTMLInputElement | null;
                if (el) el.value = genCode();
              }}
            >
              ⚙️ สร้างรหัสอัตโนมัติ
            </button>
            <div className="f flex-[1_1_200px]">
              <label htmlFor="svName">ชื่อรายวิชา</label>
              <input id="svName" placeholder="วิทยาศาสตร์และเทคโนโลยี" />
            </div>
            <div className="f">
              <label htmlFor="svCredit">หน่วยกิต/น้ำหนัก</label>
              <input
                id="svCredit"
                type="number"
                min="0"
                step="0.5"
                defaultValue="1"
                className="w-[110px]"
              />
            </div>
          </div>
          <div className="row mt-[9px]">
            <button type="button" className="b1 nolk" onClick={() => addRoom()}>
              🏫 สร้างห้องใหม่ + วิชานี้
            </button>
            <button type="button" className="b3 nolk" onClick={() => addSubject()}>
              ➕ เพิ่มรายวิชาในห้องนี้
            </button>
            <button type="button" className="b7" onClick={() => applySubj()}>
              💾 บันทึกข้อมูลรายวิชาที่เลือก
            </button>
            <button type="button" className="b9" onClick={() => copyRoster()}>
              👥 คัดลอกรายชื่อไปทุกวิชา
            </button>
            <button type="button" className="b5" onClick={() => copyCfg()}>
              📋 คัดลอกโครงสร้างคะแนน
            </button>
            <button
              type="button"
              className="b4 ml-auto"
              onClick={() => delSheet()}
              data-perm="del"
            >
              🗑 ลบรายวิชา
            </button>
            <button type="button" className="b4" onClick={() => delRoom()} data-perm="del">
              🗑 ลบทั้งห้อง
            </button>
          </div>
          <p className="hint">
            รหัสวิชาอัตโนมัติตามหลักสูตรแกนกลางฯ เช่น <code>ว16101</code> = วิทยาศาสตร์ · ประถม · ป.6
            · พื้นฐาน · ลำดับ 01
          </p>
        </div>

        <div className="card yr">
          <h2>
            📆 รูปแบบการตัดเกรด <span className="st" id="yrChk">—</span>
          </h2>
          <div className="row">
            <label className="ckb bg-[#fef3c7]">
              <input type="checkbox" id="ckYear" /> 🎓 ตัดเกรดรายปี (2 ภาค × 50 คะแนน)
            </label>
            <div className="f">
              <label htmlFor="iTerm">ภาคเรียน</label>
              <select id="iTerm" className="w-[120px]" defaultValue="1">
                <option value="1">ภาคเรียนที่ 1</option>
                <option value="2">ภาคเรียนที่ 2</option>
              </select>
            </div>
            <div className="f">
              <label htmlFor="iYear">ปีการศึกษา</label>
              <input id="iYear" className="w-[100px]" placeholder="2569" />
            </div>
            <div className="f flex-[1_1_200px]">
              <label htmlFor="iTea">ครูผู้สอน</label>
              <input id="iTea" />
            </div>
            <div className="f">
              <label htmlFor="iAtt">เกณฑ์เวลาเรียน (%)</label>
              <input id="iAtt" type="number" min="0" max="100" className="w-[120px]" />
            </div>
          </div>
          <div className="row mt-[9px]" id="semBox">
            <div className="f">
              <label htmlFor="iWF">คะแนนเก็บ</label>
              <input id="iWF" type="number" min="0" step="0.5" className="w-[100px]" />
            </div>
            <div className="f">
              <label htmlFor="iMid">กลางภาค</label>
              <input id="iMid" type="number" min="0" step="0.5" className="w-[100px]" />
            </div>
            <div className="f">
              <label htmlFor="iFin">ปลายภาค</label>
              <input id="iFin" type="number" min="0" step="0.5" className="w-[100px]" />
            </div>
            <span className="st" id="fullChk">
              —
            </span>
          </div>
          <div id="yearBox" className="mt-[9px]" style={{ display: 'none' }}>
            <div className="row">
              <b className="pb-2 text-[#1e40af] min-w-[70px]">ภาคเรียนที่ 1</b>
              <div className="f">
                <label htmlFor="t1WF">เก็บ</label>
                <input id="t1WF" type="number" min="0" step="0.5" className="w-[90px]" />
              </div>
              <div className="f">
                <label htmlFor="t1Mid">กลางภาค</label>
                <input id="t1Mid" type="number" min="0" step="0.5" className="w-[90px]" />
              </div>
              <div className="f">
                <label htmlFor="t1Fin">ปลายภาค</label>
                <input id="t1Fin" type="number" min="0" step="0.5" className="w-[90px]" />
              </div>
              <span className="st" id="t1Chk">
                —
              </span>
            </div>
            <div className="row mt-[7px]">
              <b className="pb-2 text-[#c2410c] min-w-[70px]">ภาคเรียนที่ 2</b>
              <div className="f">
                <label htmlFor="t2WF">เก็บ</label>
                <input id="t2WF" type="number" min="0" step="0.5" className="w-[90px]" />
              </div>
              <div className="f">
                <label htmlFor="t2Mid">กลางภาค</label>
                <input id="t2Mid" type="number" min="0" step="0.5" className="w-[90px]" />
              </div>
              <div className="f">
                <label htmlFor="t2Fin">ปลายภาค</label>
                <input id="t2Fin" type="number" min="0" step="0.5" className="w-[90px]" />
              </div>
              <span className="st" id="t2Chk">
                —
              </span>
              <button type="button" className="b6" onClick={() => copyT1toT2()}>
                📑 คัดลอกหัวข้อภาค 1 → ภาค 2
              </button>
            </div>
          </div>
        </div>

        <div className="card">
          <h2>📝 หัวข้อคะแนนเก็บ</h2>
          <div className="termbar" id="tkTermBar" style={{ display: 'none' }}>
            <span className="lbl">แก้หัวข้อของ:</span>
            <button type="button" className="tb on" id="edT1" onClick={() => setED(1)}>
              ภาคเรียนที่ 1
            </button>
            <button type="button" className="tb" id="edT2" onClick={() => setED(2)}>
              ภาคเรียนที่ 2
            </button>
          </div>
          <div className="tasks" id="tasks" />
          <div className="row mt-[9px]">
            <button type="button" className="b3" onClick={() => addTask()}>
              ➕ เพิ่มหัวข้อ
            </button>
            <button type="button" className="b2" onClick={() => delTask()}>
              ➖ ลบหัวข้อสุดท้าย
            </button>
            <button type="button" className="b2" onClick={() => resetTasks()}>
              ↺ คืนค่าเริ่มต้น
            </button>
            <span className="cnt ml-auto pb-2" id="tkSum" />
          </div>
        </div>

        <div className="card">
          <h2>👥 วางรายชื่อนักเรียน — แยก 2 ช่อง</h2>
          <div className="row items-stretch">
            <div className="f flex-[0_0_190px]">
              <label htmlFor="pasteId">① เลขประจำตัว (เว้นบรรทัดว่างได้)</label>
              <textarea
                id="pasteId"
                rows={9}
                placeholder={'3506\n(บรรทัดว่าง = ไม่มีเลข)\n3508'}
              />
            </div>
            <div className="f flex-[1_1_260px]">
              <label htmlFor="pasteName">② ชื่อ-สกุล (บรรทัดตรงกับช่อง ①)</label>
              <textarea
                id="pasteName"
                rows={9}
                placeholder={'เด็กชายตัวอย่าง ดี\nเด็กหญิงตัวอย่าง ดีมาก\nเด็กชายตัวอย่าง ใจดี'}
              />
            </div>
            <div className="flex flex-col gap-1.5 justify-center min-w-[190px]">
              <button type="button" className="b1" onClick={() => doPaste(false)}>
                ➕ เพิ่มต่อท้าย
              </button>
              <button type="button" className="b6" onClick={() => doPaste(true)}>
                🔄 แทนที่ทั้งหมด
              </button>
              <button type="button" className="b2" onClick={() => splitPaste()}>
                ✂️ แยกเลขออกจากชื่อ (ช่อง ②)
              </button>
              <button type="button" className="b2" onClick={() => clearPaste()}>
                🧹 ล้างช่องวาง
              </button>
              <button type="button" className="b2" onClick={() => addRow()}>
                ➕ แถวว่าง 1 แถว
              </button>
              <button type="button" className="b2" onClick={() => cleanAllNames()}>
                🧽 ตัดเลขที่ติดอยู่ในชื่อ
              </button>
            </div>
          </div>
          <label className="ckb mt-[9px]">
            <input type="checkbox" id="ckStrip" /> ดึงเลขที่ติดหน้าชื่อไปใส่ช่องเลขประจำตัว
            (ไม่ติ๊ก = ไม่แตะเลขประจำตัว)
          </label>
          <div className="tip">
            🆔 <b>ไม่มีเลขประจำตัว?</b> เว้นบรรทัดในช่อง ① ให้ว่างตรงกับชื่อได้เลย ระบบจะ
            <b>เว้นช่องเลขประจำตัวว่างไว้ ไม่รันเลขให้</b> · บรรทัดว่างในช่อง ② จะถูกข้าม
            โดยคู่อื่นไม่เลื่อน · คอลัมน์ “ที่” ในตารางเป็นเพียงลำดับแสดงผล ไม่ใช่เลขประจำตัว
          </div>
        </div>

        <div className="card cl">
          <h2>💾 บันทึก / โหลดไฟล์ข้อมูล</h2>
          <div className="row">
            <button type="button" className="b3 nolk" onClick={() => saveJSON('all')}>
              💾 ทั้งระบบ
            </button>
            <button type="button" className="b3 nolk" onClick={() => saveJSON('room')}>
              🏫 เฉพาะห้อง
            </button>
            <button type="button" className="b3 nolk" onClick={() => saveJSON('sheet')}>
              📗 เฉพาะวิชา
            </button>
            <span className="w-px h-[30px] bg-[var(--ln)]" />
            <div className="f">
              <label htmlFor="jsMode">วิธีโหลด</label>
              <select id="jsMode" className="nolk w-[200px]" defaultValue="merge">
                <option value="merge">รวมข้อมูล (แนะนำ)</option>
                <option value="replace">แทนที่ทั้งหมด (ผู้ดูแลระบบ)</option>
              </select>
            </div>
            <label className="ckb">
              <input type="checkbox" id="jsCfg" className="nolk" defaultChecked /> รวมการตั้งค่าหน้าปกด้วย
            </label>
            <label className="b1 px-[13px] py-2 rounded-[7px] cursor-pointer text-[12.5px] font-bold">
              📂 เปิดไฟล์ .json
              <input type="file" accept=".json,application/json" hidden onChange={(e) => void loadJSON(e)} />
            </label>
          </div>
          <div className="row mt-[9px]">
            <button type="button" className="b8 nolk" onClick={() => saveApp(false)}>
              💿 บันทึกไฟล์โปรแกรม (ไม่มีข้อมูล)
            </button>
            <button type="button" className="b8 nolk" onClick={() => saveApp(true)}>
              💿 บันทึกไฟล์โปรแกรม + ข้อมูล
            </button>
            <span className="cnt ml-auto pb-2" id="jsonInfo" />
          </div>
          <p className="hint">
            ควรสำรอง “ทั้งระบบ” อย่างน้อยสัปดาห์ละครั้ง และทุกครั้งก่อนประกาศผล/เลื่อนชั้น · ไฟล์ .json จาก
            v7.0 เปิดได้
          </p>
        </div>

        <div className="card dz" data-perm="danger">
          <h2>
            ⚠️ โซนอันตราย <span className="rbg r-admin">ผู้ดูแลระบบเท่านั้น</span>
          </h2>
          <label className="ckb bg-white">
            <input type="checkbox" id="wipeBk" className="nolk" defaultChecked /> 💾
            ดาวน์โหลดไฟล์สำรองก่อนลบทุกครั้ง (แนะนำ)
          </label>
          <div className="row mt-[9px]">
            <span className="text-[12px] font-extrabold text-[#b45309] min-w-[70px] pb-2">
              ระดับ 1
            </span>
            <button type="button" className="b6 nolk" onClick={() => wipe('scores')}>
              ล้างคะแนนวิชานี้
            </button>
            <button type="button" className="b6 nolk" onClick={() => wipe('assess')}>
              ล้างผลประเมิน 3 ด้าน
            </button>
            <button type="button" className="b6 nolk" onClick={() => wipe('attend')}>
              ล้างเวลาเรียน
            </button>
            <button type="button" className="b6 nolk" onClick={() => wipe('fix')}>
              ล้างประวัติซ่อมทั้งห้อง
            </button>
          </div>
          <div className="row mt-[7px]">
            <span className="text-[12px] font-extrabold text-[#c2410c] min-w-[70px] pb-2">
              ระดับ 2
            </span>
            <button type="button" className="b4 nolk" onClick={() => wipe('sheet')}>
              ล้างรายวิชานี้ทั้งหมด
            </button>
            <button type="button" className="b4 nolk" onClick={() => wipe('room')}>
              ล้างทั้งห้องเรียน
            </button>
            <button type="button" className="b4 nolk" onClick={() => wipe('hist')}>
              ล้างประวัติเวอร์ชัน
            </button>
          </div>
          <div className="row mt-[7px]">
            <span className="text-[12px] font-extrabold text-[#991b1b] min-w-[70px] pb-2">
              ระดับ 3
            </span>
            <button type="button" className="b4 nolk bg-[#7f1d1d]" onClick={() => wipe('data')}>
              ☢️ ลบข้อมูลนักเรียนทั้งระบบ
            </button>
            <button type="button" className="b4 nolk bg-[#450a0a]" onClick={() => wipe('factory')}>
              ☢️ รีเซ็ตโรงงาน
            </button>
          </div>
          <p className="hint">
            ระบบบันทึกเวอร์ชันและ Audit Log ก่อนลบเสมอ · ระดับ 2–3 ต้องพิมพ์คำยืนยัน ·{' '}
            <b>บัญชีผู้ใช้ในเครื่องไม่ถูกลบ</b>
          </p>
        </div>
      </div>
    </>
  );
}

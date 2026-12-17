import {
  doLogout,
  goTab,
  openChangePw,
  openUnlock,
  relockNow,
} from '../engine/gradingEngine.js';

export default function HeaderShell() {
  return (
    <>
      {/* ================= แถบผู้ใช้ ================= */}
      <div id="ubar">
        <div className="av" id="uAv">
          ?
        </div>
        <div className="ui">
          <div className="un">
            <span id="uName">—</span>
            <span className="rbg r-viewer" id="uRole">
              —
            </span>
          </div>
          <div className="ue" id="uMeta">
            —
          </div>
        </div>
        <span className="st" id="uMode">
          <span className="dot" />
          <span id="uModeTxt">ในเครื่อง</span>
        </span>
        <span id="cdown" title="เวลาที่เหลือของการเปิดแก้ไขชั่วคราว">
          🔓 เหลือ <span id="cdT">00:00</span>
        </span>
        <div className="ml-auto flex gap-1.5 flex-wrap">
          <button type="button" className="b2 nolk" onClick={() => goTab('p15')}>
            👤 ข้อมูลของฉัน
          </button>
          <button type="button" className="b2 nolk" onClick={() => openChangePw()}>
            🔑 เปลี่ยนรหัสผ่าน
          </button>
          <button type="button" className="b8 nolk" onClick={() => doLogout()}>
            🚪 ออกจากระบบ
          </button>
        </div>
      </div>

      {/* ================= หัวจอ + เมนู ================= */}
      <div className="top">
        <h1>
          📘 ระบบตัดเกรดนักเรียน v8.0 <span id="schName" className="text-[var(--p)]" />
          <span className="st bg-[#fef3c7] text-[#92400e]" id="yrBadge">
            <span className="dot bg-[#f59e0b]" />
            <span id="yrBadgeTxt">ปีการศึกษา —</span>
          </span>
          <span className="st" id="clStat">
            <span className="dot" />
            <span id="clTxt">ออฟไลน์ (เก็บในเครื่อง)</span>
          </span>
          <small>เอกสารประเมินผลตามหลักสูตรการศึกษาขั้นพื้นฐาน (ปพ.)</small>
        </h1>
        <div className="chips" id="chipRoom" />
        <div className="chips" id="chipSub" />
        <nav className="nav" aria-label="เมนูหลัก">
          <button type="button" className="nv on" data-p="p0">
            🖼 หน้าปก
          </button>
          <button type="button" className="nv" data-p="p1">
            ⚙️ ตั้งค่า &amp; รายชื่อ
          </button>
          <button type="button" className="nv" data-p="p2">
            ✏️ กรอกคะแนน
          </button>
          <button type="button" className="nv" data-p="p3">
            🗓 เวลาเรียน
          </button>
          <button type="button" className="nv" data-p="p4">
            📋 ประเมิน 3 ด้าน
          </button>
          <button type="button" className="nv" data-p="p5">
            🛠 ซ่อม/แก้ผล <span className="bd" id="navRisk">0</span>
          </button>
          <button type="button" className="nv" data-p="p6">
            📊 สรุป &amp; รายงาน
          </button>
          <button type="button" className="nv" data-p="p7">
            📚 รายงานประจำตัว
          </button>
          <button type="button" className="nv" data-p="p8">
            📈 พัฒนาการ
          </button>
          <button type="button" className="nv" data-p="p9">
            🎓 ปีการศึกษา &amp; ประวัติ
          </button>
          <button type="button" className="nv" data-p="p10">
            ✅ ตรวจสอบก่อนประกาศผล <span className="bd ok" id="navVf">—</span>
          </button>
          <button type="button" className="nv" data-p="p11">
            ☁️ คลาวด์
          </button>
          <button type="button" className="nv" data-p="p12">
            🕘 ประวัติเวอร์ชัน
          </button>
          <button type="button" className="nv nw" data-p="p13">
            🔒 ล็อกผลการเรียน <span className="bd" id="navLk">0</span>
          </button>
          <button type="button" className="nv nw" data-p="p14">
            📜 Audit Log <span className="bd ok" id="navAd">0</span>
          </button>
          <button type="button" className="nv nw" data-p="p15">
            👤 ผู้ใช้ &amp; สิทธิ์{' '}
            <span className="bd" id="navUs" style={{ display: 'none' }}>
              0
            </span>
          </button>
          <button type="button" className="nv up" data-p="p17">
            📂 อัปโหลดไฟล์ &amp; Drive
          </button>
          <button type="button" className="nv" data-p="p16">
            📖 คู่มือ
          </button>
        </nav>
      </div>

      {/* ================= แถบแจ้งเตือนล็อกผล ================= */}
      <div id="lkbar" role="status">
        <span className="ic">🔒</span>
        <div>
          <b id="lkT">—</b>
          <small id="lkM" />
        </div>
        <div className="act">
          <button type="button" className="b3 nolk" id="lkReq" onClick={() => openUnlock()}>
            🔓 ขอเปิดแก้ไข (ระบุเหตุผล)
          </button>
          <button type="button" className="b4 nolk" id="lkRe" onClick={() => relockNow()}>
            🔒 ล็อกกลับทันที
          </button>
          <button type="button" className="b2 nolk" onClick={() => goTab('p13')}>
            ดูสถานะล็อก
          </button>
        </div>
      </div>
    </>
  );
}

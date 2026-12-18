import {
  checkApproval,
  closeCloudGate,
  cloudSignOut,
  doForgot,
  doLogin,
  doRegister,
  gShow,
  lgEye,
  lgLogin,
  lgSetup,
  mClose,
  pwStrength,
  saveFbCfg,
  togglePw,
} from '../engine/gradingEngine.js';

export default function AuthGates() {
  return (
    <>
      {/* ================= 🎓 / 🔑 บัญชีในเครื่อง ================= */}
      <div id="lgate" role="dialog" aria-modal="true" aria-labelledby="lgTitleS">
        <div className="lgCard">
          {/* ครั้งแรก: สร้างผู้ดูแลระบบ */}
          <div className="lgView on" id="lgvSetup">
            <h2 id="lgTitleS">🎓 ตั้งค่าเริ่มต้นระบบ</h2>
            <div className="lgSub">สร้างบัญชีผู้ดูแลระบบบัญชีแรก (จะได้สิทธิ์สูงสุด)</div>
            <div className="lgFg">
              <label htmlFor="lsName">ชื่อที่แสดง</label>
              <input className="lgIn" id="lsName" placeholder="ครูสมชาย ใจดี" autoComplete="name" />
            </div>
            <div className="lgFg">
              <label htmlFor="lsUser">ชื่อผู้ใช้ (login)</label>
              <input
                className="lgIn"
                id="lsUser"
                placeholder="somchai"
                autoComplete="username"
                autoCapitalize="off"
                spellCheck={false}
              />
              <div className="lgHint">ภาษาอังกฤษตัวเล็ก ตัวเลข . _ - (3–30 ตัว)</div>
            </div>
            <div className="lgFg">
              <label htmlFor="lsPw">รหัสผ่าน</label>
              <div className="lgPw">
                <input type="password" className="lgIn" id="lsPw" autoComplete="new-password" />
                <button
                  type="button"
                  className="lgEye"
                  onClick={(e) => lgEye('lsPw', e.currentTarget)}
                  aria-label="แสดง/ซ่อนรหัสผ่าน"
                >
                  👁
                </button>
              </div>
              <div className="lgHint">อย่างน้อย 6 ตัวอักษร</div>
            </div>
            <div className="lgFg">
              <label htmlFor="lsPw2">ยืนยันรหัสผ่าน</label>
              <input type="password" className="lgIn" id="lsPw2" autoComplete="new-password" />
            </div>
            <button type="button" className="lgBtn" id="lsBtn" onClick={() => void lgSetup()}>
              <span className="lgSpin" />
              <span>✅ สร้างบัญชีและเริ่มใช้งาน</span>
            </button>
            <div className="lgMsg" id="lsMsg" role="alert" />
            <div className="lgNote">
              ⚠️ บัญชีนี้เก็บไว้ในเบราว์เซอร์นี้เท่านั้น เป็นการล็อกการเข้าใช้งานบนเครื่องนี้
              ไม่ใช่ระบบยืนยันตัวตนผ่านเซิร์ฟเวอร์ หากลืมรหัสผ่านและไม่มีผู้ดูแลระบบคนอื่น
              จะต้องล้างข้อมูลเบราว์เซอร์ (ควรเผื่อผู้ดูแลระบบอย่างน้อย 2 ท่าน)
            </div>
          </div>

          {/* ครั้งถัดไป: เข้าใช้งาน */}
          <div className="lgView" id="lgvLogin">
            <h2>🔑 เข้าใช้งานระบบ</h2>
            <div className="lgSub" id="llSub">
              ระบบตัดเกรดนักเรียน v1.0
            </div>
            <div className="lgFg">
              <label htmlFor="llUser">ชื่อผู้ใช้ (login)</label>
              <input
                className="lgIn"
                id="llUser"
                placeholder="somchai"
                autoComplete="username"
                autoCapitalize="off"
                spellCheck={false}
              />
            </div>
            <div className="lgFg">
              <label htmlFor="llPw">รหัสผ่าน</label>
              <div className="lgPw">
                <input type="password" className="lgIn" id="llPw" autoComplete="current-password" />
                <button
                  type="button"
                  className="lgEye"
                  onClick={(e) => lgEye('llPw', e.currentTarget)}
                  aria-label="แสดง/ซ่อนรหัสผ่าน"
                >
                  👁
                </button>
              </div>
            </div>
            <label className="lgRem">
              <input type="checkbox" id="llRem" /> จดจำการเข้าใช้งาน 364 วัน (ไม่แนะนำสำหรับเครื่องส่วนกลาง)
            </label>
            <button type="button" className="lgBtn" id="llBtn" onClick={() => void lgLogin()}>
              <span className="lgSpin" />
              <span>เข้าใช้งาน</span>
            </button>
            <div className="lgMsg" id="llMsg" role="alert" />
            <div className="lgNote info">
              🔐 <b>ลืมรหัสผ่าน?</b> ให้ผู้ดูแลระบบท่านอื่นตั้งรหัสใหม่ให้ที่แท็บ{' '}
              <b>👤 ผู้ใช้ &amp; สิทธิ์</b> · ถ้าไม่มีผู้ดูแลระบบคนอื่น ต้องล้างข้อมูลเบราว์เซอร์
              (ควรสำรองไฟล์ .json ไว้เสมอ)
              <br />
              ☁️ <b>ซิงก์คลาวด์ Firebase:</b> เข้าใช้งานแล้วไปที่แท็บ ☁️ คลาวด์
            </div>
            <div className="lgFoot" id="llFoot" />
          </div>
        </div>
      </div>

      {/* ================= ☁️ บัญชีคลาวด์ Firebase ================= */}
      <div id="gate" className="off" role="dialog" aria-modal="true" aria-labelledby="gTitle">
        <div className="gCard">
          <div className="gHead">
            <h2 id="gTitle">☁️ บัญชีคลาวด์ (Firebase)</h2>
            <p id="gMode">ใช้ซิงก์ข้อมูลร่วมกันหลายเครื่อง · แยกจากบัญชีในเครื่อง</p>
          </div>
          <div className="gTabs" id="gTabs">
            <button type="button" className="gTab on" data-g="gLogin">
              🔑 เข้าสู่ระบบ
            </button>
            <button type="button" className="gTab" data-g="gReg">
              📝 สมัครใช้งาน
            </button>
            <button type="button" className="gTab" data-g="gForgot">
              ❓ ลืมรหัสผ่าน
            </button>
          </div>
          <div className="gBody">
            <div className="gForm on" id="gLogin">
              <div className="gFg">
                <label htmlFor="gEmail">อีเมล</label>
                <input
                  className="gIn"
                  id="gEmail"
                  type="email"
                  autoComplete="email"
                  placeholder="name@school.ac.th"
                />
              </div>
              <div className="gFg">
                <label htmlFor="gPw">รหัสผ่าน</label>
                <div className="pwBox">
                  <input className="gIn" id="gPw" type="password" autoComplete="current-password" />
                  <button
                    type="button"
                    className="pwEye"
                    onClick={(e) => togglePw('gPw', e.currentTarget)}
                    aria-label="แสดง/ซ่อนรหัสผ่าน"
                  >
                    👁
                  </button>
                </div>
              </div>
              <label className="lgRem">
                <input type="checkbox" id="gRemember" defaultChecked /> จดจำบัญชีคลาวด์ในเครื่องนี้
              </label>
              <button type="button" className="gBtn" id="gLoginBtn" onClick={() => void doLogin()}>
                เข้าสู่ระบบคลาวด์
              </button>
              <button type="button" className="gLink" onClick={() => gShow('gForgot')}>
                ลืมรหัสผ่าน?
              </button>
              <div className="gMsg" id="gLoginMsg" role="alert" />
            </div>

            <div className="gForm" id="gReg">
              <div className="gFg">
                <label htmlFor="gRName">ชื่อ-สกุล</label>
                <input
                  className="gIn"
                  id="gRName"
                  autoComplete="name"
                  placeholder="นางสาวตัวอย่าง ตัวอย่าง"
                />
              </div>
              <div className="gFg">
                <label htmlFor="gREmail">อีเมล</label>
                <input className="gIn" id="gREmail" type="email" autoComplete="email" />
              </div>
              <div className="gFg">
                <label htmlFor="gRPw">รหัสผ่าน</label>
                <div className="pwBox">
                  <input
                    className="gIn"
                    id="gRPw"
                    type="password"
                    autoComplete="new-password"
                    onInput={(e) => pwStrength(e.currentTarget.value)}
                  />
                  <button
                    type="button"
                    className="pwEye"
                    onClick={(e) => togglePw('gRPw', e.currentTarget)}
                    aria-label="แสดง/ซ่อนรหัสผ่าน"
                  >
                    👁
                  </button>
                </div>
                <div className="str" id="gStr">
                  <i />
                </div>
                <div className="strT" id="gStrT">
                  ยังไม่ได้กรอกรหัสผ่าน
                </div>
              </div>
              <div className="gFg">
                <label htmlFor="gRPw2">ยืนยันรหัสผ่าน</label>
                <input className="gIn" id="gRPw2" type="password" autoComplete="new-password" />
              </div>
              <div className="gFg">
                <label htmlFor="gRRole">ตำแหน่งที่ขอ</label>
                <select className="gIn" id="gRRole" defaultValue="teacher">
                  <option value="teacher" />
                  <option value="academic" />
                  <option value="viewer" />
                </select>
              </div>
              <button type="button" className="gBtn" onClick={() => void doRegister()}>
                📝 สมัครใช้งานคลาวด์
              </button>
              <div className="gMsg" id="gRegMsg" role="alert" />
              <div className="gInfo">
                👑 ผู้สมัครคลาวด์<b>คนแรกของโรงเรียน</b>ได้สิทธิ์ผู้ดูแลระบบบนคลาวด์อัตโนมัติ ·
                คนถัดไปรอผู้ดูแลระบบอนุมัติ
              </div>
            </div>

            <div className="gForm" id="gForgot">
              <div className="gFg">
                <label htmlFor="gFEmail">อีเมลที่ใช้สมัคร</label>
                <input className="gIn" id="gFEmail" type="email" autoComplete="email" />
              </div>
              <button type="button" className="gBtn" onClick={() => void doForgot()}>
                ✉️ ส่งลิงก์ตั้งรหัสผ่านใหม่
              </button>
              <div className="gMsg" id="gForgotMsg" role="alert" />
              <div className="gInfo">
                ระบบจะส่งลิงก์ไปที่อีเมล คลิกลิงก์แล้วตั้งรหัสใหม่ · ไม่พบอีเมล? ตรวจในกล่องจดหมายขยะ
                (Spam)
                <br />
                ลืมรหัส<b>บัญชีในเครื่อง</b>? ให้ผู้ดูแลระบบตั้งรหัสใหม่ให้ที่แท็บ 👤
              </div>
              <button type="button" className="gLink" onClick={() => gShow('gLogin')}>
                ← กลับไปเข้าสู่ระบบ
              </button>
            </div>

            <div className="gForm" id="gWait">
              <div className="text-center text-[42px] leading-[1.2]">⏳</div>
              <h3 className="text-center text-[#b45309] mt-1 mb-2">รอผู้ดูแลระบบอนุมัติ</h3>
              <div className="gInfo mt-0" id="gWaitInfo" />
              <button type="button" className="gBtn" onClick={() => void checkApproval()}>
                🔄 ตรวจสอบสถานะอีกครั้ง
              </button>
              <button type="button" className="gBtn sec" onClick={() => void cloudSignOut()}>
                ยกเลิก และกลับเข้าโปรแกรม
              </button>
            </div>

            <div className="gForm" id="gCfg">
              <div className="gInfo mt-0 mb-3">
                ⚙️ สำหรับ<b>ผู้ดูแลระบบ</b> — คัดลอกค่าจาก Firebase Console → Project settings → Your apps
                (Web)
              </div>
              <div className="gFg">
                <label htmlFor="gApiKey">apiKey</label>
                <input className="gIn" id="gApiKey" autoComplete="off" spellCheck={false} />
              </div>
              <div className="gFg">
                <label htmlFor="gAuthDom">authDomain</label>
                <input
                  className="gIn"
                  id="gAuthDom"
                  placeholder="ชื่อโปรเจกต์.firebaseapp.com"
                  autoComplete="off"
                  spellCheck={false}
                />
              </div>
              <div className="gFg">
                <label htmlFor="gDbUrl">databaseURL</label>
                <input
                  className="gIn"
                  id="gDbUrl"
                  placeholder="https://ชื่อโปรเจกต์-default-rtdb.firebaseio.com"
                  autoComplete="off"
                  spellCheck={false}
                />
              </div>
              <div className="gFg">
                <label htmlFor="gSchoolId">รหัสโรงเรียน (ตั้งเองได้ เช่น school01)</label>
                <input
                  className="gIn"
                  id="gSchoolId"
                  placeholder="school01"
                  autoComplete="off"
                  spellCheck={false}
                />
              </div>
              <button type="button" className="gBtn" onClick={() => saveFbCfg()}>
                💾 บันทึกค่าเชื่อมต่อ
              </button>
              <div className="gMsg" id="gCfgMsg" role="alert" />
              <button type="button" className="gLink" onClick={() => gShow('gLogin')}>
                ← กลับไปเข้าสู่ระบบ
              </button>
            </div>

            <button type="button" className="gLink" id="gCfgLink" onClick={() => gShow('gCfg')}>
              ⚙️ ตั้งค่าการเชื่อมต่อ Firebase (ผู้ดูแลระบบ)
            </button>
            <button
              type="button"
              className="gBtn sec mt-2.5"
              id="gBackApp"
              onClick={() => closeCloudGate()}
            >
              ← กลับเข้าโปรแกรม (ใช้บัญชีในเครื่องต่อ)
            </button>
          </div>
        </div>
      </div>

      {/* ================= Modal กลาง ================= */}
      <div id="mov" role="dialog" aria-modal="true" aria-labelledby="mTitle">
        <div className="mBox">
          <div className="mHead">
            <h3 id="mTitle">หัวข้อ</h3>
            <button type="button" className="x" onClick={() => mClose()} aria-label="ปิด">
              ✕
            </button>
          </div>
          <div className="mBody" id="mBody" />
          <div className="mFoot" id="mFoot" />
        </div>
      </div>
    </>
  );
}

import { useEffect } from 'react';
import AuthGates from './components/AuthGates';
import CoverAndSetupPanes from './components/CoverAndSetupPanes';
import ErrorBoundary from './components/ErrorBoundary';
import FileUploadCenter from './components/FileUploadCenter';
import { GoogleWorkspaceProvider } from './components/GoogleDrivePanel';
import GradingPanes from './components/GradingPanes';
import HeaderShell from './components/HeaderShell';
import ReportsAndAdminPanes from './components/ReportsAndAdminPanes';
import { applyPending, doRedo, doUndo, initGradingApp } from './engine/gradingEngine.js';

export default function App() {
  useEffect(() => {
    initGradingApp();
  }, []);

  return (
    <ErrorBoundary fallbackTitle="เกิดข้อผิดพลาดในการแสดงผลระบบ">
      <GoogleWorkspaceProvider>
        <AuthGates />

        <div className="wrap">
          <HeaderShell />
          <CoverAndSetupPanes />
          <GradingPanes />
          <ReportsAndAdminPanes />

          {/* ================= p17 : 📂 อัปโหลดไฟล์ & Google Drive ================= */}
          <div className="pane" id="p17">
            <FileUploadCenter />
          </div>
        </div>

        {/* ================= ปุ่มลอย: มีข้อมูลใหม่จากคลาวด์ ================= */}
        <div id="pull">
          <button type="button" className="b6 nolk" onClick={() => applyPending()}>
            🔄 มีข้อมูลใหม่จากเพื่อนร่วมงาน — กดเพื่อโหลด
          </button>
        </div>

        {/* ================= แถบลอย Undo / Redo ================= */}
        <div id="uxbar" role="toolbar" aria-label="ยกเลิก / ทำซ้ำ">
          <button type="button" id="btnUndo" className="nolk" onClick={() => doUndo()} disabled title="ยกเลิก">
            ↶ ย้อน <span className="kb" id="kbU">Ctrl+Z</span>
          </button>
          <button type="button" id="btnRedo" className="nolk" onClick={() => doRedo()} disabled title="ทำซ้ำ">
            ↷ ทำซ้ำ <span className="kb" id="kbR">Ctrl+Y</span>
          </button>
          <span className="ux" id="uxInfo">
            ยังไม่มีการแก้ไข
          </span>
        </div>

        <div id="toast" aria-live="polite" />
        <div id="print" />
      </GoogleWorkspaceProvider>
    </ErrorBoundary>
  );
}

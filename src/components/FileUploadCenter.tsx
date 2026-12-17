import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  exportCSVRows,
  exportXlsx,
  fillPasteFromArrays,
  getFileImportContext,
  importParsedRows,
  importPayload,
  toast,
} from '../engine/gradingEngine.js';
import {
  formatFileSize,
  parseUploadedFile,
  renderPdfPageToCanvas,
  type ParsedFileResult,
  type SupportedFileExt,
} from '../utils/fileParser';
import ErrorBoundary from './ErrorBoundary';
import GoogleDrivePanel from './GoogleDrivePanel';

const EXT_META: Record<SupportedFileExt, { badge: string; label: string; badgeClass: string }> = {
  pdf: { badge: 'PDF', label: 'เอกสาร PDF', badgeClass: 'r-admin' },
  xlsx: { badge: 'XLSX', label: 'Excel Workbook', badgeClass: 'r-teacher' },
  csv: { badge: 'CSV', label: 'ตาราง CSV / TSV', badgeClass: 'r-academic' },
  json: { badge: 'JSON', label: 'ไฟล์ข้อมูล JSON', badgeClass: 'r-viewer' },
};

function detectRosterColumns(rows: string[][], hasHeader: boolean): { ids: string[]; names: string[] } {
  const header = hasHeader && rows.length > 0 ? rows[0] : [];
  const dataRows = hasHeader ? rows.slice(1) : rows;

  let idCol = header.findIndex((h) => /รหัส|เลขประจำตัว|student.?id|id\b/i.test(h));
  let nameCol = header.findIndex((h) => /ชื่อ|name|สกุล/i.test(h));

  if (idCol < 0 && dataRows.length > 0) {
    const colCount = dataRows[0].length;
    for (let c = 0; c < colCount; c++) {
      const sample = dataRows.slice(0, 8).map((r) => (r[c] || '').trim()).filter(Boolean);
      if (sample.length && sample.every((v) => /^[0-9]{3,13}$/.test(v))) {
        idCol = c;
        break;
      }
    }
  }

  if (nameCol < 0 && dataRows.length > 0) {
    const colCount = dataRows[0].length;
    for (let c = 0; c < colCount; c++) {
      if (c === idCol) continue;
      const sample = dataRows.slice(0, 8).map((r) => (r[c] || '').trim()).filter(Boolean);
      if (sample.length && sample.some((v) => /[ก-๙A-Za-z]{2,}/.test(v))) {
        nameCol = c;
        break;
      }
    }
  }

  if (idCol < 0) idCol = 0;
  if (nameCol < 0) nameCol = dataRows[0]?.length > 1 ? (idCol === 0 ? 1 : 0) : 0;

  const ids: string[] = [];
  const names: string[] = [];

  for (const r of dataRows) {
    const nm = (r[nameCol] || '').trim();
    const sid = nameCol === idCol ? '' : (r[idCol] || '').trim();
    if (!nm && !sid) continue;
    ids.push(sid);
    names.push(nm);
  }
  return { ids, names };
}

export default function FileUploadCenter() {
  const inputRef = useRef<HTMLInputElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  const [sourceTab, setSourceTab] = useState<'local' | 'drive'>('local');
  const [files, setFiles] = useState<ParsedFileResult[]>([]);
  const [activeId, setActiveId] = useState<string | null>(null);
  const [sheetIdx, setSheetIdx] = useState(0);
  const [dragOver, setDragOver] = useState(false);
  const [busy, setBusy] = useState(false);
  const [errMsg, setErrMsg] = useState<string | null>(null);

  // Table viewer state
  const [query, setQuery] = useState('');
  const [firstRowHeader, setFirstRowHeader] = useState(true);

  // PDF viewer state
  const [pdfViewMode, setPdfViewMode] = useState<'canvas' | 'table'>('canvas');
  const [pdfPage, setPdfPage] = useState(1);
  const [pdfScale, setPdfScale] = useState(1.25);
  const [pdfRendering, setPdfRendering] = useState(false);
  const [showRawText, setShowRawText] = useState(false);
  const [pdfBlobUrl, setPdfBlobUrl] = useState<string | null>(null);

  // JSON import state
  const [jsonMode, setJsonMode] = useState<'merge' | 'replace'>('merge');
  const [, setCtxTick] = useState(0);

  useEffect(() => {
    setCtxTick((t) => t + 1);
    const pane = document.getElementById('p17');
    if (!pane) return;
    const obs = new MutationObserver(() => {
      if (pane.classList.contains('on')) {
        setCtxTick((t) => t + 1);
      }
    });
    obs.observe(pane, { attributes: true, attributeFilter: ['class'] });
    return () => obs.disconnect();
  }, []);

  const activeFile = useMemo(
    () => files.find((f) => f.id === activeId) ?? files[0] ?? null,
    [files, activeId]
  );

  const currentSheet = useMemo(() => {
    if (!activeFile) return null;
    return activeFile.sheets[sheetIdx] ?? activeFile.sheets[0] ?? null;
  }, [activeFile, sheetIdx]);

  // Keep blob URL synced for active PDF download
  useEffect(() => {
    if (!activeFile || activeFile.ext !== 'pdf' || !activeFile.pdfBytes) {
      setPdfBlobUrl(null);
      return;
    }
    const copy = new Uint8Array(activeFile.pdfBytes.byteLength);
    copy.set(activeFile.pdfBytes);
    const url = URL.createObjectURL(new Blob([copy], { type: 'application/pdf' }));
    setPdfBlobUrl(url);
    return () => {
      URL.revokeObjectURL(url);
    };
  }, [activeFile]);

  // Render PDF page on canvas when active PDF, page, scale, or view mode changes
  useEffect(() => {
    if (
      !activeFile ||
      activeFile.ext !== 'pdf' ||
      !activeFile.pdfBytes ||
      pdfViewMode !== 'canvas' ||
      !canvasRef.current
    ) {
      return;
    }
    let cancelled = false;
    setPdfRendering(true);
    renderPdfPageToCanvas(activeFile.pdfBytes, pdfPage, canvasRef.current, pdfScale)
      .catch(() => {
        if (!cancelled) toast('ไม่สามารถแสดงหน้า PDF นี้ได้', 'er');
      })
      .finally(() => {
        if (!cancelled) setPdfRendering(false);
      });
    return () => {
      cancelled = true;
    };
  }, [activeFile, pdfPage, pdfScale, pdfViewMode]);

  const handleFiles = useCallback(async (fileList: FileList | File[]) => {
    const arr = Array.from(fileList);
    if (!arr.length) return;
    setBusy(true);
    setErrMsg(null);
    const parsedList: ParsedFileResult[] = [];
    const errors: string[] = [];

    for (const file of arr) {
      try {
        const res = await parseUploadedFile(file);
        parsedList.push(res);
      } catch (e) {
        const msg = e instanceof Error ? e.message : 'ไม่สามารถอ่านไฟล์ได้';
        errors.push(`${file.name}: ${msg}`);
      }
    }

    if (parsedList.length) {
      setFiles((prev) => [...parsedList, ...prev]);
      const newest = parsedList[0];
      setActiveId(newest.id);
      setSheetIdx(0);
      setPdfPage(1);
      setQuery('');
      setShowRawText(false);
      setPdfViewMode(newest.ext === 'pdf' ? 'canvas' : 'table');
      setSourceTab('local');
      toast(`อ่านไฟล์สำเร็จ ${parsedList.length} ไฟล์`, 'ok');
    }
    if (errors.length) {
      setErrMsg(errors.join(' | '));
      toast(errors[0], 'er', 4500);
    }
    setBusy(false);
  }, []);

  useEffect(() => {
    const onOpenDriveFile = (ev: Event) => {
      const detail = (ev as CustomEvent<{ file?: File }>).detail;
      if (detail?.file) {
        void handleFiles([detail.file]);
      }
    };
    window.addEventListener('gs-open-drive-file', onOpenDriveFile);
    return () => window.removeEventListener('gs-open-drive-file', onOpenDriveFile);
  }, [handleFiles]);

  const selectFile = (file: ParsedFileResult) => {
    setActiveId(file.id);
    setSheetIdx(0);
    setPdfPage(1);
    setQuery('');
    setShowRawText(false);
    setPdfViewMode(file.ext === 'pdf' ? 'canvas' : 'table');
  };

  const removeFile = (id: string) => {
    setFiles((prev) => {
      const next = prev.filter((f) => f.id !== id);
      if (activeId === id) {
        const fallback = next[0] ?? null;
        setActiveId(fallback?.id ?? null);
        setSheetIdx(0);
        setPdfPage(1);
      }
      return next;
    });
  };

  const clearAllFiles = () => {
    setFiles([]);
    setActiveId(null);
    setSheetIdx(0);
    setPdfPage(1);
    setQuery('');
    setErrMsg(null);
  };

  const rows = currentSheet?.rows ?? [];
  const maxCols = useMemo(
    () => rows.reduce((m, r) => Math.max(m, r.length), 0),
    [rows]
  );

  const headerRow = useMemo(() => {
    if (!rows.length) return [];
    if (firstRowHeader) {
      return Array.from({ length: maxCols }, (_, i) => rows[0][i] || `คอลัมน์ ${i + 1}`);
    }
    return Array.from({ length: maxCols }, (_, i) => `คอลัมน์ ${i + 1}`);
  }, [rows, maxCols, firstRowHeader]);

  const bodyRows = useMemo(() => {
    const base = firstRowHeader && rows.length > 0 ? rows.slice(1) : rows;
    const q = query.trim().toLowerCase();
    if (!q) return base;
    return base.filter((r) => r.some((cell) => String(cell || '').toLowerCase().includes(q)));
  }, [rows, firstRowHeader, query]);

  const ctx = getFileImportContext();

  const handleImportToSubject = () => {
    if (!activeFile || !rows.length) {
      toast('ไม่มีข้อมูลตารางสำหรับนำเข้า', 'wn');
      return;
    }
    importParsedRows(rows, activeFile.name);
  };

  const handleSendToPaste = () => {
    if (!rows.length) {
      toast('ไม่มีข้อมูลรายชื่อสำหรับส่ง', 'wn');
      return;
    }
    const { ids, names } = detectRosterColumns(rows, firstRowHeader);
    if (!names.length && !ids.length) {
      toast('ไม่พบคอลัมน์ชื่อนักเรียนในตารางนี้', 'wn');
      return;
    }
    fillPasteFromArrays(ids, names);
  };

  const handleExportExcel = () => {
    if (!activeFile || !activeFile.sheets.length) return;
    const baseName = activeFile.name.replace(/\.[^.]+$/, '');
    exportXlsx(baseName, activeFile.sheets);
  };

  const handleExportCsv = () => {
    if (!activeFile || !rows.length) return;
    const baseName = activeFile.name.replace(/\.[^.]+$/, '');
    exportCSVRows(baseName, rows);
  };

  const handleImportJsonBackup = () => {
    if (!activeFile?.jsonSummary) return;
    importPayload(activeFile.jsonSummary.rawObject, jsonMode, true, activeFile.name);
  };

  const currentPdfPageExtract = activeFile?.pdfPages?.find((p) => p.page === pdfPage);

  return (
    <div>
      {/* Workspace Mode Switcher */}
      <div className="termbar">
        <span className="lbl">แหล่งไฟล์:</span>
        <button
          type="button"
          className={`tb nolk${sourceTab === 'local' ? ' on' : ''}`}
          onClick={() => setSourceTab('local')}
        >
          📂 อัปโหลดจากเครื่อง ({files.length})
        </button>
        <button
          type="button"
          className={`tb nolk${sourceTab === 'drive' ? ' on' : ''}`}
          onClick={() => setSourceTab('drive')}
        >
          ☁️ Google Drive
        </button>
      </div>

      {sourceTab === 'drive' && (
        <ErrorBoundary fallbackTitle="ไม่สามารถเชื่อมต่อ Google Drive ได้">
          <GoogleDrivePanel
            onOpenInViewer={async (file) => {
              await handleFiles([file]);
            }}
          />
        </ErrorBoundary>
      )}

      {sourceTab === 'local' && (
        <>
          {/* 1. Upload Card */}
      <div className="card up">
        <h2>
          📂 ศูนย์อัปโหลดและแสดงผลไฟล์ (PDF / Excel / CSV / JSON)
          {files.length > 0 && (
            <span className="cnt ml-auto tabular-nums">อัปโหลดแล้ว {files.length} ไฟล์</span>
          )}
        </h2>

        <div
          className={`dropzone${dragOver ? ' drag' : ''}`}
          role="button"
          tabIndex={0}
          onClick={() => inputRef.current?.click()}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault();
              inputRef.current?.click();
            }
          }}
          onDragOver={(e) => {
            e.preventDefault();
            setDragOver(true);
          }}
          onDragLeave={() => setDragOver(false)}
          onDrop={(e) => {
            e.preventDefault();
            setDragOver(false);
            if (e.dataTransfer.files?.length) {
              void handleFiles(e.dataTransfer.files);
            }
          }}
        >
          <input
            ref={inputRef}
            type="file"
            multiple
            accept=".pdf,.xlsx,.csv,.tsv,.json"
            hidden
            onChange={(e) => {
              if (e.target.files?.length) {
                void handleFiles(e.target.files);
              }
              e.target.value = '';
            }}
          />
          <div className="text-[30px] leading-none mb-2">{busy ? '⏳' : '📄'}</div>
          <div className="text-[15px] font-extrabold text-[#0f172a]">
            {busy ? 'กำลังอ่านและประมวลผลไฟล์...' : 'ลากไฟล์มาวางที่นี่ หรือคลิกเพื่อเลือกไฟล์'}
          </div>
          <div className="text-[12px] text-[#64748b] mt-1.5">
            รองรับ <b>PDF</b> (แสดงตัวอย่างหน้าเอกสาร + ดึงตารางข้อความ), <b>Excel (.xlsx)</b> (อ่านทุกชีต),{' '}
            <b>CSV / TSV</b> (รองรับ UTF-8 และภาษาไทย Windows-874), และ <b>JSON</b> (สำรองข้อมูลระบบ)
          </div>
          <div className="mt-3 flex justify-center gap-2 flex-wrap">
            <button
              type="button"
              className="b1 nolk"
              disabled={busy}
              onClick={(e) => {
                e.stopPropagation();
                inputRef.current?.click();
              }}
            >
              📁 เลือกไฟล์จากเครื่อง
            </button>
            {files.length > 0 && (
              <button
                type="button"
                className="b2 nolk"
                onClick={(e) => {
                  e.stopPropagation();
                  clearAllFiles();
                }}
              >
                🧹 ล้างรายการไฟล์ทั้งหมด
              </button>
            )}
          </div>
        </div>

        {errMsg && <div className="alert">{errMsg}</div>}

        {files.length > 0 && (
          <div className="mt-3 flex flex-col gap-1.5">
            {files.map((f) => {
              const meta = EXT_META[f.ext];
              const isOn = activeFile?.id === f.id;
              return (
                <div
                  key={f.id}
                  className={`fileItem${isOn ? ' on' : ''}`}
                  onClick={() => selectFile(f)}
                >
                  <div className="flex items-center gap-2.5 min-w-0 flex-wrap">
                    <span className={`rbg ${meta.badgeClass}`}>{meta.badge}</span>
                    <b className="text-[13px] text-[#0f172a] truncate max-w-[360px]">{f.name}</b>
                    <span className="text-[11.5px] text-[#64748b] tabular-nums">
                      {formatFileSize(f.size)}
                    </span>
                    {f.pdfPageCount && (
                      <span className="tg b tabular-nums">{f.pdfPageCount} หน้า</span>
                    )}
                    {f.encodingNote && <span className="tg g">{f.encodingNote}</span>}
                  </div>
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      className="b2 nolk"
                      onClick={(e) => {
                        e.stopPropagation();
                        removeFile(f.id);
                      }}
                    >
                      ✕
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* 2. Empty guidance when no files */}
      {!activeFile && (
        <div className="card">
          <h2>💡 การแสดงผลและเชื่อมข้อมูลกับระบบตัดเกรด</h2>
          <div className="tip mb-0">
            <b>ขั้นตอนใช้งาน:</b>
            <ol className="pl-5 mt-1 leading-7">
              <li>อัปโหลดไฟล์รายชื่อนักเรียน คะแนนสอบ ไฟล์รายงาน PDF หรือไฟล์สำรอง .json ด้านบน</li>
              <li>ตรวจสอบหรือกรองข้อมูลในตาราง และสลับดูแผ่นงาน (Sheet) หรือหน้า PDF ได้ทันที</li>
              <li>
                กดปุ่ม <b>👥 ส่งรายชื่อไปวางที่แท็บ ⚙️</b> เพื่อเติมเลขประจำตัว/ชื่อ-สกุลอัตโนมัติ หรือ{' '}
                <b>📥 นำเข้าสู่รายวิชาปัจจุบัน</b> เพื่อนำเข้าคะแนนลงตารางกรอกคะแนน
              </li>
            </ol>
          </div>
        </div>
      )}

      {/* 3. Active File Preview & Tools */}
      {activeFile && (
        <div className="card">
          <h2>
            👁 แสดงผลข้อมูล: <span className="text-[#0f172a]">{activeFile.name}</span>
            <span className="rbg r-academic ml-1">{EXT_META[activeFile.ext].label}</span>
          </h2>

          {/* JSON Backup Banner */}
          {activeFile.ext === 'json' && activeFile.jsonSummary && (
            <div className="bar mb-3">
              {activeFile.jsonSummary.isGradingBackup ? (
                <div className="row items-center">
                  <div className="flex-1 min-w-[240px]">
                    <div className="font-bold text-[#047857]">
                      💾 ตรวจพบไฟล์สำรองระบบตัดเกรด
                      {activeFile.jsonSummary.ver ? ` (${activeFile.jsonSummary.ver})` : ''}
                    </div>
                    <div className="text-[12px] text-[#475569] mt-0.5 tabular-nums">
                      โรงเรียน: <b>{activeFile.jsonSummary.school || '—'}</b> ·{' '}
                      {activeFile.jsonSummary.roomCount} ห้อง · {activeFile.jsonSummary.sheetCount} รายวิชา ·{' '}
                      {activeFile.jsonSummary.studentCount} คน
                    </div>
                  </div>
                  <div className="f">
                    <label htmlFor="upJsonMode">วิธีนำเข้า</label>
                    <select
                      id="upJsonMode"
                      className="nolk w-[180px]"
                      value={jsonMode}
                      onChange={(e) => setJsonMode(e.target.value as 'merge' | 'replace')}
                    >
                      <option value="merge">รวมข้อมูล (แนะนำ)</option>
                      <option value="replace">แทนที่ทั้งหมด (ผู้ดูแลระบบ)</option>
                    </select>
                  </div>
                  <button type="button" className="b3 nolk" onClick={handleImportJsonBackup}>
                    📂 นำเข้าไฟล์สำรองเข้าสู่ระบบ
                  </button>
                </div>
              ) : (
                <div className="text-[12.5px] text-[#475569]">
                  ไฟล์ JSON ทั่วไป — แสดงข้อมูลเป็นตารางด้านล่าง และสามารถ Export เป็น Excel หรือ CSV ได้
                </div>
              )}
            </div>
          )}

          {/* PDF View Switcher & Controls */}
          {activeFile.ext === 'pdf' && (
            <div className="termbar">
              <span className="lbl">โหมดแสดงผล PDF:</span>
              <button
                type="button"
                className={`tb nolk${pdfViewMode === 'canvas' ? ' on' : ''}`}
                onClick={() => setPdfViewMode('canvas')}
              >
                👁 ดูหน้าเอกสาร PDF
              </button>
              <button
                type="button"
                className={`tb nolk${pdfViewMode === 'table' ? ' on' : ''}`}
                onClick={() => setPdfViewMode('table')}
              >
                📊 ตารางข้อมูลที่ดึงจาก PDF
              </button>
              {pdfBlobUrl && (
                <a
                  href={pdfBlobUrl}
                  download={activeFile.name}
                  className="b2 ml-auto inline-flex items-center px-3 py-1.5 rounded-[7px] text-[12px] font-bold no-underline text-[#334155]"
                >
                  ⬇️ ดาวน์โหลด PDF
                </a>
              )}
            </div>
          )}

          {/* PDF Canvas Viewer */}
          {activeFile.ext === 'pdf' && pdfViewMode === 'canvas' && (
            <div>
              <div className="row mb-2.5 items-center">
                <button
                  type="button"
                  className="b2 nolk"
                  disabled={pdfPage <= 1 || pdfRendering}
                  onClick={() => setPdfPage((p) => Math.max(1, p - 1))}
                >
                  ◀ หน้าก่อน
                </button>
                <span className="cnt tabular-nums">
                  หน้า {pdfPage} / {activeFile.pdfPageCount || 1}
                </span>
                <button
                  type="button"
                  className="b2 nolk"
                  disabled={pdfPage >= (activeFile.pdfPageCount || 1) || pdfRendering}
                  onClick={() =>
                    setPdfPage((p) => Math.min(activeFile.pdfPageCount || 1, p + 1))
                  }
                >
                  หน้าถัดไป ▶
                </button>

                <div className="f ml-3">
                  <label htmlFor="pdfZoomSel">ขนาดแสดงผล</label>
                  <select
                    id="pdfZoomSel"
                    className="nolk w-[110px]"
                    value={String(pdfScale)}
                    onChange={(e) => setPdfScale(Number(e.target.value))}
                  >
                    <option value="0.75">75%</option>
                    <option value="1">100%</option>
                    <option value="1.25">125%</option>
                    <option value="1.5">150%</option>
                  </select>
                </div>

                <button
                  type="button"
                  className="b2 nolk ml-auto"
                  onClick={() => setShowRawText((v) => !v)}
                >
                  {showRawText ? 'ซ่อนข้อความที่ดึงได้' : '📝 ดูข้อความที่ดึงจากหน้านี้'}
                </button>
              </div>

              <div className="pdfCanvasWrap">
                <canvas ref={canvasRef} />
              </div>

              {showRawText && (
                <div className="mt-2.5">
                  <div className="text-[12px] font-bold text-[#475569] mb-1">
                    ข้อความที่อ่านได้จากหน้า {pdfPage}:
                  </div>
                  <pre className="max-h-[220px]">
                    {currentPdfPageExtract?.rawText || '(ไม่พบข้อความในหน้านี้ — อาจเป็นไฟล์ PDF แบบสแกนภาพ)'}
                  </pre>
                </div>
              )}
            </div>
          )}

          {/* Table Preview (Excel, CSV, JSON, or PDF extracted table) */}
          {(activeFile.ext !== 'pdf' || pdfViewMode === 'table') && (
            <div>
              {activeFile.sheets.length > 1 && (
                <div className="termbar">
                  <span className="lbl">เลือกแผ่นงาน / หน้า:</span>
                  {activeFile.sheets.map((sh, idx) => (
                    <button
                      key={`${sh.name}_${idx}`}
                      type="button"
                      className={`tb nolk${sheetIdx === idx ? ' on' : ''}`}
                      onClick={() => {
                        setSheetIdx(idx);
                        setQuery('');
                      }}
                    >
                      {sh.name} ({sh.rows.length})
                    </button>
                  ))}
                </div>
              )}

              <div className="bar">
                <div className="row items-end">
                  <div className="f flex-[1_1_220px]">
                    <label htmlFor="upSearch">🔍 ค้นหาในตาราง</label>
                    <input
                      id="upSearch"
                      className="nolk"
                      placeholder="พิมพ์คำค้นหา ชื่อ เลขประจำตัว หรือคะแนน..."
                      value={query}
                      onChange={(e) => setQuery(e.target.value)}
                    />
                  </div>
                  <label className="ckb">
                    <input
                      type="checkbox"
                      className="nolk"
                      checked={firstRowHeader}
                      onChange={(e) => setFirstRowHeader(e.target.checked)}
                    />
                    แถวแรกเป็นหัวตาราง
                  </label>
                  <span className="cnt ml-auto pb-2 tabular-nums">
                    แสดง {bodyRows.length} แถว · {maxCols} คอลัมน์
                  </span>
                </div>
              </div>

              <div className="row mb-2.5 items-center">
                {activeFile.ext !== 'json' && (
                  <>
                    <button
                      type="button"
                      className="b1 nolk"
                      disabled={!rows.length}
                      onClick={handleImportToSubject}
                    >
                      📥 นำเข้าสู่รายวิชาปัจจุบัน
                    </button>
                    <button
                      type="button"
                      className="b7 nolk"
                      disabled={!rows.length}
                      onClick={handleSendToPaste}
                    >
                      👥 ส่งรายชื่อไปวางที่แท็บ ⚙️
                    </button>
                  </>
                )}
                <button
                  type="button"
                  className="b3 nolk"
                  disabled={!rows.length}
                  onClick={handleExportExcel}
                >
                  📗 Export Excel
                </button>
                <button
                  type="button"
                  className="b2 nolk"
                  disabled={!rows.length}
                  onClick={handleExportCsv}
                >
                  📄 Export CSV
                </button>
                <span className="hint m-0 ml-auto">
                  ปลายทาง:{' '}
                  <b>
                    {ctx.roomLabel
                      ? `${ctx.roomLabel} · ${ctx.sheetLabel}`
                      : 'ยังไม่ได้เลือกห้อง/รายวิชา'}
                  </b>{' '}
                  ({ctx.studentCount} คน)
                </span>
              </div>

              {rows.length === 0 ? (
                <div className="note">ไม่พบข้อมูลตารางในแผ่นงาน/หน้านี้</div>
              ) : (
                <div className="tw sl">
                  <table>
                    <thead>
                      <tr>
                        <th className="w-[46px]">ที่</th>
                        {headerRow.map((h, i) => (
                          <th key={i}>{h}</th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {bodyRows.map((row, rIdx) => (
                        <tr key={rIdx}>
                          <td className="calc tabular-nums">{rIdx + 1}</td>
                          {Array.from({ length: maxCols }, (_, cIdx) => (
                            <td key={cIdx} className="text-left px-2 py-1 whitespace-nowrap">
                              {row[cIdx] ?? ''}
                            </td>
                          ))}
                        </tr>
                      ))}
                      {bodyRows.length === 0 && (
                        <tr>
                          <td colSpan={maxCols + 1} className="py-5 text-[#64748b]">
                            ไม่พบข้อมูลที่ตรงกับคำค้นหา “{query}”
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          )}
        </div>
      )}
        </>
      )}
    </div>
  );
}

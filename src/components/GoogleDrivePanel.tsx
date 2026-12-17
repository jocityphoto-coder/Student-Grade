import React, { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import type { User } from 'firebase/auth';
import { buildGradingBackupPayload, goTab, toast } from '../engine/gradingEngine.js';
import {
  clearAccessToken,
  deleteDriveBackupRecord,
  ensureUserProfile,
  googleSignIn,
  initAuth,
  listDriveBackupRecords,
  logout,
  saveDriveBackupRecord,
  type BackupFileKind,
  type DriveBackupDoc,
  type UserProfileDoc,
} from '../lib/firebase';
import {
  createDriveFolder,
  downloadDriveFileAsBrowserFile,
  DRIVE_FOLDER_MIME,
  DriveUnauthorizedError,
  GOOGLE_DOC_MIME,
  GOOGLE_SHEET_MIME,
  listDriveFiles,
  renameDriveFile,
  trashDriveFile,
  uploadBlobToDrive,
  type DriveFileItem,
  type DriveFilterKind,
} from '../lib/googleDrive';
import { formatFileSize } from '../utils/fileParser';

interface WorkspaceContextValue {
  isCheckingAuth: boolean;
  needsAuth: boolean;
  user: User | null;
  profile: UserProfileDoc | null;
  token: string | null;
  isLoggingIn: boolean;
  authNotice: string | null;
  handleLogin: () => Promise<void>;
  handleLogout: () => Promise<void>;
  handleUnauthorized: (msg?: string) => void;
}

const WorkspaceContext = createContext<WorkspaceContextValue | null>(null);

export function GoogleWorkspaceProvider({ children }: { children: React.ReactNode }) {
  const [isCheckingAuth, setIsCheckingAuth] = useState(true);
  const [needsAuth, setNeedsAuth] = useState(true);
  const [user, setUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<UserProfileDoc | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [isLoggingIn, setIsLoggingIn] = useState(false);
  const [authNotice, setAuthNotice] = useState<string | null>(null);

  useEffect(() => {
    const unsubscribe = initAuth(
      (signedInUser, accessToken) => {
        setUser(signedInUser);
        setToken(accessToken);
        setNeedsAuth(false);
        setIsCheckingAuth(false);
        void ensureUserProfile(signedInUser)
          .then((p) => setProfile(p))
          .catch((err) => console.error('ensureUserProfile error:', err));
      },
      () => {
        setUser(null);
        setProfile(null);
        setToken(null);
        setNeedsAuth(true);
        setIsCheckingAuth(false);
      }
    );
    return unsubscribe;
  }, []);

  const handleLogin = useCallback(async () => {
    setIsLoggingIn(true);
    setAuthNotice(null);
    try {
      const result = await googleSignIn();
      if (result) {
        setToken(result.accessToken);
        setUser(result.user);
        setNeedsAuth(false);
        const prof = await ensureUserProfile(result.user);
        setProfile(prof);
        toast('☁️ เชื่อมต่อบัญชี Google Drive สำเร็จ', 'ok');
      }
    } catch (err) {
      console.error('Login failed:', err);
      setAuthNotice('ไม่สามารถเข้าสู่ระบบด้วย Google ได้ กรุณาอนุญาตป๊อปอัปและลองใหม่อีกครั้ง');
      toast('เข้าสู่ระบบ Google ไม่สำเร็จ', 'er');
    } finally {
      setIsLoggingIn(false);
    }
  }, []);

  const handleLogout = useCallback(async () => {
    await logout();
    setUser(null);
    setProfile(null);
    setToken(null);
    setNeedsAuth(true);
    setAuthNotice(null);
    toast('⏏ ออกจากบัญชี Google Drive แล้ว');
  }, []);

  const handleUnauthorized = useCallback((msg?: string) => {
    clearAccessToken();
    setToken(null);
    setNeedsAuth(true);
    setAuthNotice(
      msg || 'สิทธิ์การเข้าถึง Google Drive หมดอายุ กรุณากด “Sign in with Google” เพื่อเชื่อมต่อใหม่'
    );
  }, []);

  return (
    <WorkspaceContext.Provider
      value={{
        isCheckingAuth,
        needsAuth,
        user,
        profile,
        token,
        isLoggingIn,
        authNotice,
        handleLogin,
        handleLogout,
        handleUnauthorized,
      }}
    >
      {children}
    </WorkspaceContext.Provider>
  );
}

export function useGoogleWorkspace() {
  const ctx = useContext(WorkspaceContext);
  if (!ctx) throw new Error('useGoogleWorkspace must be used inside GoogleWorkspaceProvider');
  return ctx;
}

function inferBackupKind(fileName: string, mimeType: string): BackupFileKind {
  const lower = fileName.toLowerCase();
  if (lower.endsWith('.json') || mimeType === 'application/json') return 'json';
  if (
    lower.endsWith('.xlsx') ||
    mimeType === 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' ||
    mimeType === GOOGLE_SHEET_MIME
  ) {
    return 'xlsx';
  }
  if (lower.endsWith('.pdf') || mimeType === 'application/pdf' || mimeType === GOOGLE_DOC_MIME) {
    return 'pdf';
  }
  if (lower.endsWith('.csv') || mimeType.includes('csv')) return 'csv';
  return 'other';
}

function fileTypeLabel(mimeType: string, name: string): { badge: string; cls: string } {
  if (mimeType === DRIVE_FOLDER_MIME) return { badge: 'โฟลเดอร์', cls: 'r-academic' };
  if (mimeType === GOOGLE_SHEET_MIME || /\.xlsx$/i.test(name)) return { badge: 'Excel/Sheet', cls: 'r-teacher' };
  if (mimeType === GOOGLE_DOC_MIME || mimeType === 'application/pdf' || /\.pdf$/i.test(name)) {
    return { badge: 'PDF', cls: 'r-admin' };
  }
  if (/\.csv$/i.test(name) || mimeType.includes('csv')) return { badge: 'CSV', cls: 'r-academic' };
  if (/\.json$/i.test(name) || mimeType === 'application/json') return { badge: 'JSON', cls: 'r-viewer' };
  return { badge: 'ไฟล์', cls: 'r-viewer' };
}

function isPreviewableDriveFile(file: DriveFileItem): boolean {
  if (file.mimeType === DRIVE_FOLDER_MIME) return false;
  if (
    file.mimeType === GOOGLE_SHEET_MIME ||
    file.mimeType === GOOGLE_DOC_MIME ||
    file.mimeType === 'application/pdf' ||
    file.mimeType === 'application/json' ||
    file.mimeType.includes('csv')
  ) {
    return true;
  }
  return /\.(pdf|xlsx|csv|tsv|json)$/i.test(file.name);
}

type ConfirmDialogState =
  | {
      kind: 'upload_grading';
      backupType: 'json' | 'xlsx';
      title: string;
      message: string;
    }
  | {
      kind: 'upload_local';
      file: File;
      title: string;
      message: string;
    }
  | {
      kind: 'create_folder';
      title: string;
      initialName: string;
    }
  | {
      kind: 'rename_file';
      file: DriveFileItem;
      title: string;
      initialName: string;
    }
  | {
      kind: 'trash_file';
      file: DriveFileItem;
      title: string;
      message: string;
    }
  | {
      kind: 'delete_log';
      record: DriveBackupDoc;
      title: string;
      message: string;
    };

export default function GoogleDrivePanel({
  compact = false,
  onOpenInViewer,
}: {
  compact?: boolean;
  onOpenInViewer?: (file: File) => Promise<void>;
}) {
  const {
    isCheckingAuth,
    needsAuth,
    user,
    profile,
    token,
    isLoggingIn,
    authNotice,
    handleLogin,
    handleLogout,
    handleUnauthorized,
  } = useGoogleWorkspace();

  const localUploadRef = useRef<HTMLInputElement | null>(null);

  const [breadcrumbs, setBreadcrumbs] = useState<{ id: string; name: string }[]>([
    { id: 'root', name: 'My Drive' },
  ]);
  const [searchText, setSearchText] = useState('');
  const [filterKind, setFilterKind] = useState<DriveFilterKind>('all');
  const [files, setFiles] = useState<DriveFileItem[]>([]);
  const [nextPageToken, setNextPageToken] = useState<string | undefined>(undefined);
  const [loadingFiles, setLoadingFiles] = useState(false);
  const [driveError, setDriveError] = useState<string | null>(null);
  const [busyActionId, setBusyActionId] = useState<string | null>(null);

  // Firestore synced backup log
  const [backupLogs, setBackupLogs] = useState<DriveBackupDoc[]>([]);
  const [loadingLogs, setLoadingLogs] = useState(false);

  // Explicit confirmation dialog state
  const [confirmState, setConfirmState] = useState<ConfirmDialogState | null>(null);
  const [dialogInput, setDialogInput] = useState('');
  const [dialogBusy, setDialogBusy] = useState(false);

  const currentFolder = breadcrumbs[breadcrumbs.length - 1] ?? { id: 'root', name: 'My Drive' };

  const loadFiles = useCallback(
    async (append = false, pageTokenArg?: string) => {
      if (!token) return;
      setLoadingFiles(true);
      setDriveError(null);
      try {
        const res = await listDriveFiles({
          token,
          folderId: currentFolder.id,
          searchText,
          filterKind,
          pageToken: append ? pageTokenArg : undefined,
        });
        setFiles((prev) => (append ? [...prev, ...res.files] : res.files));
        setNextPageToken(res.nextPageToken);
      } catch (err) {
        if (err instanceof DriveUnauthorizedError) {
          handleUnauthorized(err.message);
          return;
        }
        setDriveError(err instanceof Error ? err.message : 'ไม่สามารถดึงรายการไฟล์จาก Google Drive ได้');
      } finally {
        setLoadingFiles(false);
      }
    },
    [token, currentFolder.id, searchText, filterKind, handleUnauthorized]
  );

  const loadBackupLogs = useCallback(async () => {
    if (!user || needsAuth) return;
    setLoadingLogs(true);
    try {
      const rows = await listDriveBackupRecords(20);
      setBackupLogs(rows);
    } catch (err) {
      console.error('loadBackupLogs failed:', err);
    } finally {
      setLoadingLogs(false);
    }
  }, [user, needsAuth]);

  useEffect(() => {
    if (token && !needsAuth) {
      void loadFiles(false);
      void loadBackupLogs();
    } else {
      setFiles([]);
      setBackupLogs([]);
    }
  }, [token, needsAuth, loadFiles, loadBackupLogs]);

  const handleOpenFileInSystem = async (file: DriveFileItem) => {
    if (!token) return;
    setBusyActionId(file.id);
    try {
      const downloaded = await downloadDriveFileAsBrowserFile({ token, file });
      if (onOpenInViewer) {
        await onOpenInViewer(downloaded);
      } else {
        window.dispatchEvent(new CustomEvent('gs-open-drive-file', { detail: { file: downloaded } }));
        goTab('p17');
      }
    } catch (err) {
      if (err instanceof DriveUnauthorizedError) {
        handleUnauthorized(err.message);
        return;
      }
      toast(err instanceof Error ? err.message : 'ไม่สามารถเปิดไฟล์จาก Google Drive ได้', 'er', 5000);
    } finally {
      setBusyActionId(null);
    }
  };

  const handleDownloadToPc = async (file: DriveFileItem) => {
    if (!token) return;
    setBusyActionId(file.id);
    try {
      const downloaded = await downloadDriveFileAsBrowserFile({ token, file });
      const url = URL.createObjectURL(downloaded);
      const a = document.createElement('a');
      a.href = url;
      a.download = downloaded.name;
      document.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
      toast(`⬇️ ดาวน์โหลด “${downloaded.name}” แล้ว`, 'ok');
    } catch (err) {
      if (err instanceof DriveUnauthorizedError) {
        handleUnauthorized(err.message);
        return;
      }
      toast(err instanceof Error ? err.message : 'ดาวน์โหลดไม่สำเร็จ', 'er');
    } finally {
      setBusyActionId(null);
    }
  };

  const openConfirmUploadGrading = (backupType: 'json' | 'xlsx') => {
    try {
      const preview = buildGradingBackupPayload(backupType);
      setConfirmState({
        kind: 'upload_grading',
        backupType,
        title: backupType === 'json' ? 'ยืนยันสำรองข้อมูลทั้งระบบไป Google Drive' : 'ยืนยันอัปโหลดไฟล์ Excel ทุกวิชาไป Google Drive',
        message: `ต้องการสร้างและอัปโหลดไฟล์ “${preview.fileName}” ไปยังโฟลเดอร์ “${currentFolder.name}” ใน Google Drive หรือไม่? (${preview.roomCount} ห้อง · นักเรียน ${preview.studentCount} คน)`,
      });
    } catch (err) {
      toast(err instanceof Error ? err.message : 'ไม่สามารถเตรียมข้อมูลอัปโหลดได้', 'wn');
    }
  };

  const handleConfirmExecute = async () => {
    if (!confirmState || !token) return;
    setDialogBusy(true);
    try {
      if (confirmState.kind === 'upload_grading') {
        const payload = buildGradingBackupPayload(confirmState.backupType);
        const created = await uploadBlobToDrive({
          token,
          fileName: payload.fileName,
          blob: payload.blob,
          mimeType: payload.mimeType,
          folderId: currentFolder.id,
        });
        await saveDriveBackupRecord({
          driveFileId: created.id,
          fileName: created.name,
          webViewLink: created.webViewLink,
          mimeType: created.mimeType || payload.mimeType,
          kind: confirmState.backupType,
          schoolName: payload.schoolName,
          roomCount: payload.roomCount,
          studentCount: payload.studentCount,
          sizeBytes: payload.blob.size,
        });
        toast(`📤 อัปโหลด “${created.name}” ไป Google Drive และบันทึกประวัติแล้ว`, 'ok', 5000);
        setConfirmState(null);
        await Promise.all([loadFiles(false), loadBackupLogs()]);
      } else if (confirmState.kind === 'upload_local') {
        const file = confirmState.file;
        const created = await uploadBlobToDrive({
          token,
          fileName: file.name,
          blob: file,
          mimeType: file.type || 'application/octet-stream',
          folderId: currentFolder.id,
        });
        await saveDriveBackupRecord({
          driveFileId: created.id,
          fileName: created.name,
          webViewLink: created.webViewLink,
          mimeType: created.mimeType || file.type || 'application/octet-stream',
          kind: inferBackupKind(created.name, created.mimeType),
          roomCount: 0,
          studentCount: 0,
          sizeBytes: file.size,
        });
        toast(`📤 อัปโหลด “${created.name}” ไป Google Drive แล้ว`, 'ok');
        setConfirmState(null);
        await Promise.all([loadFiles(false), loadBackupLogs()]);
      } else if (confirmState.kind === 'create_folder') {
        const name = dialogInput.trim();
        if (!name) {
          toast('กรุณากรอกชื่อโฟลเดอร์', 'wn');
          setDialogBusy(false);
          return;
        }
        const folder = await createDriveFolder({ token, name, parentId: currentFolder.id });
        toast(`📁 สร้างโฟลเดอร์ “${folder.name}” แล้ว`, 'ok');
        setConfirmState(null);
        await loadFiles(false);
      } else if (confirmState.kind === 'rename_file') {
        const newName = dialogInput.trim();
        if (!newName) {
          toast('กรุณากรอกชื่อไฟล์ใหม่', 'wn');
          setDialogBusy(false);
          return;
        }
        const updated = await renameDriveFile({
          token,
          fileId: confirmState.file.id,
          newName,
        });
        toast(`✏️ เปลี่ยนชื่อเป็น “${updated.name}” แล้ว`, 'ok');
        setConfirmState(null);
        await loadFiles(false);
      } else if (confirmState.kind === 'trash_file') {
        await trashDriveFile({ token, fileId: confirmState.file.id });
        toast(`🗑 ย้าย “${confirmState.file.name}” ไปถังขยะใน Google Drive แล้ว`, 'ok');
        setConfirmState(null);
        await loadFiles(false);
      } else if (confirmState.kind === 'delete_log') {
        await deleteDriveBackupRecord(confirmState.record.id);
        toast('🗑 ลบรายการประวัติการซิงก์ออกจาก Firestore แล้ว', 'ok');
        setConfirmState(null);
        await loadBackupLogs();
      }
    } catch (err) {
      if (err instanceof DriveUnauthorizedError) {
        setConfirmState(null);
        handleUnauthorized(err.message);
        return;
      }
      toast(err instanceof Error ? err.message : 'ดำเนินการไม่สำเร็จ', 'er', 6000);
    } finally {
      setDialogBusy(false);
    }
  };

  // Loading auth state
  if (isCheckingAuth) {
    return (
      <div className="card up">
        <h2>☁️ Google Drive</h2>
        <div className="flex flex-col gap-2">
          <div className="driveSkeleton" />
          <div className="driveSkeleton w-3/4" />
        </div>
      </div>
    );
  }

  // Signed-out gate for Google Drive
  if (needsAuth) {
    return (
      <div className="card up">
        <h2>☁️ เชื่อมต่อ Google Drive</h2>
        <div className="flex flex-col items-start gap-3 py-2">
          <p className="text-[13.5px] text-[#334155] leading-relaxed">
            เข้าสู่ระบบด้วยบัญชี Google ของคุณเพื่อเข้าถึง <b>Google Drive</b> และซิงก์ประวัติการสำรองข้อมูล
            — สามารถเรียกดู ค้นหา เปิดไฟล์ <b>PDF, Excel (.xlsx), Google Sheets, CSV และ JSON</b>{' '}
            เข้ามาแสดงผลและนำเข้าสู่ระบบตัดเกรด รวมถึงสำรองข้อมูลขึ้น Drive ได้โดยตรง
          </p>

          {authNotice && <div className="alert w-full m-0">{authNotice}</div>}

          <button
            type="button"
            className="gsi-material-button nolk"
            disabled={isLoggingIn}
            onClick={() => void handleLogin()}
          >
            <div className="gsi-material-button-state" />
            <div className="gsi-material-button-content-wrapper">
              <div className="gsi-material-button-icon">
                <svg
                  version="1.1"
                  xmlns="http://www.w3.org/2000/svg"
                  viewBox="0 0 48 48"
                  className="block w-full h-full"
                >
                  <path
                    fill="#EA4335"
                    d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"
                  />
                  <path
                    fill="#4285F4"
                    d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z"
                  />
                  <path
                    fill="#FBBC05"
                    d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z"
                  />
                  <path
                    fill="#34A853"
                    d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"
                  />
                  <path fill="none" d="M0 0h48v48H0z" />
                </svg>
              </div>
              <span className="gsi-material-button-contents">
                {isLoggingIn ? 'กำลังเข้าสู่ระบบ...' : 'Sign in with Google'}
              </span>
              <span className="hidden">Sign in with Google</span>
            </div>
          </button>
        </div>
      </div>
    );
  }

  return (
    <>
      <div className="card up">
        <h2>
          ☁️ Google Drive — คลังไฟล์และสำรองข้อมูล
          <span className="st ok ml-1">
            <span className="dot" />
            <span>{user?.email || 'เชื่อมต่อแล้ว'}</span>
          </span>
          {profile?.role && (
            <span className={`rbg ${profile.role === 'admin' ? 'r-admin' : 'r-teacher'}`}>
              {profile.role === 'admin' ? 'Admin' : 'Teacher'}
            </span>
          )}
          <div className="ml-auto flex gap-1.5 flex-wrap">
            {compact && (
              <button type="button" className="b1 nolk" onClick={() => goTab('p17')}>
                📂 เปิดคลังไฟล์เต็มจอ
              </button>
            )}
            <button type="button" className="b2 nolk" onClick={() => void handleLogout()}>
              ⏏ ออกจากบัญชี Google
            </button>
          </div>
        </h2>

        {/* Upload & Folder Actions */}
        <div className="row mb-3 items-center">
          <button
            type="button"
            className="b3 nolk"
            onClick={() => openConfirmUploadGrading('json')}
          >
            📤 สำรองระบบ (.json) ขึ้น Drive
          </button>
          <button
            type="button"
            className="b3 nolk"
            onClick={() => openConfirmUploadGrading('xlsx')}
          >
            📗 อัปโหลด Excel ทุกวิชาขึ้น Drive
          </button>
          <button
            type="button"
            className="b1 nolk"
            onClick={() => localUploadRef.current?.click()}
          >
            📁 อัปโหลดไฟล์จากเครื่องขึ้น Drive
          </button>
          <input
            ref={localUploadRef}
            type="file"
            accept=".pdf,.xlsx,.csv,.tsv,.json"
            hidden
            onChange={(e) => {
              const file = e.target.files?.[0];
              e.target.value = '';
              if (!file) return;
              setConfirmState({
                kind: 'upload_local',
                file,
                title: 'ยืนยันอัปโหลดไฟล์ไปยัง Google Drive',
                message: `ต้องการอัปโหลดไฟล์ “${file.name}” (${formatFileSize(file.size)}) ไปยังโฟลเดอร์ “${currentFolder.name}” หรือไม่?`,
              });
            }}
          />
          <button
            type="button"
            className="b2 nolk"
            onClick={() => {
              setDialogInput('');
              setConfirmState({
                kind: 'create_folder',
                title: 'สร้างโฟลเดอร์ใหม่ใน Google Drive',
                initialName: '',
              });
            }}
          >
            ➕ สร้างโฟลเดอร์
          </button>
          <button
            type="button"
            className="b2 nolk ml-auto"
            disabled={loadingFiles}
            onClick={() => void loadFiles(false)}
          >
            🔄 รีเฟรช
          </button>
        </div>

        {/* Breadcrumbs + Search + Filter */}
        <div className="bar">
          <div className="flex items-center gap-1.5 flex-wrap mb-2.5 text-[12.5px]">
            <span className="font-bold text-[#475569]">ตำแหน่ง:</span>
            {breadcrumbs.map((bc, idx) => (
              <span key={bc.id} className="inline-flex items-center gap-1">
                {idx > 0 && <span className="text-[#94a3b8]">/</span>}
                <button
                  type="button"
                  className={`tb nolk ${idx === breadcrumbs.length - 1 ? 'on' : ''}`}
                  onClick={() => setBreadcrumbs((prev) => prev.slice(0, idx + 1))}
                >
                  {bc.name}
                </button>
              </span>
            ))}
          </div>

          <div className="row items-end">
            <div className="f flex-[1_1_220px]">
              <label htmlFor="gdSearchInput">🔍 ค้นหาไฟล์ใน Google Drive</label>
              <input
                id="gdSearchInput"
                className="nolk"
                placeholder="พิมพ์ชื่อไฟล์..."
                value={searchText}
                onChange={(e) => setSearchText(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') void loadFiles(false);
                }}
              />
            </div>
            <div className="f">
              <label htmlFor="gdFilterSel">ประเภทไฟล์</label>
              <select
                id="gdFilterSel"
                className="nolk w-[170px]"
                value={filterKind}
                onChange={(e) => setFilterKind(e.target.value as DriveFilterKind)}
              >
                <option value="all">ทั้งหมด</option>
                <option value="folder">เฉพาะโฟลเดอร์</option>
                <option value="pdf">PDF / Google Docs</option>
                <option value="sheet">Excel / Google Sheets</option>
                <option value="csv">CSV / ตารางข้อความ</option>
                <option value="json">JSON (ไฟล์สำรองระบบ)</option>
              </select>
            </div>
            <button
              type="button"
              className="b1 nolk"
              disabled={loadingFiles}
              onClick={() => void loadFiles(false)}
            >
              🔍 ค้นหา
            </button>
          </div>
        </div>

        {/* Inline error / retry */}
        {driveError && (
          <div className="alert flex items-center justify-between gap-2 flex-wrap">
            <span>⚠️ {driveError}</span>
            <button type="button" className="b2 nolk" onClick={() => void loadFiles(false)}>
              🔄 ลองใหม่
            </button>
          </div>
        )}

        {/* Loading skeletons vs Drive File List */}
        {loadingFiles && files.length === 0 ? (
          <div className="flex flex-col gap-2 my-2">
            <div className="driveSkeleton" />
            <div className="driveSkeleton" />
            <div className="driveSkeleton" />
          </div>
        ) : files.length === 0 ? (
          <div className="note">
            ไม่พบไฟล์ในโฟลเดอร์ “{currentFolder.name}” ที่ตรงกับเงื่อนไข — ลองเปลี่ยนคำค้นหา หรืออัปโหลดไฟล์ใหม่ขึ้น Drive
          </div>
        ) : (
          <div className={`tw sl ${compact ? 'max-h-[340px]' : ''}`}>
            <table>
              <thead>
                <tr>
                  <th className="text-left">ชื่อไฟล์ / โฟลเดอร์</th>
                  <th>ประเภท</th>
                  <th>ขนาด</th>
                  <th>แก้ไขล่าสุด</th>
                  <th>จัดการ</th>
                </tr>
              </thead>
              <tbody>
                {files.map((f) => {
                  const isFolder = f.mimeType === DRIVE_FOLDER_MIME;
                  const meta = fileTypeLabel(f.mimeType, f.name);
                  const previewable = isPreviewableDriveFile(f);
                  const isBusy = busyActionId === f.id;
                  return (
                    <tr key={f.id}>
                      <td className="text-left px-2 py-1.5 font-semibold max-w-[320px] truncate">
                        {isFolder ? (
                          <button
                            type="button"
                            className="bg-transparent text-[var(--p)] p-0 font-bold hover:underline nolk"
                            onClick={() =>
                              setBreadcrumbs((prev) => [...prev, { id: f.id, name: f.name }])
                            }
                          >
                            📁 {f.name}
                          </button>
                        ) : (
                          <span>📄 {f.name}</span>
                        )}
                      </td>
                      <td>
                        <span className={`rbg ${meta.cls}`}>{meta.badge}</span>
                      </td>
                      <td className="tabular-nums text-[12px] text-[#475569]">
                        {f.size ? formatFileSize(Number(f.size)) : '—'}
                      </td>
                      <td className="tabular-nums text-[12px] text-[#475569]">
                        {f.modifiedTime
                          ? new Date(f.modifiedTime).toLocaleString('th-TH', {
                              dateStyle: 'short',
                              timeStyle: 'short',
                            })
                          : '—'}
                      </td>
                      <td>
                        <div className="uAct">
                          {isFolder ? (
                            <button
                              type="button"
                              className="b2 nolk"
                              onClick={() =>
                                setBreadcrumbs((prev) => [...prev, { id: f.id, name: f.name }])
                              }
                            >
                              📂 เปิด
                            </button>
                          ) : (
                            <>
                              {previewable && (
                                <button
                                  type="button"
                                  className="b1 nolk"
                                  disabled={isBusy}
                                  onClick={() => void handleOpenFileInSystem(f)}
                                >
                                  {isBusy ? '⏳...' : '👁 เปิดดูในระบบ'}
                                </button>
                              )}
                              <button
                                type="button"
                                className="b2 nolk"
                                disabled={isBusy}
                                onClick={() => void handleDownloadToPc(f)}
                              >
                                ⬇️
                              </button>
                            </>
                          )}
                          {f.webViewLink && (
                            <a
                              href={f.webViewLink}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="b2 inline-flex items-center px-2 py-1 rounded-[7px] text-[11.5px] font-bold no-underline text-[#334155]"
                              title="เปิดใน Google Drive"
                            >
                              🔗
                            </a>
                          )}
                          <button
                            type="button"
                            className="b2 nolk"
                            disabled={isBusy}
                            onClick={() => {
                              setDialogInput(f.name);
                              setConfirmState({
                                kind: 'rename_file',
                                file: f,
                                title: 'ยืนยันการเปลี่ยนชื่อใน Google Drive',
                                initialName: f.name,
                              });
                            }}
                            title="เปลี่ยนชื่อ"
                          >
                            ✏️
                          </button>
                          <button
                            type="button"
                            className="b4 nolk"
                            disabled={isBusy}
                            onClick={() =>
                              setConfirmState({
                                kind: 'trash_file',
                                file: f,
                                title: 'ยืนยันการย้ายไฟล์ไปถังขยะ',
                                message: `ต้องการย้าย “${f.name}” ไปยังถังขยะใน Google Drive หรือไม่?`,
                              })
                            }
                            title="ย้ายไปถังขยะ"
                          >
                            🗑
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}

        {nextPageToken && (
          <div className="mt-2.5 text-center">
            <button
              type="button"
              className="b2 nolk"
              disabled={loadingFiles}
              onClick={() => void loadFiles(true, nextPageToken)}
            >
              ⬇️ โหลดไฟล์เพิ่มเติม
            </button>
          </div>
        )}
      </div>

      {/* Firestore Backup Records Card */}
      {!compact && (
        <div className="card">
          <h2>
            🗃 ประวัติไฟล์ที่ซิงก์กับ Google Drive (Firestore)
            <span className="cnt ml-auto tabular-nums">{backupLogs.length} รายการ</span>
          </h2>
          {loadingLogs ? (
            <div className="driveSkeleton" />
          ) : backupLogs.length === 0 ? (
            <div className="hint m-0">
              ยังไม่มีประวัติการอัปโหลดจากแอปนี้ — เมื่ออัปโหลดไฟล์สำรอง (.json / Excel) หรือไฟล์อื่นขึ้น Drive
              ประวัติจะถูกบันทึกไว้ใน Firestore อัตโนมัติ
            </div>
          ) : (
            <div className="tw sl max-h-[260px]">
              <table>
                <thead>
                  <tr>
                    <th className="text-left">ชื่อไฟล์</th>
                    <th>ประเภท</th>
                    <th>โรงเรียน</th>
                    <th>ห้อง / นักเรียน</th>
                    <th>ขนาด</th>
                    <th>จัดการ</th>
                  </tr>
                </thead>
                <tbody>
                  {backupLogs.map((rec) => (
                    <tr key={rec.id}>
                      <td className="text-left px-2 py-1 font-semibold">{rec.fileName}</td>
                      <td>
                        <span className="rbg r-academic">{rec.kind.toUpperCase()}</span>
                      </td>
                      <td>{rec.schoolName || '—'}</td>
                      <td className="tabular-nums">
                        {rec.roomCount} ห้อง · {rec.studentCount} คน
                      </td>
                      <td className="tabular-nums">
                        {rec.sizeBytes ? formatFileSize(rec.sizeBytes) : '—'}
                      </td>
                      <td>
                        <div className="uAct">
                          {rec.webViewLink && (
                            <a
                              href={rec.webViewLink}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="b2 inline-flex items-center px-2 py-1 rounded-[7px] text-[11.5px] font-bold no-underline text-[#334155]"
                            >
                              🔗 Drive
                            </a>
                          )}
                          <button
                            type="button"
                            className="b4 nolk"
                            onClick={() =>
                              setConfirmState({
                                kind: 'delete_log',
                                record: rec,
                                title: 'ยืนยันลบรายการประวัติ',
                                message: `ต้องการลบประวัติของไฟล์ “${rec.fileName}” ออกจากรายการใน Firestore หรือไม่? (ไฟล์จริงใน Google Drive จะไม่ถูกลบ)`,
                              })
                            }
                          >
                            🗑
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {/* Explicit Confirmation Modal for Drive / Firestore Mutations */}
      {confirmState && (
        <div className="fixed inset-0 z-[10030] bg-slate-900/60 flex items-center justify-center p-4" role="dialog" aria-modal="true">
          <div className="mBox">
            <div className="mHead">
              <h3>{confirmState.title}</h3>
              <button
                type="button"
                className="x nolk"
                disabled={dialogBusy}
                onClick={() => setConfirmState(null)}
                aria-label="ปิด"
              >
                ✕
              </button>
            </div>
            <div className="mBody">
              {'message' in confirmState && <p className="m-0 mb-2">{confirmState.message}</p>}
              {(confirmState.kind === 'create_folder' || confirmState.kind === 'rename_file') && (
                <div className="mFg mb-0">
                  <label htmlFor="gdConfirmInput">
                    {confirmState.kind === 'create_folder' ? 'ชื่อโฟลเดอร์ใหม่' : 'ชื่อไฟล์ใหม่'}
                  </label>
                  <input
                    id="gdConfirmInput"
                    className="mIn nolk"
                    value={dialogInput}
                    onChange={(e) => setDialogInput(e.target.value)}
                    autoFocus
                  />
                </div>
              )}
            </div>
            <div className="mFoot">
              <button
                type="button"
                className="mBtn sec nolk"
                disabled={dialogBusy}
                onClick={() => setConfirmState(null)}
              >
                ยกเลิก
              </button>
              <button
                type="button"
                className={`mBtn nolk ${
                  confirmState.kind === 'trash_file' || confirmState.kind === 'delete_log'
                    ? 'dan'
                    : 'pri'
                }`}
                disabled={dialogBusy}
                onClick={() => void handleConfirmExecute()}
              >
                {dialogBusy
                  ? 'กำลังดำเนินการ...'
                  : confirmState.kind === 'trash_file' || confirmState.kind === 'delete_log'
                    ? 'ยืนยันการลบ'
                    : 'ยืนยันดำเนินการ'}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}

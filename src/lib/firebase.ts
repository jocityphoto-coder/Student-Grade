import { initializeApp } from 'firebase/app';
import {
  getAuth,
  GoogleAuthProvider,
  onAuthStateChanged,
  signInWithPopup,
  type User,
} from 'firebase/auth';
import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocFromServer,
  getDocs,
  getFirestore,
  limit,
  query,
  serverTimestamp,
  setDoc,
  Timestamp,
  updateDoc,
  where,
} from 'firebase/firestore';
import firebaseConfig from '../../firebase-applet-config.json';

export const SCOPES = [
  'https://www.googleapis.com/auth/drive',
  'https://www.googleapis.com/auth/drive.activity',
  'https://www.googleapis.com/auth/drive.activity.readonly',
  'https://www.googleapis.com/auth/drive.appdata',
  'https://www.googleapis.com/auth/drive.apps.readonly',
  'https://www.googleapis.com/auth/drive.file',
  'https://www.googleapis.com/auth/drive.install',
  'https://www.googleapis.com/auth/drive.meet.readonly',
  'https://www.googleapis.com/auth/drive.metadata',
  'https://www.googleapis.com/auth/drive.metadata.readonly',
  'https://www.googleapis.com/auth/drive.photos.readonly',
  'https://www.googleapis.com/auth/drive.readonly',
  'https://www.googleapis.com/auth/drive.scripts',
] as const;

const app = initializeApp(firebaseConfig);
export const db = getFirestore(app, firebaseConfig.firestoreDatabaseId);
export const auth = getAuth(app);

const provider = new GoogleAuthProvider();
for (const scope of SCOPES) {
  provider.addScope(scope);
}
provider.setCustomParameters({ prompt: 'select_account' });

// Strict in-memory token cache (never persisted to localStorage or sessionStorage)
let isSigningIn = false;
let cachedAccessToken: string | null = null;

export const initAuth = (
  onAuthSuccess?: (user: User, token: string) => void,
  onAuthFailure?: () => void
) => {
  return onAuthStateChanged(auth, (user: User | null) => {
    if (user) {
      if (cachedAccessToken) {
        onAuthSuccess?.(user, cachedAccessToken);
      } else if (!isSigningIn) {
        cachedAccessToken = null;
        onAuthFailure?.();
      }
    } else {
      cachedAccessToken = null;
      onAuthFailure?.();
    }
  });
};

export const googleSignIn = async (): Promise<{ user: User; accessToken: string } | null> => {
  try {
    isSigningIn = true;
    const result = await signInWithPopup(auth, provider);
    const credential = GoogleAuthProvider.credentialFromResult(result);
    if (!credential?.accessToken) {
      throw new Error('Failed to get access token from Firebase Auth');
    }
    cachedAccessToken = credential.accessToken;
    return { user: result.user, accessToken: cachedAccessToken };
  } catch (error) {
    console.error('Sign in error:', error);
    throw error;
  } finally {
    isSigningIn = false;
  }
};

export const getAccessToken = async (): Promise<string | null> => {
  return cachedAccessToken;
};

export const clearAccessToken = (): void => {
  cachedAccessToken = null;
};

export const logout = async (): Promise<void> => {
  cachedAccessToken = null;
  await auth.signOut();
};

// Startup Firestore connectivity check
async function testConnection(): Promise<void> {
  try {
    await getDocFromServer(doc(db, 'test', 'connection'));
  } catch (error) {
    if (error instanceof Error && error.message.includes('the client is offline')) {
      console.error('Please check your Firebase configuration.');
    }
  }
}
void testConnection();

// Structured Firestore Error Handling
export enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

export interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId?: string | null;
    email?: string | null;
    emailVerified?: boolean | null;
    isAnonymous?: boolean | null;
    tenantId?: string | null;
    providerInfo?: {
      providerId?: string | null;
      email?: string | null;
    }[];
  };
}

export function handleFirestoreError(
  error: unknown,
  operationType: OperationType,
  path: string | null
): never {
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: auth.currentUser?.uid,
      email: auth.currentUser?.email,
      emailVerified: auth.currentUser?.emailVerified,
      isAnonymous: auth.currentUser?.isAnonymous,
      tenantId: auth.currentUser?.tenantId,
      providerInfo:
        auth.currentUser?.providerData?.map((p) => ({
          providerId: p.providerId,
          email: p.email,
        })) || [],
    },
    operationType,
    path,
  };
  console.error('Firestore Error: ', JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

// Validation helpers synchronized with firebase-blueprint.json & firestore.rules
const ID_RE = /^[a-zA-Z0-9_-]+$/;
const BOOTSTRAP_ADMIN_EMAIL = 'jocityphoto@gmail.com';

function sanitizeId(raw: string, maxLen = 128): string {
  const cleaned = raw.replace(/[^a-zA-Z0-9_-]/g, '_').slice(0, maxLen);
  return cleaned && ID_RE.test(cleaned) ? cleaned : `id_${Date.now().toString(36)}`;
}

function clampStr(raw: unknown, maxLen: number, fallback = ''): string {
  const s = String(raw ?? fallback).trim();
  return s.slice(0, maxLen);
}

export type AppUserRole = 'teacher' | 'admin';

export interface UserProfileDoc {
  uid: string;
  displayName: string;
  email: string;
  role: AppUserRole;
  createdAt?: Timestamp;
  updatedAt?: Timestamp;
}

export type BackupFileKind = 'json' | 'xlsx' | 'pdf' | 'csv' | 'other';

export interface DriveBackupDoc {
  id: string;
  ownerId: string;
  fileName: string;
  driveFileId: string;
  webViewLink?: string;
  mimeType: string;
  kind: BackupFileKind;
  schoolName?: string;
  roomCount: number;
  studentCount: number;
  sizeBytes?: number;
  createdAt?: Timestamp;
  updatedAt?: Timestamp;
}

export async function ensureUserProfile(user: User): Promise<UserProfileDoc | null> {
  if (!user?.uid || !user.email || !user.emailVerified) return null;
  const uid = sanitizeId(user.uid, 128);
  const path = `users/${uid}`;
  const ref = doc(db, 'users', uid);

  try {
    const snap = await getDoc(ref);
    const displayName = clampStr(user.displayName || user.email.split('@')[0] || 'User', 120, 'User');
    const email = clampStr(user.email, 200);
    const isBootAdmin = email.toLowerCase() === BOOTSTRAP_ADMIN_EMAIL && user.emailVerified;

    if (!snap.exists()) {
      const role: AppUserRole = isBootAdmin ? 'admin' : 'teacher';
      await setDoc(ref, {
        uid,
        displayName,
        email,
        role,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
      return { uid, displayName, email, role };
    }

    const data = snap.data() as UserProfileDoc;
    if (data.displayName !== displayName || data.email !== email) {
      await updateDoc(ref, {
        displayName,
        email,
        updatedAt: serverTimestamp(),
      });
    }
    return {
      ...data,
      displayName,
      email,
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function listDriveBackupRecords(maxRows = 30): Promise<DriveBackupDoc[]> {
  const uid = auth.currentUser?.uid;
  if (!uid) return [];
  const path = 'driveBackups';
  const cap = Math.min(Math.max(1, maxRows), 50);
  try {
    const q = query(
      collection(db, path),
      where('ownerId', '==', uid),
      limit(50)
    );
    const snap = await getDocs(q);
    const rows = snap.docs.map((d) => ({
      id: d.id,
      ...(d.data() as Omit<DriveBackupDoc, 'id'>),
    }));
    rows.sort((a, b) => {
      const ta = a.updatedAt?.toMillis?.() ?? a.createdAt?.toMillis?.() ?? 0;
      const tb = b.updatedAt?.toMillis?.() ?? b.createdAt?.toMillis?.() ?? 0;
      return tb - ta;
    });
    return rows.slice(0, cap);
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function saveDriveBackupRecord(input: {
  driveFileId: string;
  fileName: string;
  webViewLink?: string;
  mimeType: string;
  kind: BackupFileKind;
  schoolName?: string;
  roomCount: number;
  studentCount: number;
  sizeBytes?: number;
}): Promise<string> {
  const uid = auth.currentUser?.uid;
  if (!uid) throw new Error('User must be authenticated to save Drive backup records');

  const docId = sanitizeId(`gd_${input.driveFileId}`, 128);
  const path = `driveBackups/${docId}`;
  const ref = doc(db, 'driveBackups', docId);

  const payload: Record<string, unknown> = {
    ownerId: sanitizeId(uid, 128),
    fileName: clampStr(input.fileName, 255, 'untitled'),
    driveFileId: sanitizeId(input.driveFileId, 200),
    mimeType: clampStr(input.mimeType, 150, 'application/octet-stream'),
    kind: input.kind,
    roomCount: Math.max(0, Math.floor(input.roomCount || 0)),
    studentCount: Math.max(0, Math.floor(input.studentCount || 0)),
    updatedAt: serverTimestamp(),
  };

  if (input.webViewLink && /^https:\/\//i.test(input.webViewLink)) {
    payload.webViewLink = clampStr(input.webViewLink, 500);
  }
  if (input.schoolName !== undefined) {
    payload.schoolName = clampStr(input.schoolName, 150);
  }
  if (typeof input.sizeBytes === 'number' && Number.isFinite(input.sizeBytes) && input.sizeBytes >= 0) {
    payload.sizeBytes = Math.floor(input.sizeBytes);
  }

  try {
    const existing = await getDoc(ref);
    if (existing.exists()) {
      await updateDoc(ref, {
        fileName: payload.fileName,
        ...(payload.webViewLink ? { webViewLink: payload.webViewLink } : {}),
        mimeType: payload.mimeType,
        ...(payload.schoolName !== undefined ? { schoolName: payload.schoolName } : {}),
        roomCount: payload.roomCount,
        studentCount: payload.studentCount,
        ...(payload.sizeBytes !== undefined ? { sizeBytes: payload.sizeBytes } : {}),
        updatedAt: serverTimestamp(),
      });
    } else {
      await setDoc(ref, {
        ...payload,
        createdAt: serverTimestamp(),
      });
    }
    return docId;
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function deleteDriveBackupRecord(backupId: string): Promise<void> {
  const safeId = sanitizeId(backupId, 128);
  const path = `driveBackups/${safeId}`;
  try {
    await deleteDoc(doc(db, 'driveBackups', safeId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

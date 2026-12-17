export interface DriveFileItem {
  id: string;
  name: string;
  mimeType: string;
  size?: string;
  modifiedTime?: string;
  webViewLink?: string;
  parents?: string[];
}

export type DriveFilterKind = 'all' | 'folder' | 'pdf' | 'sheet' | 'csv' | 'json';

export class DriveUnauthorizedError extends Error {
  constructor(message = 'สิทธิ์การเข้าถึง Google Drive หมดอายุ กรุณาเข้าสู่ระบบใหม่') {
    super(message);
    this.name = 'DriveUnauthorizedError';
  }
}

export const DRIVE_FOLDER_MIME = 'application/vnd.google-apps.folder';
export const GOOGLE_SHEET_MIME = 'application/vnd.google-apps.spreadsheet';
export const GOOGLE_DOC_MIME = 'application/vnd.google-apps.document';

function buildDriveQuery(folderId: string, searchText: string, filterKind: DriveFilterKind): string {
  const clauses: string[] = ['trashed = false'];
  if (folderId && folderId !== 'root') {
    clauses.push(`'${folderId.replace(/'/g, "\\'")}' in parents`);
  } else if (folderId === 'root' && !searchText.trim()) {
    clauses.push(`'root' in parents`);
  }

  const trimmed = searchText.trim().replace(/'/g, "\\'");
  if (trimmed) {
    clauses.push(`name contains '${trimmed}'`);
  }

  if (filterKind === 'folder') {
    clauses.push(`mimeType = '${DRIVE_FOLDER_MIME}'`);
  } else if (filterKind === 'pdf') {
    clauses.push(`(mimeType = 'application/pdf' or mimeType = '${GOOGLE_DOC_MIME}')`);
  } else if (filterKind === 'sheet') {
    clauses.push(
      `(mimeType = 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' or mimeType = '${GOOGLE_SHEET_MIME}')`
    );
  } else if (filterKind === 'csv') {
    clauses.push(`(mimeType = 'text/csv' or mimeType = 'text/tab-separated-values' or name contains '.csv')`);
  } else if (filterKind === 'json') {
    clauses.push(`(mimeType = 'application/json' or name contains '.json')`);
  }

  return clauses.join(' and ');
}

async function parseDriveError(res: Response): Promise<string> {
  if (res.status === 401) {
    throw new DriveUnauthorizedError();
  }
  try {
    const body = (await res.json()) as { error?: { message?: string } };
    return body?.error?.message || `HTTP ${res.status}`;
  } catch {
    return `HTTP ${res.status}`;
  }
}

export async function listDriveFiles(params: {
  token: string;
  folderId: string;
  searchText?: string;
  filterKind?: DriveFilterKind;
  pageToken?: string;
}): Promise<{ files: DriveFileItem[]; nextPageToken?: string }> {
  const { token, folderId, searchText = '', filterKind = 'all', pageToken } = params;
  const q = buildDriveQuery(folderId, searchText, filterKind);
  const url = new URL('https://www.googleapis.com/drive/v3/files');
  url.searchParams.set('q', q);
  url.searchParams.set('pageSize', '30');
  url.searchParams.set('orderBy', 'folder,modifiedTime desc');
  url.searchParams.set('fields', 'nextPageToken,files(id,name,mimeType,size,modifiedTime,webViewLink,parents)');
  url.searchParams.set('supportsAllDrives', 'true');
  url.searchParams.set('includeItemsFromAllDrives', 'true');
  if (pageToken) {
    url.searchParams.set('pageToken', pageToken);
  }

  const res = await fetch(url.toString(), {
    headers: { Authorization: `Bearer ${token}` },
  });
  if (!res.ok) {
    throw new Error(await parseDriveError(res));
  }
  const data = (await res.json()) as { files?: DriveFileItem[]; nextPageToken?: string };
  return {
    files: Array.isArray(data.files) ? data.files : [],
    nextPageToken: data.nextPageToken,
  };
}

export async function downloadDriveFileAsBrowserFile(params: {
  token: string;
  file: DriveFileItem;
}): Promise<File> {
  const { token, file } = params;
  let targetUrl = `https://www.googleapis.com/drive/v3/files/${encodeURIComponent(file.id)}?alt=media&supportsAllDrives=true`;
  let outName = file.name;
  let outMime = file.mimeType || 'application/octet-stream';

  if (file.mimeType === GOOGLE_SHEET_MIME) {
    outMime = 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet';
    targetUrl = `https://www.googleapis.com/drive/v3/files/${encodeURIComponent(file.id)}/export?mimeType=${encodeURIComponent(outMime)}`;
    if (!/\.xlsx$/i.test(outName)) outName = `${outName}.xlsx`;
  } else if (file.mimeType === GOOGLE_DOC_MIME) {
    outMime = 'application/pdf';
    targetUrl = `https://www.googleapis.com/drive/v3/files/${encodeURIComponent(file.id)}/export?mimeType=${encodeURIComponent(outMime)}`;
    if (!/\.pdf$/i.test(outName)) outName = `${outName}.pdf`;
  }

  const res = await fetch(targetUrl, {
    headers: { Authorization: `Bearer ${token}` },
  });
  if (!res.ok) {
    throw new Error(await parseDriveError(res));
  }
  const blob = await res.blob();
  return new File([blob], outName, { type: outMime });
}

export async function uploadBlobToDrive(params: {
  token: string;
  fileName: string;
  blob: Blob;
  mimeType: string;
  folderId?: string;
}): Promise<DriveFileItem> {
  const { token, fileName, blob, mimeType, folderId } = params;
  const meta: { name: string; mimeType: string; parents?: string[] } = {
    name: fileName,
    mimeType,
  };
  if (folderId && folderId !== 'root') {
    meta.parents = [folderId];
  }

  const fd = new FormData();
  fd.append('metadata', new Blob([JSON.stringify(meta)], { type: 'application/json' }));
  fd.append('file', blob);

  const res = await fetch(
    'https://www.googleapis.com/upload/drive/v3/files?uploadType=multipart&fields=id,name,mimeType,size,modifiedTime,webViewLink&supportsAllDrives=true',
    {
      method: 'POST',
      headers: { Authorization: `Bearer ${token}` },
      body: fd,
    }
  );
  if (!res.ok) {
    throw new Error(await parseDriveError(res));
  }
  return (await res.json()) as DriveFileItem;
}

export async function createDriveFolder(params: {
  token: string;
  name: string;
  parentId?: string;
}): Promise<DriveFileItem> {
  const { token, name, parentId } = params;
  const body: { name: string; mimeType: string; parents?: string[] } = {
    name: name.trim(),
    mimeType: DRIVE_FOLDER_MIME,
  };
  if (parentId && parentId !== 'root') {
    body.parents = [parentId];
  }

  const res = await fetch(
    'https://www.googleapis.com/drive/v3/files?fields=id,name,mimeType,modifiedTime,webViewLink&supportsAllDrives=true',
    {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(body),
    }
  );
  if (!res.ok) {
    throw new Error(await parseDriveError(res));
  }
  return (await res.json()) as DriveFileItem;
}

export async function renameDriveFile(params: {
  token: string;
  fileId: string;
  newName: string;
}): Promise<DriveFileItem> {
  const { token, fileId, newName } = params;
  const res = await fetch(
    `https://www.googleapis.com/drive/v3/files/${encodeURIComponent(fileId)}?fields=id,name,mimeType,size,modifiedTime,webViewLink&supportsAllDrives=true`,
    {
      method: 'PATCH',
      headers: {
        Authorization: `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ name: newName.trim() }),
    }
  );
  if (!res.ok) {
    throw new Error(await parseDriveError(res));
  }
  return (await res.json()) as DriveFileItem;
}

export async function trashDriveFile(params: {
  token: string;
  fileId: string;
}): Promise<void> {
  const { token, fileId } = params;
  const res = await fetch(
    `https://www.googleapis.com/drive/v3/files/${encodeURIComponent(fileId)}?supportsAllDrives=true`,
    {
      method: 'PATCH',
      headers: {
        Authorization: `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ trashed: true }),
    }
  );
  if (!res.ok) {
    throw new Error(await parseDriveError(res));
  }
}

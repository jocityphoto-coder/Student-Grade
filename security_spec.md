# Security Specification & Red-Team TDD (`firestore.rules`)

## 1. Data Invariants
1. **Default-Deny Catch-All**: No document outside explicitly defined `/users/{userId}` and `/driveBackups/{backupId}` paths is readable or writable.
2. **Verified Identity & Ownership**:
   - Every authenticated write requires `request.auth != null && request.auth.token.email_verified == true`.
   - `users/{userId}` contains PII (`email`) and may only be read by `request.auth.uid == userId` or a verified bootstrapped admin (`jocityphoto@gmail.com` with `email_verified == true`, or a user document with `role == 'admin'`).
   - Users cannot self-assign `role: 'admin'` during profile creation or escalate their own role during update.
   - `driveBackups/{backupId}` records must strictly bind `ownerId == request.auth.uid` on create and keep `ownerId` and `createdAt` immutable on update.
3. **Temporal & Structural Integrity**:
   - `createdAt` must equal `request.time` on create and remain unchanged on update.
   - `updatedAt` must equal `request.time` on both create and update.
   - Strict `keys().hasAll(...)` and `keys().hasOnly(...)` on create, and explicit `affectedKeys().hasOnly(...)` action gates on update.
   - All document IDs (`userId`, `backupId`, `uid`, `ownerId`, `driveFileId`) match `^[a-zA-Z0-9_\-]+$` with bounded lengths (`<= 128` or `<= 200`).

## 2. Dirty Dozen Payloads (Must Return `PERMISSION_DENIED`)
1. Unauthenticated read on `/users/{uid}` -> Denied.
2. Cross-user read on `/users/otherUid` by non-admin -> Denied (PII protection).
3. Privilege escalation on create: `/users/{uid}` with `role: "admin"` by non-admin -> Denied.
4. Privilege escalation on update: `/users/{uid}` updating `role` from `"teacher"` to `"admin"` -> Denied.
5. Ghost field injection ("Shadow Update"): creating `/driveBackups/b1` with extra field `isVerified: true` -> Denied (`keys().hasOnly(...)`).
6. Spoofed owner on create: `/driveBackups/b1` with `ownerId: "someone_else"` -> Denied.
7. Cross-user `list` query on `/driveBackups` without `where('ownerId', '==', auth.uid)` -> Denied.
8. Owner mutation on update: modifying `ownerId` or `createdAt` on `/driveBackups/b1` -> Denied.
9. Client timestamp forgery: `createdAt` or `updatedAt` != `request.time` -> Denied.
10. Unverified email admin spoof: token with `email: "jocityphoto@gmail.com"` and `email_verified: false` -> Denied.
11. Oversized string DoS: `fileName` with length > 255 or `webViewLink` non-`https://` -> Denied.
12. Poisoned document ID: `/driveBackups/bad$id%20with%20spaces` or > 128 chars -> Denied (`isValidId`).

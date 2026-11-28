# MONIFY Firestore Security Specification

## 1. Data Invariants
1. Every document in `/users/{userId}` and its subcollections (`transactions`, `budgets`, `goals`) belongs exclusively to `request.auth.uid == userId`.
2. Unauthenticated requests (`request.auth == null`) are denied across all paths.
3. No user can read, list, create, update, or delete another user's profile, transactions, budgets, or savings goals.
4. Subcollection records (`transactions`, `budgets`, `goals`) require the parent `/users/{userId}` profile document to exist on create/update and must store `userId == request.auth.uid`.
5. `createdAt` and `updatedAt` timestamps must match `request.time` on creation; `createdAt`, `uid`, and `userId` are immutable on update.
6. Self-assigned admin roles (`role == 'admin'`) and unknown shadow fields are rejected via `keys().hasOnly(...)` and `affectedKeys().hasOnly(...)`.

## 2. Adversarial "Dirty Dozen" Payloads (Expected: PERMISSION_DENIED)
1. **Unauthenticated read/write**: `request.auth == null` reading `/users/u1/transactions/t1`.
2. **Cross-user read**: Authenticated `u2` reading `/users/u1/transactions/t1` or `/users/u1`.
3. **User directory scraping**: `list` on `/users`.
4. **UID spoofing on create**: Authenticated `u1` writing `/users/u1/transactions/t1` with `userId: "u2"`.
5. **Shadow field injection**: Writing `/users/u1` with extra key `isAdmin: true`.
6. **Self-assigned admin role**: Writing `/users/u1` with `role: "admin"`.
7. **Negative or zero transaction amount**: Writing transaction with `amount: -500` or `amount: 0`.
8. **Invalid date format**: Writing transaction with `date: "27/11/2026"` instead of `YYYY-MM-DD`.
9. **Oversized ID / Resource poisoning**: Document ID longer than 128 chars or containing `/`.
10. **Oversized string payload**: Transaction `title` > 80 chars or `description` > 300 chars.
11. **Immutable field tampering**: Updating `createdAt` or `userId` on an existing transaction.
12. **Orphaned subcollection write**: Creating `/users/u1/transactions/t1` when `/users/u1` does not exist.

import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  onSnapshot,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  writeBatch,
  type Unsubscribe,
} from 'firebase/firestore';
import type { User } from 'firebase/auth';
import { db, handleFirestoreError, OperationType } from '../lib/firebase';
import type {
  Budget,
  CurrencyCode,
  SavingsGoal,
  ThemeMode,
  Transaction,
  UserProfile,
} from '../types/finance';
import { createDemoState, DEFAULT_AVATAR_URL } from './storageService';
import { sanitizeString } from '../utils/validation';

export interface UserDocument extends UserProfile {
  uid: string;
  currency: CurrencyCode;
  theme: ThemeMode;
  openingBalance: number;
  overallMonthlyBudget: number;
  customExpenseCategories: string[];
  customIncomeCategories: string[];
  dismissedAlertIds: string[];
}

function makeFirestoreId(prefix: string): string {
  return `${prefix}_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
}

export async function ensureUserProfile(
  user: User,
  preferredName?: string
): Promise<UserDocument> {
  const userPath = `users/${user.uid}`;
  const ref = doc(db, 'users', user.uid);
  try {
    const snap = await getDoc(ref);
    if (snap.exists()) {
      const data = snap.data();
      const safePreferred = preferredName ? sanitizeString(preferredName, 80) : '';
      const currentName = String(data.name || user.displayName || 'MONIFY User');
      if (safePreferred && currentName !== safePreferred) {
        await updateDoc(ref, {
          name: safePreferred,
          updatedAt: serverTimestamp(),
        });
      }
      return {
        uid: user.uid,
        name: safePreferred || currentName,
        email: String(data.email || user.email || ''),
        role: String(data.role || 'Personal Account'),
        avatarUrl: String(data.avatarUrl || user.photoURL || DEFAULT_AVATAR_URL),
        currency: (data.currency as CurrencyCode) || 'INR',
        theme: data.theme === 'light' ? 'light' : 'dark',
        openingBalance: typeof data.openingBalance === 'number' ? data.openingBalance : 0,
        overallMonthlyBudget:
          typeof data.overallMonthlyBudget === 'number' ? data.overallMonthlyBudget : 0,
        customExpenseCategories: Array.isArray(data.customExpenseCategories)
          ? data.customExpenseCategories.slice(0, 25)
          : [],
        customIncomeCategories: Array.isArray(data.customIncomeCategories)
          ? data.customIncomeCategories.slice(0, 25)
          : [],
        dismissedAlertIds: Array.isArray(data.dismissedAlertIds)
          ? data.dismissedAlertIds.slice(0, 50)
          : [],
      };
    }

    const displayName = sanitizeString(
      preferredName || user.displayName || user.email?.split('@')[0] || 'MONIFY User',
      80
    );
    const email = sanitizeString(user.email || 'user@monify.app', 120);
    const avatarUrl = sanitizeString(user.photoURL || DEFAULT_AVATAR_URL, 500);

    const payload = {
      uid: user.uid,
      name: displayName || 'MONIFY User',
      email,
      role: 'Personal Account',
      avatarUrl,
      currency: 'INR' as CurrencyCode,
      theme: 'dark' as ThemeMode,
      openingBalance: 0,
      overallMonthlyBudget: 0,
      customExpenseCategories: [] as string[],
      customIncomeCategories: [] as string[],
      dismissedAlertIds: [] as string[],
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    };

    await setDoc(ref, payload);
    return {
      uid: user.uid,
      name: payload.name,
      email: payload.email,
      role: payload.role,
      avatarUrl: payload.avatarUrl,
      currency: payload.currency,
      theme: payload.theme,
      openingBalance: 0,
      overallMonthlyBudget: 0,
      customExpenseCategories: [],
      customIncomeCategories: [],
      dismissedAlertIds: [],
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, userPath);
  }
}

export function subscribeToUserDocument(
  uid: string,
  onData: (docData: UserDocument) => void,
  onError: (err: Error) => void
): Unsubscribe {
  const userPath = `users/${uid}`;
  return onSnapshot(
    doc(db, 'users', uid),
    (snap) => {
      if (!snap.exists()) return;
      const d = snap.data();
      onData({
        uid,
        name: String(d.name || 'MONIFY User'),
        email: String(d.email || ''),
        role: String(d.role || 'Personal Account'),
        avatarUrl: String(d.avatarUrl || DEFAULT_AVATAR_URL),
        currency: (d.currency as CurrencyCode) || 'INR',
        theme: d.theme === 'light' ? 'light' : 'dark',
        openingBalance: typeof d.openingBalance === 'number' ? d.openingBalance : 0,
        overallMonthlyBudget:
          typeof d.overallMonthlyBudget === 'number' ? d.overallMonthlyBudget : 0,
        customExpenseCategories: Array.isArray(d.customExpenseCategories)
          ? d.customExpenseCategories.slice(0, 25)
          : [],
        customIncomeCategories: Array.isArray(d.customIncomeCategories)
          ? d.customIncomeCategories.slice(0, 25)
          : [],
        dismissedAlertIds: Array.isArray(d.dismissedAlertIds) ? d.dismissedAlertIds : [],
      });
    },
    (error) => {
      try {
        handleFirestoreError(error, OperationType.GET, userPath);
      } catch (wrapped) {
        onError(wrapped instanceof Error ? wrapped : new Error(String(wrapped)));
      }
    }
  );
}

export function subscribeToTransactions(
  uid: string,
  onData: (items: Transaction[]) => void,
  onError: (err: Error) => void
): Unsubscribe {
  const path = `users/${uid}/transactions`;
  const q = query(collection(db, 'users', uid, 'transactions'), where('userId', '==', uid));
  return onSnapshot(
    q,
    (snapshot) => {
      const items: Transaction[] = snapshot.docs.map((docSnap) => {
        const d = docSnap.data();
        const createdAtIso =
          typeof d.createdAt?.toDate === 'function'
            ? d.createdAt.toDate().toISOString()
            : typeof d.createdAt === 'string'
            ? d.createdAt
            : new Date().toISOString();
        return {
          id: docSnap.id,
          title: String(d.title || ''),
          amount: Number(d.amount || 0),
          type: d.type === 'income' ? 'income' : 'expense',
          category: d.category,
          date: String(d.date || ''),
          paymentMethod: d.paymentMethod,
          description: String(d.description || ''),
          createdAt: createdAtIso,
        };
      });
      onData(items);
    },
    (error) => {
      try {
        handleFirestoreError(error, OperationType.LIST, path);
      } catch (wrapped) {
        onError(wrapped instanceof Error ? wrapped : new Error(String(wrapped)));
      }
    }
  );
}

export function subscribeToBudgets(
  uid: string,
  onData: (items: Budget[]) => void,
  onError: (err: Error) => void
): Unsubscribe {
  const path = `users/${uid}/budgets`;
  const q = query(collection(db, 'users', uid, 'budgets'), where('userId', '==', uid));
  return onSnapshot(
    q,
    (snapshot) => {
      const items: Budget[] = snapshot.docs.map((docSnap) => {
        const d = docSnap.data();
        return {
          id: docSnap.id,
          category: d.category,
          limit: Number(d.limit || 0),
          month: String(d.month || 'monthly'),
        };
      });
      onData(items);
    },
    (error) => {
      try {
        handleFirestoreError(error, OperationType.LIST, path);
      } catch (wrapped) {
        onError(wrapped instanceof Error ? wrapped : new Error(String(wrapped)));
      }
    }
  );
}

export function subscribeToGoals(
  uid: string,
  onData: (items: SavingsGoal[]) => void,
  onError: (err: Error) => void
): Unsubscribe {
  const path = `users/${uid}/goals`;
  const q = query(collection(db, 'users', uid, 'goals'), where('userId', '==', uid));
  return onSnapshot(
    q,
    (snapshot) => {
      const items: SavingsGoal[] = snapshot.docs.map((docSnap) => {
        const d = docSnap.data();
        return {
          id: docSnap.id,
          name: String(d.name || ''),
          targetAmount: Number(d.targetAmount || 0),
          savedAmount: Number(d.savedAmount || 0),
          targetDate: String(d.targetDate || ''),
          category: d.category,
        };
      });
      onData(items);
    },
    (error) => {
      try {
        handleFirestoreError(error, OperationType.LIST, path);
      } catch (wrapped) {
        onError(wrapped instanceof Error ? wrapped : new Error(String(wrapped)));
      }
    }
  );
}

export async function createTransactionDoc(
  uid: string,
  tx: Omit<Transaction, 'id' | 'createdAt'>
): Promise<void> {
  const id = makeFirestoreId('tx');
  const path = `users/${uid}/transactions/${id}`;
  try {
    await setDoc(doc(db, 'users', uid, 'transactions', id), {
      userId: uid,
      title: sanitizeString(tx.title, 80),
      amount: Number(tx.amount),
      type: tx.type,
      category: sanitizeString(tx.category, 40),
      date: sanitizeString(tx.date, 10),
      paymentMethod: tx.paymentMethod,
      description: sanitizeString(tx.description, 300),
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function updateTransactionDoc(
  uid: string,
  id: string,
  tx: Omit<Transaction, 'id' | 'createdAt'>
): Promise<void> {
  const path = `users/${uid}/transactions/${id}`;
  try {
    await updateDoc(doc(db, 'users', uid, 'transactions', id), {
      title: sanitizeString(tx.title, 80),
      amount: Number(tx.amount),
      type: tx.type,
      category: sanitizeString(tx.category, 40),
      date: sanitizeString(tx.date, 10),
      paymentMethod: tx.paymentMethod,
      description: sanitizeString(tx.description, 300),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function deleteTransactionDoc(uid: string, id: string): Promise<void> {
  const path = `users/${uid}/transactions/${id}`;
  try {
    await deleteDoc(doc(db, 'users', uid, 'transactions', id));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function createBudgetDoc(
  uid: string,
  budget: Omit<Budget, 'id'>
): Promise<void> {
  const id = makeFirestoreId('bd');
  const path = `users/${uid}/budgets/${id}`;
  try {
    await setDoc(doc(db, 'users', uid, 'budgets', id), {
      userId: uid,
      category: budget.category,
      limit: Number(budget.limit),
      month: sanitizeString(budget.month || 'monthly', 20),
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function updateBudgetDoc(
  uid: string,
  id: string,
  limit: number
): Promise<void> {
  const path = `users/${uid}/budgets/${id}`;
  try {
    await updateDoc(doc(db, 'users', uid, 'budgets', id), {
      limit: Number(limit),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function deleteBudgetDoc(uid: string, id: string): Promise<void> {
  const path = `users/${uid}/budgets/${id}`;
  try {
    await deleteDoc(doc(db, 'users', uid, 'budgets', id));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function createGoalDoc(
  uid: string,
  goal: Omit<SavingsGoal, 'id'>
): Promise<void> {
  const id = makeFirestoreId('sg');
  const path = `users/${uid}/goals/${id}`;
  try {
    await setDoc(doc(db, 'users', uid, 'goals', id), {
      userId: uid,
      name: sanitizeString(goal.name, 80),
      targetAmount: Number(goal.targetAmount),
      savedAmount: Number(goal.savedAmount),
      targetDate: sanitizeString(goal.targetDate, 10),
      category: goal.category,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function updateGoalDoc(
  uid: string,
  id: string,
  goal: Omit<SavingsGoal, 'id'>
): Promise<void> {
  const path = `users/${uid}/goals/${id}`;
  try {
    await updateDoc(doc(db, 'users', uid, 'goals', id), {
      name: sanitizeString(goal.name, 80),
      targetAmount: Number(goal.targetAmount),
      savedAmount: Number(goal.savedAmount),
      targetDate: sanitizeString(goal.targetDate, 10),
      category: goal.category,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function deleteGoalDoc(uid: string, id: string): Promise<void> {
  const path = `users/${uid}/goals/${id}`;
  try {
    await deleteDoc(doc(db, 'users', uid, 'goals', id));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function updateUserSettingsDoc(
  uid: string,
  updates: Partial<{
    name: string;
    email: string;
    role: string;
    avatarUrl: string;
    currency: CurrencyCode;
    theme: ThemeMode;
    openingBalance: number;
    overallMonthlyBudget: number;
    customExpenseCategories: string[];
    customIncomeCategories: string[];
    dismissedAlertIds: string[];
  }>
): Promise<void> {
  const path = `users/${uid}`;
  const clean: Record<string, unknown> = { updatedAt: serverTimestamp() };
  if (updates.name !== undefined) clean.name = sanitizeString(updates.name, 80) || 'MONIFY User';
  if (updates.email !== undefined) clean.email = sanitizeString(updates.email, 120);
  if (updates.role !== undefined) {
    const safeRole = sanitizeString(updates.role, 40);
    clean.role = safeRole && safeRole.toLowerCase() !== 'admin' ? safeRole : 'Personal Account';
  }
  if (updates.avatarUrl !== undefined) clean.avatarUrl = sanitizeString(updates.avatarUrl, 500);
  if (updates.currency !== undefined) clean.currency = updates.currency;
  if (updates.theme !== undefined) clean.theme = updates.theme;
  if (updates.openingBalance !== undefined) {
    const num = Number(updates.openingBalance);
    clean.openingBalance = Number.isFinite(num) ? Math.max(-1000000000, Math.min(1000000000, num)) : 0;
  }
  if (updates.overallMonthlyBudget !== undefined) {
    const num = Number(updates.overallMonthlyBudget);
    clean.overallMonthlyBudget = Number.isFinite(num) ? Math.max(0, Math.min(1000000000, num)) : 0;
  }
  if (updates.customExpenseCategories !== undefined) {
    clean.customExpenseCategories = updates.customExpenseCategories
      .map((c) => sanitizeString(c, 40))
      .filter(Boolean)
      .slice(0, 25);
  }
  if (updates.customIncomeCategories !== undefined) {
    clean.customIncomeCategories = updates.customIncomeCategories
      .map((c) => sanitizeString(c, 40))
      .filter(Boolean)
      .slice(0, 25);
  }
  if (updates.dismissedAlertIds !== undefined) {
    clean.dismissedAlertIds = updates.dismissedAlertIds.slice(0, 50);
  }

  try {
    await updateDoc(doc(db, 'users', uid), clean);
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function clearUserFinancialData(uid: string): Promise<void> {
  const collections = ['transactions', 'budgets', 'goals'] as const;
  try {
    const batch = writeBatch(db);
    for (const colName of collections) {
      const q = query(collection(db, 'users', uid, colName), where('userId', '==', uid));
      const snap = await getDocs(q);
      snap.forEach((docSnap) => {
        batch.delete(docSnap.ref);
      });
    }
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `users/${uid}`);
  }
}

export async function seedSamplePortfolioForUser(uid: string): Promise<void> {
  try {
    await clearUserFinancialData(uid);
    const demo = createDemoState();
    const batch = writeBatch(db);

    for (const tx of demo.transactions) {
      const id = makeFirestoreId('tx');
      const ref = doc(db, 'users', uid, 'transactions', id);
      batch.set(ref, {
        userId: uid,
        title: sanitizeString(tx.title, 80),
        amount: tx.amount,
        type: tx.type,
        category: tx.category,
        date: tx.date,
        paymentMethod: tx.paymentMethod,
        description: sanitizeString(tx.description, 300),
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }

    for (const bd of demo.budgets) {
      const id = makeFirestoreId('bd');
      const ref = doc(db, 'users', uid, 'budgets', id);
      batch.set(ref, {
        userId: uid,
        category: bd.category,
        limit: bd.limit,
        month: bd.month,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }

    for (const goal of demo.savingsGoals) {
      const id = makeFirestoreId('sg');
      const ref = doc(db, 'users', uid, 'goals', id);
      batch.set(ref, {
        userId: uid,
        name: sanitizeString(goal.name, 80),
        targetAmount: goal.targetAmount,
        savedAmount: goal.savedAmount,
        targetDate: goal.targetDate,
        category: goal.category,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }

    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `users/${uid}`);
  }
}

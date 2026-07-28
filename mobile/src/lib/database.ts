import * as SQLite from 'expo-sqlite';

/**
 * قاعدة بيانات محلية (SQLite) للعمل دون اتصال (Offline-first).
 * تُخزّن نسخة محلية من المباريات المسندة للمدرب + طابور العمليات المعلّقة
 * (Sync Queue) التي ستُرسل للخادم عند توفر الاتصال.
 */

const db = SQLite.openDatabase('dtr_souss_massa.db');

export function initDatabase(): Promise<void> {
  return new Promise((resolve, reject) => {
    db.transaction(
      (tx) => {
        tx.executeSql(
          `CREATE TABLE IF NOT EXISTS matches (
            id INTEGER PRIMARY KEY,
            data TEXT NOT NULL,
            updatedAt TEXT
          );`,
        );
        tx.executeSql(
          `CREATE TABLE IF NOT EXISTS sync_queue (
            clientUuid TEXT PRIMARY KEY,
            type TEXT NOT NULL,
            payload TEXT NOT NULL,
            createdAt TEXT NOT NULL,
            status TEXT NOT NULL DEFAULT 'pending'
          );`,
        );
      },
      (error) => reject(error),
      () => resolve(),
    );
  });
}

export function saveMatchesLocally(matches: any[]): Promise<void> {
  return new Promise((resolve, reject) => {
    db.transaction(
      (tx) => {
        for (const match of matches) {
          tx.executeSql(
            `INSERT OR REPLACE INTO matches (id, data, updatedAt) VALUES (?, ?, ?);`,
            [match.id, JSON.stringify(match), match.updatedAt || new Date().toISOString()],
          );
        }
      },
      (error) => reject(error),
      () => resolve(),
    );
  });
}

export function getLocalMatches(): Promise<any[]> {
  return new Promise((resolve, reject) => {
    db.transaction((tx) => {
      tx.executeSql(
        `SELECT * FROM matches ORDER BY updatedAt DESC;`,
        [],
        (_, { rows }) => {
          const result = rows._array.map((r: any) => JSON.parse(r.data));
          resolve(result);
        },
        (_, error) => {
          reject(error);
          return false;
        },
      );
    });
  });
}

export function enqueueSyncOperation(op: {
  clientUuid: string;
  type: string;
  payload: any;
}): Promise<void> {
  return new Promise((resolve, reject) => {
    db.transaction(
      (tx) => {
        tx.executeSql(
          `INSERT OR REPLACE INTO sync_queue (clientUuid, type, payload, createdAt, status)
           VALUES (?, ?, ?, ?, 'pending');`,
          [op.clientUuid, op.type, JSON.stringify(op.payload), new Date().toISOString()],
        );
      },
      (error) => reject(error),
      () => resolve(),
    );
  });
}

export function getPendingSyncOperations(): Promise<any[]> {
  return new Promise((resolve, reject) => {
    db.transaction((tx) => {
      tx.executeSql(
        `SELECT * FROM sync_queue WHERE status = 'pending' ORDER BY createdAt ASC;`,
        [],
        (_, { rows }) => {
          const result = rows._array.map((r: any) => ({
            clientUuid: r.clientUuid,
            type: r.type,
            payload: JSON.parse(r.payload),
          }));
          resolve(result);
        },
        (_, error) => {
          reject(error);
          return false;
        },
      );
    });
  });
}

export function markSyncOperationsApplied(clientUuids: string[]): Promise<void> {
  if (clientUuids.length === 0) return Promise.resolve();
  return new Promise((resolve, reject) => {
    db.transaction(
      (tx) => {
        const placeholders = clientUuids.map(() => '?').join(',');
        tx.executeSql(
          `UPDATE sync_queue SET status = 'applied' WHERE clientUuid IN (${placeholders});`,
          clientUuids,
        );
      },
      (error) => reject(error),
      () => resolve(),
    );
  });
}

export default db;

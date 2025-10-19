'use client';

import { openDB, type DBSchema, type IDBPDatabase } from 'idb';
import type { Card } from './types';

const DB_NAME = 'CardKeeperDB';
const DB_VERSION = 1;
const STORE_NAME = 'cards';

interface CardKeeperDB extends DBSchema {
  cards: {
    key: number;
    value: Card;
    indexes: { name: string };
  };
}

let dbPromise: Promise<IDBPDatabase<CardKeeperDB>> | null = null;

const getDb = () => {
  if (typeof window === 'undefined') {
     // This will be caught by the calling function which should be client-side.
     // We return a rejected promise to make it clear this cannot be used on the server.
     return Promise.reject(new Error('IndexedDB can only be used in the browser.'));
  }
  if (!dbPromise) {
    dbPromise = openDB<CardKeeperDB>(DB_NAME, DB_VERSION, {
      upgrade(db) {
        if (!db.objectStoreNames.contains(STORE_NAME)) {
          const store = db.createObjectStore(STORE_NAME, {
            keyPath: 'id',
            autoIncrement: true,
          });
          store.createIndex('name', 'name');
        }
      },
    });
  }
  return dbPromise;
};


export { getDb };

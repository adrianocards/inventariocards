import { openDB, type DBSchema } from 'idb';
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

export const dbPromise = openDB<CardKeeperDB>(DB_NAME, DB_VERSION, {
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

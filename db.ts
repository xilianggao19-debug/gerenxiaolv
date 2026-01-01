
import Dexie, { type EntityTable } from 'dexie';
import { Project, DayData, User } from './types';

const db = new Dexie('ZenGridDB') as Dexie & {
  projects: EntityTable<Project, 'id'>;
  dayData: EntityTable<{ key: string; data: DayData }, 'key'>;
  users: EntityTable<User, 'id'>;
};

db.version(2).stores({
  projects: 'id, name',
  dayData: 'key',
  users: '++id, username, isAdmin'
});

// Initialize Admin Account if not exists
db.on('ready', async () => {
  const admin = await db.users.where('username').equals('gaoxiliang').first();
  if (!admin) {
    await db.users.add({
      username: 'gaoxiliang',
      password: 'Lc20220618',
      isAdmin: true
    });
  }
});

export { db };

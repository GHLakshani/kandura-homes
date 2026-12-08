// npm run reset -w server  ->  restore the database to the seed data
import { load, db } from './db.js';

load();
db.reset();
console.log('Database reset to seed data.');

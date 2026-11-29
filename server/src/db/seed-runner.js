/**
 * Database Seed Runner for MAHSR Connect
 */

const dbManager = require('./db');

console.log('🚅 Initializing MAHSR Connect Seed Data...');
const store = dbManager.getStore();

console.log(`✅ Stations Seeded: ${store.stations.length}`);
console.log(`✅ Bullet Trains Seeded: ${store.trains.length}`);
console.log(`✅ Coaches Seeded: ${store.coaches.length}`);
console.log(`✅ Seats Seeded: ${store.seats.length}`);
console.log(`✅ Seed Finished Successfully.`);
process.exit(0);

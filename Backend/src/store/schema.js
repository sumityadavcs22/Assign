/**
 * In-memory schema and accessors for offerings (deals) and claims.
 * Data lives in JSON files so it survives restarts and stays editable.
 */

import { readFileSync, writeFileSync, existsSync, mkdirSync } from 'fs';
import { dirname, join } from 'path';
import { fileURLToPath } from 'url';
import { MongoClient } from 'mongodb';

const __dirname = dirname(fileURLToPath(import.meta.url));
const DATA_DIR = join(__dirname, '..', '..', 'data');
const OFFERINGS_PATH = join(DATA_DIR, 'offerings.json');
const CLAIMS_PATH = join(DATA_DIR, 'claims.json');
const USERS_PATH = join(DATA_DIR, 'users.json');

let mongoClient = null;
let mongoDb = null;
let useMongo = Boolean(process.env.MONGO_URL);

// in-memory caches (keep synchronous API for the rest of the app)
let offeringsCache = null;
let claimsCache = null;
let usersCache = null;

async function connectMongo() {
  if (!process.env.MONGO_URL) return null;
  if (mongoClient) return mongoDb;
  mongoClient = new MongoClient(process.env.MONGO_URL);
  await mongoClient.connect();
  const dbName = process.env.MONGO_DB || 'startup_benefits';
  mongoDb = mongoClient.db(dbName);
  return mongoDb;
}

async function loadFromMongo() {
  const db = await connectMongo();
  if (!db) return;
  const [offerings, claims, users] = await Promise.all([
    db.collection('offerings').find().toArray(),
    db.collection('claims').find().toArray(),
    db.collection('users').find().toArray(),
  ]);
  offeringsCache = offerings.map(o => ({ ...o, id: String(o.id) }));
  claimsCache = claims.map(c => ({ ...c, id: String(c.id) }));
  usersCache = users.map(u => ({ ...u, id: String(u.id) }));
}

function writeToMongo(collectionName, docs) {
  if (!mongoDb) return Promise.resolve();
  const col = mongoDb.collection(collectionName);
  // replace collection contents
  return (async () => {
    await col.deleteMany({});
    if (Array.isArray(docs) && docs.length) await col.insertMany(docs);
  })();
}

function ensureDataDir() {
  if (!existsSync(DATA_DIR)) mkdirSync(DATA_DIR, { recursive: true });
}

function loadJson(path, fallback) {
  if (!existsSync(path)) return fallback;
  try {
    return JSON.parse(readFileSync(path, 'utf8'));
  } catch {
    return fallback;
  }
}

function persist(path, data) {
  ensureDataDir();
  writeFileSync(path, JSON.stringify(data, null, 2), 'utf8');
}

export function loadOfferings() {
  if (offeringsCache !== null) return offeringsCache;
  const fromFile = loadJson(OFFERINGS_PATH, []);
  offeringsCache = fromFile;
  return offeringsCache;
}

export function saveOfferings(offerings) {
  offeringsCache = offerings;
  persist(OFFERINGS_PATH, offerings);
  if (useMongo) writeToMongo('offerings', offerings).catch(() => {});
}

export function loadClaims() {
  if (claimsCache !== null) return claimsCache;
  const fromFile = loadJson(CLAIMS_PATH, []);
  claimsCache = fromFile;
  return claimsCache;
}

export function saveClaims(claims) {
  claimsCache = claims;
  persist(CLAIMS_PATH, claims);
  if (useMongo) writeToMongo('claims', claims).catch(() => {});
}

export function loadUsers() {
  if (usersCache !== null) return usersCache;
  const fromFile = loadJson(USERS_PATH, []);
  usersCache = fromFile;
  return usersCache;
}

export function saveUsers(users) {
  usersCache = users;
  persist(USERS_PATH, users);
  if (useMongo) writeToMongo('users', users).catch(() => {});
}

// Initialize store: if MONGO_URL present, load DB into cache.
export async function initStore() {
  if (!useMongo) return;
  try {
    await loadFromMongo();
  } catch (err) {
    // if mongo not reachable, fall back to file-backed cache
    offeringsCache = offeringsCache || loadJson(OFFERINGS_PATH, []);
    claimsCache = claimsCache || loadJson(CLAIMS_PATH, []);
    usersCache = usersCache || loadJson(USERS_PATH, []);
  }
}

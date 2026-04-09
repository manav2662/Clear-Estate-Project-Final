"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.openDb = openDb;
const sqlite3_1 = __importDefault(require("sqlite3"));
const sqlite_1 = require("sqlite");
const path_1 = __importDefault(require("path"));
let dbInstance = null;
async function ensureColumn(db, tableName, columnName, definition) {
    const columns = await db.all(`PRAGMA table_info(${tableName})`);
    if (!columns.some((column) => column.name === columnName)) {
        await db.exec(`ALTER TABLE ${tableName} ADD COLUMN ${columnName} ${definition}`);
    }
}
async function openDb() {
    if (dbInstance)
        return dbInstance;
    dbInstance = await (0, sqlite_1.open)({
        filename: path_1.default.join(__dirname, '../../database.sqlite'),
        driver: sqlite3_1.default.Database
    });
    await dbInstance.exec(`
    CREATE TABLE IF NOT EXISTS users (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      email TEXT UNIQUE NOT NULL,
      role TEXT NOT NULL,
      avatar TEXT
    );

    CREATE TABLE IF NOT EXISTS properties (
      id TEXT PRIMARY KEY,
      title TEXT NOT NULL,
      price TEXT NOT NULL,
      numericPrice INTEGER NOT NULL,
      location TEXT NOT NULL DEFAULT '{}',
      beds INTEGER NOT NULL DEFAULT 0,
      baths INTEGER NOT NULL DEFAULT 0,
      sqft TEXT NOT NULL DEFAULT '',
      image TEXT NOT NULL,
      images TEXT NOT NULL DEFAULT '[]',
      status TEXT NOT NULL DEFAULT 'draft',
      description TEXT NOT NULL DEFAULT '',
      amenities TEXT NOT NULL DEFAULT '[]',
      specs TEXT,
      legalInfo TEXT,
      views INTEGER NOT NULL DEFAULT 0,
      saves INTEGER NOT NULL DEFAULT 0,
      inquiries INTEGER NOT NULL DEFAULT 0,
      createdAt DATETIME DEFAULT CURRENT_TIMESTAMP,
      updatedAt DATETIME DEFAULT CURRENT_TIMESTAMP,
      sellerId TEXT NOT NULL,
      FOREIGN KEY (sellerId) REFERENCES users(id)
    );

    CREATE TABLE IF NOT EXISTS negotiations (
      id TEXT PRIMARY KEY,
      propertyId TEXT NOT NULL,
      buyerId TEXT NOT NULL,
      sellerId TEXT NOT NULL,
      status TEXT NOT NULL DEFAULT 'active',
      lockedPrice INTEGER,
      lockedAt DATETIME,
      createdAt DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (propertyId) REFERENCES properties(id),
      FOREIGN KEY (buyerId) REFERENCES users(id),
      FOREIGN KEY (sellerId) REFERENCES users(id)
    );

    CREATE TABLE IF NOT EXISTS messages (
      id TEXT PRIMARY KEY,
      negotiationId TEXT NOT NULL,
      senderId TEXT NOT NULL,
      text TEXT NOT NULL,
      timestamp DATETIME DEFAULT CURRENT_TIMESTAMP,
      delivered BOOLEAN DEFAULT 0,
      seen BOOLEAN DEFAULT 0,
      FOREIGN KEY (negotiationId) REFERENCES negotiations(id),
      FOREIGN KEY (senderId) REFERENCES users(id)
    );

    CREATE TABLE IF NOT EXISTS offers (
      id TEXT PRIMARY KEY,
      negotiationId TEXT NOT NULL,
      senderId TEXT NOT NULL,
      amount INTEGER NOT NULL,
      text TEXT,
      status TEXT NOT NULL DEFAULT 'pending',
      timestamp DATETIME DEFAULT CURRENT_TIMESTAMP,
      expiresAt DATETIME,
      FOREIGN KEY (negotiationId) REFERENCES negotiations(id),
      FOREIGN KEY (senderId) REFERENCES users(id)
    );

    CREATE TABLE IF NOT EXISTS notifications (
      id TEXT PRIMARY KEY,
      userId TEXT NOT NULL,
      text TEXT NOT NULL,
      type TEXT NOT NULL,
      isRead BOOLEAN DEFAULT 0,
      timestamp DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (userId) REFERENCES users(id)
    );
  `);
    await ensureColumn(dbInstance, 'properties', 'location', "TEXT NOT NULL DEFAULT '{}'");
    await ensureColumn(dbInstance, 'properties', 'beds', 'INTEGER NOT NULL DEFAULT 0');
    await ensureColumn(dbInstance, 'properties', 'baths', 'INTEGER NOT NULL DEFAULT 0');
    await ensureColumn(dbInstance, 'properties', 'sqft', "TEXT NOT NULL DEFAULT ''");
    await ensureColumn(dbInstance, 'properties', 'images', "TEXT NOT NULL DEFAULT '[]'");
    await ensureColumn(dbInstance, 'properties', 'status', "TEXT NOT NULL DEFAULT 'draft'");
    await ensureColumn(dbInstance, 'properties', 'description', "TEXT NOT NULL DEFAULT ''");
    await ensureColumn(dbInstance, 'properties', 'amenities', "TEXT NOT NULL DEFAULT '[]'");
    await ensureColumn(dbInstance, 'properties', 'specs', 'TEXT');
    await ensureColumn(dbInstance, 'properties', 'legalInfo', 'TEXT');
    await ensureColumn(dbInstance, 'properties', 'views', 'INTEGER NOT NULL DEFAULT 0');
    await ensureColumn(dbInstance, 'properties', 'saves', 'INTEGER NOT NULL DEFAULT 0');
    await ensureColumn(dbInstance, 'properties', 'inquiries', 'INTEGER NOT NULL DEFAULT 0');
    await ensureColumn(dbInstance, 'properties', 'createdAt', 'DATETIME DEFAULT CURRENT_TIMESTAMP');
    await ensureColumn(dbInstance, 'properties', 'updatedAt', 'DATETIME DEFAULT CURRENT_TIMESTAMP');
    const userCount = await dbInstance.get('SELECT COUNT(*) as count FROM users');
    if (userCount && userCount.count === 0) {
        await dbInstance.exec(`
      INSERT INTO users (id, name, email, role, avatar) VALUES
      ('u-buyer-1', 'John Doe', 'john@example.com', 'buyer', 'JD'),
      ('u-seller-1', 'Jane Smith', 'jane@example.com', 'seller', 'JS');

      INSERT INTO properties (
        id, title, price, numericPrice, location, beds, baths, sqft, image, images, status,
        description, amenities, views, saves, inquiries, sellerId
      ) VALUES
      (
        'p-1',
        'Modern Luxury Villa',
        'Rs. 1,03,75,000',
        10375000,
        '{"city":"Noida","state":"UP"}',
        4,
        3,
        '3500',
        'https://images.unsplash.com/photo-1580587771525-78b9dba3b914?w=400&h=300&fit=crop',
        '["https://images.unsplash.com/photo-1580587771525-78b9dba3b914?w=400&h=300&fit=crop"]',
        'published',
        'A beautiful starter property for local development.',
        '["Pool","Parking"]',
        0,
        0,
        0,
        'u-seller-1'
      ),
      (
        'p-2',
        'Downtown Penthouse',
        'Rs. 7,38,70,000',
        73870000,
        '{"city":"Hyderabad","state":"TS"}',
        3,
        2,
        '2200',
        'https://images.unsplash.com/photo-1599809275671-b5942cabc7a2?w=400&h=300&fit=crop',
        '["https://images.unsplash.com/photo-1599809275671-b5942cabc7a2?w=400&h=300&fit=crop"]',
        'draft',
        'Elegant city living mock property.',
        '["Gym","Security"]',
        0,
        0,
        0,
        'u-seller-1'
      );

      INSERT INTO negotiations (id, propertyId, buyerId, sellerId, status) VALUES
      ('neg-1001', 'p-1', 'u-buyer-1', 'u-seller-1', 'active'),
      ('neg-1002', 'p-2', 'u-buyer-1', 'u-seller-1', 'active');
    `);
    }
    return dbInstance;
}

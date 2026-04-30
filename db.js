import mysql from 'mysql2/promise';
import dotenv from 'dotenv';
import { MOCK_ISSUES } from './src/data/mockData.js';

dotenv.config();

let dbInstance = null;

export async function initDB() {
  if (dbInstance) return dbInstance;

  dbInstance = await mysql.createConnection({
    host: process.env.DB_HOST || 'localhost',
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || '',
    database: process.env.DB_NAME || 'civicai_db'
  });

  await dbInstance.execute(`
    CREATE TABLE IF NOT EXISTS issues (
      id INT AUTO_INCREMENT PRIMARY KEY,
      title TEXT,
      description TEXT,
      category VARCHAR(255),
      authority VARCHAR(255),
      issueType VARCHAR(255),
      location TEXT,
      locality VARCHAR(255),
      ward VARCHAR(255),
      lat DOUBLE,
      lng DOUBLE,
      upvotes INT DEFAULT 0,
      downvotes INT DEFAULT 0,
      status VARCHAR(255),
      aiVerified TINYINT(1),
      time VARCHAR(255),
      reportedBy VARCHAR(255),
      image LONGTEXT,
      beforeImg LONGTEXT,
      afterImg LONGTEXT
    )
  `);

  await dbInstance.execute(`
    CREATE TABLE IF NOT EXISTS profiles (
      id INT AUTO_INCREMENT PRIMARY KEY,
      username VARCHAR(255) NOT NULL UNIQUE,
      fullName VARCHAR(255),
      email VARCHAR(255),
      mobile VARCHAR(32),
      locality VARCHAR(255),
      pincode VARCHAR(32),
      district VARCHAR(255),
      role VARCHAR(50),
      meta JSON DEFAULT NULL
    )
  `);

  const [rows] = await dbInstance.execute('SELECT COUNT(*) as count FROM issues');
  const count = rows[0].count;

  if (count === 0) {
    console.log('Seeding MySQL database with MOCK_ISSUES...');
    const insertQuery = `
      INSERT INTO issues (
        title, description, category, authority, issueType, location, locality, ward, lat, lng,
        upvotes, downvotes, status, aiVerified, time, reportedBy, image, beforeImg, afterImg
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `;

    for (const issue of MOCK_ISSUES) {
      await dbInstance.execute(insertQuery, [
        issue.title, issue.description, issue.category, issue.authority, issue.issueType,
        issue.location, issue.locality, issue.ward, issue.lat, issue.lng, issue.upvotes || 0,
        issue.downvotes || 0, issue.status, issue.aiVerified ? 1 : 0, issue.time, issue.reportedBy,
        issue.image || null, issue.beforeImg || null, issue.afterImg || null
      ]);
    }
    // Optional: seed a couple of demo reporter profiles (if none exist)
    const [pRows] = await dbInstance.execute('SELECT COUNT(*) as count FROM profiles');
    const pCount = pRows[0].count;
    if (pCount === 0) {
      const seedProfiles = [
        { username: 'You', fullName: 'Demo User', mobile: null, email: null, locality: 'Pune', pincode: '410507', district: 'Pune', role: 'citizen' },
        { username: 'Rahul M.', fullName: 'Rahul M.', mobile: null, email: null, locality: 'Indiranagar', pincode: null, district: null, role: 'citizen' },
        { username: 'Vikram N.', fullName: 'Vikram N.', mobile: null, email: null, locality: 'Indiranagar', pincode: null, district: null, role: 'citizen' },
        { username: 'Priya K.', fullName: 'Priya K.', mobile: null, email: null, locality: 'Indiranagar', pincode: null, district: null, role: 'citizen' }
      ];
      const insertProfile = `INSERT INTO profiles (username, fullName, email, mobile, locality, pincode, district, role) VALUES (?, ?, ?, ?, ?, ?, ?, ?)`;
      for (const p of seedProfiles) {
        await dbInstance.execute(insertProfile, [p.username, p.fullName, p.email, p.mobile, p.locality, p.pincode, p.district, p.role]);
      }
    }
  }

  return dbInstance;
}

export function getDB() {
  if (!dbInstance) throw new Error("Database not initialized");
  return dbInstance;
}

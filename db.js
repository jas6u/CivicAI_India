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
  }

  return dbInstance;
}

export function getDB() {
  if (!dbInstance) throw new Error("Database not initialized");
  return dbInstance;
}

import path from 'path';
import { Database, open } from 'sqlite';
import sqlite3 from 'sqlite3';

let db: Database | null = null;

export const initializeDatabase = async (): Promise<Database> => {
    if (db) return db;

    try {
        // Create database in project root (or use :memory: for testing)
        const dbPath = process.env.NODE_ENV === 'test' ? ':memory:' : path.join(process.cwd(), 'database.db');

        db = await open({
            filename: dbPath,
            driver: sqlite3.Database
        });

        // Create users table
        await db.exec(`
            CREATE TABLE IF NOT EXISTS users (
                ID TEXT PRIMARY KEY,
                fullName TEXT NOT NULL,
                email TEXT UNIQUE NOT NULL,
                password TEXT NOT NULL,
                userType TEXT NOT NULL,
                created DATETIME DEFAULT CURRENT_TIMESTAMP,
                updated DATETIME DEFAULT CURRENT_TIMESTAMP
            )`);

        console.log('Database initialized successfully');
        return db;
    } catch (error) {
        console.error('Failed to initialize database:', error);
        throw error;
    }
};

export const getDatabase = async (): Promise<Database> => {
    if (!db) {
        return await initializeDatabase();
    }
    return db;
};

export const closeDatabase = async (): Promise<void> => {
    if (db) {
        await db.close();
        db = null;
    }
};

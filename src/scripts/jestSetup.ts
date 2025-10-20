import { closeDatabase, initializeDatabase } from '../utils';

beforeAll(async () => {
    process.env.NODE_ENV = 'test';
    await initializeDatabase();
});

afterAll(async () => {
    await closeDatabase();
});

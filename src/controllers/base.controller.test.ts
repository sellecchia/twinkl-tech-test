import request from 'supertest';

import { app } from '../index';

describe('BaseController', () => {
    it('should return app info', async () => {
        const { body } = await request(app).get('/').expect(200);

        expect(body).toEqual({
            status: 'OK',
            timestamp: expect.any(String),
            version: expect.any(String)
        });
    });
});

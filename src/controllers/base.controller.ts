import { Request, Response } from 'express';

import packageJson from '../../package.json';

export class BaseController {
    static getStatus = (_req: Request, res: Response): void => {
        res.json({
            status: 'OK',
            timestamp: new Date().toISOString(),
            version: packageJson.version
        });
    };
}

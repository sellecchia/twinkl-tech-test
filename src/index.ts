import express, { Express } from 'express';

import routes from './routes';
import { initializeDatabase } from './utils';

export const app: Express = express();
const port = process.env.PORT || 3000;

// Parse JSON bodies
app.use(express.json());

app.use('/', routes);

// Initialize database
initializeDatabase().catch(console.error);

// Only start the server when this file is run directly (not when imported for testing)
if (require.main === module) {
    app.listen(port, () => {
        console.log(`[server]: Server is running at http://localhost:${port}`);
    });
}

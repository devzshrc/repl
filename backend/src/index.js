import express from 'express';
import cors from 'cors';

import { FRONTEND_ORIGIN, PORT } from './config/serverConfig.js';
import { projectRepository } from './repositories/projectRepository.js';
import { errorHandler, notFoundHandler } from './middleware/errorHandler.js';
import v1Router from './routes/v1/index.js';

const app = express();

app.use(cors({ origin: FRONTEND_ORIGIN === '*' ? true : FRONTEND_ORIGIN }));
app.use(express.json({ limit: '1mb' }));
app.use(express.urlencoded({ extended: true }));
app.use('/api/v1', v1Router);

app.get('/ping', (req, res) => {
    return res.json({ message: 'pong' });
});

app.get('/health', (req, res) => {
    const databaseHealthy = projectRepository.health();

    return res.status(databaseHealthy ? 200 : 503).json({
        status: databaseHealthy ? 'ok' : 'degraded',
        database: databaseHealthy ? 'ok' : 'unavailable',
    });
});

app.use(notFoundHandler);
app.use(errorHandler);

app.listen(PORT, () => {
    console.log(`Server is running on port ${PORT}`);
});

import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import { oidcMiddleware } from '../../../shared/oidc-middleware';
import { requireRole } from '../../../shared/rbac';

dotenv.config();

const app = express();
const port = 4002;

app.use(cors());
app.use(express.json());

// Public endpoint
app.get('/api/report/public', (req, res) => {
    res.json({ message: 'Public content from API Report' });
});

// Protected endpoint (Manager or Admin)
app.get('/api/report/summary', oidcMiddleware, requireRole('manager'), (req, res) => {
    res.json({
        message: 'Report Summary (Manager/Admin only)',
        data: [
            { id: 1, name: 'Report A', status: 'Completed' },
            { id: 2, name: 'Report B', status: 'Pending' }
        ]
    });
});

// Protected endpoint (Admin only)
app.post('/api/report', oidcMiddleware, requireRole('admin'), (req, res) => {
    res.json({
        message: 'Report Created (Admin only)',
        data: req.body
    });
});

app.listen(port, () => {
    console.log(`API Report listening at http://localhost:${port}`);
});

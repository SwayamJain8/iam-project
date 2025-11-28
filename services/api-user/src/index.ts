import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import { oidcMiddleware } from '../../../shared/oidc-middleware';

dotenv.config();

const app = express();
const port = 4001;

app.use(cors());
app.use(express.json());

// Public endpoint
app.get('/api/user/public', (req, res) => {
    res.json({ message: 'Public content from API User' });
});

// Protected endpoint
app.get('/api/user/profile', oidcMiddleware, (req, res) => {
    const user = (req as any).user;
    res.json({
        message: 'Protected content from API User',
        user: {
            sub: user.sub,
            email: user.email,
            roles: user.realm_access?.roles
        }
    });
});

app.listen(port, () => {
    console.log(`API User listening at http://localhost:${port}`);
});

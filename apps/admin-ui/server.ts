import express from 'express';
import cors from 'cors';
import path from 'path';
import axios from 'axios';
import dotenv from 'dotenv';

dotenv.config();

const app = express();
const port = 3001;

// Use internal URL for backend-to-backend communication, fallback to public URL
const keycloakUrl = process.env.KEYCLOAK_INTERNAL_URL || process.env.VITE_KEYCLOAK_URL;

app.use(cors());
app.use(express.json());

// Serve static files from the React app
app.use(express.static(path.join(__dirname, 'dist')));

// Proxy endpoint to get Admin Token
// WARNING: In a real app, you should validate the user's session/token before allowing this
app.post('/api/admin/provision', async (req, res) => {
    try {
        // 1. Get Admin Token
        const tokenResponse = await axios.post(
            `${keycloakUrl}/realms/master/protocol/openid-connect/token`,
            new URLSearchParams({
                client_id: 'admin-cli',
                username: process.env.KEYCLOAK_ADMIN || 'admin',
                password: process.env.KEYCLOAK_ADMIN_PASSWORD || 'admin',
                grant_type: 'password'
            }),
            { headers: { 'Content-Type': 'application/x-www-form-urlencoded' } }
        );

        const adminToken = tokenResponse.data.access_token;

        // 2. Create User
        const { username, email, password, roles } = req.body;

        // Create user
        const createUserResponse = await axios.post(
            `${keycloakUrl}/admin/realms/${process.env.VITE_KEYCLOAK_REALM}/users`,
            {
                username,
                email,
                enabled: true,
                credentials: [{ type: 'password', value: password, temporary: false }],
                emailVerified: true
            },
            { headers: { Authorization: `Bearer ${adminToken}` } }
        );

        // Get the created user ID
        const usersResponse = await axios.get(
            `${keycloakUrl}/admin/realms/${process.env.VITE_KEYCLOAK_REALM}/users?username=${username}`,
            { headers: { Authorization: `Bearer ${adminToken}` } }
        );
        const userId = usersResponse.data[0].id;

        // Assign roles
        if (roles && roles.length > 0) {
            // Get realm roles
            const availableRolesResponse = await axios.get(
                `${keycloakUrl}/admin/realms/${process.env.VITE_KEYCLOAK_REALM}/roles`,
                { headers: { Authorization: `Bearer ${adminToken}` } }
            );
            const availableRoles = availableRolesResponse.data;
            const rolesToAssign = availableRoles.filter((r: any) => roles.includes(r.name));

            await axios.post(
                `${keycloakUrl}/admin/realms/${process.env.VITE_KEYCLOAK_REALM}/users/${userId}/role-mappings/realm`,
                rolesToAssign,
                { headers: { Authorization: `Bearer ${adminToken}` } }
            );
        }

        res.json({ message: 'User provisioned successfully', userId });
    } catch (error: any) {
        console.error('Provisioning error:', error.response?.data || error.message);
        res.status(500).json({ message: 'Failed to provision user', error: error.response?.data });
    }
});

// Proxy endpoint to Deprovision User
app.delete('/api/admin/deprovision', async (req, res) => {
    try {
        // 1. Get Admin Token
        const tokenResponse = await axios.post(
            `${keycloakUrl}/realms/master/protocol/openid-connect/token`,
            new URLSearchParams({
                client_id: 'admin-cli',
                username: process.env.KEYCLOAK_ADMIN || 'admin',
                password: process.env.KEYCLOAK_ADMIN_PASSWORD || 'admin',
                grant_type: 'password'
            }),
            { headers: { 'Content-Type': 'application/x-www-form-urlencoded' } }
        );

        const adminToken = tokenResponse.data.access_token;
        const { username } = req.body;

        if (!username) {
            return res.status(400).json({ message: 'Username is required' });
        }

        // 2. Get User ID
        const usersResponse = await axios.get(
            `${keycloakUrl}/admin/realms/${process.env.VITE_KEYCLOAK_REALM}/users?username=${username}`,
            { headers: { Authorization: `Bearer ${adminToken}` } }
        );

        if (usersResponse.data.length === 0) {
            return res.status(404).json({ message: 'User not found' });
        }

        const userId = usersResponse.data[0].id;

        // 3. Delete User
        await axios.delete(
            `${keycloakUrl}/admin/realms/${process.env.VITE_KEYCLOAK_REALM}/users/${userId}`,
            { headers: { Authorization: `Bearer ${adminToken}` } }
        );

        res.json({ message: `User ${username} deprovisioned successfully` });
    } catch (error: any) {
        console.error('Deprovisioning error:', error.response?.data || error.message);
        res.status(500).json({ message: 'Failed to deprovision user', error: error.response?.data });
    }
});

// Proxy endpoint to Get All Users
app.get('/api/admin/users', async (req, res) => {
    try {
        // 1. Get Admin Token
        const tokenResponse = await axios.post(
            `${keycloakUrl}/realms/master/protocol/openid-connect/token`,
            new URLSearchParams({
                client_id: 'admin-cli',
                username: process.env.KEYCLOAK_ADMIN || 'admin',
                password: process.env.KEYCLOAK_ADMIN_PASSWORD || 'admin',
                grant_type: 'password'
            }),
            { headers: { 'Content-Type': 'application/x-www-form-urlencoded' } }
        );

        const adminToken = tokenResponse.data.access_token;

        // 2. Get Users
        const usersResponse = await axios.get(
            `${keycloakUrl}/admin/realms/${process.env.VITE_KEYCLOAK_REALM}/users`,
            { headers: { Authorization: `Bearer ${adminToken}` } }
        );

        res.json(usersResponse.data);
    } catch (error: any) {
        console.error('Error fetching users:', error.response?.data || error.message);
        res.status(500).json({ message: 'Failed to fetch users', error: error.response?.data });
    }
});

// Handle React routing, return all requests to React app
app.get('*', (req, res) => {
    res.sendFile(path.join(__dirname, 'dist', 'index.html'));
});

app.listen(port, () => {
    console.log(`Admin UI listening at http://localhost:${port}`);
});

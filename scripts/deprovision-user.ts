import axios from 'axios';
import dotenv from 'dotenv';

dotenv.config();

const KEYCLOAK_URL = process.env.KEYCLOAK_URL || 'http://localhost:8080';
const REALM = process.env.REALM_NAME || 'mini-iam-demo';
const ADMIN_USER = process.env.KEYCLOAK_ADMIN || 'admin';
const ADMIN_PASSWORD = process.env.KEYCLOAK_ADMIN_PASSWORD || 'admin';

async function getAdminToken() {
    try {
        const response = await axios.post(
            `${KEYCLOAK_URL}/realms/master/protocol/openid-connect/token`,
            new URLSearchParams({
                client_id: 'admin-cli',
                username: ADMIN_USER,
                password: ADMIN_PASSWORD,
                grant_type: 'password'
            }),
            { headers: { 'Content-Type': 'application/x-www-form-urlencoded' } }
        );
        return response.data.access_token;
    } catch (error: any) {
        console.error('Failed to get admin token:', error.response?.data || error.message);
        process.exit(1);
    }
}

async function deprovisionUser() {
    const args = process.argv.slice(2);
    const usernameArg = args.find(a => a.startsWith('--username='));
    const deleteArg = args.includes('--delete');

    if (!usernameArg) {
        console.log('Usage: ts-node scripts/deprovision-user.ts --username=dave [--delete]');
        process.exit(1);
    }

    const username = usernameArg.split('=')[1];
    const token = await getAdminToken();

    try {
        // 1. Get User ID
        const usersRes = await axios.get(
            `${KEYCLOAK_URL}/admin/realms/${REALM}/users?username=${username}`,
            { headers: { Authorization: `Bearer ${token}` } }
        );

        if (usersRes.data.length === 0) {
            console.log(`User ${username} not found.`);
            return;
        }

        const userId = usersRes.data[0].id;

        if (deleteArg) {
            console.log(`Deleting user ${username}...`);
            await axios.delete(
                `${KEYCLOAK_URL}/admin/realms/${REALM}/users/${userId}`,
                { headers: { Authorization: `Bearer ${token}` } }
            );
            console.log(`User ${username} deleted.`);
        } else {
            console.log(`Disabling user ${username}...`);
            await axios.put(
                `${KEYCLOAK_URL}/admin/realms/${REALM}/users/${userId}`,
                { enabled: false },
                { headers: { Authorization: `Bearer ${token}` } }
            );
            console.log(`User ${username} disabled.`);
        }

    } catch (error: any) {
        console.error('Error deprovisioning user:', error.response?.data || error.message);
    }
}

deprovisionUser();

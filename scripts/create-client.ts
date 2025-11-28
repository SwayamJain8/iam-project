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

async function createClient() {
    const args = process.argv.slice(2);
    const clientIdArg = args.find(a => a.startsWith('--clientId='));
    const portArg = args.find(a => a.startsWith('--port='));

    if (!clientIdArg || !portArg) {
        console.log('Usage: ts-node scripts/create-client.ts --clientId=new-app --port=3004');
        process.exit(1);
    }

    const clientId = clientIdArg.split('=')[1];
    const port = portArg.split('=')[1];
    const token = await getAdminToken();

    try {
        console.log(`Creating client ${clientId}...`);
        await axios.post(
            `${KEYCLOAK_URL}/admin/realms/${REALM}/clients`,
            {
                clientId,
                enabled: true,
                publicClient: true,
                redirectUris: [`http://localhost:${port}/*`],
                webOrigins: [`http://localhost:${port}`],
                standardFlowEnabled: true,
                directAccessGrantsEnabled: true
            },
            { headers: { Authorization: `Bearer ${token}` } }
        );
        console.log(`Client ${clientId} created successfully!`);
    } catch (error: any) {
        if (error.response?.status === 409) {
            console.log(`Client ${clientId} already exists.`);
        } else {
            console.error('Error creating client:', error.response?.data || error.message);
        }
    }
}

createClient();

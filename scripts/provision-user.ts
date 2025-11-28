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

async function provisionUser() {
    const args = process.argv.slice(2);
    const usernameArg = args.find(a => a.startsWith('--username='));
    const emailArg = args.find(a => a.startsWith('--email='));
    const rolesArg = args.find(a => a.startsWith('--roles='));

    if (!usernameArg || !emailArg) {
        console.log('Usage: ts-node scripts/provision-user.ts --username=dave --email=dave@example.com --roles=user,manager');
        process.exit(1);
    }

    const username = usernameArg.split('=')[1];
    const email = emailArg.split('=')[1];
    const roles = rolesArg ? rolesArg.split('=')[1].split(',') : [];

    const token = await getAdminToken();

    try {
        // 1. Create User
        console.log(`Creating user ${username}...`);
        await axios.post(
            `${KEYCLOAK_URL}/admin/realms/${REALM}/users`,
            {
                username,
                email,
                enabled: true,
                credentials: [{ type: 'password', value: 'Passw0rd!', temporary: false }],
                emailVerified: true
            },
            { headers: { Authorization: `Bearer ${token}` } }
        );

        // 2. Get User ID
        const usersRes = await axios.get(
            `${KEYCLOAK_URL}/admin/realms/${REALM}/users?username=${username}`,
            { headers: { Authorization: `Bearer ${token}` } }
        );
        const userId = usersRes.data[0].id;

        // 3. Assign Roles
        if (roles.length > 0) {
            console.log(`Assigning roles: ${roles.join(', ')}...`);
            const rolesRes = await axios.get(
                `${KEYCLOAK_URL}/admin/realms/${REALM}/roles`,
                { headers: { Authorization: `Bearer ${token}` } }
            );
            const availableRoles = rolesRes.data;
            const rolesToAssign = availableRoles.filter((r: any) => roles.includes(r.name));

            if (rolesToAssign.length > 0) {
                await axios.post(
                    `${KEYCLOAK_URL}/admin/realms/${REALM}/users/${userId}/role-mappings/realm`,
                    rolesToAssign,
                    { headers: { Authorization: `Bearer ${token}` } }
                );
            }
        }

        console.log(`User ${username} provisioned successfully!`);
    } catch (error: any) {
        if (error.response?.status === 409) {
            console.log(`User ${username} already exists.`);
        } else {
            console.error('Error provisioning user:', error.response?.data || error.message);
        }
    }
}

provisionUser();

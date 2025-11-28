const express = require('express');
const jwt = require('jsonwebtoken');
const jose = require('node-jose');
const { v4: uuidv4 } = require('uuid');

const router = express.Router();

// In-memory store for codes and sessions
const authCodes = new Map();
const sessions = new Map();

// Keystore for signing tokens
const keystore = jose.JWK.createKeyStore();
let keyPromise = keystore.generate('RSA', 2048, { use: 'sig', alg: 'RS256' });

// Helper to get key
async function getKey() {
    return await keyPromise;
}

// OIDC Discovery Endpoint
router.get('/realms/:realm/.well-known/openid-configuration', (req, res) => {
    const realm = req.params.realm;
    const baseUrl = `${req.protocol}://${req.get('host')}/realms/${realm}`;

    res.json({
        issuer: baseUrl,
        authorization_endpoint: `${baseUrl}/protocol/openid-connect/auth`,
        token_endpoint: `${baseUrl}/protocol/openid-connect/token`,
        userinfo_endpoint: `${baseUrl}/protocol/openid-connect/userinfo`,
        jwks_uri: `${baseUrl}/protocol/openid-connect/certs`,
        response_types_supported: ['code'],
        subject_types_supported: ['public'],
        id_token_signing_alg_values_supported: ['RS256'],
        scopes_supported: ['openid', 'email', 'profile']
    });
});

// JWKS Endpoint
router.get('/realms/:realm/protocol/openid-connect/certs', async (req, res) => {
    await getKey(); // Ensure key is generated
    res.json(keystore.toJSON());
});

// Authorization Endpoint
router.get('/realms/:realm/protocol/openid-connect/auth', (req, res) => {
    const { response_type, client_id, redirect_uri, state, scope } = req.query;
    const realm = req.params.realm;

    if (response_type !== 'code') {
        return res.status(400).send('Unsupported response_type');
    }

    // Check for existing session
    const sessionId = req.cookies['KEYCLOAK_SESSION'];
    if (sessionId && sessions.has(sessionId)) {
        const session = sessions.get(sessionId);
        // Auto-login
        const code = uuidv4();
        authCodes.set(code, {
            username: session.username,
            client_id,
            redirect_uri,
            scope,
            nonce: req.query.nonce,
            createdAt: Date.now()
        });

        const redirectUrl = new URL(redirect_uri);
        redirectUrl.searchParams.append('code', code);
        if (state) {
            redirectUrl.searchParams.append('state', state);
        }

        return res.redirect(redirectUrl.toString());
    }

    // Render login page
    res.render('login', {
        realm,
        action: req.originalUrl
    });
});

// Login Form Handler
router.post('/realms/:realm/protocol/openid-connect/auth', (req, res) => {
    const { username, password } = req.body;
    const { client_id, redirect_uri, state, scope, nonce } = req.query;

    // Simple authentication check (accept admin/admin or any user with password 'password')
    if ((username === 'admin' && password === 'admin') || password === 'password') {
        const code = uuidv4();
        authCodes.set(code, {
            username,
            client_id,
            redirect_uri,
            scope,
            nonce,
            createdAt: Date.now()
        });

        // Create session
        const sessionId = uuidv4();
        sessions.set(sessionId, { username, createdAt: Date.now() });
        res.cookie('KEYCLOAK_SESSION', sessionId, { httpOnly: true, maxAge: 3600000 }); // 1 hour

        const redirectUrl = new URL(redirect_uri);
        redirectUrl.searchParams.append('code', code);
        if (state) {
            redirectUrl.searchParams.append('state', state);
        }

        return res.redirect(redirectUrl.toString());
    }

    // Failed login
    res.render('login', {
        realm: req.params.realm,
        action: req.originalUrl,
        error: 'Invalid credentials'
    });
});

// Token Endpoint
router.post('/realms/:realm/protocol/openid-connect/token', async (req, res) => {
    const { grant_type, code, redirect_uri, client_id, username, password } = req.body;
    const realm = req.params.realm;
    const baseUrl = `${req.protocol}://${req.get('host')}/realms/${realm}`;

    let authData = {};

    if (grant_type === 'authorization_code') {
        authData = authCodes.get(code);
        if (!authData) {
            return res.status(400).json({ error: 'invalid_grant' });
        }
        authCodes.delete(code); // Consume code
    } else if (grant_type === 'password') {
        // Simple authentication check
        if ((username === 'admin' && password === 'admin') || password === 'password') {
            authData = {
                username,
                client_id: client_id || 'admin-cli',
                scope: 'openid profile email',
                realm
            };
        } else {
            return res.status(401).json({ error: 'invalid_grant', error_description: 'Invalid user credentials' });
        }
    } else {
        return res.status(400).json({ error: 'unsupported_grant_type' });
    }

    const key = await getKey();
    const now = Math.floor(Date.now() / 1000);

    const payload = {
        jti: uuidv4(),
        exp: now + 300, // 5 minutes
        nbf: now,
        iat: now,
        iss: baseUrl,
        sub: authData.username, // Use username as subject for simplicity
        typ: 'Bearer',
        azp: authData.client_id,
        scope: authData.scope || 'openid',
        preferred_username: authData.username,
        email: `${authData.username}@example.com`,
        email_verified: true,
        realm_access: {
            roles: ['offline_access', 'uma_authorization', 'default-roles-mini-iam-demo']
        },
        resource_access: {
            account: {
                roles: ['manage-account', 'manage-account-links', 'view-profile']
            }
        }
    };

    if (authData.nonce) {
        payload.nonce = authData.nonce;
    }

    // Sign with node-jose to get proper signature
    const token = await jwt.sign(payload, key.toPEM(true), { algorithm: 'RS256', keyid: key.kid });

    // ID Token is similar but usually has fewer claims
    const idTokenPayload = { ...payload, aud: authData.client_id };
    const idToken = await jwt.sign(idTokenPayload, key.toPEM(true), { algorithm: 'RS256', keyid: key.kid });

    res.json({
        access_token: token,
        expires_in: 300,
        refresh_expires_in: 1800,
        refresh_token: uuidv4(), // Dummy refresh token
        token_type: 'Bearer',
        id_token: idToken,
        'not-before-policy': 0,
        session_state: uuidv4(),
        scope: authData.scope || 'openid'
    });
});

// UserInfo Endpoint
router.get('/realms/:realm/protocol/openid-connect/userinfo', async (req, res) => {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
        return res.status(401).json({ error: 'unauthorized' });
    }

    const token = authHeader.split(' ')[1];
    try {
        const key = await getKey();
        const decoded = jwt.verify(token, key.toPEM(false));

        res.json({
            sub: decoded.sub,
            email_verified: decoded.email_verified,
            preferred_username: decoded.preferred_username,
            email: decoded.email
        });
    } catch (err) {
        res.status(401).json({ error: 'invalid_token' });
    }
});

// --- Admin API Endpoints ---

// In-memory user store
const users = [];

// Create User
router.post('/admin/realms/:realm/users', (req, res) => {
    const { username, email, enabled, credentials, emailVerified } = req.body;

    // Check if user already exists
    if (users.find(u => u.username === username)) {
        return res.status(409).json({ errorMessage: "User exists with same username" });
    }

    const newUser = {
        id: uuidv4(),
        createdTimestamp: Date.now(),
        username,
        enabled: enabled !== false,
        totp: false,
        emailVerified: emailVerified !== false,
        firstName: "",
        lastName: "",
        email,
        disableableCredentialTypes: [],
        requiredActions: [],
        notBefore: 0,
        access: {
            manageGroupMembership: true,
            view: true,
            mapRoles: true,
            impersonate: true,
            manage: true
        },
        credentials // Store credentials (insecurely) for demo purposes
    };

    users.push(newUser);

    // Return 201 Created with Location header (standard Keycloak behavior)
    res.status(201).location(`${req.protocol}://${req.get('host')}/admin/realms/${req.params.realm}/users/${newUser.id}`).send();
});

// Get Users
router.get('/admin/realms/:realm/users', (req, res) => {
    const { username } = req.query;

    if (username) {
        const user = users.find(u => u.username === username);
        return res.json(user ? [user] : []);
    }

    res.json(users);
});

// Delete User
router.delete('/admin/realms/:realm/users/:id', (req, res) => {
    const id = req.params.id;
    const index = users.findIndex(u => u.id === id);

    if (index !== -1) {
        users.splice(index, 1);
        res.status(204).send();
    } else {
        res.status(404).json({ error: 'User not found' });
    }
});

// Get Realm Roles
router.get('/admin/realms/:realm/roles', (req, res) => {
    // Return some dummy roles
    res.json([
        { id: uuidv4(), name: "admin", description: "${role_admin}", composite: false, clientRole: false, containerId: req.params.realm },
        { id: uuidv4(), name: "user", description: "User role", composite: false, clientRole: false, containerId: req.params.realm }
    ]);
});

// Assign Roles
router.post('/admin/realms/:realm/users/:id/role-mappings/realm', (req, res) => {
    // Just accept it for now
    res.status(204).send();
});

module.exports = router;

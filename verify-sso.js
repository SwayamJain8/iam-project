async function verifySSO() {
    try {
        console.log('1. Logging in to App 1...');
        const loginParams = new URLSearchParams({
            username: 'admin',
            password: 'admin'
        });

        // Simulate login to App 1
        const loginResponse = await fetch('http://localhost:8080/realms/mini-iam-demo/protocol/openid-connect/auth?client_id=client-app-1&redirect_uri=http://localhost:3002&response_type=code', {
            method: 'POST',
            body: loginParams,
            headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
            redirect: 'manual' // Don't follow redirects automatically so we can check cookies
        });

        if (loginResponse.status !== 302) {
            throw new Error(`Login failed: ${loginResponse.status}`);
        }

        // Extract session cookie
        const setCookieHeader = loginResponse.headers.get('set-cookie');
        if (!setCookieHeader) {
            throw new Error('No session cookie set');
        }

        const sessionCookie = setCookieHeader.split(';')[0];
        console.log('Session Cookie obtained:', sessionCookie);

        console.log('2. Accessing App 2 (SSO)...');
        // Simulate accessing App 2 with the session cookie
        const ssoResponse = await fetch('http://localhost:8080/realms/mini-iam-demo/protocol/openid-connect/auth?client_id=client-app-2&redirect_uri=http://localhost:3003&response_type=code', {
            method: 'GET',
            headers: { 'Cookie': sessionCookie },
            redirect: 'manual'
        });

        if (ssoResponse.status === 302) {
            const location = ssoResponse.headers.get('location');
            if (location.includes('code=')) {
                console.log('SSO Successful! Redirected with code:', location);
            } else {
                throw new Error(`Redirected but no code found: ${location}`);
            }
        } else {
            throw new Error(`SSO failed: Expected 302 redirect, got ${ssoResponse.status}`);
        }

        console.log('Verification Passed!');
    } catch (error) {
        console.error('Verification Failed:', error.message);
        process.exit(1);
    }
}

verifySSO();

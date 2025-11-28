async function verify() {
    try {
        console.log('1. Getting Admin Token...');
        const params = new URLSearchParams({
            client_id: 'admin-cli',
            username: 'admin',
            password: 'admin',
            grant_type: 'password'
        });

        const tokenResponse = await fetch('http://localhost:8080/realms/master/protocol/openid-connect/token', {
            method: 'POST',
            body: params,
            headers: { 'Content-Type': 'application/x-www-form-urlencoded' }
        });

        if (!tokenResponse.ok) {
            throw new Error(`Token request failed: ${tokenResponse.status} ${await tokenResponse.text()}`);
        }

        const tokenData = await tokenResponse.json();
        const token = tokenData.access_token;
        console.log('Token obtained successfully.');

        console.log('2. Creating User...');
        const createUserResponse = await fetch('http://localhost:8080/admin/realms/mini-iam-demo/users', {
            method: 'POST',
            headers: {
                'Authorization': `Bearer ${token}`,
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                username: 'testuser',
                email: 'test@example.com',
                enabled: true,
                credentials: [{ type: 'password', value: 'password', temporary: false }],
                emailVerified: true
            })
        });

        if (createUserResponse.status === 201) {
            console.log('User created successfully.');
        } else if (createUserResponse.status === 409) {
            console.log('User already exists.');
        } else {
            throw new Error(`Create user failed: ${createUserResponse.status} ${await createUserResponse.text()}`);
        }

        console.log('3. Getting Users...');
        const usersResponse = await fetch('http://localhost:8080/admin/realms/mini-iam-demo/users', {
            headers: { 'Authorization': `Bearer ${token}` }
        });

        if (!usersResponse.ok) {
            throw new Error(`Get users failed: ${usersResponse.status} ${await usersResponse.text()}`);
        }

        const users = await usersResponse.json();
        console.log('Users found:', users.length);
        if (users.length > 0) {
            console.log('First user:', users[0].username);
        }

        console.log('Verification Passed!');
    } catch (error) {
        console.error('Verification Failed:', error.message);
        process.exit(1);
    }
}

verify();

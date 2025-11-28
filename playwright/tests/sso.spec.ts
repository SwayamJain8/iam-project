import { test, expect } from '@playwright/test';

test.describe('IAM E2E Tests', () => {
    test('SSO Login Flow', async ({ page }) => {
        // 1. Go to Client App 1
        await page.goto('http://localhost:3002');
        await expect(page.getByText('Please log in')).toBeVisible();

        // 2. Click Login -> Redirect to Keycloak
        await page.getByRole('button', { name: 'Log in with Keycloak' }).click();
        await expect(page).toHaveURL(/.*keycloak.*/);

        // 3. Login as Alice (Admin)
        await page.getByLabel('Username').fill('alice');
        await page.getByLabel('Password').fill('Passw0rd!');
        await page.getByRole('button', { name: 'Sign In' }).click();

        // 4. Verify Redirect back to Client App 1 and Logged In state
        await expect(page).toHaveURL('http://localhost:3002/');
        await expect(page.getByText('Welcome, alice')).toBeVisible();

        // 5. Open Client App 2 in same context (SSO check)
        const page2 = await page.context().newPage();
        await page2.goto('http://localhost:3003');

        // Should be automatically logged in or have a login button that auto-redirects?
        // react-oidc-context might need a click to initiate login if not auto-signin.
        // Let's assume the user clicks login, but doesn't need to enter creds.
        await page2.getByRole('button', { name: 'Log in with Keycloak' }).click();

        // Should redirect back immediately without login form
        await expect(page2).toHaveURL('http://localhost:3003/');
        await expect(page2.getByText('Welcome, alice')).toBeVisible();
    });

    test('RBAC Enforcement', async ({ page }) => {
        // Login as Carol (User role only)
        await page.goto('http://localhost:3002');
        await page.getByRole('button', { name: 'Log in with Keycloak' }).click();
        await page.getByLabel('Username').fill('carol');
        await page.getByLabel('Password').fill('Passw0rd!');
        await page.getByRole('button', { name: 'Sign In' }).click();

        await expect(page.getByText('Welcome, carol')).toBeVisible();

        // Try to access Admin API (via direct fetch or UI if implemented)
        // Here we just check if the UI shows the 'user' role
        await expect(page.getByText('user')).toBeVisible();
        await expect(page.getByText('admin')).not.toBeVisible();
    });
});

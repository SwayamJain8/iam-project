import React, { useState, useEffect } from 'react';
import { useAuth } from 'react-oidc-context';
import axios from 'axios';

function App() {
    const auth = useAuth();
    const [newUser, setNewUser] = useState({ username: '', email: '', password: '', roles: [] as string[] });
    const [message, setMessage] = useState('');
    const [users, setUsers] = useState([]);
    const [deprovisionMessage, setDeprovisionMessage] = useState('');

    const fetchUsers = async () => {
        try {
            const res = await axios.get('/api/admin/users');
            setUsers(res.data);
        } catch (err) {
            console.error('Failed to fetch users', err);
        }
    };

    useEffect(() => {
        if (auth.isAuthenticated) {
            fetchUsers();
        }
    }, [auth.isAuthenticated]);

    const handleProvision = async (e: React.FormEvent) => {
        e.preventDefault();
        try {
            const res = await axios.post('/api/admin/provision', newUser);
            setMessage(`Success: ${res.data.message}`);
            setNewUser({ username: '', email: '', password: '', roles: [] }); // Reset form
            fetchUsers(); // Refresh list
        } catch (err: any) {
            setMessage(`Error: ${err.response?.data?.message || err.message}`);
        }
    };

    const handleDeprovision = async (username: string) => {
        if (!confirm(`Are you sure you want to delete user ${username}?`)) return;

        try {
            const res = await axios.delete('/api/admin/deprovision', { data: { username } });
            setDeprovisionMessage(`Success: ${res.data.message}`);
            fetchUsers(); // Refresh list

            // Clear message after 3 seconds
            setTimeout(() => setDeprovisionMessage(''), 3000);
        } catch (err: any) {
            setDeprovisionMessage(`Error: ${err.response?.data?.message || err.message}`);
        }
    };

    if (auth.isLoading) {
        return <div>Loading...</div>;
    }

    if (auth.error) {
        return <div>Oops... {auth.error.message}</div>;
    }

    if (auth.isAuthenticated) {
        return (
            <div className="min-h-screen bg-gray-100 p-8">
                <div className="max-w-4xl mx-auto bg-white rounded-lg shadow p-6">
                    <div className="flex justify-between items-center mb-6">
                        <h1 className="text-2xl font-bold text-gray-800">Admin Dashboard</h1>
                        <div className="flex items-center gap-4">
                            <span className="text-gray-600">Welcome, {auth.user?.profile.preferred_username}</span>
                            <button
                                onClick={() => auth.removeUser()}
                                className="px-4 py-2 bg-red-500 text-white rounded hover:bg-red-600"
                            >
                                Log out
                            </button>
                        </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div className="bg-gray-50 p-4 rounded border">
                            <h2 className="text-xl font-semibold mb-4">User Provisioning</h2>
                            <form onSubmit={handleProvision} className="space-y-4">
                                <div>
                                    <label className="block text-sm font-medium text-gray-700">Username</label>
                                    <input
                                        type="text"
                                        className="mt-1 block w-full rounded-md border-gray-300 shadow-sm p-2 border"
                                        value={newUser.username}
                                        onChange={(e) => setNewUser({ ...newUser, username: e.target.value })}
                                        required
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-700">Email</label>
                                    <input
                                        type="email"
                                        className="mt-1 block w-full rounded-md border-gray-300 shadow-sm p-2 border"
                                        value={newUser.email}
                                        onChange={(e) => setNewUser({ ...newUser, email: e.target.value })}
                                        required
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-700">Password</label>
                                    <input
                                        type="password"
                                        className="mt-1 block w-full rounded-md border-gray-300 shadow-sm p-2 border"
                                        value={newUser.password}
                                        onChange={(e) => setNewUser({ ...newUser, password: e.target.value })}
                                        required
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-700">Roles (comma separated)</label>
                                    <input
                                        type="text"
                                        className="mt-1 block w-full rounded-md border-gray-300 shadow-sm p-2 border"
                                        placeholder="user, manager"
                                        onChange={(e) => setNewUser({ ...newUser, roles: e.target.value.split(',').map(r => r.trim()) })}
                                    />
                                </div>
                                <button
                                    type="submit"
                                    className="w-full px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700"
                                >
                                    Provision User
                                </button>
                            </form>
                            {message && <p className="mt-4 text-sm font-medium text-gray-900">{message}</p>}
                        </div>

                        <div className="bg-gray-50 p-4 rounded border">
                            <h2 className="text-xl font-semibold mb-4">SSO Demo</h2>
                            <p className="mb-4 text-gray-600">Open client apps to test Single Sign-On:</p>
                            <div className="flex flex-col gap-2">
                                <a
                                    href="http://localhost:3002"
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="px-4 py-2 bg-indigo-500 text-white rounded hover:bg-indigo-600 text-center"
                                >
                                    Open Client App 1
                                </a>
                                <a
                                    href="http://localhost:3003"
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="px-4 py-2 bg-purple-500 text-white rounded hover:bg-purple-600 text-center"
                                >
                                    Open Client App 2
                                </a>
                            </div>

                            <div className="mt-6">
                                <h3 className="font-medium mb-2">Token Info</h3>
                                <pre className="bg-gray-800 text-white p-2 rounded text-xs overflow-auto max-h-40">
                                    {JSON.stringify(auth.user?.profile, null, 2)}
                                </pre>
                            </div>
                        </div>

                        <div className="bg-gray-50 p-4 rounded border md:col-span-2">
                            <div className="flex justify-between items-center mb-4">
                                <h2 className="text-xl font-semibold">Users List</h2>
                                <button onClick={fetchUsers} className="text-sm text-blue-600 hover:underline">Refresh</button>
                            </div>

                            <div className="overflow-x-auto">
                                <table className="min-w-full bg-white border rounded">
                                    <thead>
                                        <tr className="bg-gray-100 border-b">
                                            <th className="py-2 px-4 text-left">Username</th>
                                            <th className="py-2 px-4 text-left">Email</th>
                                            <th className="py-2 px-4 text-left">Status</th>
                                            <th className="py-2 px-4 text-left">Actions</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {users.map((user: any) => (
                                            <tr key={user.id} className="border-b hover:bg-gray-50">
                                                <td className="py-2 px-4">{user.username}</td>
                                                <td className="py-2 px-4">{user.email}</td>
                                                <td className="py-2 px-4">
                                                    <span className={`px-2 py-1 rounded text-xs ${user.enabled ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}`}>
                                                        {user.enabled ? 'Active' : 'Disabled'}
                                                    </span>
                                                </td>
                                                <td className="py-2 px-4">
                                                    <button
                                                        onClick={() => handleDeprovision(user.username)}
                                                        className="text-red-600 hover:text-red-800 text-sm font-medium"
                                                    >
                                                        Delete
                                                    </button>
                                                </td>
                                            </tr>
                                        ))}
                                        {users.length === 0 && (
                                            <tr>
                                                <td colSpan={4} className="py-4 text-center text-gray-500">No users found</td>
                                            </tr>
                                        )}
                                    </tbody>
                                </table>
                            </div>
                            {deprovisionMessage && <p className="mt-4 text-sm font-medium text-gray-900">{deprovisionMessage}</p>}
                        </div>
                    </div>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen flex items-center justify-center bg-gray-100">
            <div className="bg-white p-8 rounded-lg shadow-md text-center">
                <h1 className="text-2xl font-bold mb-4">Admin Portal</h1>
                <button
                    onClick={() => auth.signinRedirect()}
                    className="px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 font-medium"
                >
                    Log in with Keycloak
                </button>
            </div>
        </div>
    );
}

export default App;

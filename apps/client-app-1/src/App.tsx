import React from 'react';
import { useAuth } from 'react-oidc-context';

function App() {
    const auth = useAuth();

    if (auth.isLoading) {
        return <div>Loading...</div>;
    }

    if (auth.error) {
        return <div>Oops... {auth.error.message}</div>;
    }

    if (auth.isAuthenticated) {
        return (
            <div className="min-h-screen bg-indigo-50 p-8">
                <div className="max-w-4xl mx-auto bg-white rounded-lg shadow p-6">
                    <div className="flex justify-between items-center mb-6">
                        <h1 className="text-2xl font-bold text-indigo-800">Client App 1</h1>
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

                    <div className="bg-indigo-100 p-4 rounded border border-indigo-200 mb-6">
                        <h2 className="text-xl font-semibold mb-2 text-indigo-900">Application Content</h2>
                        <p className="text-indigo-800">
                            This is Client App 1. You are successfully logged in via SSO.
                        </p>
                    </div>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen flex items-center justify-center bg-indigo-50">
            <div className="bg-white p-8 rounded-lg shadow-md text-center">
                <h1 className="text-2xl font-bold mb-4 text-indigo-800">Client App 1</h1>
                <p className="mb-6 text-gray-600">Please log in to access this application.</p>
                <button
                    onClick={() => auth.signinRedirect()}
                    className="px-6 py-3 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 font-medium"
                >
                    Log in with Keycloak
                </button>
            </div>
        </div>
    );
}

export default App;

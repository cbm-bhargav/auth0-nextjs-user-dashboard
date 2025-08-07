'use client';

import { useUser } from '@auth0/nextjs-auth0/client';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';

export default function Dashboard() {
  const { user, isLoading } = useUser();
  const router = useRouter();
  const [userData, setUserData] = useState(null);
  const [dbLoading, setDbLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (!isLoading && !user) {
      router.push('/');
      return;
    }

    if (user) {
      // Save/update user data in database
      const saveUserData = async () => {
        try {
          setDbLoading(true);
          const response = await fetch('/api/users', {
            method: 'POST',
          });

          if (response.ok) {
            const data = await response.json();
            setUserData(data.user);
          } else {
            throw new Error('Failed to save user data');
          }
        } catch (error) {
          console.error('Error:', error);
          setError('Failed to save user data');
        } finally {
          setDbLoading(false);
        }
      };

      saveUserData();
    }
  }, [user, isLoading, router]);

  if (isLoading || dbLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-500 to-purple-600">
        <div className="flex flex-col items-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-white mb-4"></div>
          <p className="text-white text-lg">
            {isLoading ? 'Loading...' : 'Saving user data...'}
          </p>
        </div>
      </div>
    );
  }

  if (!user) {
    return null; // Will redirect to home
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-300 to-gre00 py-8">
      <div className="max-w-4xl mx-auto px-4">
        {/* Header */}
        <div className="bg-white rounded-lg shadow-xl p-6 mb-6">
          <div className="flex justify-between items-center">
            <div>
              <h1 className="text-3xl font-bold text-gray-900">Dashboard</h1>
              <p className="text-gray-600 mt-1">Welcome to your secure area!</p>
            </div>
            <a
              href="/api/auth/logout"
              className="px-6 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition duration-200 transform hover:scale-105"
            >
              Logout
            </a>
          </div>
        </div>

        {/* Profile Information */}
        <div className="bg-white rounded-lg shadow-xl p-6 mb-6">
          <h2 className="text-2xl font-bold text-gray-900 mb-4">Profile Information</h2>
          
          <div className="flex items-start space-x-6">
            {user.picture && (
              <img 
                src={user.picture} 
                alt="Profile" 
                className="w-20 h-20 rounded-full border-4 border-blue-200"
              />
            )}
            
            <div className="flex-1 grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <p className="text-sm font-medium text-gray-500">Name</p>
                <p className="text-lg text-gray-900">{user.name}</p>
              </div>
              <div>
                <p className="text-sm font-medium text-gray-500">Email</p>
                <p className="text-lg text-gray-900">{user.email}</p>
              </div>
              <div>
                <p className="text-sm font-medium text-gray-500">User ID</p>
                <p className="text-sm text-gray-700 font-mono">{user.sub}</p>
              </div>
              
              {userData && (
                <>
                  <div>
                    <p className="text-sm font-medium text-gray-500">Login Count</p>
                    <p className="text-lg text-gray-900">{userData.loginCount}</p>
                  </div>
                  <div>
                    <p className="text-sm font-medium text-gray-500">Last Login</p>
                    <p className="text-sm text-gray-700">
                      {new Date(userData.lastLogin).toLocaleString()}
                    </p>
                  </div>
                  <div>
                    <p className="text-sm font-medium text-gray-500">Member Since</p>
                    <p className="text-sm text-gray-700">
                      {new Date(userData.createdAt).toLocaleDateString()}
                    </p>
                  </div>
                </>
              )}
            </div>
          </div>

          {error && (
            <div className="mt-4 p-4 bg-red-50 border border-red-200 rounded-md">
              <p className="text-red-800">⚠️ {error}</p>
              <p className="text-sm text-red-600 mt-1">Using Auth0 data instead.</p>
            </div>
          )}
        </div>

        {/* Dashboard Content */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="bg-white rounded-lg shadow-xl p-6">
            <h3 className="text-xl font-bold text-gray-900 mb-4">Database Status</h3>
            <div className="space-y-2">
              <p className="flex items-center text-green-600">
                <span className="mr-2">✅</span> Connected to MySql
              </p>
              <p className="flex items-center text-green-600">
                <span className="mr-2">📊</span> Prisma ORM Active
              </p>
              {userData && (
                <p className="flex items-center text-blue-600">
                  <span className="mr-2">🔢</span> Login #{userData.loginCount}
                </p>
              )}
            </div>
          </div>

          <div className="bg-white rounded-lg shadow-xl p-6">
            <h3 className="text-xl font-bold text-gray-900 mb-4">Account Status</h3>
            <div className="space-y-2">
              <p className="flex items-center text-green-600">
                <span className="mr-2">✅</span> Account Active
              </p>
              <p className="flex items-center text-green-600">
                <span className="mr-2">🔒</span> Secure Session
              </p>
              <p className="flex items-center text-green-600">
                <span className="mr-2">🛡️</span> Auth0 Protected
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
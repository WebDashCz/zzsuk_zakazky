import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { AuthProvider } from './contexts/AuthContext';
import ProtectedRoute from './components/ProtectedRoute';
import Layout from './components/Layout';
import LoginForm from './components/LoginForm';
import Dashboard from './components/Dashboard';
import ContractsList from './components/ContractsList';
import ContractForm from './components/ContractForm';
import ContractDetail from './components/ContractDetail';
import UsersManagement from './components/UsersManagement';
import Settings from './components/Settings';
import Profile from './components/Profile';
import AuditLogs from './components/AuditLogs'; // Added import

function App() {
  return (
    <AuthProvider>
      <Router>
        <div className="App">
          <Toaster
            position="top-right"
            toastOptions={{
              duration: 4000,
              style: {
                background: '#363636',
                color: '#fff',
              },
              success: {
                duration: 3000,
                iconTheme: {
                  primary: '#10B981',
                  secondary: '#fff',
                },
              },
              error: {
                duration: 5000,
                iconTheme: {
                  primary: '#EF4444',
                  secondary: '#fff',
                },
              },
            }}
          />
          
          <Routes>
            {/* Public routes */}
            <Route path="/" element={<LoginForm />} />
            
            {/* Protected routes */}
            <Route
              path="/dashboard"
              element={
                <ProtectedRoute>
                  <Layout>
                    <Dashboard />
                  </Layout>
                </ProtectedRoute>
              }
            />
            
            <Route
              path="/profile"
              element={
                <ProtectedRoute>
                  <Layout>
                    <Profile />
                  </Layout>
                </ProtectedRoute>
              }
            />
            
            <Route
              path="/contracts"
              element={
                <ProtectedRoute>
                  <Layout>
                    <ContractsList />
                  </Layout>
                </ProtectedRoute>
              }
            />
            
            <Route
              path="/contracts/new"
              element={
                <ProtectedRoute allowedRoles={['admin', 'superadmin']}>
                  <Layout>
                    <ContractForm />
                  </Layout>
                </ProtectedRoute>
              }
            />
            
            <Route
              path="/contracts/:id"
              element={
                <ProtectedRoute>
                  <Layout>
                    <ContractDetail />
                  </Layout>
                </ProtectedRoute>
              }
            />
            
            <Route
              path="/contracts/:id/edit"
              element={
                <ProtectedRoute allowedRoles={['admin', 'superadmin']}>
                  <Layout>
                    <ContractForm />
                  </Layout>
                </ProtectedRoute>
              }
            />
            
            <Route
              path="/users"
              element={
                <ProtectedRoute allowedRoles={['admin', 'superadmin']}>
                  <Layout>
                    <UsersManagement />
                  </Layout>
                </ProtectedRoute>
              }
            />
            
            <Route
              path="/settings"
              element={
                <ProtectedRoute allowedRoles={['superadmin']}>
                  <Layout>
                    <Settings />
                  </Layout>
                </ProtectedRoute>
              }
            />

            <Route
              path="/audit-logs"
              element={
                <ProtectedRoute allowedRoles={['admin', 'superadmin']}>
                  <Layout>
                    <AuditLogs />
                  </Layout>
                </ProtectedRoute>
              }
            />
            
            {/* Catch all route */}
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </div>
      </Router>
    </AuthProvider>
  );
}

export default App;

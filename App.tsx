import React, { useEffect } from 'react';
import { HashRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './services/authContext';
import { initializeMockData } from './services/blockchain';
import Layout from './components/Layout';
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import CreateProduct from './pages/Manufacturer/CreateProduct';
import QualityCheck from './pages/Quality/QualityCheck';
import DistributorView from './pages/Distributor/DistributorView';
import RetailerView from './pages/Retailer/RetailerView';
import GlobalRegistry from './pages/Admin/GlobalRegistry';
import Verify from './pages/Verify';
import { ToastContainer } from './components/ToastContainer';

// Initialize mock DB on load
initializeMockData();

const ProtectedRoute: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { isAuthenticated } = useAuth();
  return isAuthenticated ? <Layout>{children}</Layout> : <Navigate to="/login" />;
};

const App: React.FC = () => {
  return (
    <AuthProvider>
      <ToastContainer />
      <HashRouter>
        <Routes>
          <Route path="/login" element={<Login />} />
          
          {/* Public Routes */}
          <Route path="/verify" element={<Verify />} />
          <Route path="/verify/:id" element={<Verify />} />
          
          {/* Protected Routes */}
          <Route path="/dashboard" element={<ProtectedRoute><Dashboard /></ProtectedRoute>} />
          <Route path="/create-product" element={<ProtectedRoute><CreateProduct /></ProtectedRoute>} />
          <Route path="/quality-check" element={<ProtectedRoute><QualityCheck /></ProtectedRoute>} />
          <Route path="/distributor-inventory" element={<ProtectedRoute><DistributorView /></ProtectedRoute>} />
          <Route path="/retailer-inventory" element={<ProtectedRoute><RetailerView /></ProtectedRoute>} />
          <Route path="/admin-products" element={<ProtectedRoute><GlobalRegistry /></ProtectedRoute>} />
          
          <Route path="/" element={<Navigate to="/login" />} />
        </Routes>
      </HashRouter>
    </AuthProvider>
  );
};

export default App;
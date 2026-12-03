import React from 'react';
import { Outlet } from 'react-router-dom';

/**
 * AuthLayout — wrapper for auth pages (Login, ForgotPassword, etc.)
 * The Login page manages its own full-screen layout, so this wrapper is minimal.
 */
const AuthLayout = () => {
  return <Outlet />;
};

export default AuthLayout;
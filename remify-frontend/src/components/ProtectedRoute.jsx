import React, { useEffect, useState } from "react";
import { Navigate } from "react-router-dom";
import authService from "../services/authService";

export default function ProtectedRoute({ children }) {
  const [isVerified, setIsVerified] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const verifyAuth = async () => {
      // Check if token exists and is valid
      if (authService.isAuthenticated()) {
        // Try to verify with backend
        const isValid = await authService.verifyToken();
        setIsVerified(isValid);

        // If token invalid, clear it
        if (!isValid) {
          authService.logout();
        }
      }

      setIsLoading(false);
    };

    verifyAuth();
  }, []);

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-screen bg-gray-100">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading...</p>
        </div>
      </div>
    );
  }

  if (!isVerified) {
    return <Navigate to="/login" replace />;
  }

  return children;
}

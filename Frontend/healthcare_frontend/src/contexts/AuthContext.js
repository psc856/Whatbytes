import React, { createContext, useContext, useState, useEffect } from 'react';

const AuthContext = createContext();

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [isLoading, setIsLoading] = useState(true);

  // Check if user is logged in on app load
  useEffect(() => {
    const token = localStorage.getItem('access_token');
    const userData = localStorage.getItem('user_data');
    
    if (token && userData) {
      try {
        const parsedUser = JSON.parse(userData);
        // Verify token is still valid
        verifyToken(token)
          .then((isValid) => {
            if (isValid) {
              setUser(parsedUser);
            } else {
              logout();
            }
          })
          .finally(() => setIsLoading(false));
      } catch (error) {
        logout();
        setIsLoading(false);
      }
    } else {
      setIsLoading(false);
    }
  }, []);

  const verifyToken = async (token) => {
    try {
      // Get user data from localStorage to include in profile request
      const userData = localStorage.getItem('user_data');
      if (!userData) return false;
      
      const user = JSON.parse(userData);
      const response = await fetch(`http://localhost:8000/api/auth/profile/?user_id=${user.id}&role=${user.role}`, {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        }
      });
      return response.ok;
    } catch (error) {
      return false;
    }
  };

  const login = (userData, tokens) => {
    localStorage.setItem('access_token', tokens.access);
    localStorage.setItem('refresh_token', tokens.refresh);
    localStorage.setItem('user_data', JSON.stringify(userData));
    setUser(userData);
  };

  const logout = () => {
    localStorage.removeItem('access_token');
    localStorage.removeItem('refresh_token');
    localStorage.removeItem('user_data');
    setUser(null);
  };

  const getAuthHeaders = () => {
    const token = localStorage.getItem('access_token');
    return token ? { Authorization: `Bearer ${token}` } : {};
  };

  const refreshToken = async () => {
    try {
      const refreshToken = localStorage.getItem('refresh_token');
      if (!refreshToken) {
        logout();
        return null;
      }

      const response = await fetch('http://localhost:8000/api/auth/token/refresh/', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ refresh: refreshToken })
      });

      if (response.ok) {
        const data = await response.json();
        localStorage.setItem('access_token', data.access);
        return data.access;
      } else {
        logout();
        return null;
      }
    } catch (error) {
      logout();
      return null;
    }
  };

  const updateUserProfile = async () => {
    try {
      const token = localStorage.getItem('access_token');
      if (!token || !user) return;

      const response = await fetch(`http://localhost:8000/api/auth/profile/?user_id=${user.id}&role=${user.role}`, {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        }
      });

      if (response.ok) {
        const profileData = await response.json();
        const updatedUser = {
          ...user,
          role: profileData.role || user.role,
          phone_number: profileData.phone_number || profileData.contact_number,
          address: profileData.address || profileData.office_address
        };
        setUser(updatedUser);
        localStorage.setItem('user_data', JSON.stringify(updatedUser));
      }
    } catch (error) {
      console.error('Failed to update user profile:', error);
    }
  };

  const value = {
    user,
    isLoading,
    login,
    logout,
    getAuthHeaders,
    refreshToken,
    updateUserProfile,
    isAuthenticated: !!user,
    userRole: user?.role || null,
    isManager: user?.role === 'manager',
    isDoctor: user?.role === 'doctor',
    isPatient: user?.role === 'patient'
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};

export { AuthContext };
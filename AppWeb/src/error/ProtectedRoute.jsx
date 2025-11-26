import { Navigate, Outlet } from 'react-router-dom';
import { useEffect } from 'react';

const isAuthenticated = () => {
  try {
    const user = JSON.parse(localStorage.getItem('user'));
    return !!user && !!user.id;
  } catch (e) {
    return false;
  }
};

const hasRole = (roleName) => {
  try {
    const user = JSON.parse(localStorage.getItem('user'));
    return user && user.roles && user.roles.some(role => role.name === roleName);
  } catch (e) {
    return false;
  }
};

export const ProtectedRoute = ({ children }) => {
  useEffect(() => {
    window.addEventListener('popstate', () => {
      if (!isAuthenticated()) {
        window.location.replace('/');
      }
    });
    
    return () => {
      window.removeEventListener('popstate', () => {});
    };
  }, []);

  if (!isAuthenticated()) {
    return <Navigate to="/" replace />;
  }
  
  return children || <Outlet />;
};

export const AdminRoute = ({ children }) => {
  useEffect(() => {
    window.addEventListener('popstate', () => {
      if (!isAuthenticated() || !hasRole("ADMIN")) {
        window.location.replace('/');
      }
    });
    
    return () => {
      window.removeEventListener('popstate', () => {});
    };
  }, []);
  
  if (!isAuthenticated() || !hasRole("ADMIN")) {
    return <Navigate to="/error" replace />;
  }
  
  return children || <Outlet />;
};

export const InstructorRoute = ({ children }) => {
  useEffect(() => {
    window.addEventListener('popstate', () => {
      if (!isAuthenticated() || !hasRole("INSTRUCTOR")) {
        window.location.replace('/');
      }
    });
    
    return () => {
      window.removeEventListener('popstate', () => {});
    };
  }, []);
  
  if (!isAuthenticated() || !hasRole("INSTRUCTOR")) {
    return <Navigate to="/error" replace />;
  }
  
  return children || <Outlet />;
};
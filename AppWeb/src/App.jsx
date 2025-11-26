import { Route, Routes, useNavigate } from 'react-router-dom';
import { useEffect } from 'react';
import PrincipalAdmin from './Interface_Admin/PrincipalAdmin.jsx';
import PrincipalInstructor from './Interface_Instructor/PrincipalInstructor.jsx';
import LandingPage from './LandingPage';
import ErrorPage from './error/ErrorPage.jsx';
import { AdminRoute, InstructorRoute } from './error/ProtectedRoute.jsx';

const App = () => {
  const navigate = useNavigate();

  useEffect(() => {
    window.history.pushState(null, null, window.location.pathname);
    
    const handlePopState = () => {
      try {
        const user = JSON.parse(localStorage.getItem('user'));
        const path = window.location.pathname;
        
        if (path === '/admin' && (!user || !user.roles?.some(role => role.name === "ADMIN"))) {
          navigate('/', { replace: true });
        } else if (path === '/instructor' && (!user || !user.roles?.some(role => role.name === "INSTRUCTOR"))) {
          navigate('/', { replace: true });
        }
      } catch (e) {
        if (window.location.pathname !== '/') {
          navigate('/', { replace: true });
        }
      }
    };

    window.addEventListener('popstate', handlePopState);
    
    return () => {
      window.removeEventListener('popstate', handlePopState);
    };
  }, [navigate]);

  return (
    <Routes>
      <Route path="/" element={<LandingPage />} />
      
      {/* Ruta protegida para admin */}
      <Route path="/admin" element={
        <AdminRoute>
          <PrincipalAdmin />
        </AdminRoute>
      } />
      
      {/* Ruta protegida para instructor */}
      <Route path="/instructor" element={
        <InstructorRoute>
          <PrincipalInstructor />
        </InstructorRoute>
      } />
      
      {/* Página de error */}
      <Route path="/error" element={<ErrorPage />} />
      
      {/* Ruta para cualquier otra dirección no definida */}
      <Route path="*" element={<ErrorPage />} />
    </Routes>
  );
};

export default App;
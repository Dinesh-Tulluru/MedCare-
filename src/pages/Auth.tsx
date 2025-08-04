import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import LoginForm from '@/components/auth/LoginForm';
import RegisterForm from '@/components/auth/RegisterForm';
import { initializeDemoData } from '@/lib/records';

export default function Auth() {
  const [isLogin, setIsLogin] = useState(true);
  const { isAuthenticated } = useAuth();
  const navigate = useNavigate();
  
  // Redirect if already authenticated
  useEffect(() => {
    if (isAuthenticated) {
      navigate('/dashboard');
    }
  }, [isAuthenticated, navigate]);
  
  // Initialize demo data for testing
  useEffect(() => {
    initializeDemoData();
  }, []);
  
  return (
    <div className="min-h-screen flex flex-col bg-gradient-to-br from-blue-50 to-indigo-50">
      <div className="flex-1 flex flex-col items-center justify-center p-6">
        <div className="w-full max-w-md mb-8 text-center">
          <h1 className="text-4xl font-bold text-blue-700 mb-2">MedCare+</h1>
          <p className="text-gray-600">Secure Patient Health Record Portal</p>
        </div>
        
        {isLogin ? (
          <LoginForm onToggleForm={() => setIsLogin(false)} />
        ) : (
          <RegisterForm onToggleForm={() => setIsLogin(true)} />
        )}
        
        <div className="mt-8 text-center text-sm text-gray-500">
          <p>Demo Accounts:</p>
          <p>Patient: patient@example.com / password</p>
          <p>Doctor: doctor@example.com / password</p>
        </div>
      </div>
      
      <footer className="py-4 text-center text-sm text-gray-500">
        <p>MedCare+ &copy; {new Date().getFullYear()} - Secure Health Records</p>
      </footer>
    </div>
  );
}
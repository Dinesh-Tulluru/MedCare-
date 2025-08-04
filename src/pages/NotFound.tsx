import { Button } from '@/components/ui/button';
import { useAuth } from '@/contexts/AuthContext';
import { useNavigate } from 'react-router-dom';

export default function NotFound() {
  const { isAuthenticated } = useAuth();
  const navigate = useNavigate();

  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-gray-50 p-6 text-center">
      <div className="max-w-md space-y-6">
        <h1 className="text-9xl font-bold text-blue-700">404</h1>
        <h2 className="text-2xl font-semibold text-gray-900">Page Not Found</h2>
        <p className="text-gray-600">
          We couldn't find the page you were looking for. The link you followed may be broken,
          or the page may have been removed.
        </p>
        <div className="pt-4">
          <Button onClick={() => navigate(isAuthenticated ? '/dashboard' : '/')}>
            Return to {isAuthenticated ? 'Dashboard' : 'Home'}
          </Button>
        </div>
      </div>
    </div>
  );
}
import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import Layout from '@/components/layout/Layout';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { useToast } from '@/components/ui/use-toast';
import { AlarmClock, Shield, User } from 'lucide-react';

export default function Profile() {
  const { user, isAuthenticated, logout } = useAuth();
  const navigate = useNavigate();
  const { toast } = useToast();
  
  // Redirect if not authenticated
  useEffect(() => {
    if (!isAuthenticated) {
      navigate('/');
    }
  }, [isAuthenticated, navigate]);
  
  const handleLogout = () => {
    logout();
    toast({
      title: 'Logged out',
      description: 'You have been successfully logged out',
    });
    navigate('/');
  };
  
  if (!user) {
    return null;
  }
  
  return (
    <Layout>
      <div className="max-w-4xl mx-auto px-4 py-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-8">Your Profile</h1>
        
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="md:col-span-1">
            <Card>
              <CardHeader className="text-center">
                <div className="w-24 h-24 rounded-full bg-blue-100 mx-auto mb-4 flex items-center justify-center">
                  <User className="h-12 w-12 text-blue-600" />
                </div>
                <CardTitle className="text-xl">{user.name}</CardTitle>
                <CardDescription className="flex items-center justify-center gap-1 mt-1">
                  <span className="capitalize">{user.role}</span>
                  {user.role === 'doctor' && <span>👨‍⚕️</span>}
                  {user.role === 'patient' && <span>🧑</span>}
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="text-center">
                    <p className="text-sm text-gray-500">Email</p>
                    <p className="font-medium">{user.email}</p>
                  </div>
                  
                  <div className="text-center">
                    <p className="text-sm text-gray-500">Member Since</p>
                    <p className="font-medium">
                      {new Date(user.createdAt).toLocaleDateString()}
                    </p>
                  </div>
                  
                  <Button 
                    variant="outline" 
                    className="w-full border-red-200 text-red-600 hover:bg-red-50"
                    onClick={handleLogout}
                  >
                    Log Out
                  </Button>
                </div>
              </CardContent>
            </Card>
          </div>
          
          <div className="md:col-span-2">
            <Card className="mb-6">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Shield className="h-5 w-5 text-green-600" />
                  Security Information
                </CardTitle>
                <CardDescription>
                  Your account security and privacy settings
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="p-4 bg-green-50 rounded-md">
                    <h3 className="font-medium text-green-800">Data Protection</h3>
                    <p className="text-sm text-green-700 mt-1">
                      MedCare+ ensures your health data is encrypted and stored securely.
                      In this demo, data is stored only in your browser.
                    </p>
                  </div>
                  
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="p-4 border rounded-md">
                      <h3 className="font-medium">Password</h3>
                      <p className="text-sm text-gray-500 mt-1">
                        Last changed: Never
                      </p>
                      <Button variant="ghost" className="mt-2" size="sm">
                        Change Password
                      </Button>
                    </div>
                    
                    <div className="p-4 border rounded-md">
                      <h3 className="font-medium">Two-Factor Authentication</h3>
                      <p className="text-sm text-gray-500 mt-1">
                        Status: Not Enabled
                      </p>
                      <Button variant="ghost" className="mt-2" size="sm">
                        Enable 2FA
                      </Button>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
            
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <AlarmClock className="h-5 w-5 text-blue-600" />
                  Account Activity
                </CardTitle>
                <CardDescription>
                  Recent login activity for your account
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  <div className="p-3 border-l-4 border-blue-400 bg-blue-50 rounded-r-md">
                    <p className="text-sm font-medium text-blue-900">Current Session</p>
                    <p className="text-xs text-blue-800">
                      Browser: {window.navigator.userAgent.split(' ')[0]}
                    </p>
                    <p className="text-xs text-blue-800">
                      Time: {new Date().toLocaleString()}
                    </p>
                  </div>
                  
                  <div className="text-center text-sm text-gray-500 py-2">
                    <p>Login history is not stored in this demo version.</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </Layout>
  );
}
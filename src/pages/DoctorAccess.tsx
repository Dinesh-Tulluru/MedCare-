import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import Layout from '@/components/layout/Layout';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { validateAccessToken } from '@/lib/auth';
import { getPatientRecords, HealthRecord } from '@/lib/records';
import { useToast } from '@/components/ui/use-toast';
import { Lock, Unlock, FileText, AlertCircle } from 'lucide-react';

export default function DoctorAccess() {
  const { user, isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const { toast } = useToast();
  
  const [accessToken, setAccessToken] = useState('');
  const [patientId, setPatientId] = useState<string | null>(null);
  const [patientRecords, setPatientRecords] = useState<HealthRecord[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [isValidating, setIsValidating] = useState(false);
  
  // Redirect if not authenticated or not a doctor
  useEffect(() => {
    if (!isAuthenticated) {
      navigate('/');
    } else if (user?.role !== 'doctor') {
      navigate('/dashboard');
    }
  }, [isAuthenticated, navigate, user]);
  
  const handleAccessRequest = () => {
    setError(null);
    setIsValidating(true);
    
    try {
      if (!accessToken.trim()) {
        throw new Error('Please enter an access token');
      }
      
      if (!user?.id) {
        throw new Error('Doctor ID not found');
      }
      
      // In a real implementation, this would make an API call to validate the token
      // For our localStorage implementation, we directly call validateAccessToken
      const isValid = validateAccessToken(accessToken, user.id);
      
      if (!isValid) {
        throw new Error('Invalid or expired token');
      }
      
      // For demo purposes, hardcode patient ID from token
      // In a real implementation, the token validation would return the patient ID
      const patientIdFromToken = '1'; // This would come from the validated token
      setPatientId(patientIdFromToken);
      
      // Get patient records
      const records = getPatientRecords(patientIdFromToken);
      setPatientRecords(records);
      
      toast({
        title: 'Access granted',
        description: 'You now have temporary access to this patient\'s records',
      });
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Failed to validate access token');
      setPatientId(null);
      setPatientRecords([]);
    } finally {
      setIsValidating(false);
    }
  };
  
  const handleViewRecord = (record: HealthRecord) => {
    // Navigate to record details or open in a modal
    // For now, just show a toast
    toast({
      title: 'Viewing Record',
      description: `${record.title} - ${record.recordType}`,
    });
  };
  
  return (
    <Layout>
      <div className="max-w-7xl mx-auto px-4 py-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900">Doctor Portal</h1>
          <p className="text-gray-500">Access patient records with authorization</p>
        </div>
        
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-1">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Lock className="h-5 w-5" />
                  Access Patient Records
                </CardTitle>
                <CardDescription>
                  Enter the one-time access token provided by your patient
                </CardDescription>
              </CardHeader>
              <CardContent>
                {error && (
                  <Alert variant="destructive" className="mb-4">
                    <AlertCircle className="h-4 w-4" />
                    <AlertDescription>{error}</AlertDescription>
                  </Alert>
                )}
                
                <div className="space-y-4">
                  <div className="space-y-2">
                    <label htmlFor="accessToken" className="text-sm font-medium">
                      Access Token
                    </label>
                    <Input
                      id="accessToken"
                      placeholder="Enter the patient's access token"
                      value={accessToken}
                      onChange={(e) => setAccessToken(e.target.value)}
                    />
                  </div>
                  
                  <Button 
                    onClick={handleAccessRequest}
                    disabled={isValidating || !accessToken.trim()}
                    className="w-full"
                  >
                    {isValidating ? 'Validating...' : 'Access Records'}
                  </Button>
                  
                  {/* Demo notice */}
                  <p className="text-xs text-gray-500 mt-2">
                    <strong>Demo:</strong> Use any token after generating one in the patient portal
                  </p>
                </div>
              </CardContent>
            </Card>
          </div>
          
          <div className="lg:col-span-2">
            {patientId ? (
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Unlock className="h-5 w-5 text-green-600" />
                    Patient Records (Temporary Access)
                  </CardTitle>
                  <CardDescription>
                    You have temporary access to this patient's records for the next 24 hours
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  {patientRecords.length > 0 ? (
                    <div className="space-y-4">
                      {patientRecords.map((record) => (
                        <div 
                          key={record.id} 
                          className="p-4 border rounded-md hover:bg-gray-50 cursor-pointer transition-colors"
                          onClick={() => handleViewRecord(record)}
                        >
                          <div className="flex items-center justify-between mb-2">
                            <div className="flex items-center gap-2">
                              <FileText className="h-4 w-4 text-blue-600" />
                              <h3 className="font-medium">{record.title}</h3>
                            </div>
                            <span className={`px-2 py-0.5 text-xs rounded-full ${
                              record.recordType === 'diagnosis' ? 'bg-blue-100 text-blue-800' :
                              record.recordType === 'prescription' ? 'bg-green-100 text-green-800' :
                              record.recordType === 'test' ? 'bg-amber-100 text-amber-800' :
                              'bg-gray-100 text-gray-800'
                            }`}>
                              {record.recordType.charAt(0).toUpperCase() + record.recordType.slice(1)}
                            </span>
                          </div>
                          <p className="text-sm text-gray-500">Date: {new Date(record.date).toLocaleDateString()}</p>
                          <p className="mt-2 text-sm text-gray-700 line-clamp-2">{record.description}</p>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="text-center py-8">
                      <FileText className="mx-auto h-12 w-12 text-gray-400" />
                      <h3 className="mt-2 text-lg font-medium text-gray-900">No records found</h3>
                      <p className="mt-1 text-gray-500">
                        This patient hasn't added any health records yet.
                      </p>
                    </div>
                  )}
                </CardContent>
              </Card>
            ) : (
              <div className="flex items-center justify-center h-full min-h-[300px]">
                <div className="text-center p-8">
                  <Lock className="mx-auto h-12 w-12 text-gray-400" />
                  <h3 className="mt-4 text-lg font-medium text-gray-900">No Access Yet</h3>
                  <p className="mt-2 text-gray-500 max-w-md">
                    Enter a valid access token provided by a patient to view their health records.
                  </p>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </Layout>
  );
}
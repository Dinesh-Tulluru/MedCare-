import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import Layout from '@/components/layout/Layout';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { getPatientRecords, searchRecords, HealthRecord } from '@/lib/records';
import { generateOneTimeToken, getAccessLogs } from '@/lib/auth';
import { Input } from '@/components/ui/input';
import { 
  Dialog, 
  DialogContent, 
  DialogDescription, 
  DialogFooter, 
  DialogHeader, 
  DialogTitle,
  DialogTrigger 
} from '@/components/ui/dialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Calendar } from '@/components/ui/calendar';
import { 
  Popover, 
  PopoverContent, 
  PopoverTrigger 
} from '@/components/ui/popover';
import { format } from 'date-fns';
import { CalendarIcon, Search, Plus, Share2, FileText, AlarmClock, Stethoscope, FilePlus, User, Calendar as CalendarIcon2 } from 'lucide-react';

export default function Dashboard() {
  const { user, isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const [records, setRecords] = useState<HealthRecord[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [recordType, setRecordType] = useState<string | undefined>(undefined);
  const [date, setDate] = useState<Date | undefined>(undefined);
  const [accessToken, setAccessToken] = useState<string | null>(null);
  const [doctorId, setDoctorId] = useState('');
  const [accessLogs, setAccessLogs] = useState<{ id: string; patientId: string; doctorId: string; timestamp: number; tokenId: string }[]>([]);
  
  // Redirect if not authenticated or not a patient
  useEffect(() => {
    if (!isAuthenticated) {
      navigate('/');
    } else if (user?.role !== 'patient') {
      navigate('/access');
    }
  }, [isAuthenticated, navigate, user]);
  
  // Load patient records
  useEffect(() => {
    if (user?.id) {
      const fetchedRecords = getPatientRecords(user.id);
      setRecords(fetchedRecords);
      
      // Get access logs for this patient
      const logs = getAccessLogs(user.id);
      setAccessLogs(logs);
    }
  }, [user]);
  
  // Handle search and filter
  const handleSearch = () => {
    if (!user?.id) return;
    
    const filters: {
      recordType?: 'diagnosis' | 'prescription' | 'test' | 'other';
      startDate?: string;
      endDate?: string;
      doctorName?: string;
    } = {};
    
    if (recordType) {
      filters.recordType = recordType;
    }
    
    if (date) {
      filters.startDate = format(date, 'yyyy-MM-dd');
    }
    
    const results = searchRecords(user.id, searchTerm, filters);
    setRecords(results);
  };
  
  // Clear filters
  const clearFilters = () => {
    setSearchTerm('');
    setRecordType(undefined);
    setDate(undefined);
    
    if (user?.id) {
      const fetchedRecords = getPatientRecords(user.id);
      setRecords(fetchedRecords);
    }
  };
  
  // Generate token for doctor access
  const generateToken = () => {
    if (user?.id && doctorId) {
      const token = generateOneTimeToken(user.id, doctorId);
      setAccessToken(token);
    }
  };
  
  return (
    <Layout>
      <div className="max-w-7xl mx-auto px-4 py-8">
        <div className="flex justify-between items-center mb-8">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Patient Dashboard</h1>
            <p className="text-gray-500">Manage your health records securely</p>
          </div>
          <div className="flex space-x-4">
            <Dialog>
              <DialogTrigger asChild>
                <Button className="flex items-center gap-2">
                  <Share2 className="h-4 w-4" />
                  Share with Doctor
                </Button>
              </DialogTrigger>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>Share Records with Doctor</DialogTitle>
                  <DialogDescription>
                    Create a one-time access token that will expire in 24 hours.
                    The doctor will need both this token and their account to access your records.
                  </DialogDescription>
                </DialogHeader>
                <div className="space-y-4 py-4">
                  <div className="space-y-2">
                    <label htmlFor="doctorId" className="text-sm font-medium">Doctor Email/ID</label>
                    <Input
                      id="doctorId"
                      placeholder="Enter doctor's email or ID"
                      value={doctorId}
                      onChange={(e) => setDoctorId(e.target.value)}
                    />
                  </div>
                  
                  {accessToken && (
                    <div className="bg-blue-50 p-4 rounded-md">
                      <p className="font-medium text-blue-800">Access Token Generated:</p>
                      <p className="font-mono text-sm border border-blue-200 bg-white p-2 rounded mt-1 break-all">
                        {accessToken}
                      </p>
                      <p className="text-xs mt-2 text-blue-600">
                        Share this token with your doctor. This token will expire in 24 hours or after one use.
                      </p>
                    </div>
                  )}
                </div>
                <DialogFooter>
                  {!accessToken ? (
                    <Button onClick={generateToken}>Generate Access Token</Button>
                  ) : (
                    <Button onClick={() => setAccessToken(null)} variant="outline">
                      Generate New Token
                    </Button>
                  )}
                </DialogFooter>
              </DialogContent>
            </Dialog>
            
            <Button onClick={() => navigate('/records/new')} className="flex items-center gap-2">
              <Plus className="h-4 w-4" />
              New Record
            </Button>
          </div>
        </div>
        
        <Tabs defaultValue="records">
          <TabsList className="mb-8">
            <TabsTrigger value="records" className="flex items-center gap-2">
              <FileText className="h-4 w-4" />
              Records
            </TabsTrigger>
            <TabsTrigger value="access" className="flex items-center gap-2">
              <AlarmClock className="h-4 w-4" />
              Access Logs
            </TabsTrigger>
          </TabsList>
          
          <TabsContent value="records">
            <div className="bg-white p-6 rounded-lg shadow-sm mb-6">
              <div className="flex flex-col md:flex-row gap-4 mb-6">
                <div className="flex-1">
                  <div className="relative">
                    <Search className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
                    <Input
                      placeholder="Search records..."
                      className="pl-10"
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                    />
                  </div>
                </div>
                
                <div className="w-full md:w-48">
                  <Select value={recordType} onValueChange={setRecordType}>
                    <SelectTrigger>
                      <SelectValue placeholder="Record Type" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="diagnosis">Diagnosis</SelectItem>
                      <SelectItem value="prescription">Prescription</SelectItem>
                      <SelectItem value="test">Test Results</SelectItem>
                      <SelectItem value="other">Other</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                
                <div className="w-full md:w-48">
                  <Popover>
                    <PopoverTrigger asChild>
                      <Button
                        variant="outline"
                        className="w-full justify-start text-left font-normal"
                      >
                        <CalendarIcon className="mr-2 h-4 w-4" />
                        {date ? format(date, 'PPP') : <span>Pick a date</span>}
                      </Button>
                    </PopoverTrigger>
                    <PopoverContent className="w-auto p-0">
                      <Calendar
                        mode="single"
                        selected={date}
                        onSelect={setDate}
                        initialFocus
                      />
                    </PopoverContent>
                  </Popover>
                </div>
                
                <div className="flex space-x-2">
                  <Button onClick={handleSearch}>Search</Button>
                  <Button variant="outline" onClick={clearFilters}>Clear</Button>
                </div>
              </div>
              
              {records.length > 0 ? (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {records.map((record) => (
                    <Card key={record.id} className="cursor-pointer hover:shadow-md transition-shadow">
                      <CardHeader className="pb-2">
                        <CardTitle className="text-lg">{record.title}</CardTitle>
                        <CardDescription className="flex items-center gap-1">
                          <CalendarIcon2 className="h-3 w-3" />
                          {new Date(record.date).toLocaleDateString()}
                        </CardDescription>
                      </CardHeader>
                      <CardContent>
                        <div className="flex items-center gap-2 mb-2 text-sm">
                          <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${
                            record.recordType === 'diagnosis' ? 'bg-blue-100 text-blue-800' :
                            record.recordType === 'prescription' ? 'bg-green-100 text-green-800' :
                            record.recordType === 'test' ? 'bg-amber-100 text-amber-800' :
                            'bg-gray-100 text-gray-800'
                          }`}>
                            {record.recordType.charAt(0).toUpperCase() + record.recordType.slice(1)}
                          </span>
                          {record.doctorName && (
                            <span className="flex items-center gap-1 text-gray-500">
                              <Stethoscope className="h-3 w-3" />
                              {record.doctorName}
                            </span>
                          )}
                        </div>
                        <p className="text-gray-700 text-sm line-clamp-2">{record.description}</p>
                      </CardContent>
                      <CardFooter>
                        <Button variant="outline" className="w-full" onClick={() => navigate(`/records/${record.id}`)}>
                          View Details
                        </Button>
                      </CardFooter>
                    </Card>
                  ))}
                </div>
              ) : (
                <div className="text-center py-12">
                  <FilePlus className="mx-auto h-12 w-12 text-gray-400" />
                  <h3 className="mt-2 text-lg font-medium text-gray-900">No records found</h3>
                  <p className="mt-1 text-gray-500">
                    Get started by creating a new health record or adjusting your search filters.
                  </p>
                  <div className="mt-6">
                    <Button onClick={() => navigate('/records/new')}>Add New Record</Button>
                  </div>
                </div>
              )}
            </div>
          </TabsContent>
          
          <TabsContent value="access">
            <div className="bg-white p-6 rounded-lg shadow-sm">
              <h2 className="text-xl font-medium mb-6">Access History</h2>
              
              {accessLogs.length > 0 ? (
                <div className="overflow-x-auto">
                  <table className="min-w-full divide-y divide-gray-200">
                    <thead className="bg-gray-50">
                      <tr>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                          Doctor
                        </th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                          Access Time
                        </th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                          Token ID
                        </th>
                      </tr>
                    </thead>
                    <tbody className="bg-white divide-y divide-gray-200">
                      {accessLogs.map((log) => (
                        <tr key={log.id}>
                          <td className="px-6 py-4 whitespace-nowrap">
                            <div className="flex items-center">
                              <div className="flex-shrink-0 h-8 w-8 bg-blue-100 rounded-full flex items-center justify-center">
                                <User className="h-4 w-4 text-blue-600" />
                              </div>
                              <div className="ml-4">
                                <div className="text-sm font-medium text-gray-900">
                                  Dr. {log.doctorId}
                                </div>
                              </div>
                            </div>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                            {new Date(log.timestamp).toLocaleString()}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 font-mono">
                            {log.tokenId.substring(0, 8)}...
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              ) : (
                <div className="text-center py-12">
                  <AlarmClock className="mx-auto h-12 w-12 text-gray-400" />
                  <h3 className="mt-2 text-lg font-medium text-gray-900">No access logs yet</h3>
                  <p className="mt-1 text-gray-500">
                    When a doctor accesses your records, the details will appear here.
                  </p>
                </div>
              )}
            </div>
          </TabsContent>
        </Tabs>
      </div>
    </Layout>
  );
}
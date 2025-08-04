import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import Layout from '@/components/layout/Layout';
import { Button } from '@/components/ui/button';
import { 
  Card, 
  CardContent, 
  CardDescription, 
  CardFooter, 
  CardHeader, 
  CardTitle 
} from '@/components/ui/card';
import { 
  AlertDialog, 
  AlertDialogAction, 
  AlertDialogCancel, 
  AlertDialogContent, 
  AlertDialogDescription, 
  AlertDialogFooter, 
  AlertDialogHeader, 
  AlertDialogTitle, 
  AlertDialogTrigger 
} from '@/components/ui/alert-dialog';
import { Badge } from '@/components/ui/badge';
import { getRecordById, deleteRecord, removeFileFromRecord, HealthRecord, FileAttachment } from '@/lib/records';
import { useToast } from '@/components/ui/use-toast';
import { 
  ArrowLeft, 
  Calendar, 
  Download, 
  FileText, 
  PencilLine, 
  Stethoscope, 
  Trash2, 
  File
} from 'lucide-react';

export default function RecordDetail() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { user } = useAuth();
  const { toast } = useToast();
  
  const [record, setRecord] = useState<HealthRecord | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);
  
  useEffect(() => {
    if (id) {
      const fetchedRecord = getRecordById(id);
      setRecord(fetchedRecord);
      
      if (!fetchedRecord) {
        toast({
          variant: 'destructive',
          title: 'Record not found',
          description: 'This health record does not exist or has been deleted',
        });
        navigate('/dashboard');
      }
    }
  }, [id, navigate, toast]);
  
  // Check if user has access to this record
  useEffect(() => {
    if (record && user) {
      const isPatientRecord = record.patientId === user.id;
      const isDoctorWithAccess = user.role === 'doctor'; // In a real app, check doctor access rights
      
      if (!isPatientRecord && !isDoctorWithAccess) {
        toast({
          variant: 'destructive',
          title: 'Access denied',
          description: 'You do not have permission to view this record',
        });
        navigate('/dashboard');
      }
    }
  }, [record, user, navigate, toast]);
  
  // Handle record deletion
  const handleDeleteRecord = async () => {
    if (!id) return;
    
    setIsDeleting(true);
    try {
      const success = deleteRecord(id);
      
      if (success) {
        toast({
          title: 'Record deleted',
          description: 'The health record has been deleted successfully',
        });
        navigate('/dashboard');
      } else {
        throw new Error('Failed to delete record');
      }
    } catch (error: unknown) {
      toast({
        variant: 'destructive',
        title: 'Deletion failed',
        description: error instanceof Error ? error.message : 'Failed to delete the record',
      });
    } finally {
      setIsDeleting(false);
    }
  };
  
  // Handle file deletion
  const handleDeleteFile = (fileId: string) => {
    if (!id) return;
    
    try {
      const success = removeFileFromRecord(id, fileId);
      
      if (success) {
        toast({
          title: 'File removed',
          description: 'The file has been removed from this record',
        });
        
        // Update the record in state
        setRecord(prev => {
          if (!prev) return null;
          return {
            ...prev,
            files: prev.files?.filter(file => file.id !== fileId) || []
          };
        });
      }
    } catch (error: unknown) {
      toast({
        variant: 'destructive',
        title: 'Error',
        description: error instanceof Error ? error.message : 'Failed to remove file',
      });
    }
  };
  
  // Handle file download
  const handleDownloadFile = (file: FileAttachment) => {
    try {
      // Create a temporary anchor element
      const link = document.createElement('a');
      link.href = file.data;
      link.download = file.name;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    } catch (error) {
      toast({
        variant: 'destructive',
        title: 'Download failed',
        description: 'Failed to download file',
      });
    }
  };
  
  // Get record type badge color
  const getBadgeColor = (type: string) => {
    switch (type) {
      case 'diagnosis':
        return 'bg-blue-100 text-blue-800 hover:bg-blue-100';
      case 'prescription':
        return 'bg-green-100 text-green-800 hover:bg-green-100';
      case 'test':
        return 'bg-amber-100 text-amber-800 hover:bg-amber-100';
      default:
        return 'bg-gray-100 text-gray-800 hover:bg-gray-100';
    }
  };
  
  if (!record) {
    return (
      <Layout>
        <div className="max-w-3xl mx-auto px-4 py-8">
          <div className="flex items-center mb-6">
            <Button variant="ghost" className="mr-4" onClick={() => navigate('/dashboard')}>
              <ArrowLeft className="h-4 w-4 mr-2" />
              Back
            </Button>
          </div>
          <div className="text-center py-12">
            <FileText className="mx-auto h-12 w-12 text-gray-400" />
            <h3 className="mt-2 text-lg font-medium text-gray-900">Record not found</h3>
            <p className="mt-1 text-gray-500">This health record may have been deleted or does not exist.</p>
          </div>
        </div>
      </Layout>
    );
  }
  
  return (
    <Layout>
      <div className="max-w-3xl mx-auto px-4 py-8">
        <div className="flex items-center mb-6">
          <Button variant="ghost" className="mr-4" onClick={() => navigate('/dashboard')}>
            <ArrowLeft className="h-4 w-4 mr-2" />
            Back
          </Button>
        </div>
        
        <Card>
          <CardHeader>
            <div className="flex justify-between items-start">
              <div>
                <CardTitle className="text-2xl">{record.title}</CardTitle>
                <CardDescription className="flex items-center gap-2 mt-1">
                  <Calendar className="h-4 w-4" />
                  {new Date(record.date).toLocaleDateString()}
                  
                  <Badge className={`ml-2 font-normal ${getBadgeColor(record.recordType)}`}>
                    {record.recordType.charAt(0).toUpperCase() + record.recordType.slice(1)}
                  </Badge>
                </CardDescription>
              </div>
              
              {user?.id === record.patientId && (
                <div className="flex space-x-2">
                  <Button
                    variant="outline"
                    size="sm"
                    className="flex items-center gap-1"
                    onClick={() => navigate(`/records/edit/${record.id}`)}
                  >
                    <PencilLine className="h-4 w-4" />
                    Edit
                  </Button>
                  
                  <AlertDialog>
                    <AlertDialogTrigger asChild>
                      <Button
                        variant="outline"
                        size="sm"
                        className="flex items-center gap-1 text-red-600 border-red-200 hover:bg-red-50"
                      >
                        <Trash2 className="h-4 w-4" />
                        Delete
                      </Button>
                    </AlertDialogTrigger>
                    <AlertDialogContent>
                      <AlertDialogHeader>
                        <AlertDialogTitle>Are you sure?</AlertDialogTitle>
                        <AlertDialogDescription>
                          This will permanently delete this health record and any attached files.
                          This action cannot be undone.
                        </AlertDialogDescription>
                      </AlertDialogHeader>
                      <AlertDialogFooter>
                        <AlertDialogCancel>Cancel</AlertDialogCancel>
                        <AlertDialogAction
                          onClick={handleDeleteRecord}
                          className="bg-red-600 text-white hover:bg-red-700"
                          disabled={isDeleting}
                        >
                          {isDeleting ? 'Deleting...' : 'Delete Record'}
                        </AlertDialogAction>
                      </AlertDialogFooter>
                    </AlertDialogContent>
                  </AlertDialog>
                </div>
              )}
            </div>
          </CardHeader>
          
          <CardContent className="space-y-6">
            {record.doctorName && (
              <div className="flex items-center text-gray-600">
                <Stethoscope className="h-4 w-4 mr-2" />
                <span>Attending Doctor: {record.doctorName}</span>
              </div>
            )}
            
            <div>
              <h3 className="text-lg font-medium mb-2">Description</h3>
              <div className="text-gray-700 whitespace-pre-line">
                {record.description}
              </div>
            </div>
            
            {record.files && record.files.length > 0 && (
              <div>
                <h3 className="text-lg font-medium mb-2">Attachments</h3>
                <div className="space-y-2">
                  {record.files.map(file => (
                    <div
                      key={file.id}
                      className="flex items-center justify-between p-3 bg-gray-50 rounded-md"
                    >
                      <div className="flex items-center">
                        <File className="h-4 w-4 mr-2 text-blue-600" />
                        <span className="text-sm font-medium">{file.name}</span>
                      </div>
                      <div className="flex space-x-2">
                        <Button
                          size="sm"
                          variant="ghost"
                          onClick={() => handleDownloadFile(file)}
                          className="h-8 px-2"
                        >
                          <Download className="h-4 w-4" />
                        </Button>
                        
                        {user?.id === record.patientId && (
                          <Button
                            size="sm"
                            variant="ghost"
                            onClick={() => handleDeleteFile(file.id)}
                            className="h-8 px-2 text-red-600 hover:text-red-700"
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
            
            <div className="text-sm text-gray-500">
              <div className="flex items-center gap-2">
                <span>Created: {new Date(record.createdAt).toLocaleString()}</span>
                {record.createdAt !== record.updatedAt && (
                  <span>· Last Updated: {new Date(record.updatedAt).toLocaleString()}</span>
                )}
              </div>
            </div>
          </CardContent>
          
          <CardFooter className="flex justify-between">
            <Button variant="ghost" onClick={() => navigate('/dashboard')}>
              <ArrowLeft className="h-4 w-4 mr-2" />
              Back to Dashboard
            </Button>
          </CardFooter>
        </Card>
      </div>
    </Layout>
  );
}
import { useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import Layout from '@/components/layout/Layout';
import { 
  createRecord, 
  getRecordById, 
  updateRecord, 
  addFileToRecord,
  HealthRecord 
} from '@/lib/records';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { useToast } from '@/components/ui/use-toast';
import { AlertCircle, ArrowLeft, Calendar as CalendarIcon, Upload } from 'lucide-react';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Calendar } from '@/components/ui/calendar';
import { format } from 'date-fns';
import { useEffect } from 'react';

export default function RecordForm() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const { toast } = useToast();
  const isEditMode = !!id;

  // Form state
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [date, setDate] = useState<Date | undefined>(new Date());
  const [recordType, setRecordType] = useState<string>('diagnosis');
  const [doctorName, setDoctorName] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [fileUpload, setFileUpload] = useState<File | null>(null);

  // Load record data if in edit mode
  useEffect(() => {
    if (isEditMode && id) {
      const record = getRecordById(id);
      if (record) {
        setTitle(record.title);
        setDescription(record.description);
        setDate(new Date(record.date));
        setRecordType(record.recordType);
        setDoctorName(record.doctorName || '');
      } else {
        toast({
          variant: 'destructive',
          title: 'Error',
          description: 'Record not found',
        });
        navigate('/dashboard');
      }
    }
  }, [id, isEditMode, navigate, toast]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!user) {
      toast({
        variant: 'destructive',
        title: 'Authentication required',
        description: 'You must be logged in to create records',
      });
      return;
    }
    
    setIsSubmitting(true);
    
    try {
      const recordData: Partial<HealthRecord> = {
        title,
        description,
        date: date ? format(date, 'yyyy-MM-dd') : format(new Date(), 'yyyy-MM-dd'),
        recordType: recordType as 'diagnosis' | 'prescription' | 'test' | 'other',
        doctorName: doctorName || undefined,
      };
      
      let savedRecord: HealthRecord;
      
      if (isEditMode && id) {
        // Update existing record
        savedRecord = updateRecord(id, recordData);
        toast({
          title: 'Record updated',
          description: 'Your health record has been updated successfully',
        });
      } else {
        // Create new record
        savedRecord = createRecord({
          ...recordData,
          patientId: user.id,
          files: [] // Initialize empty files array
        } as Omit<HealthRecord, 'id' | 'createdAt' | 'updatedAt'>);
        toast({
          title: 'Record created',
          description: 'Your new health record has been saved',
        });
      }
      
      // Handle file upload if any
      if (fileUpload) {
        const reader = new FileReader();
        reader.onloadend = () => {
          const base64data = reader.result as string;
          
          addFileToRecord(savedRecord.id, {
            name: fileUpload.name,
            type: fileUpload.type,
            data: base64data,
          });
          
          toast({
            title: 'File uploaded',
            description: 'Your file has been attached to the record',
          });
          
          navigate('/dashboard');
        };
        reader.readAsDataURL(fileUpload);
      } else {
        navigate('/dashboard');
      }
    } catch (error: unknown) {
      toast({
        variant: 'destructive',
        title: 'Error',
        description: error instanceof Error ? error.message : 'Failed to save record',
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      if (file.size > 5 * 1024 * 1024) { // 5MB max
        toast({
          variant: 'destructive',
          title: 'File too large',
          description: 'Please select a file smaller than 5MB',
        });
        return;
      }
      setFileUpload(file);
    }
  };

  return (
    <Layout>
      <div className="max-w-3xl mx-auto px-4 py-8">
        <div className="flex items-center mb-6">
          <Button 
            variant="ghost" 
            className="mr-4" 
            onClick={() => navigate('/dashboard')}
          >
            <ArrowLeft className="h-4 w-4 mr-2" />
            Back
          </Button>
          <div>
            <h1 className="text-3xl font-bold text-gray-900">
              {isEditMode ? 'Edit Health Record' : 'New Health Record'}
            </h1>
            <p className="text-gray-500">
              {isEditMode 
                ? 'Update the details of your existing health record'
                : 'Add a new record to your health history'}
            </p>
          </div>
        </div>

        <Card>
          <form onSubmit={handleSubmit}>
            <CardHeader>
              <CardTitle>Record Information</CardTitle>
              <CardDescription>
                Fill in the details of your health record
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="space-y-2">
                <Label htmlFor="title">Record Title</Label>
                <Input
                  id="title"
                  placeholder="E.g., Annual Check-up, Blood Test Results"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  required
                  disabled={isSubmitting}
                />
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Date</Label>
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
                
                <div className="space-y-2">
                  <Label>Record Type</Label>
                  <Select 
                    value={recordType} 
                    onValueChange={setRecordType}
                    disabled={isSubmitting}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Select record type" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="diagnosis">Diagnosis</SelectItem>
                      <SelectItem value="prescription">Prescription</SelectItem>
                      <SelectItem value="test">Test Results</SelectItem>
                      <SelectItem value="other">Other</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
              
              <div className="space-y-2">
                <Label htmlFor="doctorName">Doctor Name (Optional)</Label>
                <Input
                  id="doctorName"
                  placeholder="Dr. Jane Smith"
                  value={doctorName}
                  onChange={(e) => setDoctorName(e.target.value)}
                  disabled={isSubmitting}
                />
              </div>
              
              <div className="space-y-2">
                <Label htmlFor="description">Description</Label>
                <Textarea
                  id="description"
                  placeholder="Provide details about this health record..."
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  rows={5}
                  required
                  disabled={isSubmitting}
                />
              </div>
              
              <div className="space-y-2">
                <Label htmlFor="file">Attachment (Optional)</Label>
                <div className="flex items-center space-x-2">
                  <Input
                    id="file"
                    type="file"
                    onChange={handleFileChange}
                    disabled={isSubmitting}
                    className="flex-1"
                  />
                  {fileUpload && (
                    <div className="text-sm text-blue-600 flex items-center">
                      <Upload className="h-4 w-4 mr-1" />
                      {fileUpload.name.length > 15
                        ? fileUpload.name.substring(0, 12) + '...'
                        : fileUpload.name}
                    </div>
                  )}
                </div>
                <p className="text-xs text-gray-500">
                  Max file size: 5MB. For demo purposes, files are stored in browser memory.
                </p>
              </div>
            </CardContent>
            <CardFooter className="flex justify-between">
              <Button 
                type="button" 
                variant="outline"
                onClick={() => navigate('/dashboard')}
                disabled={isSubmitting}
              >
                Cancel
              </Button>
              <Button 
                type="submit"
                disabled={isSubmitting}
              >
                {isSubmitting 
                  ? 'Saving...' 
                  : isEditMode ? 'Update Record' : 'Save Record'}
              </Button>
            </CardFooter>
          </form>
        </Card>
      </div>
    </Layout>
  );
}
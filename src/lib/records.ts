import { v4 as uuidv4 } from 'uuid';
import { User } from './auth';

export interface HealthRecord {
  id: string;
  patientId: string;
  title: string;
  description: string;
  date: string;
  recordType: 'diagnosis' | 'prescription' | 'test' | 'other';
  doctorName?: string;
  doctorId?: string;
  files?: FileAttachment[];
  createdAt: string;
  updatedAt: string;
}

export interface FileAttachment {
  id: string;
  name: string;
  type: string;
  data: string; // Base64 encoded file data
  uploadedAt: string;
}

// Get all health records for a patient
export const getPatientRecords = (patientId: string): HealthRecord[] => {
  try {
    const records = JSON.parse(localStorage.getItem('medcare-records') || '[]');
    return records.filter((record: HealthRecord) => record.patientId === patientId);
  } catch (error) {
    console.error('Failed to get patient records', error);
    return [];
  }
};

// Get a specific health record by ID
export const getRecordById = (recordId: string): HealthRecord | null => {
  try {
    const records = JSON.parse(localStorage.getItem('medcare-records') || '[]');
    return records.find((record: HealthRecord) => record.id === recordId) || null;
  } catch (error) {
    console.error('Failed to get record', error);
    return null;
  }
};

// Create a new health record
export const createRecord = (record: Omit<HealthRecord, 'id' | 'createdAt' | 'updatedAt'>): HealthRecord => {
  try {
    const now = new Date().toISOString();
    const newRecord: HealthRecord = {
      ...record,
      id: uuidv4(),
      createdAt: now,
      updatedAt: now,
      files: record.files || [],
    };
    
    const records = JSON.parse(localStorage.getItem('medcare-records') || '[]');
    records.push(newRecord);
    localStorage.setItem('medcare-records', JSON.stringify(records));
    
    return newRecord;
  } catch (error) {
    console.error('Failed to create record', error);
    throw error;
  }
};

// Update an existing health record
export const updateRecord = (
  recordId: string, 
  updates: Partial<Omit<HealthRecord, 'id' | 'createdAt' | 'updatedAt' | 'patientId'>>
): HealthRecord => {
  try {
    const records = JSON.parse(localStorage.getItem('medcare-records') || '[]');
    const recordIndex = records.findIndex((record: HealthRecord) => record.id === recordId);
    
    if (recordIndex === -1) {
      throw new Error('Record not found');
    }
    
    const updatedRecord = {
      ...records[recordIndex],
      ...updates,
      updatedAt: new Date().toISOString(),
    };
    
    records[recordIndex] = updatedRecord;
    localStorage.setItem('medcare-records', JSON.stringify(records));
    
    return updatedRecord;
  } catch (error) {
    console.error('Failed to update record', error);
    throw error;
  }
};

// Delete a health record
export const deleteRecord = (recordId: string): boolean => {
  try {
    const records = JSON.parse(localStorage.getItem('medcare-records') || '[]');
    const updatedRecords = records.filter((record: HealthRecord) => record.id !== recordId);
    
    localStorage.setItem('medcare-records', JSON.stringify(updatedRecords));
    
    return true;
  } catch (error) {
    console.error('Failed to delete record', error);
    throw error;
  }
};

// Add a file attachment to a record
export const addFileToRecord = (recordId: string, file: Omit<FileAttachment, 'id' | 'uploadedAt'>): FileAttachment => {
  try {
    const records = JSON.parse(localStorage.getItem('medcare-records') || '[]');
    const recordIndex = records.findIndex((record: HealthRecord) => record.id === recordId);
    
    if (recordIndex === -1) {
      throw new Error('Record not found');
    }
    
    const newFile: FileAttachment = {
      ...file,
      id: uuidv4(),
      uploadedAt: new Date().toISOString(),
    };
    
    if (!records[recordIndex].files) {
      records[recordIndex].files = [];
    }
    
    records[recordIndex].files.push(newFile);
    records[recordIndex].updatedAt = new Date().toISOString();
    localStorage.setItem('medcare-records', JSON.stringify(records));
    
    return newFile;
  } catch (error) {
    console.error('Failed to add file to record', error);
    throw error;
  }
};

// Remove a file attachment from a record
export const removeFileFromRecord = (recordId: string, fileId: string): boolean => {
  try {
    const records = JSON.parse(localStorage.getItem('medcare-records') || '[]');
    const recordIndex = records.findIndex((record: HealthRecord) => record.id === recordId);
    
    if (recordIndex === -1) {
      throw new Error('Record not found');
    }
    
    if (!records[recordIndex].files) {
      return false;
    }
    
    records[recordIndex].files = records[recordIndex].files!.filter(
      (file: FileAttachment) => file.id !== fileId
    );
    records[recordIndex].updatedAt = new Date().toISOString();
    localStorage.setItem('medcare-records', JSON.stringify(records));
    
    return true;
  } catch (error) {
    console.error('Failed to remove file from record', error);
    throw error;
  }
};

// Search records with filters
export const searchRecords = (
  patientId: string,
  query: string = '',
  filters: {
    recordType?: 'diagnosis' | 'prescription' | 'test' | 'other';
    startDate?: string;
    endDate?: string;
    doctorName?: string;
  } = {}
): HealthRecord[] => {
  try {
    let records = getPatientRecords(patientId);
    
    // Apply filters
    if (filters.recordType) {
      records = records.filter(record => record.recordType === filters.recordType);
    }
    
    if (filters.startDate) {
      records = records.filter(record => new Date(record.date) >= new Date(filters.startDate!));
    }
    
    if (filters.endDate) {
      records = records.filter(record => new Date(record.date) <= new Date(filters.endDate!));
    }
    
    if (filters.doctorName) {
      records = records.filter(record => 
        record.doctorName?.toLowerCase().includes(filters.doctorName.toLowerCase())
      );
    }
    
    // Apply search query
    if (query) {
      const lowerQuery = query.toLowerCase();
      records = records.filter(record =>
        record.title.toLowerCase().includes(lowerQuery) ||
        record.description.toLowerCase().includes(lowerQuery) ||
        record.doctorName?.toLowerCase().includes(lowerQuery)
      );
    }
    
    // Sort by date, newest first
    records.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
    
    return records;
  } catch (error) {
    console.error('Search failed', error);
    return [];
  }
};

// Get doctors that have accessed a patient's records
export const getDoctorsWithAccess = (patientId: string): string[] => {
  try {
    const logs = JSON.parse(localStorage.getItem('medcare-access-logs') || '[]');
    const doctorIds = [...new Set(logs
      .filter((log: { patientId: string }) => log.patientId === patientId)
      .map((log: { doctorId: string }) => log.doctorId)
    )];
    
    return doctorIds;
  } catch {
    return [];
  }
};

// Get doctor information by ID
export const getDoctorById = (doctorId: string): User | null => {
  try {
    const users = JSON.parse(localStorage.getItem('medcare-users') || '[]');
    return users.find((user: User) => user.id === doctorId && user.role === 'doctor') || null;
  } catch {
    return null;
  }
};

// Initialize demo data for testing
export const initializeDemoData = () => {
  // Check if demo data already exists
  if (localStorage.getItem('medcare-demo-initialized')) {
    return;
  }
  
  // Create demo users
  const users = [
    {
      id: '1',
      email: 'patient@example.com',
      password: 'password',
      name: 'John Doe',
      role: 'patient',
      createdAt: new Date().toISOString()
    },
    {
      id: '2',
      email: 'doctor@example.com',
      password: 'password',
      name: 'Dr. Jane Smith',
      role: 'doctor',
      createdAt: new Date().toISOString()
    }
  ];
  
  // Create demo health records
  const twoMonthsAgo = new Date();
  twoMonthsAgo.setMonth(twoMonthsAgo.getMonth() - 2);
  
  const oneMonthAgo = new Date();
  oneMonthAgo.setMonth(oneMonthAgo.getMonth() - 1);
  
  const lastWeek = new Date();
  lastWeek.setDate(lastWeek.getDate() - 7);
  
  const records = [
    {
      id: '1',
      patientId: '1',
      title: 'Initial Diagnosis',
      description: 'Patient presents with symptoms of seasonal allergies. Recommended over-the-counter antihistamines.',
      date: twoMonthsAgo.toISOString().split('T')[0],
      recordType: 'diagnosis',
      doctorName: 'Dr. Jane Smith',
      doctorId: '2',
      files: [],
      createdAt: twoMonthsAgo.toISOString(),
      updatedAt: twoMonthsAgo.toISOString()
    },
    {
      id: '2',
      patientId: '1',
      title: 'Allergy Test Results',
      description: 'Positive for pollen and dust mites. Negative for pet dander and mold.',
      date: oneMonthAgo.toISOString().split('T')[0],
      recordType: 'test',
      doctorName: 'Dr. Jane Smith',
      doctorId: '2',
      files: [],
      createdAt: oneMonthAgo.toISOString(),
      updatedAt: oneMonthAgo.toISOString()
    },
    {
      id: '3',
      patientId: '1',
      title: 'Prescription Renewal',
      description: 'Renewed prescription for Clarityn 10mg, once daily for 30 days.',
      date: lastWeek.toISOString().split('T')[0],
      recordType: 'prescription',
      doctorName: 'Dr. Jane Smith',
      doctorId: '2',
      files: [],
      createdAt: lastWeek.toISOString(),
      updatedAt: lastWeek.toISOString()
    }
  ];
  
  // Save demo data to localStorage
  localStorage.setItem('medcare-users', JSON.stringify(users));
  localStorage.setItem('medcare-records', JSON.stringify(records));
  localStorage.setItem('medcare-demo-initialized', 'true');
};
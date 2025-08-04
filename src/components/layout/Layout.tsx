import { ReactNode } from 'react';
import Navbar from './Navbar';

interface LayoutProps {
  children: ReactNode;
}

export default function Layout({ children }: LayoutProps) {
  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
      <Navbar />
      <main className="flex-1 pt-20">
        {children}
      </main>
      <footer className="py-6 bg-white border-t">
        <div className="max-w-7xl mx-auto px-6">
          <div className="text-center text-sm text-gray-500">
            <p>MedCare+ &copy; {new Date().getFullYear()} - Secure Patient Health Record Portal</p>
            <p className="mt-1">HIPAA compliant. All patient data is securely stored and encrypted.</p>
          </div>
        </div>
      </footer>
    </div>
  );
}
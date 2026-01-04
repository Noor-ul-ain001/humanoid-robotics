/**
 * Root theme component wrapper for Docusaurus.
 * This wraps the entire application and provides global chat interface.
 */
import React from 'react';
import { AuthProvider } from '../context/AuthContext';
import ChatInterface from '../components/ChatInterface';

export default function Root({ children }: { children: React.ReactNode }) {
  return (
    <AuthProvider>
      {children}
      <ChatInterface />
    </AuthProvider>
  );
}

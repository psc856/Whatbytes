import React, { useState, useContext } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { ThemeProvider } from './contexts/ThemeContext';
import { AuthProvider, AuthContext } from './contexts/AuthContext';
import Navigation from './components/Navigation';
import Hero from './components/Hero';
import Features from './components/Features';
import Dashboard from './components/Dashboard';
import AuthModal from './components/AuthModal';
import './App.css';

function AppContent() {
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const [authMode, setAuthMode] = useState('login'); // 'login' or 'signup'
  const { isAuthenticated } = useContext(AuthContext);

  const openAuthModal = (mode) => {
    setAuthMode(mode);
    setIsAuthModalOpen(true);
  };

  return (
    <Router>
      <div className="min-h-screen bg-white dark:bg-gray-900 transition-colors duration-300">
        {!isAuthenticated && <Navigation onAuthClick={openAuthModal} />}
        
        <Routes>
          <Route path="/" element={
            isAuthenticated ? (
              <Navigate to="/dashboard" replace />
            ) : (
              <main>
                <Hero onAuthClick={openAuthModal} />
                <Features />
                {/* Footer - only show when not authenticated */}
                <footer className="bg-gray-900 dark:bg-black text-white py-12">
                  <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="grid md:grid-cols-4 gap-8">
                      <div>
                        <div className="flex items-center mb-4">
                          <div className="w-8 h-8 bg-gradient-to-r from-blue-500 to-purple-600 rounded-lg flex items-center justify-center">
                            <span className="text-white font-bold">H+</span>
                          </div>
                          <span className="ml-2 text-xl font-bold">HealthCare Pro</span>
                        </div>
                        <p className="text-gray-400 mb-4">
                          Revolutionizing healthcare with modern technology and compassionate care.
                        </p>
                      </div>
                      
                      <div>
                        <h3 className="text-lg font-semibold mb-4">Product</h3>
                        <ul className="space-y-2">
                          <li><a href="#" className="text-gray-400 hover:text-white transition-colors">Features</a></li>
                          <li><a href="#" className="text-gray-400 hover:text-white transition-colors">Security</a></li>
                          <li><a href="#" className="text-gray-400 hover:text-white transition-colors">Integrations</a></li>
                        </ul>
                      </div>
                      
                      <div>
                        <h3 className="text-lg font-semibold mb-4">Support</h3>
                        <ul className="space-y-2">
                          <li><a href="#" className="text-gray-400 hover:text-white transition-colors">Help Center</a></li>
                          <li><a href="#" className="text-gray-400 hover:text-white transition-colors">Contact Us</a></li>
                          <li><a href="#" className="text-gray-400 hover:text-white transition-colors">API Docs</a></li>
                        </ul>
                      </div>
                      
                      <div>
                        <h3 className="text-lg font-semibold mb-4">Company</h3>
                        <ul className="space-y-2">
                          <li><a href="#" className="text-gray-400 hover:text-white transition-colors">About</a></li>
                          <li><a href="#" className="text-gray-400 hover:text-white transition-colors">Privacy</a></li>
                          <li><a href="#" className="text-gray-400 hover:text-white transition-colors">Terms</a></li>
                        </ul>
                      </div>
                    </div>
                    
                    <div className="border-t border-gray-800 mt-12 pt-8 text-center">
                      <p className="text-gray-400">
                        © 2025 HealthCare Pro. All rights reserved. Built with ❤️ for better health outcomes.
                      </p>
                    </div>
                  </div>
                </footer>
              </main>
            )
          } />
          <Route 
            path="/dashboard" 
            element={
              isAuthenticated ? (
                <Dashboard />
              ) : (
                <Navigate to="/" replace />
              )
            } 
          />
        </Routes>

        <AuthModal
          isOpen={isAuthModalOpen}
          onClose={() => setIsAuthModalOpen(false)}
          mode={authMode}
          setAuthMode={setAuthMode}
        />
      </div>
    </Router>
  );
}

function App() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <AppContent />
      </AuthProvider>
    </ThemeProvider>
  );
}

export default App;

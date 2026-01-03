import React, { useState, useEffect } from 'react';
import { User, UserRole, Category, Difficulty, QuizQuestion, QuizConfig, QuizAttempt } from './types';
import { storageService } from './services/storageService';
import { generateQuizQuestions } from './services/geminiService';
import { Auth } from './components/Auth';
import { Layout } from './components/Layout';
import { Dashboard } from './components/Dashboard';
import { QuizEngine } from './components/QuizEngine';
import { Profile } from './components/Profile';
import { About } from './components/About';
import { CATEGORIES, DIFFICULTIES } from './constants';
import { Loader2, Book, AlertTriangle, ArrowLeft } from 'lucide-react';

const App: React.FC = () => {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [currentView, setCurrentView] = useState('dashboard');
  const [isDarkMode, setIsDarkMode] = useState(false);
  
  // Quiz State
  const [isGenerating, setIsGenerating] = useState(false);
  const [activeQuizQuestions, setActiveQuizQuestions] = useState<QuizQuestion[] | null>(null);
  const [activeQuizConfig, setActiveQuizConfig] = useState<QuizConfig | null>(null);
  const [quizError, setQuizError] = useState<string | null>(null);
  const [lastAttempt, setLastAttempt] = useState<QuizAttempt | null>(null);

  // Initialize Auth & Theme
  useEffect(() => {
    const currentUser = storageService.getCurrentUser();
    if (currentUser) {
      setUser(currentUser);
    }
    
    // Theme initialization
    const savedTheme = localStorage.getItem('theme');
    const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
    if (savedTheme === 'dark' || (!savedTheme && prefersDark)) {
      setIsDarkMode(true);
      document.documentElement.classList.add('dark');
    }

    setIsLoading(false);
  }, []);

  const toggleTheme = () => {
    const newMode = !isDarkMode;
    setIsDarkMode(newMode);
    if (newMode) {
      document.documentElement.classList.add('dark');
      localStorage.setItem('theme', 'dark');
    } else {
      document.documentElement.classList.remove('dark');
      localStorage.setItem('theme', 'light');
    }
  };

  const handleLogin = (u: User) => {
    setUser(u);
    storageService.setCurrentUser(u);
  };

  const handleLogout = () => {
    setUser(null);
    storageService.setCurrentUser(null);
    setActiveQuizQuestions(null);
    setLastAttempt(null);
    setCurrentView('dashboard');
  };

  const handleUpdateUser = (updatedUser: User) => {
    storageService.updateUser(updatedUser);
    setUser(updatedUser);
  };

  const handleStartQuiz = async (category: Category, difficulty: Difficulty) => {
    setIsGenerating(true);
    setQuizError(null);
    const config: QuizConfig = { category, difficulty, questionCount: 5 }; // default 5 for demo speed
    setActiveQuizConfig(config);

    try {
      const questions = await generateQuizQuestions(config);
      if (questions && questions.length > 0) {
        setActiveQuizQuestions(questions);
        setCurrentView('quiz');
      } else {
        throw new Error("Received empty question set.");
      }
    } catch (err: any) {
      console.error(err);
      setQuizError(err.message || "Failed to generate quiz. Please check your connection and try again.");
    } finally {
      setIsGenerating(false);
    }
  };

  const handleQuizComplete = (attempt: QuizAttempt) => {
    if (!user) return;
    storageService.saveAttempt(user.id, attempt);
    setLastAttempt(attempt);
    setActiveQuizQuestions(null);
    setCurrentView('result');
  };

  // Views
  if (isLoading) {
    return <div className="h-screen w-full flex items-center justify-center bg-slate-50 dark:bg-slate-900"><Loader2 className="w-8 h-8 text-emerald-600 animate-spin" /></div>;
  }

  if (!user) {
    return <Auth onLogin={handleLogin} />;
  }

  // Render Logic based on currentView
  const renderContent = () => {
    if (currentView === 'profile') {
      return <Profile user={user} onUpdateUser={handleUpdateUser} />;
    }

    if (currentView === 'about') {
      return <About />;
    }

    if (currentView === 'quiz' && activeQuizQuestions && activeQuizConfig) {
      return (
        <QuizEngine 
          questions={activeQuizQuestions} 
          config={activeQuizConfig}
          onComplete={handleQuizComplete}
          onExit={() => setCurrentView('learn')}
        />
      );
    }

    if (currentView === 'result' && lastAttempt) {
      return (
        <div className="max-w-md mx-auto mt-10 text-center animate-fade-in">
          <div className="bg-white dark:bg-slate-800 p-8 rounded-2xl shadow-lg border border-slate-100 dark:border-slate-700">
            <div className={`w-20 h-20 rounded-full mx-auto flex items-center justify-center mb-6 ${
              lastAttempt.score >= 80 ? 'bg-emerald-100 text-emerald-600 dark:bg-emerald-900/50 dark:text-emerald-400' :
              lastAttempt.score >= 60 ? 'bg-yellow-100 text-yellow-600 dark:bg-yellow-900/50 dark:text-yellow-400' : 'bg-red-100 text-red-600 dark:bg-red-900/50 dark:text-red-400'
            }`}>
              <span className="text-2xl font-bold">{lastAttempt.score}%</span>
            </div>
            
            <h2 className="text-2xl font-bold text-slate-800 dark:text-white mb-2">Quiz Completed!</h2>
            <p className="text-slate-500 dark:text-slate-400 mb-6">You have completed the {lastAttempt.category} quiz on {lastAttempt.difficulty} level.</p>
            
            <div className="grid grid-cols-2 gap-4 mb-8">
              <div className="bg-slate-50 dark:bg-slate-700 p-3 rounded-lg">
                <span className="text-xs text-slate-400 dark:text-slate-400 uppercase font-bold">Accuracy</span>
                <p className="font-semibold text-slate-700 dark:text-slate-200">{lastAttempt.accuracy}%</p>
              </div>
              <div className="bg-slate-50 dark:bg-slate-700 p-3 rounded-lg">
                <span className="text-xs text-slate-400 dark:text-slate-400 uppercase font-bold">Questions</span>
                <p className="font-semibold text-slate-700 dark:text-slate-200">{lastAttempt.totalQuestions}</p>
              </div>
            </div>

            <div className="flex gap-3">
              <button 
                onClick={() => setCurrentView('learn')}
                className="flex-1 px-4 py-2 border border-slate-300 dark:border-slate-600 text-slate-700 dark:text-slate-300 rounded-lg hover:bg-slate-50 dark:hover:bg-slate-700 font-medium"
              >
                Back to Topics
              </button>
              <button 
                onClick={() => setCurrentView('dashboard')}
                className="flex-1 px-4 py-2 bg-emerald-600 text-white rounded-lg hover:bg-emerald-700 font-medium"
              >
                View Dashboard
              </button>
            </div>
          </div>
        </div>
      );
    }

    if (currentView === 'learn') {
      return (
        <div className="space-y-8 animate-fade-in">
          <div className="text-center md:text-left">
            <h2 className="text-2xl font-bold text-slate-800 dark:text-white">Learning Center</h2>
            <p className="text-slate-500 dark:text-slate-400 mt-1">Select a topic to generate an AI-powered assessment.</p>
          </div>

          {quizError && (
            <div className="bg-red-50 dark:bg-red-900/30 border border-red-200 dark:border-red-800 text-red-700 dark:text-red-300 p-4 rounded-lg flex items-center">
              <AlertTriangle className="w-5 h-5 mr-2" />
              {quizError}
            </div>
          )}

          {isGenerating && (
             <div className="fixed inset-0 bg-white/80 dark:bg-slate-900/80 backdrop-blur-sm z-50 flex flex-col items-center justify-center">
               <Loader2 className="w-12 h-12 text-emerald-600 animate-spin mb-4" />
               <h3 className="text-xl font-semibold text-slate-800 dark:text-white">Consulting the Archives...</h3>
               <p className="text-slate-500 dark:text-slate-400 mt-2">Generating authentic questions using Gemini AI</p>
             </div>
          )}

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {CATEGORIES.map((cat) => (
              <div key={cat.id} className="bg-white dark:bg-slate-800 rounded-xl shadow-sm border border-slate-200 dark:border-slate-700 p-6 hover:shadow-md transition-shadow">
                <div className="w-12 h-12 bg-emerald-100 dark:bg-emerald-900/50 rounded-lg flex items-center justify-center mb-4 text-emerald-700 dark:text-emerald-400">
                  <Book className="w-6 h-6" /> 
                </div>
                <h3 className="text-lg font-bold text-slate-800 dark:text-white mb-1">{cat.label}</h3>
                <p className="text-sm text-slate-500 dark:text-slate-400 mb-6 min-h-[40px]">{cat.description}</p>
                
                <div className="space-y-2">
                  <p className="text-xs font-semibold text-slate-400 uppercase">Select Difficulty</p>
                  <div className="flex gap-2">
                    {DIFFICULTIES.map((diff) => (
                      <button
                        key={diff.id}
                        onClick={() => handleStartQuiz(cat.id, diff.id)}
                        className={`flex-1 py-1.5 text-xs font-medium rounded border transition-colors ${
                          diff.id === Difficulty.BEGINNER ? 'border-green-200 bg-green-50 text-green-700 hover:bg-green-100 dark:bg-green-900/30 dark:border-green-800 dark:text-green-400 dark:hover:bg-green-900/50' :
                          diff.id === Difficulty.INTERMEDIATE ? 'border-yellow-200 bg-yellow-50 text-yellow-700 hover:bg-yellow-100 dark:bg-yellow-900/30 dark:border-yellow-800 dark:text-yellow-400 dark:hover:bg-yellow-900/50' :
                          'border-red-200 bg-red-50 text-red-700 hover:bg-red-100 dark:bg-red-900/30 dark:border-red-800 dark:text-red-400 dark:hover:bg-red-900/50'
                        }`}
                      >
                        {diff.label}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      );
    }
    
    if (currentView === 'admin') {
        return (
            <div className="text-center py-20 bg-white dark:bg-slate-800 rounded-xl border border-dashed border-slate-300 dark:border-slate-700">
                <h3 className="text-lg font-medium text-slate-900 dark:text-white">Admin Panel</h3>
                <p className="text-slate-500 dark:text-slate-400 mt-2">Administrative features coming soon.</p>
            </div>
        );
    }

    // Default: Dashboard
    return <Dashboard user={user} />;
  };

  return (
    <Layout 
      user={user} 
      onLogout={handleLogout} 
      currentView={currentView} 
      onNavigate={setCurrentView}
      isDarkMode={isDarkMode}
      onToggleTheme={toggleTheme}
    >
      {renderContent()}
    </Layout>
  );
};

export default App;
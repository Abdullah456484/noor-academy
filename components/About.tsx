import React from 'react';
import { APP_NAME } from '../constants';
import { BookOpen, Shield, Users, Globe } from 'lucide-react';

export const About: React.FC = () => {
  const features = [
    { icon: BookOpen, title: 'Authentic Sources', desc: 'Content derived strictly from the Quran and Sahih Hadith.' },
    { icon: Shield, title: 'AI Safety', desc: 'Advanced prompt engineering ensures respectful and neutral generation.' },
    { icon: Users, title: 'For Everyone', desc: 'Designed for students, beginners, and anyone seeking knowledge.' },
    { icon: Globe, title: 'Modern Learning', desc: 'Interactive quizzes and progress tracking for the digital age.' }
  ];

  return (
    <div className="max-w-4xl mx-auto space-y-8 animate-fade-in">
      <div className="bg-white dark:bg-slate-800 rounded-2xl p-8 md:p-12 shadow-sm border border-slate-200 dark:border-slate-700 text-center">
        <div className="w-16 h-16 bg-emerald-100 dark:bg-emerald-900/50 rounded-full flex items-center justify-center mx-auto mb-6">
          <BookOpen className="w-8 h-8 text-emerald-600 dark:text-emerald-400" />
        </div>
        <h1 className="text-3xl md:text-4xl font-serif font-bold text-slate-800 dark:text-white mb-4">
          About {APP_NAME}
        </h1>
        <p className="text-lg text-slate-600 dark:text-slate-300 max-w-2xl mx-auto leading-relaxed">
          Noor Academy is a next-generation Islamic educational platform that bridges the gap between traditional knowledge and modern technology. Our mission is to make learning authentic Islamic knowledge accessible, engaging, and structured.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {features.map((item, idx) => (
          <div key={idx} className="bg-white dark:bg-slate-800 p-6 rounded-xl border border-slate-200 dark:border-slate-700 shadow-sm flex items-start">
            <div className="p-3 bg-slate-50 dark:bg-slate-700 rounded-lg mr-4">
              <item.icon className="w-6 h-6 text-emerald-600 dark:text-emerald-400" />
            </div>
            <div>
              <h3 className="font-bold text-slate-800 dark:text-white mb-2">{item.title}</h3>
              <p className="text-slate-500 dark:text-slate-400 text-sm leading-relaxed">{item.desc}</p>
            </div>
          </div>
        ))}
      </div>

      <div className="bg-emerald-600 dark:bg-emerald-700 rounded-2xl p-8 text-center text-white">
        <h3 className="text-xl font-bold mb-2">Academic Project</h3>
        <p className="opacity-90 max-w-2xl mx-auto">
          This platform was developed as a Final Year Project for BS Computer Science, demonstrating the integration of Generative AI with educational frameworks.
        </p>
      </div>
    </div>
  );
};
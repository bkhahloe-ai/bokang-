import React from 'react';
import { useUser } from '../contexts/UserContext';

const LandingPage: React.FC = () => {
  const { subscribe } = useUser();

  return (
    <div className="bg-slate-50">
      {/* Hero Section */}
      <div className="relative bg-brand-900 text-white overflow-hidden">
        <div className="absolute inset-0 opacity-10">
             <svg className="h-full w-full" viewBox="0 0 100 100" preserveAspectRatio="none">
               <path d="M0 100 C 20 0 50 0 100 100 Z" fill="white" />
             </svg>
        </div>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-24 lg:py-32 relative z-10">
          <div className="text-center max-w-3xl mx-auto">
            <h1 className="text-4xl md:text-6xl font-extrabold tracking-tight mb-6 leading-tight">
              Master Your Grades. <br/>
              <span className="text-brand-accent">Excel Your Future.</span>
            </h1>
            <p className="text-xl text-slate-300 mb-8">
              The all-in-one premium learning platform for Grade 10, 11, and 12. 
              Lessons, videos, quizzes, and AI-powered exam prep.
            </p>
            <button 
              onClick={subscribe}
              className="bg-brand-gold text-brand-900 px-8 py-4 rounded-full text-lg font-bold hover:bg-yellow-400 transition-transform transform hover:scale-105 shadow-xl"
            >
              Start Learning Now
            </button>
          </div>
        </div>
      </div>

      {/* Features */}
      <div className="py-20 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-16">
          <h2 className="text-3xl font-bold text-brand-900 mb-4">Everything you need to achieve distinctions</h2>
          <div className="w-20 h-1 bg-brand-accent mx-auto rounded"></div>
        </div>

        <div className="grid md:grid-cols-3 gap-8">
          {[
            { title: 'Comprehensive Content', icon: 'fa-book', desc: 'Detailed lessons covering the entire CAPS curriculum for 6 major subjects.' },
            { title: 'AI Personal Tutor', icon: 'fa-robot', desc: 'Stuck on a question? Our AI tutor explains difficult concepts instantly.' },
            { title: 'Exam Preparation', icon: 'fa-file-pen', desc: 'Access past papers and generate exam-style questions to practice.' },
          ].map((feature, idx) => (
            <div key={idx} className="bg-white p-8 rounded-2xl shadow-lg border border-slate-100 hover:shadow-xl transition-shadow">
              <div className="h-14 w-14 bg-blue-50 text-brand-900 rounded-xl flex items-center justify-center text-2xl mb-6">
                <i className={`fa-solid ${feature.icon}`}></i>
              </div>
              <h3 className="text-xl font-bold text-slate-900 mb-3">{feature.title}</h3>
              <p className="text-slate-600 leading-relaxed">{feature.desc}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Pricing */}
      <div id="pricing" className="bg-slate-900 py-24 text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-lg mx-auto bg-gradient-to-b from-slate-800 to-slate-900 rounded-3xl overflow-hidden shadow-2xl border border-slate-700">
            <div className="p-8 text-center border-b border-slate-700">
              <h3 className="text-2xl font-bold text-white mb-2">Premium Access</h3>
              <div className="flex items-baseline justify-center my-6">
                <span className="text-5xl font-extrabold text-white">R50</span>
                <span className="text-slate-400 ml-2 text-xl">/month</span>
              </div>
              <p className="text-slate-300">Cancel anytime. Unlimited access.</p>
            </div>
            <div className="p-8 bg-slate-800/50">
              <ul className="space-y-4 mb-8">
                {[
                  'Access to all 6 Subjects',
                  'Grade 10, 11, & 12 Content',
                  'Unlimited AI Tutor Chat',
                  'Video Lessons & Quizzes',
                  'Past Exam Papers'
                ].map((item, i) => (
                  <li key={i} className="flex items-center text-slate-300">
                    <i className="fa-solid fa-check text-brand-accent mr-3"></i>
                    {item}
                  </li>
                ))}
              </ul>
              <button 
                onClick={subscribe}
                className="w-full bg-brand-accent text-white font-bold py-4 rounded-xl hover:bg-sky-400 transition-colors shadow-lg"
              >
                Subscribe Now
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default LandingPage;
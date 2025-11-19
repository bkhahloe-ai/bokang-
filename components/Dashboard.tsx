import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useUser } from '../contexts/UserContext';
import { SUBJECTS } from '../constants';
import { Grade } from '../types';

const Dashboard: React.FC = () => {
  const { selectedGrade, setGrade } = useUser();
  const navigate = useNavigate();

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <div className="flex flex-col md:flex-row md:items-center justify-between mb-10 gap-4">
        <div>
          <h1 className="text-3xl font-bold text-slate-900">My Dashboard</h1>
          <p className="text-slate-500 mt-1">Select your grade and a subject to start learning.</p>
        </div>
        
        {/* Grade Selector */}
        <div className="bg-white p-1 rounded-lg shadow-sm border border-slate-200 inline-flex">
          {Object.values(Grade).map((grade) => (
            <button
              key={grade}
              onClick={() => setGrade(grade)}
              className={`px-4 py-2 rounded-md text-sm font-medium transition-all ${
                selectedGrade === grade
                  ? 'bg-brand-900 text-white shadow-sm'
                  : 'text-slate-600 hover:bg-slate-50'
              }`}
            >
              {grade}
            </button>
          ))}
        </div>
      </div>

      {/* Subjects Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {SUBJECTS.map((subject) => (
          <div 
            key={subject.id}
            onClick={() => navigate(`/subject/${subject.id}`)}
            className="group bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden cursor-pointer hover:shadow-xl hover:-translate-y-1 transition-all duration-300"
          >
            <div className={`h-32 ${subject.color} p-6 flex items-center justify-between relative overflow-hidden`}>
               <div className="absolute right-0 top-0 opacity-10 transform translate-x-4 -translate-y-4">
                  <i className={`fa-solid ${subject.icon} text-9xl text-white`}></i>
               </div>
               <div className="relative z-10">
                  <div className="bg-white/20 backdrop-blur-sm w-12 h-12 rounded-lg flex items-center justify-center mb-2 text-white text-xl border border-white/10">
                    <i className={`fa-solid ${subject.icon}`}></i>
                  </div>
                  <h2 className="text-white font-bold text-xl">{subject.name}</h2>
               </div>
            </div>
            <div className="p-6">
              <p className="text-slate-600 text-sm mb-4 line-clamp-2">{subject.description}</p>
              <div className="flex items-center justify-between text-sm font-medium text-brand-accent group-hover:underline">
                <span>Continue Learning</span>
                <i className="fa-solid fa-arrow-right"></i>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Progress Section (Mock) */}
      <div className="mt-12 bg-white rounded-2xl shadow-sm border border-slate-200 p-8">
        <h3 className="text-lg font-bold text-slate-900 mb-4">Weekly Progress</h3>
        <div className="flex items-center gap-4">
            <div className="flex-1">
                <div className="flex justify-between mb-1 text-sm font-medium text-slate-700">
                    <span>Course Completion</span>
                    <span>35%</span>
                </div>
                <div className="w-full bg-slate-100 rounded-full h-2.5">
                    <div className="bg-brand-accent h-2.5 rounded-full" style={{ width: '35%' }}></div>
                </div>
            </div>
            <div className="hidden md:block px-6 border-l border-slate-100">
                <div className="text-2xl font-bold text-slate-900">12</div>
                <div className="text-xs text-slate-500 uppercase tracking-wider">Lessons</div>
            </div>
            <div className="hidden md:block px-6 border-l border-slate-100">
                <div className="text-2xl font-bold text-slate-900">85%</div>
                <div className="text-xs text-slate-500 uppercase tracking-wider">Avg Score</div>
            </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { SUBJECTS, MOCK_LESSONS } from '../constants';
import { useUser } from '../contexts/UserContext';
import { generateQuiz, generateExamQuestion } from '../services/geminiService';
import { QuizQuestion, QuestionType } from '../types';

// Helper to display text with line breaks
const FormattedText = ({ text }: { text: string }) => (
  <div className="whitespace-pre-wrap leading-relaxed text-slate-700 font-sans">
    {text}
  </div>
);

// --- Individual Renderers defined before usage to avoid hoisting issues ---

const MCQRenderer: React.FC<{
    question: any, 
    answer: number, 
    onChange: (val: number) => void, 
    submitted: boolean 
}> = ({ question, answer, onChange, submitted }) => {
    return (
        <div className="space-y-3 max-w-2xl">
            {question.options?.map((opt: string, idx: number) => {
                let btnClass = "w-full text-left p-4 rounded-lg border transition-all flex items-center ";
                if (submitted) {
                    if (idx === question.correctIndex) btnClass += "bg-green-50 border-green-500 text-green-800 ring-1 ring-green-500";
                    else if (answer === idx && idx !== question.correctIndex) btnClass += "bg-red-50 border-red-300 text-red-800";
                    else btnClass += "bg-white border-slate-200 opacity-50";
                } else {
                    btnClass += answer === idx 
                        ? "bg-sky-50 border-sky-500 text-sky-700 ring-1 ring-sky-500" 
                        : "bg-white border-slate-200 hover:bg-slate-50 hover:border-slate-300";
                }

                return (
                    <button key={idx} onClick={() => onChange(idx)} className={btnClass}>
                        <div className={`w-6 h-6 rounded-full border flex items-center justify-center mr-3 ${
                            answer === idx || (submitted && idx === question.correctIndex) ? 'border-current' : 'border-slate-300'
                        }`}>
                            {(answer === idx || (submitted && idx === question.correctIndex)) && <div className="w-3 h-3 rounded-full bg-current"></div>}
                        </div>
                        {opt}
                    </button>
                );
            })}
        </div>
    );
};

const FillBlankRenderer: React.FC<{
    question: any, 
    answer: string, 
    onChange: (val: string) => void, 
    submitted: boolean 
}> = ({ question, answer, onChange, submitted }) => {
    const isCorrect = submitted && answer?.trim().toLowerCase() === question.correctAnswer?.toLowerCase();
    
    return (
        <div className="max-w-xl">
            <div className="flex items-center gap-4">
                <input 
                    type="text" 
                    value={answer || ''}
                    onChange={(e) => onChange(e.target.value)}
                    disabled={submitted}
                    placeholder="Type your answer here..."
                    className={`flex-1 p-3 border rounded-lg outline-none transition-all ${
                        submitted 
                            ? isCorrect 
                                ? 'bg-green-50 border-green-500 text-green-900' 
                                : 'bg-red-50 border-red-300 text-red-900'
                            : 'bg-white border-slate-300 focus:border-brand-accent focus:ring-2 focus:ring-brand-accent/20'
                    }`}
                />
                {submitted && (
                    isCorrect 
                        ? <i className="fa-solid fa-check text-green-500 text-xl"></i>
                        : <i className="fa-solid fa-xmark text-red-500 text-xl"></i>
                )}
            </div>
            {submitted && !isCorrect && (
                <p className="mt-2 text-sm text-green-700 font-medium">Correct Answer: {question.correctAnswer}</p>
            )}
        </div>
    );
};

const MatchingRenderer: React.FC<{
    question: any, 
    answer: Record<string, string>, 
    shuffledRight: string[],
    onChange: (val: Record<string, string>) => void, 
    submitted: boolean 
}> = ({ question, answer, shuffledRight, onChange, submitted }) => {
    const [selectedLeft, setSelectedLeft] = useState<string | null>(null);

    const handleLeftClick = (left: string) => {
        if (submitted) return;
        if (selectedLeft === left) setSelectedLeft(null);
        else setSelectedLeft(left);
    };

    const handleRightClick = (right: string) => {
        if (submitted) return;
        if (selectedLeft) {
            const newAns = { ...answer };
            newAns[selectedLeft] = right;
            onChange(newAns);
            setSelectedLeft(null);
        }
    };

    return (
        <div className="grid grid-cols-2 gap-8 max-w-4xl">
            <div className="space-y-3">
                <h4 className="text-sm font-bold text-slate-400 uppercase mb-2">Items</h4>
                {question.pairs?.map((p: any) => {
                    const isMatched = !!(answer && answer[p.left]);
                    const isSelected = selectedLeft === p.left;
                    let className = "w-full text-left p-3 rounded-lg border text-sm transition-all ";
                    
                    if (submitted) {
                        className += (answer && answer[p.left]) === p.right ? "bg-green-50 border-green-500" : "bg-red-50 border-red-300";
                    } else {
                        className += isSelected ? "bg-brand-900 text-white border-brand-900" : isMatched ? "bg-indigo-50 border-indigo-300 text-indigo-900" : "bg-white border-slate-200 hover:border-brand-accent";
                    }

                    return (
                        <button key={p.left} onClick={() => handleLeftClick(p.left)} className={className}>
                            {p.left}
                            {isMatched && !submitted && <i className="fa-solid fa-link ml-2 opacity-50 text-xs"></i>}
                        </button>
                    );
                })}
            </div>
            <div className="space-y-3">
                <h4 className="text-sm font-bold text-slate-400 uppercase mb-2">Matches</h4>
                {shuffledRight?.map((r: string) => {
                    const linkedLeft = answer ? Object.keys(answer).find(key => answer[key] === r) : null;
                    let className = "w-full text-left p-3 rounded-lg border text-sm transition-all ";

                    if (submitted) {
                         className += "bg-slate-50 border-slate-200 opacity-70";
                    } else {
                        className += linkedLeft ? "bg-indigo-50 border-indigo-300 text-indigo-900" : "bg-white border-slate-200 hover:border-brand-accent";
                    }

                    return (
                        <button key={r} onClick={() => handleRightClick(r)} className={className}>
                           {linkedLeft && !submitted && <span className="mr-2 text-xs bg-indigo-200 text-indigo-800 px-1.5 py-0.5 rounded">{linkedLeft.substring(0,3)}..</span>}
                           {r}
                        </button>
                    );
                })}
            </div>
        </div>
    );
};

const SequencingRenderer: React.FC<{
    question: any, 
    answer: string[], 
    onChange: (val: string[]) => void, 
    submitted: boolean 
}> = ({ question, answer, onChange, submitted }) => {
    
    const move = (index: number, direction: 'up' | 'down') => {
        if (submitted) return;
        const newOrder = [...answer];
        if (direction === 'up' && index > 0) {
            [newOrder[index], newOrder[index - 1]] = [newOrder[index - 1], newOrder[index]];
        } else if (direction === 'down' && index < newOrder.length - 1) {
            [newOrder[index], newOrder[index + 1]] = [newOrder[index + 1], newOrder[index]];
        }
        onChange(newOrder);
    };

    const isCorrectOrder = submitted && JSON.stringify(answer) === JSON.stringify(question.correctOrder);

    return (
        <div className="max-w-xl space-y-2">
            {answer?.map((item, idx) => (
                <div key={item} className={`flex items-center p-3 bg-white border rounded-lg shadow-sm transition-all ${
                    submitted 
                        ? isCorrectOrder 
                            ? 'border-green-500 bg-green-50' 
                            : question.correctOrder[idx] === item 
                                ? 'border-green-200 bg-green-50/50' 
                                : 'border-red-300 bg-red-50' 
                        : 'border-slate-200'
                }`}>
                    <div className="flex flex-col mr-3 space-y-1">
                        <button 
                            onClick={() => move(idx, 'up')} 
                            disabled={idx === 0 || submitted}
                            className="text-slate-400 hover:text-brand-accent disabled:opacity-20"
                        >
                            <i className="fa-solid fa-chevron-up text-xs"></i>
                        </button>
                        <button 
                            onClick={() => move(idx, 'down')} 
                            disabled={idx === answer.length - 1 || submitted}
                            className="text-slate-400 hover:text-brand-accent disabled:opacity-20"
                        >
                            <i className="fa-solid fa-chevron-down text-xs"></i>
                        </button>
                    </div>
                    <span className="flex-1 font-medium text-slate-700">{item}</span>
                    {submitted && (
                         question.correctOrder[idx] === item 
                         ? <i className="fa-solid fa-check text-green-500"></i>
                         : <span className="text-xs text-red-500 font-mono">Expected: {question.correctOrder[idx]}</span>
                    )}
                </div>
            ))}
        </div>
    );
};

// --- Main Quiz Runner ---

const QuizRunner: React.FC<{ questions: QuizQuestion[]; onReset: () => void }> = ({ questions, onReset }) => {
    // Store generic answers: number (MCQ), string (Blank), Record (Matching), string[] (Sequencing)
    const [answers, setAnswers] = useState<any[]>([]);
    const [submitted, setSubmitted] = useState(false);
    
    // Store shuffled state for matching right column and sequencing options
    const [viewState, setViewState] = useState<any[]>([]);

    useEffect(() => {
        // Initialize answer state
        const initialAnswers = questions.map(q => {
            if (q.type === 'sequencing') return [...q.correctOrder].sort(() => Math.random() - 0.5);
            if (q.type === 'matching') return {};
            if (q.type === 'fill-in-blank') return '';
            return -1;
        });
        setAnswers(initialAnswers);

        // Initialize view state (shuffled options for rendering)
        const initialViewState = questions.map(q => {
            if (q.type === 'matching') {
                return [...q.pairs.map(p => p.right)].sort(() => Math.random() - 0.5);
            }
            return null;
        });
        setViewState(initialViewState);
        setSubmitted(false);
    }, [questions]);

    const handleAnswerChange = (index: number, value: any) => {
        if (submitted) return;
        const newAns = [...answers];
        newAns[index] = value;
        setAnswers(newAns);
    };

    const calculateScore = () => {
        setSubmitted(true);
    };

    // Wait for initialization
    if (answers.length !== questions.length) {
        return <div className="p-8 text-center"><i className="fa-solid fa-circle-notch fa-spin text-2xl text-brand-accent"></i></div>;
    }

    // Score Calculation Logic
    let score = 0;
    if (submitted) {
        questions.forEach((q, idx) => {
            const ans = answers[idx];
            if (q.type === 'multiple-choice') {
                if (ans === q.correctIndex) score++;
            } else if (q.type === 'fill-in-blank') {
                if (ans?.toString().trim().toLowerCase() === q.correctAnswer?.toLowerCase()) score++;
            } else if (q.type === 'sequencing') {
                if (JSON.stringify(ans) === JSON.stringify(q.correctOrder)) score++;
            } else if (q.type === 'matching') {
                const userPairs = ans as Record<string, string>;
                const correctCount = q.pairs.filter(p => userPairs[p.left] === p.right).length;
                if (correctCount === q.pairs.length && correctCount > 0) score++;
            }
        });
    }

    return (
        <div>
            {questions.map((q, idx) => (
                <div key={idx} className="mb-10 pb-8 border-b border-slate-100 last:border-0">
                    <div className="flex items-center gap-3 mb-4">
                        <span className="bg-brand-900 text-white h-6 w-6 rounded-full flex items-center justify-center text-xs font-bold">{idx + 1}</span>
                        <span className="text-xs font-semibold text-brand-accent uppercase tracking-wider">{q.type.replace('-', ' ')}</span>
                    </div>
                    <p className="font-semibold text-lg text-slate-900 mb-6">{q.question}</p>
                    
                    <div className="pl-2 md:pl-9">
                        {q.type === 'multiple-choice' && (
                            <MCQRenderer 
                                question={q} 
                                answer={answers[idx]} 
                                onChange={(val) => handleAnswerChange(idx, val)} 
                                submitted={submitted} 
                            />
                        )}
                        {q.type === 'fill-in-blank' && (
                            <FillBlankRenderer 
                                question={q} 
                                answer={answers[idx]} 
                                onChange={(val) => handleAnswerChange(idx, val)} 
                                submitted={submitted} 
                            />
                        )}
                        {q.type === 'matching' && viewState[idx] && (
                            <MatchingRenderer 
                                question={q} 
                                answer={answers[idx]} 
                                shuffledRight={viewState[idx]}
                                onChange={(val) => handleAnswerChange(idx, val)} 
                                submitted={submitted} 
                            />
                        )}
                        {q.type === 'sequencing' && (
                            <SequencingRenderer 
                                question={q} 
                                answer={answers[idx]} 
                                onChange={(val) => handleAnswerChange(idx, val)} 
                                submitted={submitted} 
                            />
                        )}
                    </div>

                    {submitted && (
                        <div className="mt-6 ml-0 md:ml-9 bg-slate-50 p-4 rounded-lg border-l-4 border-brand-accent text-sm">
                            <p className="font-bold text-brand-900 mb-1">Explanation:</p>
                            <p className="text-slate-600">{q.explanation}</p>
                        </div>
                    )}
                </div>
            ))}

            <div className="mt-8 flex flex-col md:flex-row items-center justify-between gap-4 bg-slate-50 p-6 rounded-xl">
                {submitted ? (
                    <>
                        <div>
                            <span className="text-2xl font-bold text-slate-900">Score: {score} / {questions.length}</span>
                            <p className="text-slate-500 text-sm">Great effort! Review the explanations above.</p>
                        </div>
                        <button onClick={onReset} className="bg-brand-900 text-white px-8 py-3 rounded-lg font-medium hover:bg-brand-800 transition-colors shadow-sm">
                            Try Another Quiz
                        </button>
                    </>
                ) : (
                    <>
                        <p className="text-slate-500 italic">Make sure to answer all questions before submitting.</p>
                        <button 
                            onClick={calculateScore} 
                            className="bg-brand-accent text-white px-10 py-3 rounded-lg font-bold hover:bg-sky-400 shadow-lg hover:shadow-xl transition-all transform hover:-translate-y-0.5"
                        >
                            Submit Answers
                        </button>
                    </>
                )}
            </div>
        </div>
    );
};

const SubjectDetail: React.FC = () => {
  const { subjectId } = useParams();
  const { selectedGrade } = useUser();
  const navigate = useNavigate();
  
  const [activeTab, setActiveTab] = useState<'lessons' | 'videos' | 'quiz' | 'exams'>('lessons');
  const [currentQuiz, setCurrentQuiz] = useState<QuizQuestion[]>([]);
  const [quizLoading, setQuizLoading] = useState(false);
  const [examQuestion, setExamQuestion] = useState<string | null>(null);
  const [examLoading, setExamLoading] = useState(false);

  const subject = SUBJECTS.find(s => s.id === subjectId);

  if (!subject) {
    return <div className="p-10 text-center">Subject not found</div>;
  }

  // --- Handlers ---
  const handleStartQuiz = async () => {
    setQuizLoading(true);
    const questions = await generateQuiz(subject.name, selectedGrade, "General Revision");
    setCurrentQuiz(questions);
    setQuizLoading(false);
  };

  const handleGenerateExam = async () => {
    setExamLoading(true);
    const question = await generateExamQuestion(subject.name, selectedGrade);
    setExamQuestion(question);
    setExamLoading(false);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Header */}
      <div className={`rounded-2xl p-8 text-white shadow-lg mb-8 ${subject.color} relative overflow-hidden`}>
        <button onClick={() => navigate('/dashboard')} className="absolute top-6 left-6 text-white/80 hover:text-white flex items-center gap-2 transition-colors z-20">
             <i className="fa-solid fa-arrow-left"></i> Back
        </button>
        <div className="relative z-10 mt-8">
            <h1 className="text-4xl font-bold mb-2">{subject.name}</h1>
            <p className="text-white/80 text-lg font-medium">{selectedGrade}</p>
        </div>
        <i className={`fa-solid ${subject.icon} absolute -right-6 -bottom-6 text-9xl opacity-20`}></i>
      </div>

      {/* Tabs */}
      <div className="flex border-b border-slate-200 mb-8 overflow-x-auto">
        {(['lessons', 'videos', 'quiz', 'exams'] as const).map((tab) => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab)}
            className={`px-6 py-3 text-sm font-medium capitalize whitespace-nowrap transition-colors ${
              activeTab === tab
                ? `text-${subject.color.replace('bg-', '')} border-b-2 border-${subject.color.replace('bg-', '')}`
                : 'text-slate-500 hover:text-slate-700'
            }`}
          >
            {tab}
          </button>
        ))}
      </div>

      {/* Content Area */}
      <div className="min-h-[400px]">
        {activeTab === 'lessons' && (
            <div className="grid gap-4">
                {MOCK_LESSONS.map((lesson) => (
                    <div key={lesson.id} className="bg-white p-6 rounded-xl shadow-sm border border-slate-100 flex items-center justify-between hover:shadow-md transition-shadow cursor-pointer">
                        <div className="flex items-center gap-4">
                            <div className="h-10 w-10 rounded-full bg-slate-100 text-slate-500 flex items-center justify-center">
                                <i className="fa-solid fa-book-open"></i>
                            </div>
                            <div>
                                <h3 className="font-semibold text-slate-900">{lesson.title}</h3>
                                <p className="text-sm text-slate-500">Module {lesson.id} • Text based lesson</p>
                            </div>
                        </div>
                        <span className="text-sm font-medium text-slate-400">{lesson.duration}</span>
                    </div>
                ))}
            </div>
        )}

        {activeTab === 'videos' && (
           <div className="grid md:grid-cols-2 gap-6">
                {MOCK_LESSONS.map((lesson) => (
                    <div key={lesson.id} className="bg-white rounded-xl shadow-sm border border-slate-100 overflow-hidden">
                        <div className="aspect-video bg-slate-900 relative group cursor-pointer">
                            <img src={`https://picsum.photos/600/400?random=${lesson.id}`} alt="Video thumbnail" className="w-full h-full object-cover opacity-80 group-hover:opacity-60 transition-opacity" />
                            <div className="absolute inset-0 flex items-center justify-center">
                                <div className="h-14 w-14 bg-white/20 backdrop-blur-sm rounded-full flex items-center justify-center text-white pl-1 border border-white/30 group-hover:scale-110 transition-transform">
                                    <i className="fa-solid fa-play text-2xl"></i>
                                </div>
                            </div>
                        </div>
                        <div className="p-4">
                            <h3 className="font-bold text-slate-900 mb-1">{lesson.title}</h3>
                            <p className="text-sm text-slate-500">Video Lecture • {lesson.duration}</p>
                        </div>
                    </div>
                ))}
           </div>
        )}

        {activeTab === 'quiz' && (
          <div className="bg-white p-8 rounded-xl shadow-sm border border-slate-200">
            {!currentQuiz.length ? (
              <div className="text-center py-10">
                <div className="h-20 w-20 bg-indigo-50 text-indigo-600 rounded-full flex items-center justify-center text-3xl mx-auto mb-6">
                    <i className="fa-solid fa-brain"></i>
                </div>
                <h3 className="text-xl font-bold text-slate-900 mb-2">Test Your Knowledge</h3>
                <p className="text-slate-500 mb-6 max-w-md mx-auto">
                  Generate an interactive quiz powered by Gemini AI. Supports Multiple Choice, Fill-in-the-blanks, Matching, and Sequencing.
                </p>
                <button
                  onClick={handleStartQuiz}
                  disabled={quizLoading}
                  className="bg-brand-900 text-white px-6 py-3 rounded-lg font-medium hover:bg-brand-800 disabled:opacity-50 transition-colors"
                >
                  {quizLoading ? <><i className="fa-solid fa-circle-notch fa-spin mr-2"></i> Generating Quiz...</> : 'Start New Quiz'}
                </button>
              </div>
            ) : (
              <QuizRunner questions={currentQuiz} onReset={() => setCurrentQuiz([])} />
            )}
          </div>
        )}

        {activeTab === 'exams' && (
          <div className="bg-white p-8 rounded-xl shadow-sm border border-slate-200">
             <div className="flex justify-between items-center mb-6">
                <h3 className="text-xl font-bold text-slate-900">Exam Preparation</h3>
                <button
                  onClick={handleGenerateExam}
                  disabled={examLoading}
                  className="text-sm bg-slate-100 hover:bg-slate-200 text-brand-900 px-4 py-2 rounded-md font-medium transition-colors"
                >
                   {examLoading ? <><i className="fa-solid fa-circle-notch fa-spin mr-2"></i> Generating...</> : 'Generate New Question'}
                </button>
             </div>
             
             {!examQuestion && !examLoading && (
                 <div className="text-center py-12 border-2 border-dashed border-slate-200 rounded-lg">
                    <p className="text-slate-500">Click 'Generate New Question' to practice with AI-created past paper questions.</p>
                 </div>
             )}

             {examQuestion && (
                 <div className="prose max-w-none bg-slate-50 p-6 rounded-lg border border-slate-200">
                     <FormattedText text={examQuestion} />
                 </div>
             )}
          </div>
        )}
      </div>
    </div>
  );
};

export default SubjectDetail;
import React, { useState } from 'react';
import { Screen, InterviewMode, Question } from './types';
import InterviewSession from './components/InterviewSession';
import ReviewDashboard from './components/ReviewDashboard';
import MaterialLibrary from './components/MaterialLibrary';
import { Mic, BookOpen, User, Settings, Shield, Zap, Clock, ArrowRight } from 'lucide-react';

const DEFAULT_QUESTION_TEXT = '近年来，部分年轻人选择成为“全职儿女”，寄居父母生活并付出劳动换取经济支持。对于这一现象，你怎么看？';

const App: React.FC = () => {
  const [screen, setScreen] = useState<Screen>('home');
  const [mode, setMode] = useState<InterviewMode>('mock');
  const [completedTranscript, setCompletedTranscript] = useState('');
  
  // Configuration State
  const [configQuestion, setConfigQuestion] = useState(DEFAULT_QUESTION_TEXT);
  const [configDuration, setConfigDuration] = useState(180); // Default 3 mins
  const [isConfiguring, setIsConfiguring] = useState(false);

  const handleModeSelect = (selectedMode: InterviewMode) => {
    setMode(selectedMode);
    setIsConfiguring(true);
  };

  const handleStartSession = () => {
    setIsConfiguring(false);
    setScreen('interview');
  };

  const handleInterviewComplete = (transcript: string) => {
    setCompletedTranscript(transcript);
    setScreen('review');
  };

  const renderConfigModal = () => (
    <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center z-50 p-4 animate-in fade-in duration-200">
      <div className="bg-white rounded-2xl shadow-xl w-full max-w-lg overflow-hidden">
        <div className={`p-6 ${mode === 'mock' ? 'bg-slate-800 text-white' : 'bg-primary-600 text-white'}`}>
           <h2 className="text-xl font-bold flex items-center gap-2">
             {mode === 'mock' ? <Shield size={24}/> : <Zap size={24}/>}
             {mode === 'mock' ? '模拟面试设置' : '练习模式设置'}
           </h2>
           <p className="text-white/80 text-sm mt-1">
             {mode === 'mock' ? '请设置题目与答题时间，系统将严格倒计时。' : '设置题目即可开始练习，AI将提供实时辅助。'}
           </p>
        </div>
        
        <div className="p-6 space-y-6">
          {/* Topic Input */}
          <div>
            <label className="block text-sm font-bold text-slate-700 mb-2">面试题目</label>
            <textarea 
              value={configQuestion}
              onChange={(e) => setConfigQuestion(e.target.value)}
              className="w-full p-3 border border-slate-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500 outline-none transition-all text-slate-700 min-h-[120px]"
              placeholder="请输入面试题目..."
            />
          </div>

          {/* Duration Selection (Mock Mode Only) */}
          {mode === 'mock' && (
            <div>
               <label className="block text-sm font-bold text-slate-700 mb-2 flex items-center gap-2">
                 <Clock size={16} /> 答题限时
               </label>
               <div className="grid grid-cols-4 gap-2">
                 {[120, 180, 240, 300].map(seconds => (
                   <button
                     key={seconds}
                     onClick={() => setConfigDuration(seconds)}
                     className={`py-2 rounded-lg text-sm font-medium transition-colors ${
                       configDuration === seconds 
                         ? 'bg-slate-800 text-white shadow-md' 
                         : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                     }`}
                   >
                     {seconds / 60} 分钟
                   </button>
                 ))}
               </div>
            </div>
          )}

          <div className="flex gap-3 pt-2">
            <button 
              onClick={() => setIsConfiguring(false)}
              className="flex-1 py-3 text-slate-600 font-bold hover:bg-slate-50 rounded-xl transition-colors"
            >
              取消
            </button>
            <button 
              onClick={handleStartSession}
              className={`flex-1 py-3 text-white font-bold rounded-xl shadow-lg flex items-center justify-center gap-2 transition-transform hover:scale-[1.02] ${
                 mode === 'mock' ? 'bg-slate-800 hover:bg-slate-900' : 'bg-primary-600 hover:bg-primary-700'
              }`}
            >
              开始{mode === 'mock' ? '模拟' : '练习'} <ArrowRight size={18} />
            </button>
          </div>
        </div>
      </div>
    </div>
  );

  const getCurrentQuestion = (): Question => ({
    id: 'custom',
    text: configQuestion,
    type: '自选题目',
    category: '综合'
  });

  const renderScreen = () => {
    switch (screen) {
      case 'home':
        return (
          <div className="max-w-4xl mx-auto px-4 py-12">
            <header className="text-center mb-12">
              <h1 className="text-4xl font-extrabold text-slate-900 mb-4 tracking-tight">
                智蛙<span className="text-primary-600">面试</span>
              </h1>
              <p className="text-xl text-slate-600">科学训练 • 实时辅助 • 深度复盘</p>
            </header>

            <div className="grid md:grid-cols-2 gap-8 mb-12">
              {/* Mock Mode Card */}
              <div 
                onClick={() => handleModeSelect('mock')}
                className="group relative bg-white rounded-2xl shadow-sm border border-slate-200 p-8 hover:shadow-xl hover:-translate-y-1 transition-all cursor-pointer overflow-hidden"
              >
                <div className="absolute top-0 left-0 w-2 h-full bg-slate-800 group-hover:bg-slate-900"></div>
                <div className="mb-6 w-14 h-14 bg-slate-100 rounded-2xl flex items-center justify-center text-slate-800 group-hover:scale-110 transition-transform">
                   <Shield size={32} />
                </div>
                <h3 className="text-2xl font-bold text-slate-900 mb-2">模拟面试</h3>
                <p className="text-slate-500 mb-6">全真还原考场环境，严格倒计时，无干扰。</p>
                <ul className="space-y-2 text-sm text-slate-600">
                  <li className="flex items-center gap-2"><div className="w-1.5 h-1.5 rounded-full bg-slate-400"></div> 严格限时</li>
                  <li className="flex items-center gap-2"><div className="w-1.5 h-1.5 rounded-full bg-slate-400"></div> 结束后出报告</li>
                </ul>
              </div>

              {/* Practice Mode Card */}
              <div 
                onClick={() => handleModeSelect('practice')}
                className="group relative bg-white rounded-2xl shadow-sm border border-slate-200 p-8 hover:shadow-xl hover:-translate-y-1 transition-all cursor-pointer overflow-hidden"
              >
                <div className="absolute top-0 left-0 w-2 h-full bg-primary-500 group-hover:bg-primary-600"></div>
                <div className="mb-6 w-14 h-14 bg-primary-100 rounded-2xl flex items-center justify-center text-primary-600 group-hover:scale-110 transition-transform">
                   <Zap size={32} />
                </div>
                <h3 className="text-2xl font-bold text-slate-900 mb-2">面试练习</h3>
                <p className="text-slate-500 mb-6">AI实时弹幕辅助，提供思路提示与逻辑纠偏。</p>
                <ul className="space-y-2 text-sm text-slate-600">
                  <li className="flex items-center gap-2"><div className="w-1.5 h-1.5 rounded-full bg-primary-400"></div> 实时思路弹幕</li>
                  <li className="flex items-center gap-2"><div className="w-1.5 h-1.5 rounded-full bg-primary-400"></div> 素材智能推荐</li>
                </ul>
              </div>
            </div>

            <div className="bg-gradient-to-r from-slate-800 to-slate-900 rounded-2xl p-8 text-white flex items-center justify-between cursor-pointer hover:shadow-lg transition-shadow" onClick={() => setScreen('materials')}>
                <div>
                   <h3 className="text-xl font-bold mb-1">智能素材库</h3>
                   <p className="text-slate-300 text-sm">积累“五位一体”高分话术与热点案例</p>
                </div>
                <div className="bg-white/10 p-3 rounded-full">
                    <BookOpen size={24} />
                </div>
            </div>
            
            {isConfiguring && renderConfigModal()}
          </div>
        );
      case 'interview':
        return (
          <InterviewSession 
            mode={mode} 
            question={getCurrentQuestion()} 
            duration={configDuration}
            onComplete={handleInterviewComplete}
            onCancel={() => setScreen('home')}
          />
        );
      case 'review':
        return (
          <ReviewDashboard 
            question={getCurrentQuestion()}
            transcript={completedTranscript}
            onBack={() => setScreen('home')}
          />
        );
      case 'materials':
        return <MaterialLibrary onBack={() => setScreen('home')} />;
      default:
        return null;
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 font-sans pb-16">
       {/* Top Navigation */}
       <nav className="bg-white border-b border-slate-200 sticky top-0 z-50">
           <div className="max-w-6xl mx-auto px-4 h-16 flex items-center justify-between">
               <div className="flex items-center gap-2 cursor-pointer" onClick={() => setScreen('home')}>
                   <div className="w-8 h-8 bg-primary-600 rounded-lg flex items-center justify-center text-white font-bold text-lg">Z</div>
                   <span className="font-bold text-xl tracking-tight">智蛙面试</span>
               </div>
               <div className="flex items-center gap-6 text-slate-500">
                   <button className="hover:text-primary-600 transition-colors"><Settings size={20} /></button>
                   <button className="hover:text-primary-600 transition-colors"><User size={20} /></button>
               </div>
           </div>
       </nav>

       <main className="pt-6">
           {renderScreen()}
       </main>
    </div>
  );
};

export default App;
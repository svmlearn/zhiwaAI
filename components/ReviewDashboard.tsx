import React, { useEffect, useState } from 'react';
import { AIReview, Question, Annotation } from '../types';
import { analyzeInterview } from '../services/geminiService';
import { CheckCircle2, AlertTriangle, BookOpen, Sparkles, Brain, Layout, ArrowRight } from 'lucide-react';

interface ReviewDashboardProps {
  question: Question;
  transcript: string;
  onBack: () => void;
}

const ReviewDashboard: React.FC<ReviewDashboardProps> = ({ question, transcript, onBack }) => {
  const [review, setReview] = useState<AIReview | null>(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<'thinking' | 'optimization' | 'reference'>('thinking');

  useEffect(() => {
    const fetchReview = async () => {
      setLoading(true);
      const data = await analyzeInterview(question.text, transcript);
      setReview(data);
      setLoading(false);
    };
    fetchReview();
  }, [question, transcript]);

  // Mock annotations for the transcript visualization
  const getAnnotatedTranscript = () => {
    if (!transcript) return null;
    // Simple heuristic for demo: highlight "嗯", "那个", "就是"
    const parts = transcript.split(/(嗯|那个|就是|然后)/g);
    return (
        <div className="leading-loose text-lg text-slate-700">
            {parts.map((part, idx) => {
                if (['嗯', '那个', '就是', '然后'].includes(part)) {
                    return <span key={idx} className="bg-yellow-100 text-yellow-700 px-1 rounded mx-0.5 border-b-2 border-yellow-300 relative group cursor-help">
                        {part}
                        <span className="hidden group-hover:block absolute bottom-full left-1/2 -translate-x-1/2 bg-slate-800 text-white text-xs px-2 py-1 rounded mb-1 whitespace-nowrap z-10">
                            口语词
                        </span>
                    </span>
                }
                return <span key={idx}>{part}</span>
            })}
        </div>
    );
  };

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center h-full min-h-[60vh]">
        <div className="w-16 h-16 border-4 border-primary-200 border-t-primary-600 rounded-full animate-spin mb-6"></div>
        <h2 className="text-xl font-bold text-slate-700 mb-2">AI 正在深度分析您的作答</h2>
        <p className="text-slate-500">正在生成：思维框架分析 • 逐句优化建议 • 参考范例...</p>
      </div>
    );
  }

  if (!review) return null;

  return (
    <div className="max-w-6xl mx-auto p-4 pb-20">
      <div className="mb-6 flex items-center justify-between">
         <div>
            <h1 className="text-2xl font-bold text-slate-800 mb-1">面试评估报告</h1>
            <p className="text-slate-500 text-sm">题目：{question.text}</p>
         </div>
         <div className="flex items-center gap-4">
             <div className="text-right">
                 <div className="text-sm text-slate-500">综合得分</div>
                 <div className="text-3xl font-bold text-primary-600">{review.score}</div>
             </div>
             <button onClick={onBack} className="bg-slate-200 hover:bg-slate-300 px-4 py-2 rounded-lg text-slate-700">
                 返回首页
             </button>
         </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Column: Transcript & Audio */}
        <div className="lg:col-span-1 space-y-6">
           <div className="bg-white rounded-xl shadow-sm p-6 border border-slate-100">
               <h3 className="font-bold text-slate-800 mb-4 flex items-center gap-2">
                   <Layout size={18} /> 原始逐字稿
               </h3>
               <div className="bg-slate-50 p-4 rounded-lg h-[500px] overflow-y-auto border border-slate-200">
                   {getAnnotatedTranscript()}
               </div>
               <div className="mt-4 flex gap-2 text-xs text-slate-500">
                   <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-yellow-400"></span> 口语词</span>
                   <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-red-400"></span> 停顿过长</span>
               </div>
           </div>
        </div>

        {/* Right Column: AI Analysis Tabs */}
        <div className="lg:col-span-2">
           <div className="bg-white rounded-xl shadow-sm border border-slate-100 overflow-hidden min-h-[600px]">
               {/* Tabs */}
               <div className="flex border-b border-slate-100">
                   <button 
                      onClick={() => setActiveTab('thinking')}
                      className={`flex-1 py-4 text-sm font-semibold flex items-center justify-center gap-2 transition-colors ${activeTab === 'thinking' ? 'text-primary-600 border-b-2 border-primary-600 bg-primary-50' : 'text-slate-500 hover:bg-slate-50'}`}
                   >
                       <Brain size={18} /> 第一层：思考过程
                   </button>
                   <button 
                      onClick={() => setActiveTab('optimization')}
                      className={`flex-1 py-4 text-sm font-semibold flex items-center justify-center gap-2 transition-colors ${activeTab === 'optimization' ? 'text-primary-600 border-b-2 border-primary-600 bg-primary-50' : 'text-slate-500 hover:bg-slate-50'}`}
                   >
                       <Sparkles size={18} /> 第二层：逐句优化
                   </button>
                   <button 
                      onClick={() => setActiveTab('reference')}
                      className={`flex-1 py-4 text-sm font-semibold flex items-center justify-center gap-2 transition-colors ${activeTab === 'reference' ? 'text-primary-600 border-b-2 border-primary-600 bg-primary-50' : 'text-slate-500 hover:bg-slate-50'}`}
                   >
                       <BookOpen size={18} /> 第三层：参考答案
                   </button>
               </div>

               {/* Tab Content */}
               <div className="p-8">
                   {activeTab === 'thinking' && (
                       <div className="space-y-8 animate-fade-in">
                           <div className="grid grid-cols-2 gap-4">
                               <div className="bg-blue-50 p-4 rounded-lg">
                                   <div className="text-xs text-blue-600 font-bold uppercase mb-1">题目类型</div>
                                   <div className="font-semibold text-blue-900">{review.thinkingProcess.questionType}</div>
                               </div>
                               <div className="bg-indigo-50 p-4 rounded-lg">
                                   <div className="text-xs text-indigo-600 font-bold uppercase mb-1">核心考点</div>
                                   <div className="font-semibold text-indigo-900">{review.thinkingProcess.corePoints}</div>
                               </div>
                           </div>

                           <div>
                               <h4 className="font-bold text-slate-800 mb-2">答题框架分析</h4>
                               <p className="text-slate-600 leading-relaxed bg-slate-50 p-4 rounded-lg border border-slate-100">
                                   {review.thinkingProcess.frameworkAnalysis}
                               </p>
                           </div>

                           <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                               <div>
                                   <h4 className="font-bold text-green-700 mb-3 flex items-center gap-2">
                                       <CheckCircle2 size={18} /> 亮点 (已覆盖)
                                   </h4>
                                   <ul className="space-y-2">
                                       {review.thinkingProcess.goodPoints.map((pt, i) => (
                                           <li key={i} className="flex items-start gap-2 text-sm text-slate-700">
                                               <span className="mt-1.5 w-1.5 h-1.5 rounded-full bg-green-500 shrink-0"></span>
                                               {pt}
                                           </li>
                                       ))}
                                   </ul>
                               </div>
                               <div>
                                   <h4 className="font-bold text-amber-600 mb-3 flex items-center gap-2">
                                       <AlertTriangle size={18} /> 遗漏 / 待加强
                                   </h4>
                                   <ul className="space-y-2">
                                       {review.thinkingProcess.missingPoints.map((pt, i) => (
                                           <li key={i} className="flex items-start gap-2 text-sm text-slate-700">
                                               <span className="mt-1.5 w-1.5 h-1.5 rounded-full bg-amber-500 shrink-0"></span>
                                               {pt}
                                           </li>
                                       ))}
                                   </ul>
                               </div>
                           </div>
                       </div>
                   )}

                   {activeTab === 'optimization' && (
                       <div className="space-y-6">
                           <div className="bg-blue-50 p-3 rounded text-sm text-blue-700 mb-4">
                               💡 AI挑选了您回答中逻辑较弱或表达口语化的句子进行重构。
                           </div>
                           {review.suggestions.map((item, idx) => (
                               <div key={idx} className="border border-slate-200 rounded-xl overflow-hidden">
                                   <div className="bg-slate-50 p-4 border-b border-slate-100 flex gap-4">
                                       <div className="w-8 h-8 rounded-full bg-red-100 text-red-600 flex items-center justify-center shrink-0 font-bold">
                                           {idx + 1}
                                       </div>
                                       <div>
                                           <div className="text-xs text-slate-500 font-bold uppercase mb-1">您的原句</div>
                                           <div className="text-slate-800 line-through decoration-red-300">{item.original}</div>
                                            <div className="text-red-500 text-xs mt-1 bg-red-50 inline-block px-2 py-1 rounded">
                                                问题：{item.problem}
                                            </div>
                                       </div>
                                   </div>
                                   <div className="bg-green-50/50 p-4 flex gap-4">
                                       <div className="w-8 h-8 flex items-center justify-center shrink-0">
                                           <ArrowRight className="text-green-600" />
                                       </div>
                                       <div>
                                           <div className="text-xs text-green-700 font-bold uppercase mb-1">优化建议</div>
                                           <div className="text-slate-800 font-medium">{item.optimized}</div>
                                           <div className="mt-2 text-sm text-slate-500 italic">
                                               👉 理由：{item.reason}
                                           </div>
                                       </div>
                                   </div>
                               </div>
                           ))}
                       </div>
                   )}

                   {activeTab === 'reference' && (
                       <div className="space-y-6">
                           <div className="bg-amber-50 border border-amber-200 rounded-lg p-4 text-amber-800 text-sm flex gap-3">
                               <AlertTriangle className="shrink-0" size={20} />
                               <div>
                                   <strong>重要提示：</strong> 参考答案仅供学习思路和逻辑框架，请勿死记硬背。
                               </div>
                           </div>
                           
                           <div className="prose prose-slate max-w-none">
                               <div className="whitespace-pre-line leading-loose text-slate-700">
                                   {review.referenceAnswer.text}
                               </div>
                           </div>

                           <div className="mt-8 pt-6 border-t border-slate-100">
                               <h4 className="font-bold text-slate-800 mb-4">🔑 本题高分关键（可迁移能力）</h4>
                               <div className="flex flex-wrap gap-2">
                                   {review.referenceAnswer.keyTakeaways.map((tag, i) => (
                                       <span key={i} className="bg-indigo-50 text-indigo-700 px-3 py-1 rounded-full text-sm font-medium border border-indigo-100">
                                           {tag}
                                       </span>
                                   ))}
                               </div>
                           </div>
                       </div>
                   )}
               </div>
           </div>
        </div>
      </div>
    </div>
  );
};

export default ReviewDashboard;
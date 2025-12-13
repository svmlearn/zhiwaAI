import React, { useState, useEffect, useRef } from 'react';
import { InterviewMode, Question } from '../types';
import { Mic, Square, Lightbulb, ShieldCheck, Camera, Eye, Radio } from 'lucide-react';
import { getSmartHints, analyzeUserVisual } from '../services/geminiService';
import { AudioStreamer } from '../services/audioStreamer';

interface InterviewSessionProps {
  mode: InterviewMode;
  question: Question;
  duration?: number; // Duration in seconds (mainly for mock mode)
  onComplete: (transcript: string, audioBlob: Blob | null) => void;
  onCancel: () => void;
}

const InterviewSession: React.FC<InterviewSessionProps> = ({ mode, question, duration = 180, onComplete, onCancel }) => {
  const [isRecording, setIsRecording] = useState(false);
  const [timerValue, setTimerValue] = useState(mode === 'mock' ? duration : 0);
  
  // Transcription state
  const [committedTranscript, setCommittedTranscript] = useState('');
  const [interimTranscript, setInterimTranscript] = useState('');
  const [browserSupport, setBrowserSupport] = useState(true);
  
  const [danmaku, setDanmaku] = useState<{ id: number; text: string; type: 'logic' | 'material' | 'time' | 'visual' }[]>([]);
  const [cameraError, setCameraError] = useState(false);
  
  const timerRef = useRef<any>(null);
  const hintTimerRef = useRef<any>(null);
  const visualTimerRef = useRef<any>(null);
  
  const transcriptRef = useRef(''); // For AI analysis
  const lastAnalyzedLengthRef = useRef(0);

  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const audioStreamerRef = useRef<AudioStreamer | null>(null);

  // Sync transcript state to ref for AI hints
  useEffect(() => {
    transcriptRef.current = committedTranscript + (interimTranscript ? ` ${interimTranscript}` : '');
  }, [committedTranscript, interimTranscript]);

  // Initialize Camera and Audio Service
  useEffect(() => {
      startCamera();
      
      // Initialize Audio Streamer
      const streamer = new AudioStreamer();
      audioStreamerRef.current = streamer;

      // Check Support
      streamer.setConnectionChangeCallback((supported) => {
        setBrowserSupport(supported);
      });

      // Handle Transcripts
      streamer.setTranscriptCallback((text, isFinal) => {
        if (isFinal) {
          setCommittedTranscript(prev => prev + text);
          setInterimTranscript('');
        } else {
          setInterimTranscript(text);
        }
      });

      return () => {
        stopCamera();
        if (audioStreamerRef.current) {
          audioStreamerRef.current.disconnect();
        }
      };
  }, []);

  // Timer & AI Logic
  useEffect(() => {
    if (isRecording) {
      // Main Clock
      timerRef.current = setInterval(() => {
        setTimerValue(prev => {
           if (mode === 'mock') {
               if (prev <= 1) {
                   handleStop();
                   return 0;
               }
               return prev - 1;
           } else {
               return prev + 1;
           }
        });
      }, 1000);

      if (mode === 'practice') {
         // Increase interval slightly to avoid flooding with long messages
         hintTimerRef.current = setInterval(fetchAIHints, 10000);
         visualTimerRef.current = setInterval(() => {
             captureFrame();
         }, 15000);
      }
    } else {
      clearInterval(timerRef.current);
      clearInterval(hintTimerRef.current);
      clearInterval(visualTimerRef.current);
    }
    return () => {
        clearInterval(timerRef.current);
        clearInterval(hintTimerRef.current);
        clearInterval(visualTimerRef.current);
    }
  }, [isRecording, mode]);

  const startCamera = async () => {
    try {
        const stream = await navigator.mediaDevices.getUserMedia({ video: true, audio: false }); // Audio handled by AudioStreamer
        if (videoRef.current) {
            videoRef.current.srcObject = stream;
        }
        streamRef.current = stream;
        setCameraError(false);
    } catch (err) {
        console.error("Camera error:", err);
        setCameraError(true);
    }
  };

  const stopCamera = () => {
      if (streamRef.current) {
          streamRef.current.getTracks().forEach(track => track.stop());
          streamRef.current = null;
      }
  };

  const captureFrame = async () => {
      if (!videoRef.current || !canvasRef.current) return;
      const ctx = canvasRef.current.getContext('2d');
      if (!ctx) return;
      
      // Reduce resolution to ~320px width to reduce payload size significantly (Gemini doesn't need 4k for posture)
      const scale = 320 / videoRef.current.videoWidth;
      const width = 320;
      const height = videoRef.current.videoHeight * scale;

      canvasRef.current.width = width;
      canvasRef.current.height = height;
      
      ctx.drawImage(videoRef.current, 0, 0, width, height);
      
      // Use JPEG with 0.6 quality for smaller size
      const base64 = canvasRef.current.toDataURL('image/jpeg', 0.6);
      
      const feedback = await analyzeUserVisual(base64);
      if (feedback) {
          addDanmaku(feedback, 'visual');
      }
  };

  const addDanmaku = (text: string, type: 'logic' | 'material' | 'time' | 'visual') => {
      const newHintId = Date.now();
      setDanmaku(prev => [...prev, { id: newHintId, text, type }]);
      // Increased timeout to match longer animation (8s)
      setTimeout(() => {
          setDanmaku(prev => prev.filter(h => h.id !== newHintId));
      }, 8000);
  };

  const fetchAIHints = async () => {
      const currentText = transcriptRef.current;
      if (currentText.length > lastAnalyzedLengthRef.current + 10) { 
           const chunk = currentText.slice(-150); 
           const hints = await getSmartHints(chunk, question.text);
           if (hints.length > 0) {
               addDanmaku(hints[0], 'logic');
           }
           lastAnalyzedLengthRef.current = currentText.length;
      }
  };

  const handleStart = async () => {
    try {
      if (!browserSupport) {
          alert("您的浏览器不支持语音识别 API。建议使用 Chrome 桌面版。");
          return;
      }
      if (audioStreamerRef.current) {
        await audioStreamerRef.current.startRecording();
        setIsRecording(true);
      }
    } catch (e) {
      console.error("Failed to start recording", e);
      alert("无法启动录音，请检查权限。");
    }
  };

  const handleStop = () => {
    if (audioStreamerRef.current) {
      audioStreamerRef.current.stopRecording();
    }
    setIsRecording(false);
    
    // Combine committed and interim for final result
    const finalTranscript = committedTranscript + interimTranscript;
    
    // Fallback if empty (user didn't speak or error)
    const resultText = finalTranscript.trim() || "（未检测到有效语音，请大声朗读或检查麦克风）";
    
    onComplete(resultText, null);
  };

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  return (
    <div className="flex flex-col h-full max-w-5xl mx-auto p-4">
      <canvas ref={canvasRef} className="hidden" />

      {/* Header */}
      <div className="flex justify-between items-center mb-6">
        <button onClick={onCancel} className="text-slate-500 hover:text-slate-700">
            &larr; 退出练习
        </button>
        <div className={`px-3 py-1 rounded-full text-sm font-semibold flex items-center gap-2 ${
            mode === 'mock' ? 'bg-slate-800 text-white' : 'bg-green-100 text-green-800'
        }`}>
            {mode === 'mock' ? <ShieldCheck size={16}/> : <Lightbulb size={16}/>}
            {mode === 'mock' ? '模拟面试模式 (严肃)' : '练习模式 (辅助)'}
        </div>
      </div>

      <div className="flex flex-col lg:flex-row gap-6 mb-6 h-[400px]">
        {/* Left: Question Card */}
        <div className="lg:w-1/2 bg-white rounded-xl shadow-lg p-8 border-l-4 border-primary-600 relative overflow-hidden flex flex-col justify-center">
            <h2 className="text-xl text-slate-500 mb-2 font-medium">当前题目</h2>
            <p className="text-xl md:text-2xl font-bold text-slate-800 leading-relaxed overflow-y-auto max-h-60 whitespace-pre-wrap">{question.text}</p>
            
            {mode === 'practice' && (
                <div className="absolute top-0 right-0 w-full h-full pointer-events-none overflow-hidden opacity-90 z-10">
                    {danmaku.filter(d => d.type !== 'visual').map(item => (
                        <div key={item.id} className="absolute right-0 bg-blue-600 text-white px-4 py-2 rounded-l-full shadow-md animate-fly-in text-sm font-medium whitespace-nowrap mt-8">
                            {item.text}
                        </div>
                    ))}
                </div>
            )}
        </div>

        {/* Right: Camera Feed & Visuals */}
        <div className="lg:w-1/2 relative bg-black rounded-xl overflow-hidden shadow-lg flex flex-col items-center justify-center group">
            {cameraError ? (
                <div className="text-white flex flex-col items-center gap-2">
                    <Camera size={48} className="text-slate-500" />
                    <p>无法访问摄像头</p>
                </div>
            ) : (
                <video ref={videoRef} autoPlay playsInline muted className="w-full h-full object-cover transform scale-x-[-1]" />
            )}

            <div className={`absolute top-4 left-4 backdrop-blur-sm px-3 py-1 rounded-md font-mono text-xl z-20 font-bold ${
                mode === 'mock' && timerValue < 30 ? 'bg-red-500/80 text-white animate-pulse' : 'bg-black/50 text-white'
            }`}>
                {mode === 'mock' ? '倒计时 ' : '已用时 '}{formatTime(timerValue)}
            </div>

            {mode === 'practice' && (
                <div className="absolute bottom-10 left-0 w-full flex flex-col items-center pointer-events-none gap-2 z-20">
                     {danmaku.filter(d => d.type === 'visual').map(item => (
                        <div key={item.id} className="bg-amber-500/90 backdrop-blur text-white px-4 py-1.5 rounded-full shadow-lg text-sm font-bold animate-pulse flex items-center gap-2">
                            <Eye size={16} />
                            {item.text}
                        </div>
                    ))}
                </div>
            )}
        </div>
      </div>

      {/* Controls Area */}
      <div className="flex-1 flex flex-col items-center justify-start">
          <div className="w-full max-w-lg h-16 bg-slate-100 rounded-full mb-8 flex items-center justify-center relative overflow-hidden">
               {isRecording ? (
                   <div className="flex items-center gap-1 h-full">
                        {[...Array(30)].map((_, i) => (
                            <div key={i} 
                                className={`w-1.5 bg-primary-500 rounded-full animate-pulse`}
                                style={{ 
                                    height: `${20 + Math.random() * 60}%`,
                                    animationDelay: `${i * 0.05}s` 
                                }} 
                            />
                        ))}
                   </div>
               ) : (
                   <div className="text-slate-400 text-sm">点击麦克风开始答题</div>
               )}
          </div>

          {!browserSupport && (
            <div className="mb-4 text-red-600 text-xs bg-red-50 px-3 py-1 rounded">
                您的浏览器不支持语音转写，请使用 Chrome 或 Edge。
            </div>
          )}

          <div className="flex justify-center items-center gap-8 mb-8">
            {!isRecording ? (
                <button 
                    onClick={handleStart}
                    disabled={!browserSupport}
                    className={`w-20 h-20 rounded-full flex items-center justify-center shadow-xl transition-transform hover:scale-105 ${
                        browserSupport ? 'bg-red-500 hover:bg-red-600' : 'bg-slate-300 cursor-not-allowed'
                    }`}
                >
                    <Mic className="text-white w-8 h-8" />
                </button>
            ) : (
                <button 
                    onClick={handleStop}
                    className="w-20 h-20 rounded-full bg-slate-800 hover:bg-slate-900 flex items-center justify-center shadow-xl transition-transform hover:scale-105"
                >
                    <Square className="text-white w-8 h-8 fill-current" />
                </button>
            )}
          </div>

          {/* Live Transcript Snippet */}
          <div className="w-full max-w-3xl bg-white border border-slate-200 rounded-lg p-4 min-h-[80px] text-slate-600 text-sm shadow-sm relative">
              <span className="absolute -top-3 left-4 bg-white px-2 text-xs font-bold text-slate-400">实时转写 (浏览器原生)</span>
              {committedTranscript}
              <span className="text-slate-400">{interimTranscript}</span>
              {!committedTranscript && !interimTranscript && "等待开始..."}
          </div>
      </div>
    </div>
  );
};

export default InterviewSession;
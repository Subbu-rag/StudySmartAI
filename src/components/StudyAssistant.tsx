import React, { useState, useCallback } from 'react';
import { useDropzone } from 'react-dropzone';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Upload, FileText, Brain, HelpCircle, List, BookOpen, X, 
  ChevronRight, GraduationCap, Loader2, Home, Sparkles, 
  CheckCircle2, PlayCircle, Plus
} from 'lucide-react';
import { processStudyMaterial, StudyResult } from '@/src/services/gemini';
import { cn } from '@/src/lib/utils';

type Tab = 'input' | 'summary' | 'practice';

export const StudyAssistant: React.FC = () => {
  const [inputText, setInputText] = useState('');
  const [file, setFile] = useState<{ data: string; mimeType: string; name: string } | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [result, setResult] = useState<StudyResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<Tab>('input');

  const onDrop = useCallback((acceptedFiles: File[]) => {
    const file = acceptedFiles[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = () => {
        const base64 = (reader.result as string).split(',')[1];
        setFile({
          data: base64,
          mimeType: file.type,
          name: file.name
        });
        setInputText('');
      };
      reader.readAsDataURL(file);
    }
  }, []);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({ 
    onDrop,
    multiple: false
  } as any);

  const handleProcess = async () => {
    if (!inputText && !file) return;
    
    setIsProcessing(true);
    setError(null);
    setResult(null);

    try {
      const content = file ? { data: file.data, mimeType: file.mimeType } : inputText;
      const data = await processStudyMaterial(content);
      setResult(data);
      setActiveTab('summary');
    } catch (err) {
      console.error(err);
      setError('Neural link error. Try again.');
    } finally {
      setIsProcessing(false);
    }
  };

  const reset = () => {
    setResult(null);
    setInputText('');
    setFile(null);
    setError(null);
    setActiveTab('input');
  };

  return (
    <div className="min-h-screen flex items-center justify-center py-10">
      <div className="phone-frame">
        <div className="phone-notch" />
        <div className="phone-screen">
          
          {/* Top App Bar */}
          <header className="pt-8 pb-4 px-6 bg-md-surface flex items-center justify-between shrink-0">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-md-primary rounded-full flex items-center justify-center md-shadow-1">
                <GraduationCap className="text-md-on-primary" size={22} />
              </div>
              <div>
                <h1 className="text-lg font-bold text-md-on-surface leading-tight">StudySmart</h1>
                <p className="text-[10px] text-md-primary font-medium uppercase tracking-widest">AI Core v3.0</p>
              </div>
            </div>
            {result && (
              <button onClick={reset} className="p-2 text-md-primary hover:bg-md-primary-container rounded-full transition-colors">
                <Plus size={20} />
              </button>
            )}
          </header>

          {/* Main Content Area */}
          <div className="flex-1 overflow-y-auto px-4 pb-24">
            <AnimatePresence mode="wait">
              {isProcessing ? (
                <motion.div 
                  key="loading"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="h-full flex flex-col items-center justify-center text-center space-y-6 pt-20"
                >
                  <div className="relative">
                    <div className="w-20 h-20 border-4 border-md-primary-container rounded-full animate-spin border-t-md-primary" />
                    <Brain className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 text-md-primary animate-pulse" size={32} />
                  </div>
                  <div className="space-y-2">
                    <p className="text-xl font-bold text-md-on-surface">Processing Data...</p>
                    <p className="text-xs text-md-on-surface-variant px-10">Synthesizing neural patterns from your study material.</p>
                  </div>
                </motion.div>
              ) : activeTab === 'input' ? (
                <motion.div 
                  key="input"
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -20 }}
                  className="space-y-6 pt-4"
                >
                  <div className="bg-md-primary-container rounded-3xl p-6 text-md-on-primary-container md-shadow-1">
                    <h2 className="text-2xl font-bold mb-2">Welcome back!</h2>
                    <p className="text-sm opacity-80">Ready to transform your notes into intelligence?</p>
                  </div>

                  <div 
                    {...getRootProps()} 
                    className={cn(
                      "border-2 border-dashed border-md-outline rounded-3xl p-8 text-center cursor-pointer transition-all bg-md-surface-variant/30",
                      "hover:border-md-primary hover:bg-md-primary-container/20",
                      isDragActive && "border-md-primary bg-md-primary-container/40"
                    )}
                  >
                    <input {...getInputProps()} />
                    <div className="w-16 h-16 bg-md-primary-container rounded-2xl flex items-center justify-center mx-auto mb-4">
                      <Upload className="text-md-primary" size={28} />
                    </div>
                    <strong className="block text-md-on-surface">Upload Material</strong>
                    <p className="text-xs text-md-on-surface-variant mt-1">PDF, DOCX, TXT or Images</p>
                    {file && (
                      <div className="mt-4 p-3 bg-md-surface rounded-2xl border border-md-outline/20 flex items-center justify-between md-shadow-1">
                        <div className="flex items-center gap-2 overflow-hidden">
                          <FileText size={16} className="text-md-primary shrink-0" />
                          <span className="text-xs font-medium truncate">{file.name}</span>
                        </div>
                        <X size={16} className="text-md-on-surface-variant cursor-pointer" onClick={(e) => { e.stopPropagation(); setFile(null); }} />
                      </div>
                    )}
                  </div>

                  <div className="space-y-3">
                    <label className="text-xs font-bold uppercase tracking-wider text-md-on-surface-variant ml-2">Manual Entry</label>
                    <textarea
                      value={inputText}
                      onChange={(e) => {
                        setInputText(e.target.value);
                        if (e.target.value) setFile(null);
                      }}
                      placeholder="Paste your lecture notes here..."
                      className="w-full h-48 bg-md-surface-variant/30 border border-md-outline/20 rounded-3xl p-5 text-sm resize-none outline-none focus:border-md-primary transition-colors"
                    />
                  </div>

                  {error && <p className="text-xs text-red-600 text-center font-bold bg-red-50 p-2 rounded-xl">{error}</p>}
                </motion.div>
              ) : activeTab === 'summary' && result ? (
                <motion.div 
                  key="summary"
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: 20 }}
                  className="space-y-6 pt-4"
                >
                  <div className="bg-md-surface-variant rounded-3xl p-5 space-y-4 md-shadow-1">
                    <div className="flex items-center gap-2 text-md-primary">
                      <List size={20} />
                      <h3 className="font-bold">Key Summary</h3>
                    </div>
                    <ul className="space-y-3">
                      {result.summary.map((point, i) => (
                        <li key={i} className="text-sm text-md-on-surface flex gap-3 leading-relaxed">
                          <CheckCircle2 className="text-md-primary shrink-0 mt-0.5" size={16} />
                          {point}
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="bg-md-primary-container rounded-3xl p-5 space-y-3 md-shadow-1">
                    <div className="flex items-center gap-2 text-md-on-primary-container">
                      <BookOpen size={20} />
                      <h3 className="font-bold">Simple Explanation</h3>
                    </div>
                    <p className="text-sm leading-relaxed text-md-on-primary-container/80 italic">
                      "{result.simpleExplanation}"
                    </p>
                  </div>
                </motion.div>
              ) : activeTab === 'practice' && result ? (
                <motion.div 
                  key="practice"
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: 20 }}
                  className="space-y-6 pt-4"
                >
                  <div className="space-y-4">
                    <div className="flex items-center gap-2 text-md-secondary ml-2">
                      <HelpCircle size={20} />
                      <h3 className="font-bold">Critical Questions</h3>
                    </div>
                    {result.importantQuestions.map((q, i) => (
                      <div key={i} className="bg-md-surface border border-md-outline/10 rounded-2xl p-4 md-shadow-1">
                        <p className="text-sm font-medium text-md-on-surface">
                          <span className="text-md-primary mr-2">{i + 1}.</span> {q}
                        </p>
                      </div>
                    ))}
                  </div>

                  <div className="space-y-4">
                    <div className="flex items-center gap-2 text-md-primary ml-2">
                      <Brain size={20} />
                      <h3 className="font-bold">Quick Quiz</h3>
                    </div>
                    {result.mcqs.map((mcq, i) => (
                      <div key={i} className="bg-md-surface-variant/50 rounded-3xl p-5 space-y-4 md-shadow-1">
                        <p className="text-sm font-bold text-md-on-surface">{mcq.question}</p>
                        <div className="space-y-2">
                          {mcq.options.map((opt, j) => (
                            <div key={j} className="text-xs p-3 bg-md-surface border border-md-outline/20 rounded-xl hover:bg-md-primary-container transition-colors cursor-pointer">
                              {opt}
                            </div>
                          ))}
                        </div>
                        <details className="group">
                          <summary className="text-[10px] font-bold text-md-primary cursor-pointer uppercase tracking-widest list-none flex items-center gap-1">
                            <ChevronRight size={12} className="group-open:rotate-90 transition-transform" />
                            Reveal Answer
                          </summary>
                          <div className="mt-2 p-3 bg-green-100 text-green-800 rounded-xl text-xs font-bold border border-green-200">
                            Correct: {mcq.answer}
                          </div>
                        </details>
                      </div>
                    ))}
                  </div>
                </motion.div>
              ) : null}
            </AnimatePresence>
          </div>

          {/* Floating Action Button */}
          {activeTab === 'input' && !isProcessing && (
            <button
              onClick={handleProcess}
              disabled={!inputText && !file}
              className={cn(
                "absolute bottom-24 right-8 w-14 h-14 bg-md-primary text-md-on-primary rounded-2xl flex items-center justify-center md-shadow-2 transition-all active:scale-95",
                "disabled:opacity-50 disabled:grayscale"
              )}
            >
              <Sparkles size={24} />
            </button>
          )}

          {/* Bottom Navigation */}
          <nav className="absolute bottom-0 left-0 right-0 h-20 bg-md-surface border-t border-md-outline/10 flex items-center justify-around px-6 pb-2">
            <NavButton 
              icon={<Home size={22} />} 
              label="Input" 
              active={activeTab === 'input'} 
              onClick={() => setActiveTab('input')} 
            />
            <NavButton 
              icon={<Sparkles size={22} />} 
              label="Summary" 
              active={activeTab === 'summary'} 
              disabled={!result}
              onClick={() => setActiveTab('summary')} 
            />
            <NavButton 
              icon={<PlayCircle size={22} />} 
              label="Practice" 
              active={activeTab === 'practice'} 
              disabled={!result}
              onClick={() => setActiveTab('practice')} 
            />
          </nav>

        </div>
      </div>
    </div>
  );
};

interface NavButtonProps {
  icon: React.ReactNode;
  label: string;
  active: boolean;
  disabled?: boolean;
  onClick: () => void;
}

const NavButton: React.FC<NavButtonProps> = ({ icon, label, active, disabled, onClick }) => (
  <button 
    onClick={onClick}
    disabled={disabled}
    className={cn(
      "flex flex-col items-center gap-1 transition-all",
      active ? "text-md-primary" : "text-md-on-surface-variant",
      disabled && "opacity-30 grayscale cursor-not-allowed"
    )}
  >
    <div className={cn(
      "px-5 py-1 rounded-full transition-all",
      active && "bg-md-primary-container"
    )}>
      {icon}
    </div>
    <span className="text-[10px] font-bold uppercase tracking-tighter">{label}</span>
  </button>
);



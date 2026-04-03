import React, { useState, useRef, useEffect } from 'react';
import { GoogleGenAI } from "@google/genai";
import ReactMarkdown from 'react-markdown';
import { 
  BookOpen, 
  Sparkles, 
  History, 
  Lightbulb, 
  GraduationCap, 
  ChevronRight, 
  Loader2,
  Search,
  MessageSquareQuote,
  ArrowRight
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { cn } from './lib/utils';

// Initialize Gemini
const genAI = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY || "" });

export default function App() {
  const [input, setInput] = useState('');
  const [explanation, setExplanation] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const resultRef = useRef<HTMLDivElement>(null);

  const handleExplain = async () => {
    if (!input.trim()) return;

    setIsLoading(true);
    setError('');
    setExplanation('');

    try {
      const model = "gemini-3-flash-preview";
      const prompt = `
        You are a world-class teacher known for making complex topics incredibly simple. 
        Your task is to explain the following content deeply but in simple English.
        
        Follow these strict guidelines:
        1. **Deep Understanding**: First, analyze the content thoroughly.
        2. **Simple English**: Use clear, accessible language. Avoid jargon unless you explain it immediately.
        3. **Small Sections**: Break the explanation into logical, bite-sized sections with clear headings.
        4. **Background & History**: If relevant, add a section about the origin or history of the topic to provide context.
        5. **Real-Life Examples**: Include relatable real-life analogies or examples to make it concrete.
        6. **Key Points for Exams**: Highlight essential points that a student should remember for an exam or test.
        7. **Step-by-Step Simplification**: If the concept is complex, break it down into numbered steps.
        8. **Tone**: Maintain a friendly, encouraging, and easy-to-understand tone throughout.
        
        Content to explain:
        "${input}"
        
        Format the output using Markdown for better readability. Use bolding for emphasis and clear headers.
      `;

      const result = await genAI.models.generateContent({
        model: model,
        contents: [{ role: "user", parts: [{ text: prompt }] }],
      });

      const responseText = result.text || "I couldn't generate an explanation. Please try again.";
      setExplanation(responseText);
      
      // Scroll to result after a short delay to allow rendering
      setTimeout(() => {
        resultRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }, 100);

    } catch (err) {
      console.error(err);
      setError('Something went wrong while generating the explanation. Please check your connection or try a different topic.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#f8fafc] text-slate-900 font-sans selection:bg-indigo-100 selection:text-indigo-900">
      {/* Header */}
      <header className="sticky top-0 z-10 bg-white/80 backdrop-blur-md border-b border-slate-200">
        <div className="max-w-5xl mx-auto px-4 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-10 h-10 bg-indigo-600 rounded-xl flex items-center justify-center shadow-lg shadow-indigo-200">
              <GraduationCap className="text-white w-6 h-6" />
            </div>
            <h1 className="text-xl font-bold tracking-tight text-slate-800">AI Tutor</h1>
          </div>
          <div className="hidden sm:flex items-center gap-6 text-sm font-medium text-slate-500">
            <span className="hover:text-indigo-600 cursor-pointer transition-colors">How it works</span>
            <span className="hover:text-indigo-600 cursor-pointer transition-colors">Examples</span>
            <button className="bg-slate-900 text-white px-4 py-2 rounded-lg hover:bg-slate-800 transition-all shadow-sm">
              Get Started
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-5xl mx-auto px-4 py-12">
        {/* Hero Section */}
        <div className="text-center mb-12">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
          >
            <h2 className="text-4xl sm:text-5xl font-extrabold text-slate-900 mb-4 tracking-tight">
              Understand <span className="text-indigo-600">Anything</span> Deeply.
            </h2>
            <p className="text-lg text-slate-600 max-w-2xl mx-auto leading-relaxed">
              Paste any complex text, concept, or topic. Our AI Tutor will break it down 
              into simple English with real-life examples and exam tips.
            </p>
          </motion.div>
        </div>

        {/* Input Area */}
        <motion.div 
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.5, delay: 0.2 }}
          className="bg-white rounded-2xl shadow-xl shadow-slate-200/50 border border-slate-200 p-6 mb-12"
        >
          <div className="relative">
            <textarea
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Paste a complex paragraph, a scientific concept, or a historical event here..."
              className="w-full h-48 p-4 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all resize-none text-slate-700 placeholder:text-slate-400"
            />
            <div className="absolute bottom-4 right-4 flex items-center gap-3">
              <button
                onClick={() => setInput('')}
                className="text-sm text-slate-400 hover:text-slate-600 transition-colors px-2 py-1"
              >
                Clear
              </button>
              <button
                onClick={handleExplain}
                disabled={isLoading || !input.trim()}
                className={cn(
                  "flex items-center gap-2 px-6 py-3 rounded-xl font-bold transition-all shadow-lg",
                  isLoading || !input.trim() 
                    ? "bg-slate-200 text-slate-400 cursor-not-allowed shadow-none" 
                    : "bg-indigo-600 text-white hover:bg-indigo-700 hover:shadow-indigo-200 active:scale-95"
                )}
              >
                {isLoading ? (
                  <>
                    <Loader2 className="w-5 h-5 animate-spin" />
                    Analyzing...
                  </>
                ) : (
                  <>
                    Explain it to me
                    <ArrowRight className="w-5 h-5" />
                  </>
                )}
              </button>
            </div>
          </div>
        </motion.div>

        {/* Error Message */}
        <AnimatePresence>
          {error && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              className="bg-red-50 border border-red-100 text-red-600 p-4 rounded-xl mb-8 flex items-center gap-3"
            >
              <div className="w-8 h-8 bg-red-100 rounded-full flex items-center justify-center flex-shrink-0">
                <Sparkles className="w-4 h-4" />
              </div>
              <p className="text-sm font-medium">{error}</p>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Result Area */}
        <div ref={resultRef}>
          <AnimatePresence mode="wait">
            {explanation ? (
              <motion.div
                key="result"
                initial={{ opacity: 0, y: 40 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, type: "spring", damping: 20 }}
                className="bg-white rounded-3xl shadow-2xl shadow-slate-200/60 border border-slate-100 overflow-hidden"
              >
                <div className="bg-indigo-600 p-6 flex items-center justify-between">
                  <div className="flex items-center gap-3 text-white">
                    <BookOpen className="w-6 h-6" />
                    <h3 className="text-xl font-bold">Your Simple Explanation</h3>
                  </div>
                  <div className="flex gap-2">
                    <div className="w-2 h-2 rounded-full bg-white/20" />
                    <div className="w-2 h-2 rounded-full bg-white/40" />
                    <div className="w-2 h-2 rounded-full bg-white/60" />
                  </div>
                </div>
                
                <div className="p-8 sm:p-12 prose prose-slate max-w-none prose-headings:text-slate-900 prose-headings:font-bold prose-p:text-slate-600 prose-p:leading-relaxed prose-strong:text-indigo-600 prose-ul:list-disc prose-ol:list-decimal">
                  <ReactMarkdown
                    components={{
                      h1: ({ children }) => <h1 className="text-3xl mb-6 flex items-center gap-2">{children}</h1>,
                      h2: ({ children }) => <h2 className="text-2xl mt-10 mb-4 border-b border-slate-100 pb-2 flex items-center gap-2 text-indigo-900">{children}</h2>,
                      h3: ({ children }) => <h3 className="text-xl mt-8 mb-3 text-slate-800">{children}</h3>,
                      p: ({ children }) => <p className="mb-4 text-lg leading-relaxed">{children}</p>,
                      li: ({ children }) => <li className="mb-2 text-lg">{children}</li>,
                      strong: ({ children }) => <strong className="font-bold text-indigo-700 bg-indigo-50 px-1 rounded">{children}</strong>,
                      blockquote: ({ children }) => (
                        <blockquote className="border-l-4 border-indigo-500 bg-indigo-50/50 p-4 my-6 italic text-slate-700 rounded-r-lg">
                          {children}
                        </blockquote>
                      ),
                    }}
                  >
                    {explanation}
                  </ReactMarkdown>
                </div>

                <div className="bg-slate-50 p-8 border-t border-slate-100 flex flex-col sm:flex-row items-center justify-between gap-6">
                  <div className="flex items-center gap-4">
                    <div className="w-12 h-12 rounded-full bg-indigo-100 flex items-center justify-center text-indigo-600">
                      <GraduationCap className="w-6 h-6" />
                    </div>
                    <div>
                      <p className="text-sm font-bold text-slate-900">Ready for more?</p>
                      <p className="text-xs text-slate-500">Ask about another topic or dive deeper.</p>
                    </div>
                  </div>
                  <button 
                    onClick={() => {
                      window.scrollTo({ top: 0, behavior: 'smooth' });
                      setInput('');
                    }}
                    className="bg-white border border-slate-200 text-slate-700 px-6 py-2 rounded-xl font-bold hover:bg-slate-50 transition-all shadow-sm"
                  >
                    Start New Explanation
                  </button>
                </div>
              </motion.div>
            ) : isLoading ? (
              <motion.div
                key="loading"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="flex flex-col items-center justify-center py-20 text-slate-400"
              >
                <div className="relative w-20 h-20 mb-6">
                  <motion.div 
                    animate={{ rotate: 360 }}
                    transition={{ duration: 2, repeat: Infinity, ease: "linear" }}
                    className="absolute inset-0 border-4 border-indigo-100 border-t-indigo-600 rounded-full"
                  />
                  <div className="absolute inset-0 flex items-center justify-center">
                    <Search className="w-8 h-8 text-indigo-600/40" />
                  </div>
                </div>
                <p className="text-lg font-medium animate-pulse">Our AI Tutor is analyzing your content...</p>
                <p className="text-sm">Breaking down complex ideas into simple steps.</p>
              </motion.div>
            ) : (
              <motion.div
                key="empty"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="grid grid-cols-1 md:grid-cols-3 gap-6"
              >
                {[
                  {
                    icon: <History className="w-6 h-6 text-amber-500" />,
                    title: "Historical Context",
                    desc: "Learn why things happened and how they evolved over time."
                  },
                  {
                    icon: <Lightbulb className="w-6 h-6 text-indigo-500" />,
                    title: "Real-Life Examples",
                    desc: "See abstract concepts in action with relatable analogies."
                  },
                  {
                    icon: <GraduationCap className="w-6 h-6 text-emerald-500" />,
                    title: "Exam Ready",
                    desc: "Get the key points you need to ace your tests and interviews."
                  }
                ].map((item, i) => (
                  <div key={i} className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm hover:shadow-md transition-shadow">
                    <div className="mb-4">{item.icon}</div>
                    <h4 className="font-bold text-slate-800 mb-2">{item.title}</h4>
                    <p className="text-sm text-slate-500 leading-relaxed">{item.desc}</p>
                  </div>
                ))}
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </main>

      {/* Footer */}
      <footer className="bg-white border-t border-slate-200 py-12 mt-20">
        <div className="max-w-5xl mx-auto px-4 flex flex-col md:flex-row items-center justify-between gap-8">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-indigo-600 rounded-lg flex items-center justify-center">
              <GraduationCap className="text-white w-5 h-5" />
            </div>
            <span className="font-bold text-slate-800">AI Tutor</span>
          </div>
          <p className="text-sm text-slate-400">
            © 2026 AI Tutor. Built for students, lifelong learners, and the curious.
          </p>
          <div className="flex gap-6 text-sm font-medium text-slate-400">
            <span className="hover:text-indigo-600 cursor-pointer">Privacy</span>
            <span className="hover:text-indigo-600 cursor-pointer">Terms</span>
            <span className="hover:text-indigo-600 cursor-pointer">Contact</span>
          </div>
        </div>
      </footer>
    </div>
  );
}

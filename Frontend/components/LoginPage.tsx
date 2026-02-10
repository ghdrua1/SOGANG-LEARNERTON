import React, { useState } from 'react';
import { ArrowLeft, Mail, Lock, Github, Chrome } from 'lucide-react';

interface LoginPageProps {
  onLogin: () => void;
  onBack: () => void;
}

export const LoginPage: React.FC<LoginPageProps> = ({ onLogin, onBack }) => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    // Simulate login delay
    setTimeout(() => {
      setIsLoading(false);
      onLogin();
    }, 1500);
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col items-center justify-center p-6 animate-in fade-in zoom-in-95 duration-500">
      
      <button 
        onClick={onBack}
        className="absolute top-8 left-8 p-2 rounded-full hover:bg-zinc-200 text-zinc-500 transition-colors"
      >
        <ArrowLeft size={24} />
      </button>

      <div className="w-full max-w-md">
        
        {/* Brand Header */}
        <div className="text-center mb-10">
          <h1 className="text-3xl font-bold text-zinc-900 tracking-tighter mb-6">IP-Pilot</h1>
          <h2 className="text-2xl font-bold text-zinc-900 tracking-tight">Welcome back</h2>
          <p className="text-zinc-500 mt-2">IP-Pilot 계정으로 로그인하세요.</p>
        </div>

        {/* Login Card */}
        <div className="bg-white rounded-2xl shadow-xl shadow-zinc-200/60 border border-zinc-200 p-8">
          <form onSubmit={handleSubmit} className="space-y-6">
            
            {/* Email Input */}
            <div className="space-y-2">
              <label className="text-xs font-bold text-zinc-500 uppercase tracking-wide ml-1">이메일</label>
              <div className="relative group">
                <Mail className="absolute left-4 top-1/2 -translate-y-1/2 text-zinc-400 group-focus-within:text-emerald-500 transition-colors" size={18} />
                <input 
                  type="email" 
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full bg-zinc-50 border border-zinc-200 rounded-xl py-3 pl-11 pr-4 text-zinc-800 placeholder-zinc-400 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 transition-all"
                  placeholder="hello@example.com"
                  required
                />
              </div>
            </div>

            {/* Password Input */}
            <div className="space-y-2">
              <div className="flex justify-between items-center ml-1">
                 <label className="text-xs font-bold text-zinc-500 uppercase tracking-wide">비밀번호</label>
                 <a href="#" className="text-xs font-medium text-emerald-600 hover:text-emerald-700">비밀번호 찾기</a>
              </div>
              <div className="relative group">
                <Lock className="absolute left-4 top-1/2 -translate-y-1/2 text-zinc-400 group-focus-within:text-emerald-500 transition-colors" size={18} />
                <input 
                  type="password" 
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full bg-zinc-50 border border-zinc-200 rounded-xl py-3 pl-11 pr-4 text-zinc-800 placeholder-zinc-400 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 transition-all"
                  placeholder="••••••••"
                  required
                />
              </div>
            </div>

            {/* Submit Button */}
            <button 
              type="submit" 
              disabled={isLoading}
              className="w-full bg-black text-white font-bold py-3.5 rounded-xl hover:bg-zinc-800 transition-all shadow-lg hover:shadow-zinc-900/20 active:scale-[0.98] disabled:opacity-70 disabled:cursor-not-allowed flex justify-center items-center"
            >
              {isLoading ? (
                <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
              ) : '로그인'}
            </button>
          </form>

          {/* Divider */}
          <div className="relative my-8">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t border-zinc-100"></div>
            </div>
            <div className="relative flex justify-center text-xs">
              <span className="px-2 bg-white text-zinc-400 font-medium">Or continue with</span>
            </div>
          </div>

          {/* Social Login */}
          <div className="grid grid-cols-2 gap-4">
            <button className="flex items-center justify-center gap-2 py-2.5 border border-zinc-200 rounded-xl hover:bg-zinc-50 transition-colors font-medium text-zinc-600 text-sm">
              <Github size={18} /> GitHub
            </button>
            <button className="flex items-center justify-center gap-2 py-2.5 border border-zinc-200 rounded-xl hover:bg-zinc-50 transition-colors font-medium text-zinc-600 text-sm">
              <Chrome size={18} className="text-rose-500" /> Google
            </button>
          </div>
        </div>

        <p className="text-center mt-8 text-sm text-zinc-500">
          계정이 없으신가요? <a href="#" className="font-bold text-emerald-600 hover:text-emerald-700">회원가입</a>
        </p>

      </div>
    </div>
  );
};
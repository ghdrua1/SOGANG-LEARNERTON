import React from 'react';
import { ArrowRight, CheckCircle2 } from 'lucide-react';

interface HeroProps {
  onStart: () => void;
}

const Hero: React.FC<HeroProps> = ({ onStart }) => {
  return (
    <section className="min-h-screen flex flex-col items-center px-6 max-w-7xl mx-auto text-center pt-32 md:pt-48 pb-12 relative">
      
      {/* Main Content Wrapper - Centered vertically in the available space */}
      <div className="flex-1 flex flex-col items-center justify-center w-full mt-8">
        
        {/* Badge */}
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-zinc-100 border border-zinc-200 text-zinc-600 text-xs font-bold uppercase tracking-wide mb-10 animate-in fade-in slide-in-from-bottom-4 duration-700">
          <span className="w-2 h-2 rounded-full bg-emerald-500"></span>
          🤖 자율형 AI 에이전트 기반 실시간 진단
        </div>

        {/* Main Heading */}
        <h1 className="text-5xl md:text-7xl font-medium tracking-tight text-zinc-900 max-w-5xl leading-snug mb-12 animate-in fade-in slide-in-from-bottom-8 duration-1000">
          지식재산권의 바다를 <br />
          <span className="text-emerald-500 underline decoration-emerald-200 decoration-4 underline-offset-8">안전하게 항해하세요</span>
        </h1>

        {/* Subheading */}
        <p className="text-xl text-zinc-500 max-w-2xl mb-16 leading-relaxed animate-in fade-in slide-in-from-bottom-12 duration-1000 delay-100">
          1인 개발자와 스타트업을 위한 <strong>AI 지식재산권 검토 솔루션</strong>.<br className="hidden md:block"/>
          특허 검색부터 침해 리스크 분석까지, IP-Pilot에게 맡기세요
        </p>

        {/* CTA Button */}
        <div className="flex flex-col items-center animate-in fade-in slide-in-from-bottom-12 duration-1000 delay-200">
          <button 
              onClick={onStart}
              className="group flex items-center justify-center gap-3 bg-black text-white px-12 py-5 rounded-full text-xl font-bold hover:bg-zinc-800 transition-all shadow-xl hover:shadow-2xl hover:shadow-black/20 hover:-translate-y-1 min-w-[340px]"
          >
              무료로 분석 시작하기 
              <ArrowRight size={20} className="group-hover:translate-x-1 transition-transform" />
          </button>
        </div>

      </div>

      {/* Trust Indicators - Pushed to the bottom */}
      <div className="mt-auto pt-16 pb-8 flex flex-wrap justify-center gap-x-12 gap-y-4 text-sm text-zinc-500 animate-in fade-in duration-1000 delay-300">
        <div className="flex items-center gap-2">
            <CheckCircle2 size={16} className="text-zinc-400" /> 회원가입 없이 즉시 사용
        </div>
        <div className="flex items-center gap-2">
            <CheckCircle2 size={16} className="text-zinc-400" /> 데이터 저장 없이 즉시 파기
        </div>
        <div className="flex items-center gap-2">
            <CheckCircle2 size={16} className="text-zinc-400" /> KR/US 특허 DB 연동
        </div>
      </div>

    </section>
  );
};

export default Hero;
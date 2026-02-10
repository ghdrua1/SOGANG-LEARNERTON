
import React from 'react';
import { CheckCircle2, Scale, Split, RefreshCw, Siren, ArrowRight } from 'lucide-react';

const DeveloperSection: React.FC = () => {
  return (
    <section className="py-24 bg-[#111111] text-white overflow-hidden" id="demo">
      <div className="max-w-7xl mx-auto px-6">
        
        <div className="flex flex-col lg:flex-row gap-16 items-center">
            
            {/* Left: Description */}
            <div className="w-full lg:w-1/3">
                <div className="flex items-center gap-2 mb-6">
                    <div className="w-2 h-2 rounded-full bg-emerald-500"></div>
                    <span className="text-xs font-bold uppercase tracking-widest text-emerald-500">WORKFLOW</span>
                </div>
                <h2 className="text-4xl font-bold mb-6 leading-tight">
                    문제 발견에서 해결까지,<br />
                    <span className="text-zinc-500">단 한 번의 클릭.</span>
                </h2>
                <p className="text-zinc-400 text-lg mb-8 leading-relaxed">
                    IP-Pilot의 다단계 분석 파이프라인은 복잡한 리스크를 개발자가 이해하기 쉬운 언어로 변환합니다.
                </p>
                
                <div className="space-y-8">
                    {/* Step 1: Decompose */}
                    <div className="flex items-start gap-4 group">
                        <div className="w-12 h-12 rounded-full bg-zinc-800/50 border border-zinc-700 flex items-center justify-center shrink-0 text-zinc-400 group-hover:text-emerald-500 group-hover:border-emerald-500/50 transition-colors">
                            <Split size={24} />
                        </div>
                        <div>
                            <h4 className="text-white font-bold mb-2 text-lg">1. Decompose (분해)</h4>
                            <p className="text-sm text-zinc-500 leading-relaxed">당신의 복잡한 아이디어와 코드를 핵심 로직과 라이브러리 단위로 정밀 분해합니다.</p>
                        </div>
                    </div>

                    {/* Step 2: The Arena */}
                    <div className="flex items-start gap-4 group">
                        <div className="w-12 h-12 rounded-full bg-zinc-800/50 border border-zinc-700 flex items-center justify-center shrink-0 text-zinc-400 group-hover:text-emerald-500 group-hover:border-emerald-500/50 transition-colors">
                            <Scale size={24} />
                        </div>
                        <div>
                            <h4 className="text-white font-bold mb-2 text-lg">2. The Arena (시뮬레이션)</h4>
                            <p className="text-sm text-zinc-500 leading-relaxed">'공격(Challenger)'과 '방어(Defender)' 에이전트가 적대적 시뮬레이션을 통해 객관적인 리스크 점수를 도출합니다.</p>
                        </div>
                    </div>

                    {/* Step 3: Workaround */}
                    <div className="flex items-start gap-4 group">
                        <div className="w-12 h-12 rounded-full bg-zinc-800/50 border border-zinc-700 flex items-center justify-center shrink-0 text-zinc-400 group-hover:text-emerald-500 group-hover:border-emerald-500/50 transition-colors">
                            <RefreshCw size={24} />
                        </div>
                        <div>
                            <h4 className="text-white font-bold mb-2 text-lg">3. Workaround (해결)</h4>
                            <p className="text-sm text-zinc-500 leading-relaxed">위험 요소가 발견되면, AI 아키텍트가 특허를 우회할 수 있는 구체적인 기술적 대안 전략을 제안합니다.</p>
                        </div>
                    </div>
                </div>
            </div>

            {/* Right: Visual Demo (Dashboard View) */}
            <div className="w-full lg:w-2/3 relative">
                 {/* Glow Effect */}
                <div className="absolute -inset-4 bg-emerald-500/10 blur-3xl rounded-full opacity-40"></div>
                
                {/* App Window Frame */}
                <div className="relative bg-[#F4F4F5] rounded-xl border border-zinc-800 overflow-hidden shadow-2xl">
                     {/* Fake Browser Header */}
                     <div className="h-8 bg-white border-b border-zinc-200 flex items-center px-4 gap-2">
                        <div className="w-2.5 h-2.5 rounded-full bg-red-400"></div>
                        <div className="w-2.5 h-2.5 rounded-full bg-yellow-400"></div>
                        <div className="w-2.5 h-2.5 rounded-full bg-green-400"></div>
                     </div>

                     {/* Content Canvas */}
                     <div className="p-6 md:p-10 grid grid-cols-1 md:grid-cols-2 gap-6">
                        
                        {/* Card 1: Risk Score (White) */}
                        <div className="bg-white rounded-2xl p-6 shadow-sm border border-zinc-200 flex flex-col items-center justify-between min-h-[280px]">
                            <div className="flex items-center gap-2 mb-4 w-full">
                                <Siren size={16} className="text-orange-500"/>
                                <span className="text-xs font-bold text-zinc-400 uppercase tracking-wider">IP Risk Score</span>
                            </div>

                            {/* Gauge */}
                            <div className="relative w-48 h-24 mb-2">
                                {/* Simple SVG Gauge */}
                                <svg className="w-full h-full" viewBox="0 0 200 100" preserveAspectRatio="none">
                                    <path d="M20 90 A 80 80 0 0 1 180 90" fill="none" stroke="#f4f4f5" strokeWidth="20" strokeLinecap="round" />
                                    {/* Adjusted path for 42% -> Angle 104.4 deg -> x=80.1, y=12.5 */}
                                    <path d="M20 90 A 80 80 0 0 1 80.1 12.5" fill="none" stroke="#f97316" strokeWidth="20" strokeLinecap="round" />
                                </svg>
                                <div className="absolute inset-0 flex items-end justify-center pb-2">
                                     <span className="text-5xl font-bold text-zinc-900 tracking-tighter">42</span>
                                </div>
                            </div>
                            
                            <div className="px-3 py-1 bg-orange-50 text-orange-600 rounded-full text-[10px] font-bold border border-orange-100 mb-6">
                                MODERATE RISK
                            </div>

                            <p className="text-xs text-zinc-500 text-center leading-relaxed">
                                핵심 로직은 안전하나,<br/> 종속성 라이브러리 충돌 감지
                            </p>
                        </div>

                        {/* Card 2: Solution (Black) */}
                        <div className="bg-[#111] rounded-2xl p-6 shadow-xl text-white relative overflow-hidden flex flex-col justify-between min-h-[280px]">
                             {/* Background Icon */}
                             <RefreshCw className="absolute -right-4 -bottom-4 text-zinc-800/50 opacity-20 transform -rotate-12" size={140} />

                             <div className="relative z-10 flex flex-col h-full">
                                <div className="flex items-center gap-2 mb-6 text-emerald-400">
                                    <RefreshCw size={16} />
                                    <span className="text-xs font-bold uppercase tracking-wider">Architect Solution</span>
                                </div>
                                
                                <p className="text-sm text-zinc-300 leading-relaxed font-medium mb-8 flex-1">
                                    'crypto-lib' 모듈을 <span className="text-white font-bold">'tweetnacl-js'</span>(MIT)로 교체하거나, LGPL 준수를 위해 <span className="text-white font-bold">동적 링크 프로토콜</span>을 명확히 문서화하십시오.
                                </p>

                                <div className="w-full py-3 bg-zinc-800 rounded-lg text-xs font-bold text-white flex items-center justify-center gap-2 border border-zinc-700">
                                    <CheckCircle2 size={14} className="text-emerald-500" />
                                    검증된 대안입니다
                                </div>
                             </div>
                        </div>

                     </div>
                </div>
                
                {/* Caption below window */}
                <p className="text-center text-zinc-600 text-xs mt-6 font-medium">
                    * 이해를 돕기 위해 연출된 예시 화면입니다.
                </p>

            </div>

        </div>
      </div>
    </section>
  );
};

export default DeveloperSection;

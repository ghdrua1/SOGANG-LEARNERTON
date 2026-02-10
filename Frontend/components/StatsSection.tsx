import React from 'react';
import { Check, X, Minus } from 'lucide-react';

const StatsSection: React.FC = () => {
  return (
    <section className="py-24 bg-white" id="stats">
      <div className="max-w-7xl mx-auto px-6">
        <div className="flex items-center gap-2 mb-8">
            <div className="w-2 h-2 rounded-full bg-zinc-400"></div>
            <span className="text-xs font-bold uppercase tracking-widest text-zinc-500">Why IP-Pilot?</span>
        </div>

        <h2 className="text-4xl font-bold tracking-tight mb-16 max-w-3xl leading-tight">
            단순한 리스크 발견을 넘어,<br />
            <span className="text-emerald-600">실행 가능한 해결책</span>을 제시합니다.
        </h2>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 lg:gap-12">
            
            {/* Left Box: Time Problem (Timeline) */}
            <div className="bg-zinc-50 rounded-2xl p-8 border border-zinc-100 flex flex-col justify-between hover:border-zinc-300 transition-colors h-full">
                <div>
                    <h3 className="text-xl font-bold mb-8">몇 주가 걸리던 일을 단 3분 만에.</h3>
                    
                    {/* Timeline visualization */}
                    <div className="relative pl-8 space-y-10 before:content-[''] before:absolute before:left-[11px] before:top-2 before:bottom-2 before:w-px before:bg-zinc-200">
                        <div className="relative">
                            <div className="absolute -left-[29px] w-3 h-3 rounded-full bg-zinc-300 border-4 border-zinc-50 box-content"></div>
                            <div className="text-[10px] text-zinc-400 uppercase tracking-wide mb-1">전통적인 프로세스</div>
                            <div className="text-sm font-medium text-zinc-600">초기 상담 및 계약 검토 (2주 소요)</div>
                        </div>
                        <div className="relative">
                            <div className="absolute -left-[29px] w-3 h-3 rounded-full bg-zinc-300 border-4 border-zinc-50 box-content"></div>
                            <div className="text-[10px] text-zinc-400 uppercase tracking-wide mb-1">선행 기술 조사</div>
                            <div className="text-sm font-medium text-zinc-600">수동 검색 및 결과 리포트 수령 (1주 추가)</div>
                        </div>
                         <div className="relative">
                            <div className="absolute -left-[29px] w-3 h-3 rounded-full bg-emerald-500 border-4 border-zinc-50 shadow-lg shadow-emerald-200 box-content"></div>
                            <div className="text-[10px] text-emerald-600 font-bold uppercase tracking-wide mb-1">IP-Pilot Instant</div>
                            <div className="text-base font-bold text-emerald-600">AI 실시간 진단 및 우회 전략 제안 (3분)</div>
                        </div>
                    </div>
                </div>

                <div className="mt-12 pt-8 border-t border-zinc-200/50">
                    <p className="text-sm text-zinc-500 leading-relaxed italic">
                        "시간이 곧 경쟁력인 스타트업에게 속도는 생명입니다. 명백한 리스크를 즉시 필터링하고, 개발 속도를 유지하세요."
                    </p>
                </div>
            </div>

            {/* Right Box: Feature Comparison Table */}
            <div className="bg-zinc-50 rounded-2xl p-8 border border-zinc-100 flex flex-col hover:border-zinc-300 transition-colors h-full">
                <h3 className="text-xl font-bold mb-8">솔루션 비교 (Comparison)</h3>

                <div className="flex-1 overflow-x-auto">
                    <table className="w-full text-sm text-left border-collapse">
                        <thead>
                            <tr className="text-zinc-400 text-[10px] uppercase tracking-wider border-b border-zinc-200">
                                <th className="pb-4 font-medium pl-2">구분</th>
                                <th className="pb-4 font-medium text-center px-2">전통적 컨설팅</th>
                                <th className="pb-4 font-medium text-center px-2">일반 LLM (GPT)</th>
                                <th className="pb-4 font-medium text-emerald-600 text-center px-2">IP-Pilot</th>
                            </tr>
                        </thead>
                        <tbody className="text-zinc-600">
                            <tr className="border-b border-zinc-200/50 hover:bg-zinc-100/50 transition-colors">
                                <td className="py-4 pl-2 font-bold text-zinc-800">소요 시간</td>
                                <td className="py-4 text-center text-xs">2주 ~ 4주</td>
                                <td className="py-4 text-center text-xs">즉시</td>
                                <td className="py-4 text-center font-bold text-emerald-600 text-xs">즉시 (3분)</td>
                            </tr>
                            <tr className="border-b border-zinc-200/50 hover:bg-zinc-100/50 transition-colors">
                                <td className="py-4 pl-2 font-bold text-zinc-800">데이터 범위</td>
                                <td className="py-4 text-center text-xs">키워드 검색</td>
                                <td className="py-4 text-center text-xs">학습 데이터 (구형)</td>
                                <td className="py-4 text-center font-bold text-emerald-600 text-xs">실시간 특허 DB</td>
                            </tr>
                            <tr className="border-b border-zinc-200/50 hover:bg-zinc-100/50 transition-colors">
                                <td className="py-4 pl-2 font-bold text-zinc-800">코드 문맥 이해</td>
                                <td className="py-4 text-center"><div className="flex justify-center"><Minus size={16} className="text-zinc-300"/></div></td>
                                <td className="py-4 text-center"><div className="flex justify-center"><Check size={16} className="text-zinc-400"/></div></td>
                                <td className="py-4 text-center"><div className="flex justify-center"><Check size={18} className="text-emerald-500 stroke-[3]"/></div></td>
                            </tr>
                            <tr className="hover:bg-zinc-100/50 transition-colors">
                                <td className="py-4 pl-2 font-bold text-zinc-800">해결책(우회 전략)</td>
                                <td className="py-4 text-center"><div className="flex justify-center"><X size={16} className="text-zinc-300"/></div></td>
                                <td className="py-4 text-center"><div className="flex justify-center"><Check size={16} className="text-zinc-400"/></div></td>
                                <td className="py-4 text-center"><span className="inline-block px-2 py-1 bg-emerald-100 text-emerald-700 rounded text-[10px] font-bold">우회 전략·가이드</span></td>
                            </tr>
                        </tbody>
                    </table>
                </div>

                <p className="text-xs text-zinc-400 mt-6">
                    단순한 검색을 넘어, 개발자가 바로 적용할 수 있는 <strong>기술적 우회 전략과 가이드</strong>를 제안하는 것이 핵심 차이입니다.
                </p>
            </div>

        </div>
      </div>
    </section>
  );
};

export default StatsSection;
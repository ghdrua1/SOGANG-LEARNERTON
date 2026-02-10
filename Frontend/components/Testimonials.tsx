import React from 'react';
import { ArrowRight } from 'lucide-react';

const Testimonials: React.FC = () => {
  return (
    <section className="py-24 bg-zinc-50">
      <div className="max-w-7xl mx-auto px-6">
        
        <div className="flex items-center justify-between mb-12">
            <h2 className="text-3xl font-medium tracking-tight max-w-xl">
                이미 <span className="text-zinc-500">선도적인 금융, 법률, 보험 팀들이 신뢰하고 있습니다.</span>
            </h2>
            <button className="bg-black text-white px-5 py-2 rounded-full text-sm hover:bg-zinc-800 transition-colors hidden md:block">
                더 많은 사례 보기
            </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            
            {/* Card 1 - Alaris */}
            <div className="bg-[#C5C8B9] rounded-xl p-10 flex flex-col justify-between min-h-[500px] relative overflow-hidden group">
                <div className="z-10">
                    <h3 className="text-sm font-bold uppercase tracking-widest text-zinc-800 mb-16">ALARIS</h3>
                    
                    <p className="text-2xl md:text-3xl font-serif text-zinc-900 leading-tight mb-12">
                        "우리가 복잡한 문제를 가져오면, IP-Pilot은 명확성을 제공합니다. 몇 시간 만에 해결책을 제시하여 우리 팀의 혁신 속도를 재정의하고 있습니다."
                    </p>
                </div>
                
                <div className="z-10 grid grid-cols-2 gap-8 border-t border-black/10 pt-8">
                    <div>
                        <div className="text-xs font-bold uppercase text-zinc-600 mb-1">비용 절감</div>
                        <div className="text-3xl font-medium text-zinc-900">1/10배</div>
                    </div>
                     <div>
                        <div className="text-xs font-bold uppercase text-zinc-600 mb-1">해결 시간</div>
                        <div className="text-3xl font-medium text-zinc-900">Hours</div>
                    </div>
                </div>

                <div className="absolute bottom-8 right-8 z-10 w-10 h-10 bg-white rounded-full flex items-center justify-center cursor-pointer hover:scale-110 transition-transform">
                    <ArrowRight size={16} />
                </div>
            </div>

            {/* Card 2 - Image + Quote */}
            <div className="grid grid-rows-2 gap-8">
                <div className="relative rounded-xl overflow-hidden h-full group">
                    <img src="https://picsum.photos/600/400" alt="Handshake" className="w-full h-full object-cover grayscale group-hover:grayscale-0 transition-all duration-700" />
                </div>
                
                 <div className="bg-white border border-zinc-200 rounded-xl p-8 flex flex-col justify-between relative">
                    <div className="flex items-center gap-2 mb-4">
                        <div className="w-8 h-8 bg-black text-white rounded-full flex items-center justify-center font-bold text-xs">C</div>
                        <span className="font-bold text-sm">Certainty</span>
                    </div>
                    <p className="text-xl font-medium text-zinc-800 leading-snug">
                        "우리는 수천 개의 정책 문서를 자동으로 수집하고 구조화하는 데 IP-Pilot을 사용합니다. 매 분기마다 몇 주의 시간을 절약해 줍니다."
                    </p>
                    <div className="flex items-center gap-3 mt-6">
                        <div className="w-8 h-8 rounded-full bg-zinc-200 overflow-hidden">
                             <img src="https://picsum.photos/id/64/100/100" className="w-full h-full object-cover" />
                        </div>
                        <div className="text-xs">
                            <div className="font-bold text-zinc-900">Sarah Jenkins</div>
                            <div className="text-zinc-500">CTO, Certainty Software</div>
                        </div>
                    </div>
                 </div>
            </div>

        </div>
      </div>
    </section>
  );
};

export default Testimonials;
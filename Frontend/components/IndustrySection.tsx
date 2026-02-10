
import React from 'react';
import { Database, Globe2, Wrench } from 'lucide-react';

const IndustrySection: React.FC = () => {
  return (
    <section className="py-24 bg-zinc-50 border-t border-zinc-100" id="features">
      <div className="max-w-7xl mx-auto px-6">
        
        <div className="text-center mb-16">
            <h2 className="text-3xl font-bold tracking-tight mb-4">
                단순 검색이 아닙니다. <span className="text-emerald-600">'특허 침해 가능성'을 진단합니다.</span>
            </h2>
            <p className="text-zinc-500">
                IP-Pilot은 전문가의 검증 로직을 AI로 구현하여 실질적인 기술적 솔루션을 제공합니다.
            </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          
          {/* Card 1 */}
          <div className="bg-white p-8 rounded-2xl border border-zinc-200 shadow-sm hover:shadow-md transition-shadow">
             <div className="w-12 h-12 bg-blue-50 rounded-xl flex items-center justify-center text-blue-600 mb-6">
                <Database size={24} />
             </div>
             <h3 className="text-xl font-bold mb-2">690+ License Vector DB</h3>
             <p className="text-sm text-zinc-500 leading-relaxed mb-4">
                MIT, Apache, GPL 등 전 세계 표준 라이선스(SPDX) 원문을 로컬 벡터 DB에 완벽하게 구축하여 할루시네이션 없는 근거를 제시합니다.
             </p>
             <div className="flex flex-wrap gap-2">
                <span className="px-2 py-1 bg-zinc-100 text-zinc-600 text-[10px] font-bold rounded">SPDX Standards</span>
                <span className="px-2 py-1 bg-zinc-100 text-zinc-600 text-[10px] font-bold rounded">No Hallucination</span>
             </div>
          </div>

          {/* Card 2 */}
          <div className="bg-white p-8 rounded-2xl border border-zinc-200 shadow-sm hover:shadow-md transition-shadow">
             <div className="w-12 h-12 bg-emerald-50 rounded-xl flex items-center justify-center text-emerald-600 mb-6">
                <Globe2 size={24} />
             </div>
             <h3 className="text-xl font-bold mb-2">Real-time Patent Hunter</h3>
             <p className="text-sm text-zinc-500 leading-relaxed mb-4">
                Google Patents와 USPTO(미국특허청) 데이터를 실시간으로 크롤링하여, 내 아이디어와 가장 유사한 선행 기술을 집요하게 찾아냅니다.
             </p>
             <div className="flex flex-wrap gap-2">
                <span className="px-2 py-1 bg-zinc-100 text-zinc-600 text-[10px] font-bold rounded">USPTO Live</span>
                <span className="px-2 py-1 bg-zinc-100 text-zinc-600 text-[10px] font-bold rounded">Deep Crawling</span>
             </div>
          </div>

          {/* Card 3 */}
          <div className="bg-white p-8 rounded-2xl border border-zinc-200 shadow-sm hover:shadow-md transition-shadow">
             <div className="w-12 h-12 bg-orange-50 rounded-xl flex items-center justify-center text-orange-600 mb-6">
                <Wrench size={24} />
             </div>
             <h3 className="text-xl font-bold mb-2">Auto-Fix Architect</h3>
             <p className="text-sm text-zinc-500 leading-relaxed mb-4">
                단순히 "위험하다"고 경고만 하지 않습니다. 특허 침해를 방지하면서도 기능은 유지하는 <strong>'기술적 우회 설계(Technical Workaround)'</strong>를 제안합니다.
             </p>
             <div className="flex flex-wrap gap-2">
                <span className="px-2 py-1 bg-zinc-100 text-zinc-600 text-[10px] font-bold rounded">우회 전략</span>
                <span className="px-2 py-1 bg-zinc-100 text-zinc-600 text-[10px] font-bold rounded">Workaround</span>
             </div>
          </div>

        </div>
      </div>
    </section>
  );
};

export default IndustrySection;

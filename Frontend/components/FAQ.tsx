import React, { useState } from 'react';
import { Plus, Minus } from 'lucide-react';

const FAQ: React.FC = () => {
  return (
    <section className="py-24 bg-[#111111] text-white border-t border-zinc-800" id="faq">
      <div className="max-w-4xl mx-auto px-6">
        
        <div className="flex items-center gap-2 mb-12">
            <div className="w-2 h-2 rounded-full bg-zinc-500"></div>
            <span className="text-xs font-bold uppercase tracking-widest text-zinc-500">FAQs</span>
        </div>

        <div className="flex flex-col md:flex-row justify-between items-start mb-16 gap-8">
            <h2 className="text-4xl font-medium">
                궁금한 점이 있으신가요?<br />
                <span className="text-zinc-500">답변을 확인하세요.</span>
            </h2>
            
            {/* Contact CTA - Simple Text Style */}
            <div className="text-right shrink-0">
                 <p className="text-sm text-zinc-400 mb-2">더 궁금한 점이 있으신가요?</p>
                 <div className="inline-block relative group">
                    <span
                        className="text-emerald-500 text-sm font-bold hover:underline cursor-pointer"
                    >
                        개발자에게 문의하기 →
                    </span>
                    {/* Hover Tooltip */}
                    <div className="absolute right-0 mt-2 px-3 py-1 rounded-md bg-zinc-900 text-xs text-emerald-100 border border-emerald-500/40 shadow-lg opacity-0 translate-y-1 pointer-events-none group-hover:opacity-100 group-hover:translate-y-0 transition-all duration-200 whitespace-nowrap">
                        leehonggyum@gmail.com
                    </div>
                 </div>
            </div>
        </div>

        <div className="space-y-4">
            <AccordionItem 
                question="IP-Pilot은 정확히 무엇인가요?" 
                answer={
                    <>
                        IP-Pilot은 법무팀이 없는 1인 개발자와 스타트업을 위한 AI 지식재산권(IP) 리스크 관리 솔루션입니다.<br/><br/>
                        단순히 검색만 하는 것이 아니라, 내 아이디어와 코드를 분석하여 특허 침해 가능성과 오픈소스 라이선스 위반 여부를 진단하고, 문제가 발견되면 이를 해결할 수 있는 <strong>기술적 회피 설계(Workaround)</strong>까지 제안합니다.
                    </>
                } 
            />
            <AccordionItem 
                question="ChatGPT에게 물어보는 것과 무엇이 다른가요?" 
                answer={
                    <>
                        ChatGPT는 일반적인 조언을 해주지만, 최신 특허 데이터나 구체적인 라이선스 규정을 실시간으로 검증하지는 못합니다.<br/><br/>
                        IP-Pilot은 LangGraph 기반의 멀티 에이전트 시스템입니다. '특허청 서버 실시간 크롤링'과 '690여 종의 라이선스 원문 DB(RAG)'를 기반으로 <strong>사실에 입각한 근거(Evidence)</strong>를 제시하며, AI 검사와 변호사가 <strong>적대적 토론(Debate)</strong>을 통해 할루시네이션을 최소화한 객관적인 결과를 도출합니다.
                    </>
                } 
            />
            <AccordionItem 
                question="소스코드를 업로드해도 안전한가요? (보안 정책)" 
                answer={
                    <>
                        네, 절대적으로 안전합니다.<br/>
                        사용자가 업로드한 코드는 분석 목적으로만 일시적으로 사용되며, 분석이 완료되는 즉시 서버 메모리에서 영구 삭제됩니다. 우리는 귀하의 코드를 별도로 저장하거나, AI 모델 학습에 절대 사용하지 않습니다. (Stateless Architecture)
                    </>
                } 
            />
            <AccordionItem 
                question="아직 코드가 없고 아이디어만 있는데 분석이 가능한가요?" 
                answer={
                    <>
                        네, 가능합니다. IP-Pilot은 'Dual-Track(이중 트랙)' 분석 기술을 사용합니다.<br/><br/>
                        <strong>아이디어 모드:</strong> 입력하신 텍스트에서 기술적 특징을 추출하여 특허 검색 및 선행 기술 조사를 수행합니다.<br/>
                        <strong>코드 모드:</strong> 소스코드를 함수 단위로 분해하고 사용된 라이브러리를 정밀 스캔하여 라이선스 충돌 및 구현 로직의 특허 침해를 분석합니다.
                    </>
                } 
            />
             <AccordionItem 
                question="분석 결과(리스크 점수)는 법적 효력이 있나요?" 
                answer={
                    <>
                        IP-Pilot이 제공하는 리포트는 기술적 분석에 기반한 '사전 진단' 결과입니다.<br/><br/>
                        이는 개발 단계에서 리스크를 조기에 발견하고 수정하는 데 큰 도움을 주지만, 변호사가 작성한 법률 의견서와 같은 법적 효력은 갖지 않습니다. 매우 중요하고 민감한 사안의 경우, IP-Pilot의 리포트를 참고자료로 하여 변리사 등 전문가와 상담하시기를 권장합니다.
                    </>
                } 
            />
             <AccordionItem 
                question="'회피 설계(Workaround)'가 무엇인가요?" 
                answer={
                    <>
                        단순히 "위험하다"고 경고만 하고 끝난다면 진정한 해결책이 아닙니다.<br/><br/>
                        IP-Pilot의 Architect(해결사) 에이전트는 리스크가 감지된 로직을 분석하여, <strong>특허를 침해하지 않도록 어떻게 바꾸면 좋은지</strong>에 대한 <strong>기술적 우회 전략과 가이드</strong>를 제안합니다. 필요 시 핵심 수정 예시(스니펫)나 대안 라이브러리 방향도 함께 안내합니다.
                    </>
                } 
            />
        </div>

      </div>
    </section>
  );
};

const AccordionItem: React.FC<{question: string, answer: React.ReactNode}> = ({ question, answer }) => {
    const [isOpen, setIsOpen] = useState(false);

    return (
        <div className="border-b border-zinc-800 py-6">
            <button 
                className="w-full flex items-center justify-between text-left group"
                onClick={() => setIsOpen(!isOpen)}
            >
                <span className={`text-lg font-medium transition-colors ${isOpen ? 'text-white' : 'text-zinc-400 group-hover:text-white'}`}>
                    {question}
                </span>
                <span className="text-zinc-500 shrink-0 ml-4">
                    {isOpen ? <Minus size={20} /> : <Plus size={20} />}
                </span>
            </button>
            <div className={`overflow-hidden transition-all duration-300 ease-in-out ${isOpen ? 'max-h-96 opacity-100 mt-4' : 'max-h-0 opacity-0'}`}>
                <p className="text-zinc-500 leading-relaxed text-sm pr-12">
                    {answer}
                </p>
            </div>
        </div>
    )
}

export default FAQ;
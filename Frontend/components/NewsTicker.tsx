import React from 'react';

const NewsTicker: React.FC = () => {
  const newsItems = [
    "[속보] 유망 스타트업 A사, 오픈소스 라이선스 위반으로 '서비스 강제 중단' 위기",
    "[단독] \"내 아이디어와 똑같네?\"... 대기업 B사, 개인 개발자에 '특허 침해' 경고장 발송",
    "[이슈] 1인 개발자 C씨, \"GPL 라이브러리인 줄 모르고 썼다가...\" 소스코드 전면 공개 처지",
    "[경제] 핀테크 D사, 경쟁사와 '결제 로직' 유사성 분쟁... 100억 대 손해배상 소송 휘말려",
    "[Tech] 깃허브 Copilot이 짠 코드 썼다가 저작권 소송? ... 개발자들 '법적 공황' 상태"
  ];

  return (
    <div className="bg-black text-white py-3 overflow-hidden whitespace-nowrap border-y border-zinc-800 relative z-20">
      <div className="inline-block animate-marquee">
        {newsItems.map((item, index) => (
          <span key={index} className="mx-8 text-sm font-medium">
            <span className="text-red-500 font-bold mr-2">BREAKING</span>
            {item}
          </span>
        ))}
        {/* Duplicate for seamless loop */}
        {newsItems.map((item, index) => (
          <span key={`dup-${index}`} className="mx-8 text-sm font-medium">
            <span className="text-red-500 font-bold mr-2">BREAKING</span>
            {item}
          </span>
        ))}
      </div>
      <style>{`
        @keyframes marquee {
          0% { transform: translateX(0); }
          100% { transform: translateX(-50%); }
        }
        .animate-marquee {
          display: inline-block;
          animation: marquee 40s linear infinite;
        }
      `}</style>
    </div>
  );
};

export default NewsTicker;
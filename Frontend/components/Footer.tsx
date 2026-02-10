import React from 'react';

const Footer: React.FC = () => {
  return (
    <footer className="bg-[#111111] text-zinc-400 py-12 border-t border-zinc-800">
      <div className="max-w-7xl mx-auto px-6 flex flex-col md:flex-row justify-between items-center gap-6">
        
        {/* Left Side: Logo & Copyright */}
        <div className="flex items-center gap-2">
            <span className="text-white text-xl font-bold tracking-tighter">IP-Pilot</span>
            <span className="text-xs text-zinc-600 border-l border-zinc-700 pl-2 ml-2">
                © 2026 IP-Pilot Project.
            </span>
        </div>

        {/* Right Side: Disclaimer (No Social Icons) */}
        <div className="flex items-center">
            <div className="text-[11px] text-zinc-600 text-center md:text-right md:whitespace-nowrap">
                본 서비스는 법률 자문이 아니며, 제공되는 분석 결과는 전문가의 검토를 대체할 수 없는 참고용 정보입니다.
            </div>
        </div>

      </div>
    </footer>
  );
};

export default Footer;
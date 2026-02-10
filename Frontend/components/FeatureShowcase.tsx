
import React, { useState, useEffect, useRef } from 'react';
import { 
    ShieldAlert, CheckCircle2, Gavel, Loader2, RefreshCw, FileText, 
    Cpu, Search, Scale, ShieldCheck, Terminal, Siren, Wrench, ExternalLink, Sparkles, ChevronRight
} from 'lucide-react';
import { PieChart, Pie, Cell, ResponsiveContainer } from 'recharts';
import { AnalysisStage, LogEntry, ChatMessage, SimulationResult } from '../types';

interface FeatureShowcaseProps {
    stage: AnalysisStage;
    logs: LogEntry[];
    chatMessages: ChatMessage[];
    result: SimulationResult | null;
}

const steps = [
  { id: 'analyzing', label: '구조 분석', icon: Cpu },
  { id: 'searching', label: '특허 검색', icon: Search },
  { id: 'checking', label: '규정 검토', icon: ShieldCheck },
  { id: 'debating', label: '적대적 검증', icon: Scale },
];

const FeatureShowcase: React.FC<FeatureShowcaseProps> = ({ stage, logs, chatMessages, result }) => {
  const [activeTab, setActiveTab] = useState<'feed' | 'arena' | 'dashboard'>('feed');
  const [arenaAvatarImageOk, setArenaAvatarImageOk] = useState(true); // 캐릭터 이미지 로드 성공 여부
  const scrollRef = useRef<HTMLDivElement>(null);
  const logsEndRef = useRef<HTMLDivElement>(null);
  const arenaChatEndRef = useRef<HTMLDivElement>(null);

  // Auto-switch tabs based on stage
  useEffect(() => {
    if (stage === 'analyzing' || stage === 'searching' || stage === 'checking') {
        setActiveTab('feed');
    } else if (stage === 'debating') {
        setActiveTab('arena');
    } else if (stage === 'complete') {
        setActiveTab('dashboard');
    }
  }, [stage]);

  // Auto-scroll logs (Feed 탭)
  useEffect(() => {
    if (activeTab === 'feed') {
        logsEndRef.current?.scrollIntoView({ behavior: "smooth" });
    }
  }, [logs, activeTab]);

  // Arena: 새 토론 메시지가 올 때마다 맨 아래로 스크롤 (실감나는 채팅 효과)
  useEffect(() => {
    if (activeTab === 'arena' && chatMessages.length > 0) {
        arenaChatEndRef.current?.scrollIntoView({ behavior: "smooth" });
    }
  }, [chatMessages.length, activeTab]);

  // 솔루션 설명부에서 마크다운(**, ### 등) 제거용 헬퍼
  const stripSimpleMarkdown = (text: string) =>
    text
      .replace(/```[\s\S]*$/g, '')               // 남아 있을 수 있는 코드 블록 잘라내기
      .replace(/\*\*(.+?)\*\*/g, '$1')           // **bold** → bold
      .replace(/#{1,6}\s*/g, '')                 // ### Heading → Heading
      .trim();

  const getStepStatus = (stepId: string) => {
    const stages: AnalysisStage[] = ['idle', 'analyzing', 'searching', 'checking', 'debating', 'complete'];
    const currentIndex = stages.indexOf(stage);
    const stepIndex = stages.indexOf(stepId as AnalysisStage);

    if (stage === 'complete') return 'completed';
    if (currentIndex === stepIndex) return 'active';
    if (currentIndex > stepIndex) return 'completed';
    return 'pending';
  };

  // Chart Data Helpers
  const gaugeData = result ? [
    { name: 'Risk', value: result.score },
    { name: 'Safe', value: 100 - result.score },
  ] : [];
  const isHighRisk = result ? result.score >= 70 : false;
  const isMediumRisk = result ? result.score >= 30 && result.score < 70 : false;
  const riskColor = isHighRisk ? '#EF4444' : isMediumRisk ? '#F59E0B' : '#10B981';

  return (
    <div className="grid grid-cols-1 lg:grid-cols-4 gap-8 h-[800px] lg:h-[700px]">
      
      {/* Left Sidebar Navigation */}
      <div className="flex flex-col space-y-4">
        <div className="mb-6 px-2">
            <h3 className="text-xs font-bold text-zinc-400 uppercase tracking-widest mb-1">Pipeline Stages</h3>
            <p className="text-sm text-zinc-500">실시간 분석 진행 상황</p>
        </div>

        <button 
            onClick={() => setActiveTab('feed')}
            className={`text-left p-4 rounded-xl border transition-all duration-300 group relative overflow-hidden ${
                activeTab === 'feed' 
                ? 'bg-zinc-900 border-zinc-900 text-white shadow-lg' 
                : 'bg-white border-zinc-200 text-zinc-500 hover:bg-zinc-50 hover:border-zinc-300'
            }`}
        >
            <div className="flex items-center justify-between mb-2">
                <div className={`p-2 rounded-lg ${activeTab === 'feed' ? 'bg-zinc-800' : 'bg-zinc-100'}`}>
                    <Terminal size={18} />
                </div>
                {activeTab === 'feed' && <div className="w-2 h-2 rounded-full bg-orange-500 animate-pulse"></div>}
            </div>
            <h4 className="font-bold text-lg mb-1">Live Agent Feed</h4>
            <p className={`text-xs ${activeTab === 'feed' ? 'text-zinc-400' : 'text-zinc-400'}`}>실시간 작업 로그</p>
        </button>

        <button 
            onClick={() => setActiveTab('arena')}
            className={`text-left p-4 rounded-xl border transition-all duration-300 group relative overflow-hidden ${
                activeTab === 'arena' 
                ? 'bg-zinc-900 border-zinc-900 text-white shadow-lg' 
                : 'bg-white border-zinc-200 text-zinc-500 hover:bg-zinc-50 hover:border-zinc-300'
            }`}
        >
            <div className="flex items-center justify-between mb-2">
                <div className={`p-2 rounded-lg ${activeTab === 'arena' ? 'bg-zinc-800' : 'bg-zinc-100'}`}>
                    <Scale size={18} />
                </div>
                {activeTab === 'arena' && <div className="w-2 h-2 rounded-full bg-blue-500 animate-pulse"></div>}
            </div>
            <h4 className="font-bold text-lg mb-1">The Arena</h4>
            <p className={`text-xs ${activeTab === 'arena' ? 'text-zinc-400' : 'text-zinc-400'}`}>적대적 시뮬레이션</p>
        </button>

        <button 
            onClick={() => setActiveTab('dashboard')}
            className={`text-left p-4 rounded-xl border transition-all duration-300 group relative overflow-hidden ${
                activeTab === 'dashboard' 
                ? 'bg-zinc-900 border-zinc-900 text-white shadow-lg' 
                : 'bg-white border-zinc-200 text-zinc-500 hover:bg-zinc-50 hover:border-zinc-300'
            }`}
        >
            <div className="flex items-center justify-between mb-2">
                <div className={`p-2 rounded-lg ${activeTab === 'dashboard' ? 'bg-zinc-800' : 'bg-zinc-100'}`}>
                    <ShieldCheck size={18} />
                </div>
                {activeTab === 'dashboard' && <div className="w-2 h-2 rounded-full bg-emerald-500"></div>}
            </div>
            <h4 className="font-bold text-lg mb-1">Risk Dashboard</h4>
            <p className={`text-xs ${activeTab === 'dashboard' ? 'text-zinc-400' : 'text-zinc-400'}`}>최종 리스크 분석</p>
        </button>
      </div>

      {/* Main Content Area */}
      <div className="lg:col-span-3 bg-white rounded-2xl border border-zinc-200 shadow-sm p-6 relative overflow-hidden flex flex-col h-full">
            <div className="absolute inset-0 bg-[radial-gradient(#e5e7eb_1px,transparent_1px)] [background-size:16px_16px] opacity-30 pointer-events-none"></div>
            
            {/* --- FEED TAB CONTENT --- */}
            {activeTab === 'feed' && (
                <div className="relative w-full h-full flex flex-col animate-in fade-in zoom-in duration-500 z-10">
                    
                    {/* Visual Progress Bar */}
                    <div className="flex justify-between items-center mb-8 px-12 relative">
                         <div className="absolute top-1/2 left-8 right-8 h-[1px] bg-zinc-100 -z-10 -translate-y-1/2"></div>
                         {steps.map((step) => {
                            const status = getStepStatus(step.id);
                            const Icon = step.icon;
                            return (
                                <div key={step.id} className="flex flex-col items-center gap-2 relative bg-white px-4">
                                    <div className={`
                                        w-10 h-10 rounded-xl flex items-center justify-center transition-all duration-500 border shadow-sm
                                        ${status === 'active' ? 'bg-zinc-900 text-white border-zinc-900 scale-110 shadow-lg' : ''}
                                        ${status === 'completed' ? 'bg-white text-emerald-600 border-emerald-200' : ''}
                                        ${status === 'pending' ? 'bg-white text-zinc-300 border-zinc-100' : ''}
                                    `}>
                                        <Icon size={16} />
                                    </div>
                                    <span className={`text-[10px] font-bold uppercase tracking-wider ${status === 'pending' ? 'text-zinc-300' : 'text-zinc-900'}`}>
                                        {step.label}
                                    </span>
                                </div>
                            );
                        })}
                    </div>

                    {/* Terminal Window */}
                    <div className="flex-1 bg-zinc-900 rounded-xl overflow-hidden flex flex-col shadow-2xl shadow-zinc-200 mx-4 mb-4">
                        <div className="bg-zinc-800 px-4 py-2 flex items-center justify-between border-b border-zinc-700">
                             <div className="flex items-center gap-2">
                                <div className="flex gap-1.5">
                                    <div className="w-2.5 h-2.5 rounded-full bg-red-500"></div>
                                    <div className="w-2.5 h-2.5 rounded-full bg-yellow-500"></div>
                                    <div className="w-2.5 h-2.5 rounded-full bg-green-500"></div>
                                </div>
                                <span className="ml-2 text-xs font-mono text-zinc-400">ip_pilot_runtime.log</span>
                             </div>
                             {stage !== 'idle' && stage !== 'complete' && (
                                <div className="flex items-center gap-2 px-2 py-0.5 rounded bg-zinc-900/50">
                                    <Loader2 size={10} className="animate-spin text-emerald-500"/>
                                    <span className="text-[10px] text-emerald-500 font-mono font-bold">PROCESSING</span>
                                </div>
                             )}
                        </div>
                        <div className="flex-1 overflow-y-auto p-4 space-y-2 font-mono text-xs md:text-sm" ref={scrollRef}>
                            {logs.length === 0 && (
                                <div className="text-zinc-600 text-center mt-32 italic">Waiting for input stream...</div>
                            )}
                            {logs.map((log) => (
                                <div key={log.id} className="flex items-start gap-3 animate-in slide-in-from-left-2 duration-300 group hover:bg-white/5 p-0.5 rounded px-2">
                                    <div className="min-w-[60px] text-zinc-600 select-none pt-0.5 text-[10px]">{log.timestamp.split('T')[1]?.substring(0,8)}</div>
                                    <div className={`font-bold min-w-[70px] ${
                                        log.agent === 'SEARCH' ? 'text-blue-400' :
                                        log.agent === 'LEGAL' ? 'text-purple-400' :
                                        log.agent === 'JUDGE' ? 'text-orange-400' :
                                        'text-zinc-500'
                                    }`}>{log.agent}</div>
                                    <div className={`${
                                        log.type === 'warning' ? 'text-yellow-400' :
                                        log.type === 'success' ? 'text-emerald-400' :
                                        'text-zinc-300'
                                    }`}>
                                        {log.message}
                                    </div>
                                </div>
                            ))}
                            <div ref={logsEndRef} />
                        </div>
                    </div>
                </div>
            )}

            {/* --- ARENA TAB CONTENT --- */}
            {activeTab === 'arena' && (
                <div className="w-full h-full flex flex-col space-y-6 animate-in slide-in-from-right-8 duration-500 relative z-10 overflow-y-auto px-4 pb-4">
                    <div className="sticky top-0 w-full text-center border-b border-zinc-100 pb-4 bg-white/95 backdrop-blur-md z-20 flex flex-col items-center pt-2">
                        <div className="flex items-center gap-2 px-3 py-1 rounded-full bg-zinc-100 border border-zinc-200 text-zinc-600 text-[10px] font-bold uppercase tracking-wider mb-2">
                             <Scale size={10} /> Simulation #IP-2026
                        </div>
                        <p className="text-xs text-zinc-400">적대적 생성(Adversarial) 검증 프로세스</p>
                    </div>

                    {chatMessages.length === 0 && (
                        <div className="flex flex-col items-center justify-center h-full text-zinc-300">
                            <Gavel size={64} className="mb-6 opacity-10" />
                            <p>시뮬레이션 대기 중. 분석이 시작되면 에이전트가 활성화됩니다.</p>
                        </div>
                    )}

                    {chatMessages.map((msg) => {
                        const isChallenger = msg.role === 'challenger';
                        return (
                            <div key={msg.id} className={`flex w-full ${isChallenger ? 'justify-start' : 'justify-end'}`}>
                                <div className={`flex gap-4 max-w-[85%] ${isChallenger ? 'flex-row' : 'flex-row-reverse'}`}>
                                    {/* Avatar: 검사(빨강)·변호사(파랑) 캐릭터 이미지 각각 사용 */}
                                    <div className="flex flex-col items-center gap-1 shrink-0 mt-2">
                                        <div className={`w-12 h-12 rounded-xl border-2 shadow-sm overflow-hidden flex items-center justify-center bg-white ${
                                            isChallenger ? 'border-red-200' : 'border-blue-200'
                                        }`}>
                                            {arenaAvatarImageOk ? (
                                                <img
                                                    src={isChallenger ? '/arena-prosecutor.png' : '/arena-defender.png'}
                                                    alt={isChallenger ? '검사' : '변호사'}
                                                    className="h-full w-full object-contain"
                                                    onError={() => setArenaAvatarImageOk(false)}
                                                />
                                            ) : (
                                                <>{isChallenger ? <ShieldAlert size={22} /> : <ShieldCheck size={22} />}</>
                                            )}
                                        </div>
                                        <span className="text-[10px] font-bold text-zinc-400 uppercase tracking-wide">{isChallenger ? '검사' : '변호사'}</span>
                                    </div>
                                    
                                    {/* Bubble */}
                                    <div className={`p-5 rounded-2xl text-sm shadow-sm border relative transition-all hover:shadow-md ${
                                        isChallenger 
                                        ? 'bg-white border-red-100 text-zinc-700 rounded-tl-none' 
                                        : 'bg-white border-blue-100 text-zinc-700 rounded-tr-none'
                                    }`}>
                                        <p className="leading-relaxed text-zinc-800">{msg.text}</p>
                                        
                                        {/* Citations */}
                                        {msg.citations && msg.citations.length > 0 && (
                                            <div className={`mt-4 pt-3 border-t border-dashed ${isChallenger ? 'border-red-100' : 'border-blue-100'}`}>
                                                <div className="flex items-center gap-1 mb-2">
                                                    <Sparkles size={12} className={isChallenger ? 'text-red-400' : 'text-blue-400'} />
                                                    <span className="text-[10px] font-bold text-zinc-400 uppercase tracking-wider">참조된 근거 (Evidence)</span>
                                                </div>
                                                <div className="flex flex-wrap gap-2">
                                                    {msg.citations.map((cite, idx) => (
                                                        <div key={idx} className="flex items-center gap-1.5 text-xs bg-zinc-50 px-2 py-1.5 rounded border border-zinc-200 hover:border-zinc-300 transition-colors cursor-help" title="View citation Source">
                                                            <ExternalLink size={10} className="text-zinc-400"/>
                                                            <span className="font-mono text-zinc-600 truncate max-w-[150px]">{cite}</span>
                                                        </div>
                                                    ))}
                                                </div>
                                            </div>
                                        )}
                                    </div>
                                </div>
                            </div>
                        )
                    })}
                    <div ref={arenaChatEndRef} />
                </div>
            )}

{/* --- DASHBOARD TAB CONTENT (여기를 통째로 바꾸세요) --- */}
            {activeTab === 'dashboard' && (
                <div className="w-full h-full flex flex-col items-center justify-start animate-in fade-in zoom-in duration-500 z-10 overflow-y-auto p-8">
                     {result ? (
                         <div className="w-full max-w-5xl grid grid-cols-1 lg:grid-cols-2 gap-8 items-start">
                            
                            {/* LEFT COLUMN: Score + References */}
                            <div className="space-y-6">
                                {/* Score Card */}
                                <div className="bg-white border border-zinc-200 rounded-2xl p-6 shadow-xl shadow-zinc-200/50 relative overflow-hidden flex flex-col items-center text-center">
                                    <div className="flex items-center gap-2 mb-6">
                                        {isHighRisk ? <Siren size={20} className="text-red-500"/> : <CheckCircle2 size={20} className="text-emerald-500"/>}
                                        <h3 className="text-sm font-bold text-zinc-500 uppercase tracking-wider">IP Risk Score</h3>
                                    </div>
                                    <div className="h-40 w-full relative mb-4">
                                        <ResponsiveContainer width="100%" height="100%">
                                            <PieChart>
                                                <Pie data={gaugeData} cx="50%" cy="80%" startAngle={180} endAngle={0} innerRadius={60} outerRadius={85} paddingAngle={0} dataKey="value" stroke="none">
                                                    <Cell fill={riskColor} />
                                                    <Cell fill="#f4f4f5" />
                                                </Pie>
                                            </PieChart>
                                        </ResponsiveContainer>
                                        <div className="absolute top-[65%] left-1/2 transform -translate-x-1/2 -translate-y-1/2 text-center">
                                            <span className="text-6xl font-bold text-zinc-900 tracking-tighter block">{result.score}</span>
                                        </div>
                                    </div>
                                    <div className={`px-4 py-1 rounded-full text-xs font-bold border mb-6`} style={{ color: riskColor, borderColor: riskColor, backgroundColor: `${riskColor}10` }}>
                                        {isHighRisk ? 'CRITICAL RISK DETECTED' : isMediumRisk ? 'MODERATE RISK' : 'SAFE TO PROCEED'}
                                    </div>
                                    <div className="w-full pt-6 border-t border-zinc-100 text-left max-h-40 overflow-y-auto pr-1">
                                         <h4 className="text-xs font-bold text-zinc-400 uppercase tracking-wider mb-2">Analysis Summary</h4>
                                         <p className="text-sm text-zinc-600 leading-relaxed whitespace-pre-wrap">{result.verdict}</p>
                                    </div>
                                </div>

                                {/* Cited References (Score 아래로 이동) */}
                                <div className="bg-white border border-zinc-200 rounded-2xl p-6">
                                     <h4 className="text-xs font-bold text-zinc-400 uppercase tracking-wider mb-4">Cited References</h4>
                                     <div className="flex flex-col gap-2">
                                        {result.references.map((ref, idx) => (
                                            <a 
                                                key={idx} 
                                                href={ref.url} 
                                                target="_blank"
                                                rel="noopener noreferrer" 
                                                className="flex items-center justify-between gap-3 bg-zinc-50 border border-zinc-100 px-3 py-3 rounded-lg text-sm text-zinc-600 hover:text-blue-600 hover:border-blue-200 hover:bg-blue-50 transition-all group"
                                            >
                                                <div className="flex items-center gap-2 truncate">
                                                    <FileText size={14} className="text-zinc-400 group-hover:text-blue-500"/>
                                                    <span className="truncate">{ref.title}</span>
                                                </div>
                                                <ExternalLink size={12} className="shrink-0 opacity-0 group-hover:opacity-100 transition-opacity" />
                                            </a>
                                        ))}
                                    </div>
                                </div>
                            </div>

                            {/* RIGHT COLUMN: Solution Only */}
                            <div>
                                {(isHighRisk || isMediumRisk) && result.workaround && (
                                    <div className="bg-zinc-900 rounded-2xl p-6 text-white relative overflow-hidden group shadow-lg">
                                        <Wrench className="absolute -right-6 -bottom-6 text-zinc-800 transform rotate-12 group-hover:rotate-0 transition-transform duration-500" size={100} />
                                        <div className="relative z-10">
                                            <div className="flex items-center gap-2 mb-4 text-emerald-400">
                                                <RefreshCw size={18} />
                                                <span className="text-xs font-bold uppercase tracking-wider">Architect Solution (우회 전략)</span>
                                            </div>
                                            
                                            {/* 텍스트와 코드를 분리해서 예쁘게 보여주는 로직 + 솔루션 영역 자체 스크롤 */}
                                            <div className="text-sm text-zinc-300 leading-relaxed font-medium max-h-[32rem] overflow-y-auto pr-1">
                                                {/* 설명 부분 */}
                                                <div className="mb-4 whitespace-pre-wrap">
                                                    {stripSimpleMarkdown(result.workaround.split('```')[0])}
                                                </div>
                                                {/* 코드 블록 부분 (있을 경우만 표시) */}
                                                {result.workaround.includes('```') && (
                                                    <div className="bg-black/50 p-3 rounded-lg border border-zinc-700 font-mono text-xs overflow-x-auto text-emerald-300">
                                                        <pre className="whitespace-pre">
                                                            {result.workaround.split('```')[1]?.replace(/^python|^javascript/i, '').trim()}
                                                        </pre>
                                                    </div>
                                                )}
                                            </div>
                                        </div>
                                    </div>
                                )}
                            </div>

                         </div>
                     ) : (
                         <div className="flex flex-col items-center text-zinc-400 animate-pulse">
                            <Loader2 size={48} className="mb-4 animate-spin opacity-20"/>
                            <p>분석 결과 생성 대기 중...</p>
                         </div>
                     )}
                </div>
            )}
      </div>
    </div>
  );
};

export default FeatureShowcase;

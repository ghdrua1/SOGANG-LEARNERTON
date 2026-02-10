// 파일명: src/components/AnalysisPage.tsx

import React, { useState, useRef, useEffect } from 'react';
import { FileCode, Lightbulb, ArrowRight, UploadCloud, Loader2, ArrowLeft } from 'lucide-react';
import FeatureShowcase from './FeatureShowcase'; // 결과 표시 컴포넌트
import { AnalysisStage, ChatMessage, LogEntry, SimulationResult, InputMode } from '../types'; // 타입 정의

// [수정됨] Mock 데이터 import 제거 (실제 백엔드 데이터 사용)
// import { MOCK_LOGS, MOCK_DEBATE, MOCK_RESULT } from '../constants'; 

interface AnalysisPageProps {
  onBack: () => void;
}

export const AnalysisPage: React.FC<AnalysisPageProps> = ({ onBack }) => {
  // --- 상태 관리 (State) ---
  const [inputType, setInputType] = useState<InputMode>('idea');
  
  // 사용자 입력 텍스트 또는 파일 내용이 여기에 저장됩니다.
  const [text, setText] = useState(''); 
  // 파일 업로드 시 파일명을 보여주기 위한 상태
  const [uploadedFileName, setUploadedFileName] = useState<string | null>(null);

  // 분석 진행 상태 및 결과 데이터
  const [stage, setStage] = useState<AnalysisStage>('idle');
  const [logs, setLogs] = useState<LogEntry[]>([]);
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>([]);
  const [result, setResult] = useState<SimulationResult | null>(null);

  const simulationRef = useRef<ReturnType<typeof setTimeout>[]>([]);
  const patentMetadataRef = useRef<any[]>([]); // <--- 이 줄을 추가하세요!

  // Cleanup on unmount (타이머 정리)
  useEffect(() => {
    return () => {
      simulationRef.current.forEach(clearTimeout);
    };
  }, []);

  // --- 헬퍼 함수: 로그 추가 ---
  const addLog = (logData: Omit<LogEntry, 'id' | 'timestamp'>) => {
    setLogs(prev => [...prev, {
      id: Math.random().toString(36).substr(2, 9),
      timestamp: new Date().toISOString(),
      ...logData
    }]);
  };

  // --- [신규 기능] 파일 업로드 핸들러 ---
  const handleFileUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      
      // 파일을 읽어서 텍스트로 변환 후 state에 저장
      reader.onload = (e) => {
        const content = e.target?.result as string;
        setText(content);
        setUploadedFileName(file.name);
        // 파일이 로드되었음을 로그로 알림 (선택 사항)
        console.log(`File loaded: ${file.name}`);
      };
      
      reader.readAsText(file); // 텍스트 파일로 읽기
    }
  };

  // --- [핵심 수정] 실제 백엔드 API 연동 분석 함수 ---
  const startAnalysis = async () => {
    // 유효성 검사: 입력된 내용이 없으면 경고
    if (!text) {
      alert(inputType === 'idea' ? "아이디어를 입력해주세요." : "분석할 코드 파일을 업로드해주세요.");
      return;
    }

    // 1. 분석 시작 전 상태 초기화
    setStage('analyzing');
    setLogs([]);
    setChatMessages([]);
    setResult(null);
    simulationRef.current.forEach(clearTimeout);
    simulationRef.current = [];

    addLog({ agent: 'SYSTEM', type: 'info', message: '백엔드 AI 엔진에 분석 요청 전송 중...' });

    // 2. 백엔드로 보낼 데이터 준비 (FormData 사용)
    const formData = new FormData();
    formData.append('input_type', inputType);
    formData.append('original_input', text);

    try {
      // 3. 백엔드 API 호출 (POST /analyze)
      // 주의: 백엔드 서버가 http://localhost:8000 에서 실행 중이어야 합니다.
      const response = await fetch('http://localhost:8000/analyze', {
        method: 'POST',
        body: formData,
      });

      if (!response.body) throw new Error("서버로부터 응답 스트림을 받을 수 없습니다.");
      
      const reader = response.body.getReader();
      const decoder = new TextDecoder();

      // 4. 실시간 스트리밍 데이터 처리 루프
      while (true) {
        const { value, done } = await reader.read();
        
        // 스트림이 끝나면 종료 처리
        if (done) {
          setStage('complete');
          addLog({ agent: 'SYSTEM', type: 'success', message: '모든 분석 프로세스가 완료되었습니다.' });
          break;
        }

        // 청크 데이터를 텍스트로 디코딩
        const chunk = decoder.decode(value, { stream: true });
        // NDJSON(Newline Delimited JSON) 형식이므로 줄바꿈으로 분리
        const lines = chunk.split('\n').filter(line => line.trim());

        for (const line of lines) {
          try {
            // JSON 파싱: { node: "노드이름", data: { ... } }
            const { node, data } = JSON.parse(line);

            // --- 5. 백엔드 노드별 UI 업데이트 로직 ---
            
            if (node === 'decomposer') {
              const summary = data.log_summary as { library_count?: number; libraries?: string[]; logic_steps_count?: number } | undefined;
              const libs = data.detected_libraries as string[] | undefined;
              const libCount = summary?.library_count ?? libs?.length ?? 0;
              const libList = summary?.libraries ?? libs ?? [];
              const stepCount = summary?.logic_steps_count ?? 0;
              const libText = libList.length ? `: ${libList.join(', ')}` : '';
              addLog({
                agent: 'SYSTEM',
                type: 'info',
                message: stepCount
                  ? `코드 구조 분석 완료. 로직 단계 ${stepCount}개 추출, 라이브러리 ${libCount}개 탐지${libText}`
                  : `코드 구조 분석 완료. 라이브러리 ${libCount}개 탐지${libText}`,
              });
            }
            else if (node === 'scanner') {
              setStage('searching');
              const queries = data.search_queries as { technical_domain?: string; keywords?: string[] } | undefined;
              const domain = queries?.technical_domain ?? '';
              const keywords = queries?.keywords ?? [];
              const domainText = domain ? ` [기술 분야: ${domain}]` : '';
              addLog({
                agent: 'SEARCH',
                type: 'info',
                message: `특허 검색 전략 수립${domainText}. 검색 키워드: ${keywords.join(', ')}`,
              });
            }
            else if (node === 'investigator') {
              patentMetadataRef.current = data.patent_metadata || [];
              const summary = data.log_summary as { candidates_found?: number; scored_count?: number; selected_count?: number; selected_ids?: string[] } | undefined;
              const candidates = summary?.candidates_found ?? 0;
              const scored = summary?.scored_count ?? 0;
              const selected = summary?.selected_count ?? patentMetadataRef.current.length;
              const ids = summary?.selected_ids as string[] | undefined;
              const idText = ids?.length ? ` (${ids.join(', ')})` : '';
              addLog({
                agent: 'SEARCH',
                type: 'success',
                message: candidates
                  ? `후보 ${candidates}개 검색 → ${scored}개 연관성 분석 완료 → 상위 ${selected}개 특허 선별${idText}`
                  : `${patentMetadataRef.current.length}개의 유사 특허 원문 확보.`,
              });
            }
            else if (node === 'researcher') {
              setStage('checking');
              const summary = data.log_summary as { license_sources?: string[] } | undefined;
              const sources = summary?.license_sources ?? [];
              const sourceText = sources.length ? ` 참조: ${sources.join(', ')}` : '';
              addLog({
                agent: 'LEGAL',
                type: 'info',
                message: sources.length ? `로컬 라이선스 DB 대조 완료.${sourceText}` : '로컬 라이선스 DB 대조 완료.',
              });
            }
            // Multi-Turn 토론: 로그에는 "적대적 시뮬레이션 시작" 한 번만, 이후 "판사 채점 완료"만 표시
            else if (node === 'prosecutor') {
              setStage('debating');
              const messages = data.debate_messages as { role: string; content: string }[] | undefined;
              const isFirst = messages && messages.length === 1;
              if (isFirst) {
                addLog({ agent: 'JUDGE', type: 'info', message: '적대적 시뮬레이션 시작' });
              }
              if (messages?.length) {
                const courtMsgs: ChatMessage[] = messages.map((m: any, i: number) => ({
                  id: `turn-${i}`,
                  role: m.role === 'prosecutor' ? 'challenger' : 'defender',
                  text: m.content || '',
                  citations: [],
                }));
                setChatMessages(courtMsgs);
              }
            }
            else if (node === 'defender') {
              const messages = data.debate_messages as { role: string; content: string }[] | undefined;
              if (messages?.length) {
                const courtMsgs: ChatMessage[] = messages.map((m: any, i: number) => ({
                  id: `turn-${i}`,
                  role: m.role === 'prosecutor' ? 'challenger' : 'defender',
                  text: m.content || '',
                  citations: [],
                }));
                setChatMessages(courtMsgs);
              }
            }
            else if (node === 'judge') {
              const summary = data.log_summary as { risk_grade?: string; similarity_score?: number; legal_risk_score?: number; license_risk_score?: number } | undefined;
              const score = data.risk_score ?? 0;
              const grade = summary?.risk_grade ?? (score <= 25 ? 'Safe' : score <= 50 ? 'Low' : score <= 75 ? 'Moderate' : 'Critical');
              const sim = summary?.similarity_score;
              const legal = summary?.legal_risk_score;
              const lic = summary?.license_risk_score;
              const detailText = [sim, legal, lic].every((n) => typeof n === 'number')
                ? ` 유사도 ${sim} / 법적 ${legal} / 라이선스 ${lic} → 종합 ${score}점 (${grade})`
                : ` 종합 ${score}점 (${grade})`;
              addLog({
                agent: 'JUDGE',
                type: 'info',
                message: `판사 채점 완료.${detailText}`,
              });
              // 대화는 이미 prosecutor/defender에서 쌓여 있음. 판사는 점수/판결만 반영
              setResult({
                score: data.risk_score ?? 0,
                verdict: data.final_report ?? '',
                references: patentMetadataRef.current.map((p: any) => ({
                  title: `[특허] ${p.id}: ${p.title ? p.title.substring(0, 30) : '제목 없음'}...`,
                  url: p.url,
                })),
                workaround: '솔루션 생성 대기 중...',
              });
            }
            // 구버전 백엔드(단일 arena 노드) 폴백
            else if (node === 'arena') {
              setStage('debating');
              addLog({ agent: 'JUDGE', type: 'info', message: 'AI 에이전트 간의 적대적 검증 시작.' });
              let courtMsgs: ChatMessage[] = [];
              if (data.debate_turns && Array.isArray(data.debate_turns)) {
                courtMsgs = data.debate_turns.map((turn: any, index: number) => ({
                  id: `turn-${index}`,
                  role: turn.speaker.includes('검사') ? 'challenger' : 'defender',
                  text: turn.argument,
                  citations: turn.evidence ? [turn.evidence] : [],
                }));
              } else {
                const transcript = data.debate_transcript || '';
                courtMsgs = [
                  { id: 'p1', role: 'challenger', text: transcript.slice(0, 200) + '...' },
                  { id: 'd1', role: 'defender', text: '반론을 준비 중입니다...' },
                ];
              }
              setChatMessages(courtMsgs);
              setResult({
                score: data.risk_score,
                verdict: data.final_report,
                references: patentMetadataRef.current.map((p: any) => ({
                  title: `[특허] ${p.id}: ${p.title ? p.title.substring(0, 30) : '제목 없음'}...`,
                  url: p.url,
                })),
                workaround: '솔루션 생성 대기 중...',
              });
            } 
            else if (node === 'architect') {
              const codeLen = typeof data.safe_code === 'string' ? data.safe_code.length : 0;
              addLog({
                agent: 'SYSTEM',
                type: 'success',
                message: codeLen ? `우회 전략 제안 완료. (참고 예시 ${codeLen}자)` : '우회 전략 제안 완료.',
              });
              setResult(prev => prev ? {
                  ...prev,
                  workaround: data.safe_code
                    ? `${data.workaround}\n\n\`\`\`\n${data.safe_code}\n\`\`\``
                    : data.workaround,
              } : null);
            }
            else if (node === 'error') {
              const friendly = "개발자의 지갑 사정으로 AI가 잠시 말을 아낍니다 ㅠㅠ 💸\nAPI 크레딧 소진으로 현재 요청을 처리할 수 없습니다 ⛔";
              addLog({
                agent: 'SYSTEM',
                type: 'error',
                message: friendly + (data?.message ? `\n\n(상세: ${data.message})` : ''),
              });
              setStage('idle');
            }

          } catch (e) {
            console.warn("데이터 파싱 중 경미한 오류 (무시 가능):", line);
          }
        }
      }
    } catch (error) {
      console.error("Analysis failed:", error);
      const friendly = "개발자의 지갑 사정으로 AI가 잠시 말을 아낍니다 ㅠㅠ 💸\nAPI 크레딧 소진 또는 서버 연결 문제로 현재 요청을 처리할 수 없습니다 ⛔";
      addLog({ agent: 'SYSTEM', type: 'error', message: friendly });
      // 에러 시 상태 초기화하지 않고 로그를 보여줌
    }
  };

  // --- Render Input View (입력 화면) ---
  if (stage === 'idle') {
    return (
      <div className="min-h-screen bg-zinc-50 pt-24 pb-12 px-6 animate-in fade-in duration-500">
        <div className="max-w-4xl mx-auto">
          
          <button 
            onClick={onBack}
            className="flex items-center gap-2 text-zinc-500 hover:text-zinc-900 mb-8 transition-colors text-sm font-medium"
          >
            <ArrowLeft size={16} /> 메인으로 돌아가기
          </button>

          <div className="text-center mb-10">
            <h1 className="text-3xl md:text-4xl font-bold text-zinc-900 mb-4">새로운 분석 시작</h1>
            <p className="text-zinc-500">아이디어나 소스코드를 입력하면 4개의 AI 에이전트가 분석을 시작합니다.</p>
          </div>

          <div className="bg-white rounded-2xl shadow-xl shadow-zinc-200/50 border border-zinc-200 overflow-hidden">
            {/* Header / Controls */}
            <div className="border-b border-zinc-100 p-6 bg-zinc-50/50 flex flex-col md:flex-row justify-between items-center gap-4">
               <div className="flex bg-white p-1 rounded-lg border border-zinc-200 shadow-sm">
                  <button 
                      onClick={() => setInputType('idea')}
                      className={`flex items-center gap-2 px-6 py-2.5 rounded-md text-sm font-bold transition-all ${inputType === 'idea' ? 'bg-zinc-900 text-white shadow-md' : 'text-zinc-500 hover:text-zinc-900'}`}
                  >
                      <Lightbulb size={16} /> 아이디어
                  </button>
                  <button 
                      onClick={() => setInputType('code')}
                      className={`flex items-center gap-2 px-6 py-2.5 rounded-md text-sm font-bold transition-all ${inputType === 'code' ? 'bg-zinc-900 text-white shadow-md' : 'text-zinc-500 hover:text-zinc-900'}`}
                  >
                      <FileCode size={16} /> 소스코드
                  </button>
              </div>

            </div>

            {/* Input Area */}
            <div className="p-6 md:p-8 min-h-[300px]">
              {inputType === 'idea' ? (
                  <textarea 
                      className="w-full h-64 outline-none resize-none text-lg text-zinc-800 placeholder:text-zinc-300 leading-relaxed bg-zinc-50 border border-zinc-200 rounded-xl p-6 focus:bg-white focus:ring-2 focus:ring-black/5 focus:border-zinc-300 transition-all"
                      placeholder={"분석하고 싶은 아이디어의 핵심 기능, 기술적 특징, 비즈니스 모델을 구체적으로 설명해주세요.\n\n예시: 블록체인을 활용한 분산형 클라우드 스토리지 시스템으로, 사용자의 유휴 저장공간을 활용하여..."}
                      value={text}
                      onChange={(e) => setText(e.target.value)}
                      autoFocus
                  ></textarea>
              ) : (
                  // [수정됨] 파일 업로드 기능이 작동하도록 label과 input 태그로 변경
                  <label className="w-full h-64 flex flex-col items-center justify-center border-2 border-dashed border-zinc-200 rounded-xl bg-zinc-50 hover:bg-zinc-50/80 text-zinc-400 hover:border-zinc-400 hover:text-zinc-600 transition-all cursor-pointer group">
                      {uploadedFileName ? (
                          // 파일이 업로드된 경우
                          <div className="text-center">
                              <div className="w-16 h-16 bg-emerald-50 rounded-full shadow-sm border border-emerald-100 flex items-center justify-center mb-4 mx-auto">
                                <FileCode size={32} className="text-emerald-500" />
                              </div>
                              <span className="text-base font-bold text-emerald-600">파일 로드 완료!</span>
                              <span className="text-xs text-zinc-500 mt-2 block font-mono bg-white px-2 py-1 rounded border border-zinc-100">{uploadedFileName}</span>
                              <span className="text-[10px] text-zinc-400 mt-1 block">(클릭하여 변경)</span>
                          </div>
                      ) : (
                          // 파일 업로드 전 상태
                          <div className="text-center">
                              <div className="w-16 h-16 bg-white rounded-full shadow-sm border border-zinc-100 flex items-center justify-center mb-4 mx-auto group-hover:scale-110 transition-transform">
                                <UploadCloud size={32} className="text-zinc-300 group-hover:text-zinc-600" />
                              </div>
                              <span className="text-base font-medium">여기를 클릭하여 파일 업로드</span>
                              <span className="text-xs text-zinc-400 mt-2 block">.py, .js, .java, .txt 등 (텍스트 파일)</span>
                          </div>
                      )}
                      
                      {/* 실제 파일 입력 (숨김 처리) */}
                      <input 
                          type="file" 
                          className="hidden" 
                          onChange={handleFileUpload} 
                          // 텍스트로 읽을 수 있는 주요 코드 확장자 허용
                          accept=".py,.js,.jsx,.ts,.tsx,.java,.c,.cpp,.h,.html,.css,.json,.md,.txt" 
                      />
                  </label>
              )}
            </div>

            {/* Footer / Action */}
            <div className="p-6 border-t border-zinc-100 bg-zinc-50 flex justify-end">
               <button 
                  onClick={startAnalysis}
                  // 아이디어 모드일 땐 텍스트가 없으면 비활성화, 코드 모드일 땐 텍스트(파일내용)가 없으면 비활성화
                  disabled={!text}
                  className="flex items-center gap-2 bg-zinc-900 text-white px-8 py-4 rounded-xl text-lg font-bold hover:bg-black transition-all shadow-lg hover:shadow-xl hover:-translate-y-0.5 disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none"
               >
                  {inputType === 'code' ? '코드 정밀 진단하기' : '아이디어 분석하기'} <ArrowRight size={20} />
               </button>
            </div>
          </div>

          <div className="mt-8 text-center space-y-2">
               <p className="text-xs text-zinc-400">
                🔒 256-bit 암호화 전송 | ⚡️ 분석 후 즉시 데이터 파기
               </p>
               <p className="text-[10px] text-zinc-300">
                본 서비스가 제공하는 분석 결과는 참고용 정보이며, 법률적 효력을 갖는 감정이 아닙니다. 정확한 판단을 위해서는 반드시 변리사 등 전문가와 상담하시기 바랍니다.
               </p>
          </div>
        </div>
      </div>
    );
  }

  // --- Render Results View (결과 화면) ---
  return (
    <div className="min-h-screen bg-zinc-50 animate-in fade-in duration-700">
       {/* Simple Header for Analysis Mode */}
       <div className="bg-white border-b border-zinc-200 px-6 py-4 flex items-center justify-between sticky top-0 z-40">
           <div className="flex items-center gap-2 text-zinc-900">
               <span className="text-lg font-bold tracking-tight">IP-Pilot</span>
               <span className="text-zinc-300">|</span>
               <span className="text-sm font-medium text-zinc-600">Analysis Console</span>
               <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse ml-2"></span>
           </div>
           <button 
            onClick={() => { setStage('idle'); setText(''); setUploadedFileName(null); }}
            className="text-sm font-medium text-zinc-500 hover:text-zinc-900 border border-zinc-200 px-3 py-1.5 rounded-lg hover:bg-zinc-50 transition-colors"
           >
             새 분석 시작
           </button>
       </div>

       <div className="pt-8 pb-20 px-6 max-w-[1400px] mx-auto">
          {/* FeatureShowcase 컴포넌트에 실제 상태 전달 */}
          <FeatureShowcase 
              stage={stage}
              logs={logs}
              chatMessages={chatMessages}
              result={result}
          />
       </div>
    </div>
  );
};
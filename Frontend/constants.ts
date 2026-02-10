
import { LogEntry, ChatMessage, SimulationResult } from './types';

// Mock Logs sequence (Korean)
export const MOCK_LOGS: Omit<LogEntry, 'id' | 'timestamp'>[] = [
  { agent: 'SYSTEM', type: 'info', message: 'IP-Pilot 프로토콜 v2.4 초기화 중...' },
  { agent: 'SYSTEM', type: 'info', message: '입력 데이터 파싱 및 핵심 기술 청구항 식별 중...' },
  { agent: 'SEARCH', type: 'info', message: 'Google Patents API 연결 (Global Scope)...' },
  { agent: 'SEARCH', type: 'success', message: 'US/KR 데이터베이스에서 유사 선행 기술 3건 발견.' },
  { agent: 'LEGAL', type: 'info', message: 'OSS 라이선스 호환성 분석 (MIT vs GPL v3)...' },
  { agent: 'LEGAL', type: 'warning', message: "'crypto-lib' 서브모듈에서 라이선스 충돌 가능성 감지." },
  { agent: 'JUDGE', type: 'info', message: '적대적 검증(Adversarial Verification) 시작: Challenger 및 Defender 에이전트 활성화.' },
];

// Mock Court Debate (Korean)
export const MOCK_DEBATE: ChatMessage[] = [
  {
    id: '1',
    role: 'challenger',
    text: '제안된 "분산 노드 동기화" 알고리즘은 미국 특허 US 10,123,456호와 기술적 유사도가 높습니다. 특히 타임스탬프 해싱 로직이 선행 기술의 청구항 1과 85% 이상 일치합니다.',
    citations: ['US Patent 10,123,456 청구항 1', '분산형 타임키핑 방법론']
  },
  {
    id: '2',
    role: 'defender',
    text: '반론입니다. 사용자의 구현은 "공간 증명(Proof of Space)" 메커니즘을 기반으로 하며, 인용된 특허의 "작업 증명(Proof of Work)" 방식과는 기술적 해결 원리가 근본적으로 다릅니다.',
    citations: ['기술 아키텍처 문서 v1.2', '섹션 3.4: 합의 메커니즘']
  },
  {
    id: '3',
    role: 'challenger',
    text: '기술적 차이는 인정되나, 특정 타원 곡선 라이브러리의 호출 방식은 GPL 라이선스 코드베이스의 파생 저작물로 간주될 위험이 있어, 귀하의 독점 소프트웨어(Closed Source) 배포 정책과 충돌합니다.',
  },
  {
    id: '4',
    role: 'defender',
    text: '라이브러리 사용은 확인되었습니다. 그러나 이는 동적 링크(Dynamic Linking) 방식으로 호출되며, LGPL 예외 조항에 따라 메인 코드베이스의 라이선스 전염성을 차단할 수 있도록 설계되었습니다.',
  }
];

// Mock Final Result (Korean)
export const MOCK_RESULT: SimulationResult = {
  score: 65,
  verdict: "중간 수준의 리스크(Moderate Risk)가 감지되었습니다. 핵심 로직은 합의 메커니즘의 기술적 차이로 인해 직접적인 특허 침해 가능성이 낮으나, 종속성(Dependency) 라이브러리의 라이선스 호환성 검토가 필요합니다.",
  references: [
    { title: "US Patent 10,123,456", url: "https://patents.google.com/" },
    { title: "GPL v3 라이선스 전문", url: "https://opensource.org/licenses/gpl-3.0" }
  ],
  workaround: "'crypto-lib' 모듈을 'tweetnacl-js'(MIT 라이선스)로 교체하거나, LGPL 준수를 위해 동적 링크 프로토콜을 명세서에 명확히 기술하십시오."
};

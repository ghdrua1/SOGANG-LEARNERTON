## IP-Pilot – AI Agent Hackathon Project

**IP-Pilot** 는 AI Agent 해커톤을 위해 설계된,
_“아이디어/코드 → 특허·라이선스 리스크 진단 → 우회 전략 제안”_ 파이프라인입니다.

- 사용자는 아이디어 또는 소스코드를 한 번만 제출하고,
- 여러 개의 AI 에이전트가 **분해 → 검색 → 토론 → 판결 → 우회 전략**까지 수행하며,
- 결과는 웹 콘솔에서 **실시간 로그 · 적대적 시뮬레이션 · 리스크 대시보드**로 시각화됩니다.

이 문서는 해커톤 심사자/기여자가 **구조를 빠르게 이해하고, 직접 실행해 볼 수 있도록** 작성되었습니다.

---

### 💡 AI 에이전트 해커톤 프로젝트 기획 개요

- **팀 이름**: `IP-Pilot`  
  - *지적재산권(IP)의 복잡한 바다를 안전하게 항해할 수 있도록 돕는 조타수*라는 의미.
- **구성원**: 이홍겸 (1인)
- **역할 분담**
  - **PM/기획**: 법률/특허 데이터 스키마 정의, 사용자 시나리오 설계
  - **백엔드/AI**: LangGraph 기반 Multi-Agent 워크플로우 설계, 특허/라이선스 DB 연동
  - **프론트엔드/디자인**: 리스크 시각화 대시보드, 적대적 시뮬레이션, 우회 전략 뷰 구현
  - **인프라**: 특허 문서 파싱 및 벡터 DB(Chroma) 구축
- **프로젝트 주제**
  - *자율형 AI 에이전트를 활용한 오픈소스 라이선스 검증 및 특허 침해 회피 전략 제안 솔루션*
- **선정 배경**
  - 오픈소스 공유 문화 뒤에는 GPL 오용, BM 특허 침해 등 **보이지 않는 법적 지뢰**가 항상 존재.
  - 법무팀이 없는 1인 개발자·스타트업은, 모르는 사이에 분쟁에 휘말려 프로젝트를 접어야 하는 리스크가 큼.
  - 이 간극을 AI 에이전트의 정교한 추론 능력으로 메우고, **개발자가 혁신에만 집중할 수 있는 환경**을 만드는 것이 목표.
- **구현 목표**
  - **자율적 코드/아이디어 분석**: 입력된 코드/아이디어에서 핵심 기술 엔티티 자동 추출
  - **멀티 소스 교차 검증**: Google Patents, 라이선스 가이드, 내부 벡터 DB를 에이전트가 직접 검색·대조
  - **자기 성찰(Self-reflection) 기반 리스크 평가**: 공격자(검사) vs 방어자(변호사) 에이전트 토론을 통해 객관적 점수 산출
  - **기술적 회피 설계(Workaround) 제안**: 침해 소지가 있는 로직에 대해, 특허를 피하면서 기능은 유지하는 대안 전략/예시 코드 제안

---

## 1. 전체 아키텍처 개요

- **Frontend (`/Frontend`)**
  - React + Vite 기반 SPA
  - 랜딩 페이지 + Analysis Console (실제 분석 UI)
  - FastAPI 백엔드의 `/analyze` 스트리밍 엔드포인트와 통신

- **Backend (`/Backend`)**
  - FastAPI + Uvicorn 서버 (`server.py`)
  - LangGraph 기반 멀티 에이전트 그래프 (`main.py`)
  - 특허 검색/스크래핑 유틸 (`scraper.py`)
  - 라이선스 RAG용 Chroma DB (`./chroma_db`)

요약된 플로우:

```text
사용자 → Frontend(React) → FastAPI(/analyze) → LangGraph(StateGraph)
    → [Decomposer / Scanner / Investigator / Researcher / Prosecutor / Defender / Judge / Architect]
    → Streaming 결과 → Frontend Live UI
```

---

## 2. Backend & AI Agent 그래프 (해커톤 핵심)

백엔드의 모든 에이전트 로직은 `Backend/main.py` 에 정의된 **LangGraph StateGraph** 로 구현되어 있습니다.

### 2-1. 상태 구조 (AgentState)

```python
class AgentState(TypedDict):
    input_type: str           # 'idea' | 'code'
    original_input: str       # 사용자 입력 원본

    decomposed_logic: str
    detected_libraries: List[str]

    search_queries: Dict
    patent_data: List[Dict]
    patent_metadata: List[Dict]

    license_data: List[str]

    debate_messages: List[Dict]
    debate_transcript: str
    risk_score: int
    risk_details: Dict
    claim_mapping: List[Dict]
    final_report: str

    workaround: str
    safe_code: str
```

### 2-2. Dual-Track 입력 처리

```python
def should_continue(state: AgentState):
    return "decomposer" if state["input_type"] == "code" else "scanner"
```

- **Code 모드**: 실제 소스코드 입력 → `decomposer_node`부터 시작
- **Idea 모드**: 아이디어 텍스트 입력 → `scanner_node`부터 시작

### 2-3. 에이전트 역할 요약

1. **Decomposer – 코드 정밀 분해 (코드 모드 전용)**
   - LLM이 소스코드를 분석하여:
     - 코드 요약
     - 단계별 로직 (Step-by-step)
     - 사용된 외부 라이브러리 리스트
   - 이후 특허 검색/라이선스 RAG의 기반 정보를 제공합니다.

2. **Scanner – 기술 도메인 & 특허 검색 키워드 설계**
   - Code 모드: `decomposed_logic` 기반
   - Idea 모드: `original_input` 기반
   - 출력:
     - `technical_domain`: 예) `E-commerce / Online Payment Systems`
     - `keywords[]`: 특허 검색용 영어 키워드 3–5개

3. **Investigator – 특허 후보 수집 & 연관성 필터링**
   - Tavily를 사용해,
     - `SEARCH_PATENT_CANDIDATES = 12` 개 후보 특허 검색
   - 각 후보에 대해:
     - Google Patents 페이지에서 Abstract/Claims 스크래핑
     - LLM 연관성 스코어링 (0–10)
   - 연관성 ≥ 4 인 특허만 남기고, 점수순 정렬 후 **상위 3개만 채택**
   - 저장:
     - `patent_data`: LLM용 텍스트
     - `patent_metadata`: ID/제목/URL (프론트 Cited References 카드에 사용)

4. **Researcher – 라이선스 RAG**
   - 코드 모드:
     - `detected_libraries` 기준으로 `"Open source license terms for: ..."` 쿼리 생성
   - 아이디어 모드:
     - `original_input` 전체 텍스트로 라이선스 리스크 탐색
   - Chroma DB에서 상위 3개 라이선스 문서를 검색해 Evidence로 제공합니다.

5. **The Arena – 검사 vs 변호사 적대적 시뮬레이션**
   - **Prosecutor 노드**
     - 1턴: 기소장(특허 침해 주장)
     - 이후: 변호사 논리에 대한 재반박
   - **Defender 노드**
     - 검사의 주장에 대한 방어/차별화 논리
   - 3라운드 동안 대화를 `debate_messages` 에 축적합니다.

6. **Judge – 리스크 스코어링**
   - 전체 토론 기록 + 특허/라이선스 Evidence를 기반으로:
     - 유사도 점수 (Similarity)
     - 법적 위험 점수 (Legal)
     - 라이선스 위험 점수 (License)
     - 종합 점수 (0–100, Safe/Low/Moderate/Critical)
   - 각 특허 청구항 ↔ 사용자 로직 매핑 테이블도 함께 생성합니다.

7. **Architect – 우회 전략(Workaround) 제안**
   - `risk_score ≥ 30` 일 때 실행.
   - 출력:
     - `explanation`: 위험 구간, 회피 전략, 기술/법적 근거를 한국어로 상세 설명
     - `safe_code`: 필요 시 한두 줄 수준의 핵심 수정 예시(스니펫 또는 Pseudocode).  
       전체 소스코드를 다시 작성하지 않고, **전략/가이드 중심**으로 설계되어 있습니다.

이 전체 파이프라인은 LangGraph `StateGraph` 로 연결되며,
`FastAPI → graph.astream(inputs)` 로 스트리밍 방식으로 실행됩니다.

---

## 3. Frontend (랜딩 + Analysis Console)

### 3-1. 기술 스택

- React 19
- Vite 6
- TypeScript
- Tailwind CSS (CDN)
- `lucide-react` (아이콘)
- `recharts` (IP Risk Score 게이지)

### 3-2. 주요 컴포넌트

- `App.tsx`
  - 랜딩 섹션 + Analysis Console 로 진입하는 루트 컴포넌트

- `components/AnalysisPage.tsx`
  - 아이디어/소스코드 입력 UI
  - `FormData(input_type, original_input)` 로 `/analyze` 호출
  - 응답 스트림(NDJSON)을 읽어 **노드별 로그/상태** 업데이트
  - 크레딧 소진시, 사용자 친화적 메시지 표시:
    > 개발자의 지갑 사정으로 AI가 잠시 말을 아낍니다 ㅠㅠ 💸  
    > API 크레딧 소진 또는 서버 연결 문제로 현재 요청을 처리할 수 없습니다 ⛔

- `components/FeatureShowcase.tsx`
  - 세 가지 탭으로 분석 결과를 보여줍니다.
    - **Live Agent Feed** – 각 노드의 진행 상황 로그
    - **The Arena** – 검사/변호사 캐릭터의 토론 내용
    - **Risk Dashboard** – IP Risk Score / Analysis Summary / Architect Solution / Cited References

- `components/DeveloperSection.tsx`
  - Decompose → Arena → Workaround 3단계 워크플로우 설명
  - 우측에 Risk Dashboard + Architect Solution 예시 화면을 정적 카드로 제공

- `components/FAQ.tsx`
  - 제품 개념, ChatGPT와의 차이, 보안/법적 효력 FAQ
  - 상단의 “개발자에게 문의하기 →” 텍스트에 마우스를 올리면  
    `leehonggyum@gmail.com` 이 다크 테마 툴팁으로 부드럽게 표시됩니다.

### 3-3. 환경 변수 & 실행

```bash
cd Frontend
npm install
npm run dev  # 기본: http://localhost:3000
```

- 현재는 백엔드를 `http://localhost:8000` 으로 호출하도록 되어 있습니다.
- 배포 시에는 `VITE_API_BASE_URL` 같은 환경 변수로 API 주소를 분리하는 것을 추천합니다.

---

## 4. Backend 실행

```bash
cd Backend

python -m venv .venv
source .venv/Scripts/activate  # Windows PowerShell 기준

pip install -r requirements.txt

# .env 설정 (예시)
echo "OPENAI_API_KEY=sk-..." > .env
echo "TAVILY_API_KEY=tvly-..." >> .env

python server.py  # http://0.0.0.0:8000
```

### 4-1. server.py – 스트리밍 API

- `/analyze` 엔드포인트:
  - `input_type`, `original_input` 을 Form으로 받고,
  - `build_graph()` 로 LangGraph 앱을 생성한 후,
  - `graph.astream(inputs)` 결과를 **NDJSON 라인**으로 흘려보냅니다.
  - 예외 발생 시:

    ```json
    { "node": "error", "data": { "message": "..." } }
    ```

    를 전송해 프론트에서 위의 사용자 친화적 에러 메시지를 표시합니다.

### 4-2. app.py 삭제 여부

- `Backend/app.py` 는 **Streamlit 기반의 초기 프로토타입 UI** 코드입니다.
- 현재 구조(FastAPI + React)에서는 참조되지 않으며,  
  `server.py`/`main.py`/`scraper.py`와도 연결되어 있지 않습니다.

---

## 5. 폴더 구조 요약

```text
IP Pilot/
├─ README.md
├─ Backend/
│  ├─ main.py           # LangGraph 에이전트 그래프
│  ├─ scraper.py        # Tavily + Google Patents 스크래핑
│  ├─ server.py         # FastAPI /analyze 스트리밍 API
│  ├─ app.py            # (구) Streamlit 프로토타입 UI – 필요 없으면 삭제 가능
│  ├─ requirements.txt
│  ├─ data/             # 라이선스 원문 텍스트
│  └─ chroma_db/        # 라이선스 RAG 벡터 DB
│
└─ Frontend/
   ├─ App.tsx
   ├─ index.tsx
   ├─ components/
   │  ├─ AnalysisPage.tsx
   │  ├─ FeatureShowcase.tsx
   │  ├─ DeveloperSection.tsx
   │  ├─ Hero.tsx
   │  ├─ FAQ.tsx
   │  └─ ...
   ├─ package.json
   ├─ vite.config.ts
```



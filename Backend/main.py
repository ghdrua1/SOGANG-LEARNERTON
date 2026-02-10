import os
from typing import List, Tuple, TypedDict, Annotated, Dict, Any
from dotenv import load_dotenv
from langchain_openai import ChatOpenAI, OpenAIEmbeddings
from langchain_community.vectorstores import Chroma
from pydantic import BaseModel, Field
from langgraph.graph import StateGraph, END
import json

# [모듈 임포트] 우리가 만든 스크래퍼 기능 활용
from scraper import search_patent_ids, fetch_patent_text

# API 키 로드
load_dotenv()

# =============================================================================
# 1. 데이터 구조 정의 (Pydantic Models) - 프론트엔드 시각화 최적화
# =============================================================================

class CodeDecomposition(BaseModel):
    """소스코드 정밀 분석 결과"""
    summary: str = Field(description="코드의 전반적인 목적과 기능 요약")
    logic_steps: List[str] = Field(description="코드의 핵심 알고리즘 단계 (Step-by-step)")
    libraries: List[str] = Field(description="사용된 외부 라이브러리 목록")

class SearchQuery(BaseModel):
    """검색 전략 수립 (기술 분야 지정)"""
    technical_domain: str = Field(description="기술이 속한 IPC/CPC 기술 분야 (예: G06Q 전자상거래, A63F 게임)")
    keywords: List[str] = Field(description="Google Patents 검색용 영어 키워드 3~5개")

class RelevanceCheck(BaseModel):
    """[엔지니어링] 특허 연관성 검증 필터"""
    is_relevant: bool = Field(description="사용자 아이디어와 기술적으로 연관성이 있는가?")
    relevance_score: int = Field(description="연관성 점수 (0-10)")
    reason: str = Field(description="판단 근거")

class RiskAssessment(BaseModel):
    """[엔지니어링] 상세 리스크 평가 (Rubric Scoring)"""
    similarity_score: int = Field(description="구성요소 일치율 (0-100): 특허 청구항과 얼마나 유사한가?")
    legal_risk_score: int = Field(description="법적 위험도 (0-100): 회피 설계가 어려운 원천 기술인가?")
    license_risk_score: int = Field(description="라이선스 위험도 (0-100): 라이선스 위반 소지가 있는가?")
    final_score: int = Field(description="종합 리스크 점수 (가중 평균)")
    verdict_summary: str = Field(description="최종 판결 요약 및 행동 가이드 (3줄 요약)")

class ClaimMappingItem(BaseModel):
    """특허 청구항 매핑 (시각화용)"""
    patent_claim_quote: str = Field(description="특허 청구항 원문 인용")
    user_logic_step: str = Field(description="대응되는 사용자 로직")
    mapping_reason: str = Field(description="유사성 판단 근거")

class DebateOutput(BaseModel):
    """토론 결과 통합 객체 (단일 프롬프트용 레거시)"""
    transcript: str = Field(description="검사와 변호사의 대화 기록 (한국어)")
    assessment: RiskAssessment = Field(description="상세 리스크 평가 결과")
    claim_mapping: List[ClaimMappingItem] = Field(description="청구항 대조표")

class JudgeOutput(BaseModel):
    """판사 전용 출력 (Multi-Turn 토론 후 채점)"""
    assessment: RiskAssessment = Field(description="상세 리스크 평가 결과")
    claim_mapping: List[ClaimMappingItem] = Field(description="청구항 대조표")

class WorkaroundSuggestion(BaseModel):
    """우회 전략 제안 (코드 전체 수정 대신 전략·가이드 + 필요 시 예시 스니펫)"""
    explanation: str = Field(description="우회 전략 상세 설명 (한국어): 어떤 부분이 위험한지, 어떻게 바꾸면 좋은지, 기술적/법적 근거")
    safe_code: str = Field(default="", description="필요 시 핵심 수정 예시만 짧게 (코드 스니펫 또는 빈 문자열). 완전한 소스코드 불필요")

# =============================================================================
# 2. 상태(State) 정의 (Shared Memory)
# =============================================================================

class AgentState(TypedDict):
    input_type: str                 # 'idea' vs 'code'
    original_input: str             # 사용자 입력 원본
    
    # [1단계: 분석]
    decomposed_logic: str           # 분해된 로직 텍스트
    detected_libraries: List[str]   # 감지된 라이브러리
    
    # [2단계: 검색]
    search_queries: Dict            # 도메인 및 키워드 정보
    patent_data: List[Dict]         # (LLM용) 특허 내용 텍스트 뭉치
    patent_metadata: List[Dict]     # (프론트용) URL, 제목 등 메타데이터 리스트
    
    # [3단계: 조회]
    license_data: List[str]         # 라이선스 조항 텍스트
    
    # [4단계: 토론] Multi-Turn Ping-Pong
    debate_messages: List[Dict]     # 검사/변호사 교환 메시지 [{role, content}, ...]
    debate_transcript: str          # 토론 대본 (Judge 입력/프론트 표시용)
    risk_score: int                 # 리스크 점수 (0-100)
    risk_details: Dict              # 상세 점수 (프론트 차트용)
    claim_mapping: List[Dict]       # 매핑 테이블
    final_report: str               # 판결문
    
    # [5단계: 해결]
    workaround: str                 # 회피 전략 설명
    safe_code: str                  # 재작성된 코드

# =============================================================================
# 3. LLM 설정 (Cost Efficiency Strategy)
# =============================================================================
llm_mini = ChatOpenAI(model="gpt-4o-mini", temperature=0)
llm_pro = ChatOpenAI(model="gpt-4o", temperature=0.1)

# Multi-Turn 토론 라운드 수 (검사↔변호사 왕복 횟수)
DEBATE_ROUNDS = 3

# 특허 검색 전략: 많이 검색 → 전부 분석 → 연관성 순으로 상위만 채택
SEARCH_PATENT_CANDIDATES = 12   # Tavily에서 가져올 후보 개수 (속도·품질 타협)
FINAL_PATENT_COUNT = 3          # 최종 토론/판결에 사용할 특허 개수 (상위 N개)

# =============================================================================
# 4. 노드(Node) 정의 - 에이전트 로직
# =============================================================================

def decomposer_node(state: AgentState):
    """[Decomposer] 코드 정밀 분석 (토큰 제한 적용)"""
    print("\n🔹 [1. Decomposer] 코드 정밀 분해 중...")
    
    # [안전장치] 입력이 너무 길면 앞부분 15,000자만 사용 (비용 절감)
    safe_input = state['original_input'][:15000]
    
    structured_llm = llm_mini.with_structured_output(CodeDecomposition)
    prompt = f"""
    당신은 시니어 코드 리뷰어입니다. 아래 소스코드를 분석하여 다음을 추출하십시오.
    1. 코드의 전반적인 목적 (Summary)
    2. 핵심 로직 단계 (Step-by-step)
    3. 사용된 외부 라이브러리 (Import 구문 분석)
    
    [소스코드]:
    {safe_input}
    """
    response = structured_llm.invoke(prompt)
    
    logic_str = "\n".join([f"{i+1}. {step}" for i, step in enumerate(response.logic_steps)])
    print(f"   ✅ 라이브러리 감지: {response.libraries}")
    log_summary = {"library_count": len(response.libraries), "libraries": response.libraries, "logic_steps_count": len(response.logic_steps)}
    return {
        "decomposed_logic": f"요약: {response.summary}\n\n단계별 로직:\n{logic_str}",
        "detected_libraries": response.libraries,
        "log_summary": log_summary,
    }

def scanner_node(state: AgentState):
    """[Scanner] 기술 도메인 식별 및 검색어 최적화"""
    print("\n🔹 [2. Scanner] 특허 검색 전략 수립 중...")
    
    context = state['decomposed_logic'] if state['input_type'] == 'code' else state['original_input']
    structured_llm = llm_mini.with_structured_output(SearchQuery)
    
    prompt = f"""
    당신은 20년차 IP 전문 변리사입니다. 
    입력된 기술의 '기술 분야(Domain)'를 명확히 하고, Google Patents 검색용 키워드를 추출하십시오.
    특히, 동음이의어 오해를 방지하기 위해 기술적 맥락(Context)을 도메인에 포함하십시오.
    (예: 낚시 게임 -> Domain: "Digital Gaming / Simulation", Keyword: "Virtual fishing mechanics")
    
    [분석 대상]:
    {context}
    """
    response = structured_llm.invoke(prompt) # model_dump() 호출을 위해 객체 유지
    
    print(f"   🎯 타겟 기술 분야: {response.technical_domain}")
    print(f"   🗝️ 검색 키워드: {response.keywords}")
    
    return {"search_queries": response.model_dump()}

def search_node(state: AgentState):
    """[Investigator] 넓게 검색 → 전부 분석 → 연관성 순 상위 N개만 채택"""
    print("\n🔹 [3. Investigator] 특허 검색 및 연관성 검증...")
    
    keywords = state['search_queries']['keywords']
    domain = state['search_queries']['technical_domain']
    
    # 1. [넓게 검색] Tavily에서 후보를 많이 가져옴
    query = f"{domain} {' '.join(keywords)}"
    print(f"   🔍 1차 검색 시도 (후보 {SEARCH_PATENT_CANDIDATES}개 목표): '{query}'")
    patent_links = search_patent_ids(query, max_results=SEARCH_PATENT_CANDIDATES)
    
    if not patent_links:
        print("   ⚠️ 1차 검색 실패. 핵심 키워드로 광범위 재검색...")
        fallback_query = " ".join(keywords[:3])
        patent_links = search_patent_ids(fallback_query, max_results=SEARCH_PATENT_CANDIDATES)

    # 2. [전부 분석] 각 후보에 대해 원문 스크래핑 + LLM 연관성 채점 (조기 중단 없음)
    check_llm = llm_mini.with_structured_output(RelevanceCheck)
    scored: List[Tuple[int, dict, dict]] = []  # (score, data_dict, meta_dict)
    
    for link in patent_links:
        data = fetch_patent_text(link['id'])
        if not data:
            continue
        check_prompt = f"""
        사용자의 아이디어와 검색된 특허의 기술적 연관성을 0~10점으로 평가하십시오.
        
        [사용자 도메인]: {domain}
        [사용자 로직]: {state.get('decomposed_logic', state['original_input'])[:300]}
        [특허 요약]: {data['abstract']}
        """
        check_res = check_llm.invoke(check_prompt)
        score = check_res.relevance_score
        print(f"   📊 연관성 채점: {link['id']} → {score}점 ({check_res.reason[:40]}...)")
        
        data_entry = {
            "id": data['id'],
            "content": f"--- [Patent ID: {data['id']}] ---\n[Abstract]: {data['abstract']}\n[Claims]: {data['claims'][:1500]}..."
        }
        meta_entry = {
            "id": data['id'],
            "title": link.get('title', 'Unknown Title'),
            "url": data['url']
        }
        scored.append((score, data_entry, meta_entry))

    # 3. [진짜만 추리기] 연관성 순 정렬 후 상위 N개만 사용 (4점 미만은 제외, 부족하면 상위 N개라도 채택)
    RELEVANCE_THRESHOLD = 4
    eligible = [(s, d, m) for s, d, m in scored if s >= RELEVANCE_THRESHOLD]
    if not eligible:
        eligible = sorted(scored, key=lambda x: -x[0])[:FINAL_PATENT_COUNT]  # 4점 미만만 있어도 상위 N개
    else:
        eligible = sorted(eligible, key=lambda x: -x[0])[:FINAL_PATENT_COUNT]
    
    valid_patents_data = [d for _, d, _ in eligible]
    valid_patents_metadata = [m for _, _, m in eligible]
    
    real_count = len(valid_patents_data)
    if not valid_patents_data:
        print("   ❌ 최종적으로 유의미한 특허를 찾지 못했습니다.")
        valid_patents_data.append({"id": "N/A", "content": "검색된 유사 특허가 없습니다 (No Prior Art Found)."})
        real_count = 0
    else:
        print(f"   ✅ 상위 {len(valid_patents_data)}개 특허 채택 (후보 {len(scored)}개 중 선별)")

    # 로그용 요약 (프론트에서 구체적 메시지 표시)
    log_summary = {
        "candidates_found": len(patent_links),
        "scored_count": len(scored),
        "selected_count": real_count,
        "selected_ids": [d["id"] for d in valid_patents_data if d.get("id") != "N/A"],
    }
    return {"patent_data": valid_patents_data, "patent_metadata": valid_patents_metadata, "log_summary": log_summary}

def rag_node(state: AgentState):
    """[Researcher] 라이선스 DB 조회"""
    print("\n🔹 [4. Researcher] 라이선스 규정 조회...")
    
    # 쿼리 최적화
    query_text = state['original_input']
    detected_libs = state.get("detected_libraries") or []
    if detected_libs:
        query_text = f"Open source license terms for: {', '.join(detected_libs)}"
        
    db_path = "./chroma_db"
    docs = []
    license_sources: List[str] = []
    if os.path.exists(db_path):
        embeddings = OpenAIEmbeddings(model="text-embedding-3-small")
        vector_store = Chroma(persist_directory=db_path, embedding_function=embeddings)
        results = vector_store.similarity_search(query_text, k=3)
        for doc in results:
            src = doc.metadata.get("source", "?")
            license_sources.append(src)
            docs.append(f"--- [License: {src}] ---\n{doc.page_content[:800]}...")
            print(f"   📜 참조: {src}")
    else:
        docs = ["라이선스 데이터베이스를 참조할 수 없습니다."]

    log_summary = {"license_sources": license_sources} if license_sources else {}
    return {"license_data": docs, "log_summary": log_summary}

def _evidence_context(state: AgentState) -> str:
    """특허·라이선스 증거 텍스트 (검사/변호사/판사 공용)"""
    patent_txt = "\n".join([p["content"] for p in state["patent_data"]])
    license_txt = "\n".join(state["license_data"])
    context = (state.get("decomposed_logic") or state["original_input"]) if state["input_type"] == "code" else state["original_input"]
    return f"""[분석 대상]\n{context}

[증거 1: 특허]\n{patent_txt}

[증거 2: 라이선스]\n{license_txt}"""


def prosecutor_node(state: AgentState):
    """[Prosecutor] 기소장 작성 또는 재반박 (Multi-Turn 1)"""
    messages = state.get("debate_messages") or []
    is_first = len(messages) == 0
    print("\n🔹 [5-A. Prosecutor] 검사 공격 중..." if is_first else "\n🔹 [5-A. Prosecutor] 검사 재반박 중...")
    
    evidence = _evidence_context(state)
    history_txt = "\n\n".join([f"[{m['role']}]: {m['content']}" for m in messages]) if messages else "(아직 대화 없음)"
    
    if is_first:
        prompt = f"""
당신은 IP 검사입니다. 아래 증거와 분석 대상을 바탕으로 **기소장(Indictment)**을 작성하십시오.
특허 청구항과 사용자 코드/아이디어가 일치하는 부분을 구체적으로 인용(Quote)하여 침해 소지를 제시하십시오.
200~400자 내외, 한국어로 작성하십시오.

{evidence}

---
[기소장 작성]
"""
    else:
        prompt = f"""
당신은 IP 검사입니다. 변호사의 방어 논리를 보고 **재반박**하십시오.
증거(특허/라이선스)를 인용하여 변호사 주장의 허점을 짚으십시오.
200~400자 내외, 한국어로 작성하십시오.

{evidence}

---
[지금까지의 대화]
{history_txt}

---
[검사의 재반박]
"""
    
    response = llm_pro.invoke(prompt)
    content = response.content if hasattr(response, "content") else str(response)
    new_messages = messages + [{"role": "prosecutor", "content": content}]
    round_no = (len(new_messages) + 1) // 2  # 1, 2, 3...
    return {"debate_messages": new_messages, "log_summary": {"role": "prosecutor", "round": round_no}}


def defender_node(state: AgentState):
    """[Defender] 변론서 작성 (Multi-Turn 2)"""
    messages = state.get("debate_messages") or []
    print("\n🔹 [5-B. Defender] 변호사 방어 중...")
    
    evidence = _evidence_context(state)
    history_txt = "\n\n".join([f"[{m['role']}]: {m['content']}" for m in messages])
    
    prompt = f"""
당신은 IP 변호사입니다. 검사의 주장을 보고 **변론서(Defense)**를 작성하십시오.
기술적 원리 차이, 청구항 해석 차이, 또는 선행기술 등을 들어 방어하십시오. 증거를 인용해 반박하십시오.
200~400자 내외, 한국어로 작성하십시오.

{evidence}

---
[지금까지의 대화]
{history_txt}

---
[변호사의 변론]
"""
    
    response = llm_pro.invoke(prompt)
    content = response.content if hasattr(response, "content") else str(response)
    new_messages = messages + [{"role": "defender", "content": content}]
    round_no = len(new_messages) // 2
    return {"debate_messages": new_messages, "log_summary": {"role": "defender", "round": round_no}}


def should_continue_debate(state: AgentState) -> str:
    """라운드 수 도달 시 Judge로, 아니면 Prosecutor로"""
    messages = state.get("debate_messages") or []
    defender_count = sum(1 for m in messages if m.get("role") == "defender")
    if defender_count >= DEBATE_ROUNDS:
        print(f"   👉 {DEBATE_ROUNDS}라운드 완료 → 판사 채점으로 이동")
        return "judge"
    return "prosecutor"


def judge_node(state: AgentState):
    """[Judge] 토론 기록을 보고 리스크 채점 및 판결 (Multi-Turn 3)"""
    print("\n🔹 [5-C. Judge] 판사 채점 및 판결...")
    
    messages = state.get("debate_messages") or []
    transcript = "\n\n".join([f"[{'검사' if m['role']=='prosecutor' else '변호사'}]: {m['content']}" for m in messages])
    
    evidence = _evidence_context(state)
    
    prompt = f"""
당신은 IP 전문 재판장입니다. 아래는 검사와 변호사의 토론 기록입니다.
이 대화와 증거를 바탕으로 **정량적 리스크만** 산정하십시오. (대화는 이미 있으므로 새로 쓰지 마십시오.)

[토론 기록]
{transcript}

{evidence}

---
[지시사항]
1. **리스크 점수 산정 (Weighted Scoring)**:
   - 유사도(Similarity, 40%): 청구항 구성요소 일치도 (0-100)
   - 법적 위험(Legal, 30%): 특허 회피 난이도 (0-100)
   - 라이선스(License, 30%): 공개 의무 소지 (0-100)
   - 종합 점수: 가중 평균 (0-100)
2. **판결 기준**: 0~25 Safe, 26~50 Low, 51~75 Moderate, 76~100 Critical
3. **청구항 매핑 테이블**: 특허 청구항 인용 ↔ 사용자 로직 대응, 유사성 근거

**모든 텍스트는 한국어로 작성하십시오.**
"""
    
    structured_llm = llm_pro.with_structured_output(JudgeOutput)
    result = structured_llm.invoke(prompt)
    score = result.assessment.final_score
    details = result.assessment.model_dump()
    grade = "Safe" if score <= 25 else "Low" if score <= 50 else "Moderate" if score <= 75 else "Critical"
    print(f"   ⚖️ 최종 점수: {score}점 ({grade})")

    log_summary = {
        "risk_grade": grade,
        "similarity_score": details.get("similarity_score"),
        "legal_risk_score": details.get("legal_risk_score"),
        "license_risk_score": details.get("license_risk_score"),
    }
    return {
        "debate_transcript": transcript,
        "risk_score": score,
        "risk_details": details,
        "final_report": result.assessment.verdict_summary,
        "claim_mapping": [m.model_dump() for m in result.claim_mapping],
        "log_summary": log_summary,
    }

def architect_node(state: AgentState):
    """[Architect] 우회 전략 제안 (설명 중심, 필요 시 핵심 예시만)"""
    print("\n🔹 [6. Architect] 우회 전략 제안 중...")
    
    score = state['risk_score']
    severity = "CRITICAL (즉시 수정)" if score >= 76 else "MODERATE (우회 권장)"
    
    code_context = f"원본 코드:\n{state['original_input']}" if state['input_type'] == 'code' else "기술 아이디어"
    
    prompt = f"""
    당신은 시니어 IP·솔루션 아키텍트입니다.
    현재 리스크 등급은 [{severity}, {score}점] 입니다.
    **우회 전략(Workaround)**을 제안하십시오. 전체 코드를 대체하는 것이 아니라, '어떻게 바꾸면 좋은지' 설명과 필요 시 핵심 예시만 제시합니다.

    [판결]: {state['final_report']}
    [입력 내용]: {code_context}

    ---
    [요구사항]:
    1. **설명(Explanation):** 
       - 어떤 부분이 특허와 충돌하는지, 왜 위험한지 명확히 기술하십시오.
       - 그 부분을 **어떤 방식으로 바꾸면** 회피할 수 있는지 구체적인 전략(절차·로직 변경·대안 기술)을 제시하십시오.
       - 기술적/법적 근거를 포함하여, 개발자가 바로 적용할 수 있도록 실질적인 가이드가 되게 작성하십시오.
    2. **코드(Safe Code):** 
       - **필수 아님.** 설명만으로 충분하면 빈 문자열로 두십시오.
       - 핵심 수정이 한두 줄·한 블록으로 요약 가능할 때만, 그 **예시 스니펫**만 짧게 작성하십시오. 완전한 소스코드는 작성하지 마십시오.
       - 아이디어 입력인 경우 구현 방향을 짧은 Pseudocode나 bullet으로만 적어도 됩니다.
    
    **반드시 한국어로 설명하십시오.**
    """
    
    structured_llm = llm_pro.with_structured_output(WorkaroundSuggestion)
    res = structured_llm.invoke(prompt)
    
    print("   💡 우회 전략 제안 완료")
    return {"workaround": res.explanation, "safe_code": res.safe_code or ""}

# =============================================================================
# 5. 그래프 연결 (Branching Logic)
# =============================================================================

def should_continue(state: AgentState):
    """시작점 분기"""
    return "decomposer" if state['input_type'] == 'code' else "scanner"

def after_debate(state: AgentState):
    """리스크 점수에 따른 분기 (30점 기준)"""
    score = state['risk_score']
    # 30점 이상이면 무조건 Architect를 호출하여 사용자에게 가치를 제공함
    if score >= 30:
        print(f"   👉 리스크 {score}점: 솔루션 생성 진행 (Threshold: 30)")
        return "architect"
    else:
        print(f"   👉 리스크 {score}점: 안전함 (종료)")
        return END

def build_graph():
    workflow = StateGraph(AgentState)
    
    # 노드 등록
    workflow.add_node("decomposer", decomposer_node)
    workflow.add_node("scanner", scanner_node)
    workflow.add_node("investigator", search_node)
    workflow.add_node("researcher", rag_node)
    workflow.add_node("prosecutor", prosecutor_node)
    workflow.add_node("defender", defender_node)
    workflow.add_node("judge", judge_node)
    workflow.add_node("architect", architect_node)
    
    # 엣지 연결
    workflow.set_conditional_entry_point(should_continue, {"decomposer": "decomposer", "scanner": "scanner"})
    workflow.add_edge("decomposer", "scanner")
    workflow.add_edge("scanner", "investigator")
    workflow.add_edge("investigator", "researcher")
    # Multi-Turn 토론: 검사 → 변호사 → (라운드 만큼 반복) → 판사
    workflow.add_edge("researcher", "prosecutor")
    workflow.add_edge("prosecutor", "defender")
    workflow.add_conditional_edges("defender", should_continue_debate, {"prosecutor": "prosecutor", "judge": "judge"})
    workflow.add_conditional_edges("judge", after_debate, {"architect": "architect", END: END})
    workflow.add_edge("architect", END)
    
    return workflow.compile()

# =============================================================================
# 6. 실행 테스트 (CLI)
# =============================================================================
if __name__ == "__main__":
    app = build_graph()
    print("🚀 IP-Pilot Backend V2.1 (Full-Stack Integrated) Ready.")
    
    # 테스트용 (주석 풀고 실행 가능)
    # risky_code = "..."
    # inputs = {"input_type": "code", "original_input": risky_code}
    # for output in app.stream(inputs): pass
import streamlit as st
import time
import os

# 백엔드 로직 연결
from main import build_graph

# --- 1. 페이지 설정 (반드시 최상단) ---
st.set_page_config(
    page_title="IP-Pilot",
    page_icon="🛡️",
    layout="wide",
    initial_sidebar_state="collapsed" # 사이드바 숨김 (Shuttle 스타일)
)

# --- 2. 커스텀 CSS (디자인의 핵심) ---
# V7의 다크 테마와 Shuttle의 둥근 모서리/그림자 효과를 적용
st.markdown("""
<style>
    /* 전체 배경 및 폰트 설정 */
    @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;600;700&display=swap');
    
    .stApp {
        background-color: #0E1117; /* 다크 모드 배경 */
        font-family: 'Inter', sans-serif;
    }

    /* 헤더 스타일 (V7 스타일) */
    .hero-container {
        text-align: center;
        padding: 4rem 0 2rem 0;
    }
    .hero-title {
        font-size: 3.5rem;
        font-weight: 800;
        background: linear-gradient(90deg, #4F46E5 0%, #E0E7FF 100%);
        -webkit-background-clip: text;
        -webkit-text-fill-color: transparent;
        margin-bottom: 1rem;
    }
    .hero-subtitle {
        font-size: 1.2rem;
        color: #9CA3AF;
        margin-bottom: 2rem;
    }

    /* 입력 박스 스타일 (Shuttle 스타일) */
    .stTextInput > div > div > input, .stTextArea > div > div > textarea {
        background-color: #1F2937;
        color: white;
        border-radius: 12px;
        border: 1px solid #374151;
        padding: 15px;
    }
    .stTextInput > div > div > input:focus, .stTextArea > div > div > textarea:focus {
        border-color: #4F46E5;
        box-shadow: 0 0 0 2px rgba(79, 70, 229, 0.2);
    }

    /* 버튼 스타일 */
    .stButton > button {
        width: 100%;
        background-color: #4F46E5;
        color: white;
        font-weight: 600;
        border-radius: 12px;
        padding: 0.75rem 1rem;
        border: none;
        transition: all 0.3s ease;
    }
    .stButton > button:hover {
        background-color: #4338CA;
        transform: translateY(-2px);
        box-shadow: 0 4px 12px rgba(79, 70, 229, 0.3);
    }

    /* 결과 카드 스타일 */
    .result-card {
        background-color: #1F2937;
        border-radius: 16px;
        padding: 20px;
        border: 1px solid #374151;
        margin-bottom: 15px;
        box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.1);
    }
    
    /* 채팅 메시지 스타일 */
    .chat-role { font-size: 0.8rem; font-weight: bold; margin-bottom: 5px; }
    .chat-prosecutor { color: #F87171; }
    .chat-defender { color: #60A5FA; }
    .chat-judge { color: #9CA3AF; }
    
    /* 리스크 스코어 */
    .score-container { text-align: center; }
    .score-value { font-size: 3rem; font-weight: 800; }
    .score-safe { color: #34D399; }
    .score-warning { color: #FBBF24; }
    .score-danger { color: #F87171; }

    /* 탭 스타일 조정 */
    .stTabs [data-baseweb="tab-list"] {
        gap: 24px;
    }
    .stTabs [data-baseweb="tab"] {
        height: 50px;
        white-space: pre-wrap;
        background-color: transparent;
        border-radius: 4px;
        color: #9CA3AF;
        font-weight: 600;
    }
    .stTabs [aria-selected="true"] {
        background-color: rgba(79, 70, 229, 0.1);
        color: #818CF8;
    }
</style>
""", unsafe_allow_html=True)

# --- 3. UI 레이아웃 구성 ---

# [Hero Section] V7 스타일의 강렬한 헤드라인
st.markdown("""
<div class="hero-container">
    <div class="hero-title">Run reliable IP Agents<br>that automate Legal Work</div>
    <div class="hero-subtitle">
        특허 침해 분석부터 라이선스 검증까지.<br>
        당신의 아이디어와 코드를 AI 에이전트가 실시간으로 보호합니다.
    </div>
</div>
""", unsafe_allow_html=True)

# [Main Input Section] Shuttle 스타일의 중앙 집중형 탭
col_spacer1, col_main, col_spacer2 = st.columns([1, 2, 1])

with col_main:
    # 탭으로 기능 구분
    tab1, tab2 = st.tabs(["💡 아이디어 검증", "💻 코드 분석"])
    
    user_input = ""
    input_type = "idea"
    run_process = False

    with tab1:
        st.markdown("##### 💭 어떤 서비스를 만드시나요?")
        idea_text = st.text_area(
            "아이디어 설명",
            placeholder="예: 스마트폰 화면을 밀어서 잠금해제하는 제스처 기능...",
            height=150,
            label_visibility="collapsed"
        )
        if st.button("아이디어 분석 시작 🚀", key="btn_idea"):
            user_input = idea_text
            input_type = "idea"
            run_process = True

    with tab2:
        st.markdown("##### 📂 소스코드를 업로드하세요")
        uploaded_file = st.file_uploader("Python, JS 등 코드 파일", type=['py', 'js', 'java', 'cpp'])
        if uploaded_file:
            user_input = uploaded_file.read().decode("utf-8")
            st.success(f"파일 로드 완료: {uploaded_file.name}")
            
        if st.button("코드 정밀 분석 시작 🔬", key="btn_code"):
            if uploaded_file:
                input_type = "code"
                run_process = True
            else:
                st.error("파일을 먼저 업로드해주세요.")

# --- 4. 실행 및 결과 표시 (Dashboard Layout) ---
if run_process and user_input:
    st.divider()
    
    # 레이아웃: 좌측(진행과정 & 채팅) / 우측(대시보드 & 결과)
    res_col1, res_col2 = st.columns([1.5, 1])
    
    with res_col1:
        st.markdown("### 📡 Live Agent Workflow")
        status_box = st.empty()
        transcript_container = st.container()
        
    with res_col2:
        st.markdown("### 📊 Risk Dashboard")
        score_placeholder = st.empty()
        summary_placeholder = st.empty()
        
    # --- LangGraph 실행 로직 ---
    app = build_graph()
    inputs = {
        "input_type": input_type,
        "original_input": user_input,
        "keywords": [], "patent_data": [], "license_data": [],
        "debate_transcript": "", "risk_score": 0, "final_report": "", "workaround": ""
    }

    try:
        # 단계별 진행 상황 표시
        with transcript_container:
            for output in app.stream(inputs):
                for key, value in output.items():
                    
                    # 1. 분해/검색 단계 (Status Update)
                    if key == "decomposer":
                        status_box.info(f"🧩 코드 구조 분석 중... (라이브러리: {len(value['detected_libraries'])}개 탐지)")
                        with st.expander("✅ 추출된 로직 및 라이브러리", expanded=False):
                            st.code(value['decomposed_logic'])
                            st.write(value['detected_libraries'])
                            
                    elif key == "scanner":
                        status_box.info("🔍 특허청 검색 키워드 추출 중...")
                        st.markdown(f"`Keywords`: **{value['keywords']}**")
                        
                    elif key == "investigator":
                        status_box.info("🌍 Google Patents 실시간 스캔 중...")
                        # 뱃지 형태로 특허 나열
                        patents = value['patent_data']
                        st.markdown(" ".join([f"`📄 특허 문서 확보`" for _ in patents]), unsafe_allow_html=True)
                        
                    elif key == "researcher":
                        status_box.info("📚 Global License DB 조회 중...")
                        
                    # 2. 토론 단계 (Chat UI)
                    elif key == "arena":
                        status_box.warning("⚖️ 모의 법정 개정: 검사와 변호사의 논쟁")
                        
                        # 대화 내용 파싱해서 채팅처럼 보여주기 (간이 파싱)
                        transcript = value['debate_transcript']
                        
                        # 예쁘게 보여주기 위한 컨테이너
                        st.markdown(f"""
                        <div class="result-card">
                            <div style="white-space: pre-line; color: #D1D5DB; font-size: 0.95rem;">
                                {transcript.replace("검사:", "🔴 <b>검사:</b>").replace("변호사:", "🔵 <b>변호사:</b>").replace("재판장:", "⚖️ <b>재판장:</b>")}
                            </div>
                        </div>
                        """, unsafe_allow_html=True)
                        
                        # 우측 대시보드 업데이트
                        score = value['risk_score']
                        color_class = "score-safe" if score < 40 else "score-warning" if score < 70 else "score-danger"
                        
                        with score_placeholder.container():
                            st.markdown(f"""
                            <div class="result-card score-container">
                                <div style="font-size: 1rem; color: #9CA3AF;">Legal Risk Score</div>
                                <div class="{color_class} score-value">{score}</div>
                                <div style="font-size: 0.9rem;">/ 100</div>
                            </div>
                            """, unsafe_allow_html=True)
                            
                        with summary_placeholder.container():
                            st.markdown(f"""
                            <div class="result-card">
                                <h4 style="margin-top:0;">📝 Executive Summary</h4>
                                <p style="font-size: 0.9rem; color: #D1D5DB;">{value['final_report']}</p>
                            </div>
                            """, unsafe_allow_html=True)

                    # 3. 해결책 제안 (Highlight)
                    elif key == "architect":
                        status_box.success("✨ 안전한 설계를 위한 대안이 생성되었습니다.")
                        st.markdown(f"""
                        <div class="result-card" style="border: 1px solid #34D399;">
                            <h4 style="color: #34D399; margin-top:0;">💡 Architect's Suggestion</h4>
                            <p style="white-space: pre-wrap;">{value['workaround']}</p>
                        </div>
                        """, unsafe_allow_html=True)

        status_box.success("✅ 분석 완료")

    except Exception as e:
        st.error(f"시스템 오류: {e}")

# --- 5. Footer (Trust Badges 스타일) ---
st.markdown("<br><br><br>", unsafe_allow_html=True)
st.divider()
ft_col1, ft_col2, ft_col3 = st.columns(3)
with ft_col1:
    st.markdown("#### ⚡ Fast Analysis")
    st.caption("Google Patents 실시간 연동")
with ft_col2:
    st.markdown("#### 🔒 Secure & Private")
    st.caption("690+ 로컬 라이브러리 DB 참조")
with ft_col3:
    st.markdown("#### ⚖️ Reliable Logic")
    st.caption("AI 검사/변호사 교차 검증")
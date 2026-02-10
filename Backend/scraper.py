import os
import requests
from bs4 import BeautifulSoup
from tavily import TavilyClient
from dotenv import load_dotenv

# .env 파일 로드
load_dotenv()

# Tavily 클라이언트 설정
tavily = TavilyClient(api_key=os.getenv("TAVILY_API_KEY"))

def get_headers():
    """크롤링 차단 방지용 헤더"""
    return {
        "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36"
    }

def search_patent_ids(query: str, max_results: int = 5):
    """
    Tavily로 특허 관련 키워드 검색 후, Google Patents URL에서 특허 ID 추출.
    main.py에서는 '넓게 검색'을 위해 max_results=20 등으로 호출함.
    """
    print(f"🔍 [Tavily] '{query}' 검색 중...")
    
    # 특허 검색에 최적화된 쿼리로 변환
    search_query = f"{query} patent site:patents.google.com/patent"
    
    response = tavily.search(query=search_query, search_depth="basic", max_results=max_results)
    
    patent_links = []
    
    for result in response.get('results', []):
        url = result['url']
        # Google Patents URL 패턴인지 확인
        if "patents.google.com/patent" in url:
            # URL에서 ID 추출 (예: https://patents.google.com/patent/US1234567B2/en -> US1234567B2)
            parts = url.split('/')
            for part in parts:
                # 대문자 + 숫자 조합 대략적으로 체크 (간단한 필터링)
                if any(char.isdigit() for char in part) and "patent" not in part:
                    patent_id = part
                    patent_links.append({"id": patent_id, "url": url, "title": result['content'][:50]})
                    break
    
    print(f"✅ 발견된 특허 ID: {[p['id'] for p in patent_links]}")
    return patent_links

def fetch_patent_text(patent_id: str):
    """
    Google Patents 페이지에서 'Claims(청구항)'과 'Abstract(요약)' 원문 스크래핑
    (개선된 버전: 다양한 HTML 구조에 대응)
    """
    url = f"https://patents.google.com/patent/{patent_id}/en"
    print(f"📥 [Scraper] 원문 다운로드 중: {url}")

    try:
        response = requests.get(url, headers=get_headers())
        if response.status_code != 200:
            print(f"❌ 접속 실패: {response.status_code}")
            return None

        soup = BeautifulSoup(response.text, 'html.parser')

        # 1. 요약(Abstract) 추출
        abstract_text = "No abstract found."
        abstract_section = soup.find(class_="abstract")
        if abstract_section:
            abstract_text = abstract_section.get_text(strip=True)

        # 2. 청구항(Claims) 추출 - 3중 안전장치 적용
        claims_text = ""
        
        # [방법 A] 가장 정확한 방법: 'claim-text' 클래스를 가진 div들을 모두 찾아서 합치기
        claim_divs = soup.find_all("div", class_="claim-text")
        if claim_divs:
            print(f"   👉 [Debug] class='claim-text'로 {len(claim_divs)}개 항목 발견")
            for div in claim_divs:
                # 번호(예: 1.)와 내용이 붙어있는 경우가 많음
                text = div.get_text(separator=" ", strip=True)
                claims_text += text + "\n"
        
        # [방법 B] 방법 A가 실패했으면, id="claims" 섹션 통째로 가져오기
        if not claims_text:
            claims_section = soup.find(id="claims")
            if claims_section:
                print("   👉 [Debug] id='claims' 섹션 발견")
                claims_text = claims_section.get_text(separator="\n", strip=True)
        
        # [방법 C] 그래도 없으면 section 태그 확인
        if not claims_text:
            claims_section = soup.find("section", {"itemprop": "claims"})
            if claims_section:
                print("   👉 [Debug] section itemprop='claims' 발견")
                claims_text = claims_section.get_text(separator="\n", strip=True)

        # 최종 확인
        if not claims_text:
            claims_text = "No claims found. (Parsing Failed)"

        return {
            "id": patent_id,
            "url": url,
            "abstract": abstract_text,
            "claims": claims_text[:3000] # 너무 길면 자르기
        }

    except Exception as e:
        print(f"❌ Error fetching {patent_id}: {e}")
        return None

# --- 테스트 코드 (이 파일을 직접 실행할 때만 작동) ---
if __name__ == "__main__":
    # 1. 검색 테스트
    query = "slide to unlock smartphone" # 아이폰 밀어서 잠금해제 예시
    results = search_patent_ids(query)
    
    if results:
        # 2. 첫 번째 결과 상세 크롤링 테스트
        target_id = results[0]['id']
        full_data = fetch_patent_text(target_id)
        
        print("\n" + "="*50)
        print(f"📄 특허 ID: {full_data['id']}")
        print(f"📝 요약(Abstract): {full_data['abstract'][:200]}...")
        print("-" * 20)
        print(f"⚖️ 청구항(Claims) 일부:\n{full_data['claims'][:500]}...")
        print("="*50)
    else:
        print("❌ 검색 결과가 없습니다.")
import os
import shutil
from dotenv import load_dotenv
from langchain_community.vectorstores import Chroma
from langchain_openai import OpenAIEmbeddings
from langchain_community.document_loaders import TextLoader
from langchain_text_splitters import CharacterTextSplitter

# 환경변수 로드
load_dotenv()

# 데이터 경로 설정
DATA_PATH = "./data"
DB_PATH = "./chroma_db"

def build_vector_db():
    print(f"📚 [DB 구축] '{DATA_PATH}' 폴더의 법률 문서들을 학습합니다...")

    # 1. data 폴더가 없으면 경고
    if not os.path.exists(DATA_PATH):
        print(f"❌ 오류: '{DATA_PATH}' 폴더가 없습니다. 폴더를 만들고 .txt 파일을 넣어주세요.")
        return None

    # 2. 모든 .txt 파일 로드
    documents = []
    files = [f for f in os.listdir(DATA_PATH) if f.endswith(".txt")]
    
    if not files:
        print(f"❌ 오류: '{DATA_PATH}' 폴더에 .txt 파일이 없습니다.")
        return None

    for file in files:
        file_path = os.path.join(DATA_PATH, file)
        try:
            # utf-8로 인코딩된 텍스트 파일 읽기
            loader = TextLoader(file_path, encoding="utf-8")
            docs = loader.load()
            documents.extend(docs)
            print(f"   - 로드 성공: {file}")
        except Exception as e:
            print(f"   - 로드 실패 ({file}): {e}")

    # 3. 문서 쪼개기 (Chunking)
    # 긴 법률 문서를 한 번에 넣으면 검색 정확도가 떨어지므로, 1000자 단위로 쪼갭니다.
    text_splitter = CharacterTextSplitter(chunk_size=1000, chunk_overlap=100)
    split_docs = text_splitter.split_documents(documents)
    
    print(f"   👉 총 {len(split_docs)}개의 텍스트 청크(Chunk)로 분할됨.")

    # 4. 기존 DB가 있다면 삭제하고 새로 구축 (Clean Build)
    if os.path.exists(DB_PATH):
        shutil.rmtree(DB_PATH)
        print("   - 기존 DB를 초기화했습니다.")

    # 5. 임베딩 및 저장
    embeddings = OpenAIEmbeddings(model="text-embedding-3-small")
    
    vector_store = Chroma.from_documents(
        documents=split_docs,
        embedding=embeddings,
        persist_directory=DB_PATH
    )
    
    print(f"✅ [DB 구축 완료] 법률 데이터가 '{DB_PATH}'에 안전하게 저장되었습니다.")
    return vector_store

def query_vector_db(query: str):
    print(f"\n🔍 [DB 검색 테스트] 질문: '{query}'")
    
    embeddings = OpenAIEmbeddings(model="text-embedding-3-small")
    
    # DB 불러오기
    if not os.path.exists(DB_PATH):
        print("❌ DB가 없습니다. 먼저 build_vector_db()를 실행하세요.")
        return None
        
    vector_store = Chroma(persist_directory=DB_PATH, embedding_function=embeddings)
    
    # 유사도 검색 (상위 2개)
    results = vector_store.similarity_search(query, k=2)
    
    if results:
        print(f"💡 [찾은 근거 1] 파일: {results[0].metadata['source']}")
        print(f"   내용: {results[0].page_content[:150]}...\n")
        if len(results) > 1:
            print(f"💡 [찾은 근거 2] 파일: {results[1].metadata['source']}")
            print(f"   내용: {results[1].page_content[:150]}...")
        return results
    else:
        print("❌ 관련된 법률 정보를 찾지 못했습니다.")
        return None

if __name__ == "__main__":
    # 1. DB 구축 (최초 실행 또는 데이터 변경 시)
    build_vector_db()
    
    # 2. 잘 찾아오나 테스트
    query_vector_db("특허 소송을 걸면 라이선스가 취소되는 조항이 있어?") 
    # (정답: Apache License에 이 내용이 있습니다. 잘 찾아오는지 보세요.)
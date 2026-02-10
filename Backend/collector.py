import os
import requests
import json
import time

# 데이터 저장 경로
DATA_DIR = "./data"
# SPDX 공식 라이선스 목록 (JSON 데이터)
SPDX_LIST_URL = "https://raw.githubusercontent.com/spdx/license-list-data/master/json/licenses.json"
# 텍스트 원문 다운로드 경로 패턴
SPDX_TEXT_URL = "https://raw.githubusercontent.com/spdx/license-list-data/master/text/{}.txt"

def setup_data_folder():
    if not os.path.exists(DATA_DIR):
        os.makedirs(DATA_DIR)
        print(f"📁 폴더 생성: {DATA_DIR}")

def fetch_all_licenses():
    print("🚀 [SPDX] 공식 라이선스 목록을 조회합니다...")
    
    try:
        response = requests.get(SPDX_LIST_URL)
        if response.status_code != 200:
            print(f"❌ 목록 조회 실패: {response.status_code}")
            return

        data = response.json()
        licenses = data.get("licenses", [])
        
        # 폐기되지 않은(Active) 라이선스만 필터링
        active_licenses = [L for L in licenses if not L.get("isDeprecatedLicenseId", False)]
        
        print(f"📋 전체 {len(licenses)}개 중 유효한 {len(active_licenses)}개의 라이선스를 다운로드합니다.")
        print("   (약 1~2분 소요될 수 있습니다. 잠시만 기다려주세요...)")
        
        success_count = 0
        
        for idx, lic in enumerate(active_licenses):
            lic_id = lic["licenseId"]
            
            # 너무 많은 요청으로 차단당하지 않게 약간의 텀을 둠 (선택사항)
            # time.sleep(0.1) 
            
            download_url = SPDX_TEXT_URL.format(lic_id)
            
            try:
                res = requests.get(download_url)
                if res.status_code == 200:
                    # 파일명: SPDX ID.txt (예: Apache-2.0.txt)
                    file_path = os.path.join(DATA_DIR, f"{lic_id}.txt")
                    
                    # 텍스트 저장 (utf-8)
                    with open(file_path, "w", encoding="utf-8") as f:
                        f.write(res.text)
                    
                    # 진행 상황 표시 (너무 많이 출력되면 지저분하니까 10개 단위로 점 찍기)
                    if idx % 10 == 0:
                        print(f"   Downloading... ({idx}/{len(active_licenses)}) - {lic_id}")
                    success_count += 1
                else:
                    print(f"   ⚠️ 다운로드 실패: {lic_id}")
                    
            except Exception as e:
                print(f"   ❌ 에러 발생 ({lic_id}): {e}")

        print("\n" + "="*50)
        print(f"✅ [완료] 총 {success_count}개의 라이선스 원문이 '{DATA_DIR}'에 저장되었습니다.")
        print(f"👉 이제 'database.py'를 실행하여 이 파일들을 벡터 DB에 학습시키세요.")
        print("="*50)

    except Exception as e:
        print(f"❌ 치명적 오류: {e}")

if __name__ == "__main__":
    setup_data_folder()
    fetch_all_licenses()
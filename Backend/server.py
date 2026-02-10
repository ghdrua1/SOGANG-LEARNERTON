import json
import asyncio
import uvicorn
from fastapi import FastAPI, Form
from fastapi.responses import StreamingResponse
from fastapi.middleware.cors import CORSMiddleware
from main import build_graph

app = FastAPI()

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.post("/analyze")
async def analyze_endpoint(
    input_type: str = Form(...),
    original_input: str = Form(...),
):
    print(f"🚀 [API] 요청: {input_type} - {original_input[:30]}...")
    
    graph = build_graph()
    inputs = {
        "input_type": input_type,
        "original_input": original_input,
    }

    async def event_generator():
        try:
            async for output in graph.astream(inputs):
                for node_name, node_data in output.items():
                    # Pydantic 모델이 포함되어 있을 경우 dict로 변환
                    if node_name == "arena" and "risk_details" in node_data:
                        # 이미 dict로 변환되어 있음 (main.py에서 처리함)
                        pass
                        
                    yield json.dumps({"node": node_name, "data": node_data}) + "\n"
                    await asyncio.sleep(0.1)
        except Exception as e:
            print(f"❌ Error: {e}")
            yield json.dumps({"node": "error", "data": {"message": str(e)}}) + "\n"

    return StreamingResponse(event_generator(), media_type="application/x-ndjson")

if __name__ == "__main__":
    uvicorn.run(app, host="0.0.0.0", port=8000)
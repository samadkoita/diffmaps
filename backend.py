import json
from fastapi import FastAPI
from fastapi.responses import StreamingResponse
from pydantic import BaseModel
from agent import run_with_events

app = FastAPI(title="Diffmap Generator API")


class DiffmapRequest(BaseModel):
    repo_path: str
    base_commit: str
    target_commit: str
    workspace_name: str


async def event_stream(repo_path: str, base_commit: str, target_commit: str, workspace_name: str):
    """Generate SSE events from the agent"""
    async for event in run_with_events(repo_path, base_commit, target_commit, workspace_name):
        event_type = event.get("type", "message")
        event_data = json.dumps(event)
        yield f"event: {event_type}\ndata: {event_data}\n\n"


@app.post("/generate-diffmap")
async def generate_diffmap(request: DiffmapRequest):
    """Stream diffmap generation progress via SSE"""
    return StreamingResponse(
        event_stream(
            request.repo_path,
            request.base_commit,
            request.target_commit,
            request.workspace_name
        ),
        media_type="text/event-stream",
        headers={
            "Cache-Control": "no-cache",
            "Connection": "keep-alive",
        }
    )


@app.get("/health")
async def health():
    return {"status": "ok"}


if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)

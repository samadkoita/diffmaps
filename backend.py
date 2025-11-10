import json
from pathlib import Path
from fastapi import FastAPI, HTTPException
from fastapi.responses import StreamingResponse
from pydantic import BaseModel
from agent import run_with_events
from github_utils import process_github_pr, process_github_commit, GitHubPRError

app = FastAPI(title="Diffmap Generator API")


class DiffmapRequest(BaseModel):
    repo_path: str
    base_commit: str
    target_commit: str
    workspace_name: str


class GitHubPRRequest(BaseModel):
    owner: str
    repo: str
    prNumber: str = None
    commitSha: str = None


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


@app.post("/process-github-pr")
async def process_github_pr_endpoint(request: GitHubPRRequest):
    """Process a GitHub PR and stream diffmap generation progress via SSE"""

    async def github_pr_event_stream():
        try:
            # Send initial progress
            yield f"data: {json.dumps({'type': 'progress', 'message': 'Validating GitHub PR...'})}\n\n"

            # Get the repos directory (create if it doesn't exist)
            repos_dir = Path(__file__).parent / "repos"
            repos_dir.mkdir(exist_ok=True)

            # Process the GitHub PR or Commit
            yield f"data: {json.dumps({'type': 'progress', 'message': 'Checking repository access...'})}\n\n"

            # Run in thread pool to avoid blocking
            import asyncio
            loop = asyncio.get_event_loop()

            # Determine if we're processing a PR or a direct commit
            if request.commitSha:
                pr_info = await loop.run_in_executor(
                    None,
                    process_github_commit,
                    request.owner,
                    request.repo,
                    request.commitSha,
                    repos_dir
                )
            else:
                pr_info = await loop.run_in_executor(
                    None,
                    process_github_pr,
                    request.owner,
                    request.repo,
                    request.prNumber,
                    repos_dir
                )

            repo_cloned_msg = f'Repository cloned: {request.owner}/{request.repo}'
            yield f"data: {json.dumps({'type': 'progress', 'message': repo_cloned_msg})}\n\n"

            pr_title_msg = f'PR Title: {pr_info["pr_title"]}'
            yield f"data: {json.dumps({'type': 'progress', 'message': pr_title_msg})}\n\n"

            commits_msg = f'Analyzing commits: {pr_info["base_commit"][:7]}...{pr_info["target_commit"][:7]}'
            yield f"data: {json.dumps({'type': 'progress', 'message': commits_msg})}\n\n"

            yield f"data: {json.dumps({'type': 'progress', 'message': 'Starting diff analysis with AI...'})}\n\n"

            # Run the agent
            async for event in run_with_events(
                pr_info["repo_path"],
                pr_info["base_commit"],
                pr_info["target_commit"],
                pr_info["workspace_name"]
            ):
                event_type = event.get("type", "message")

                # Forward agent events
                if event_type == "complete":
                    # Add workspace_name to the complete event
                    event["workspace_name"] = pr_info["workspace_name"]

                yield f"data: {json.dumps(event)}\n\n"

        except GitHubPRError as e:
            import traceback
            print(f"GitHubPRError: {str(e)}")
            print(traceback.format_exc())
            error_event = {
                "type": "error",
                "message": str(e)
            }
            yield f"data: {json.dumps(error_event)}\n\n"
        except Exception as e:
            import traceback
            print(f"Unexpected error: {str(e)}")
            print(traceback.format_exc())
            error_event = {
                "type": "error",
                "message": f"Unexpected error: {str(e)}"
            }
            yield f"data: {json.dumps(error_event)}\n\n"

    return StreamingResponse(
        github_pr_event_stream(),
        media_type="text/event-stream",
        headers={
            "Cache-Control": "no-cache",
            "Connection": "keep-alive",
        }
    )


@app.get("/diffmap/{workspace}")
async def get_diffmap(workspace: str):
    """Get the most recent diffmap for a workspace"""
    output_dir = Path(__file__).parent / "output"

    # Find all diffmap files for this workspace
    diffmap_files = list(output_dir.glob(f"diffmap_{workspace}_*.json"))

    if not diffmap_files:
        raise HTTPException(status_code=404, detail=f"No diffmap found for workspace: {workspace}")

    # Get the most recent file
    latest_file = max(diffmap_files, key=lambda p: p.stat().st_mtime)

    # Read and return the file
    with open(latest_file, 'r') as f:
        import json
        return json.load(f)


@app.get("/health")
async def health():
    return {"status": "ok"}


if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)

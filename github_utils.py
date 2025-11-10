import os
import subprocess
import requests
from typing import Dict, Optional, Tuple
from pathlib import Path


class GitHubPRError(Exception):
    """Custom exception for GitHub PR related errors."""
    pass


def validate_pr_is_public(owner: str, repo: str, pr_number: str) -> Dict:
    """
    Validate that a GitHub PR exists and is public.

    Args:
        owner: GitHub repository owner
        repo: Repository name
        pr_number: Pull request number

    Returns:
        Dict containing PR information

    Raises:
        GitHubPRError: If PR is not accessible or private
    """
    url = f"https://api.github.com/repos/{owner}/{repo}/pulls/{pr_number}"

    try:
        response = requests.get(url, timeout=10)

        if response.status_code == 404:
            # Check if it's a private repo
            repo_url = f"https://api.github.com/repos/{owner}/{repo}"
            repo_response = requests.get(repo_url, timeout=10)

            if repo_response.status_code == 404:
                raise GitHubPRError(
                    f"Repository '{owner}/{repo}' not found or is private. "
                    "We only support public GitHub repositories at this time."
                )
            else:
                raise GitHubPRError(
                    f"Pull request #{pr_number} not found in {owner}/{repo}"
                )

        if response.status_code == 403:
            raise GitHubPRError(
                "GitHub API rate limit exceeded. Please try again later."
            )

        response.raise_for_status()
        pr_data = response.json()

        # Verify the repository is public
        if pr_data.get('base', {}).get('repo', {}).get('private', False):
            raise GitHubPRError(
                f"The repository '{owner}/{repo}' is private. "
                "We only support public GitHub repositories at this time. "
                "Please make your repository public or wait for private repository support."
            )

        return pr_data

    except requests.RequestException as e:
        raise GitHubPRError(f"Failed to connect to GitHub API: {str(e)}")


def clone_repository(owner: str, repo: str, target_dir: Path) -> Path:
    """
    Clone a GitHub repository to the target directory.

    Args:
        owner: GitHub repository owner
        repo: Repository name
        target_dir: Directory where to clone the repository

    Returns:
        Path to the cloned repository

    Raises:
        GitHubPRError: If cloning fails
    """
    repo_path = target_dir / repo
    repo_url = f"https://github.com/{owner}/{repo}.git"

    # If repository already exists, pull latest changes
    if repo_path.exists():
        try:
            subprocess.run(
                ["git", "fetch", "--all"],
                cwd=repo_path,
                check=True,
                capture_output=True,
                text=True
            )
            return repo_path
        except subprocess.CalledProcessError as e:
            raise GitHubPRError(f"Failed to update existing repository: {e.stderr}")

    # Clone the repository
    try:
        subprocess.run(
            ["git", "clone", repo_url, str(repo_path)],
            check=True,
            capture_output=True,
            text=True
        )
        return repo_path
    except subprocess.CalledProcessError as e:
        raise GitHubPRError(f"Failed to clone repository: {e.stderr}")


def get_pr_commits(pr_data: Dict) -> Tuple[str, str]:
    """
    Extract base and head commit SHAs from PR data.

    Args:
        pr_data: PR data from GitHub API

    Returns:
        Tuple of (base_commit_sha, head_commit_sha)
    """
    base_sha = pr_data['base']['sha']
    head_sha = pr_data['head']['sha']
    return base_sha, head_sha


def checkout_commit(repo_path: Path, commit_sha: str) -> None:
    """
    Checkout a specific commit in the repository.

    Args:
        repo_path: Path to the repository
        commit_sha: Commit SHA to checkout

    Raises:
        GitHubPRError: If checkout fails
    """
    try:
        subprocess.run(
            ["git", "checkout", commit_sha],
            cwd=repo_path,
            check=True,
            capture_output=True,
            text=True
        )
    except subprocess.CalledProcessError as e:
        raise GitHubPRError(f"Failed to checkout commit {commit_sha}: {e.stderr}")


def fetch_pr_branch(repo_path: Path, pr_number: str) -> str:
    """
    Fetch the PR branch and return the head commit SHA.

    Args:
        repo_path: Path to the repository
        pr_number: Pull request number

    Returns:
        Head commit SHA

    Raises:
        GitHubPRError: If fetching fails
    """
    try:
        # Fetch the PR ref
        subprocess.run(
            ["git", "fetch", "origin", f"pull/{pr_number}/head:pr-{pr_number}"],
            cwd=repo_path,
            check=True,
            capture_output=True,
            text=True
        )

        # Get the commit SHA
        result = subprocess.run(
            ["git", "rev-parse", f"pr-{pr_number}"],
            cwd=repo_path,
            check=True,
            capture_output=True,
            text=True
        )

        return result.stdout.strip()

    except subprocess.CalledProcessError as e:
        raise GitHubPRError(f"Failed to fetch PR branch: {e.stderr}")


def get_workspace_name(owner: str, repo: str, pr_number: str) -> str:
    """
    Generate a workspace name for the PR.

    Args:
        owner: GitHub repository owner
        repo: Repository name
        pr_number: Pull request number

    Returns:
        Workspace name string
    """
    return f"{owner}_{repo}_pr{pr_number}"


def process_github_commit(owner: str, repo: str, commit_sha: str, repos_dir: Path) -> Dict:
    """
    Complete workflow to process a single GitHub commit.

    Args:
        owner: GitHub repository owner
        repo: Repository name
        commit_sha: Commit SHA to analyze
        repos_dir: Directory where repositories are stored

    Returns:
        Dict containing processing information

    Raises:
        GitHubPRError: If any step fails
    """
    # Clone repository
    repo_path = clone_repository(owner, repo, repos_dir)

    # Fetch the commit to ensure we have it
    try:
        subprocess.run(
            ["git", "fetch", "origin", commit_sha],
            cwd=repo_path,
            check=True,
            capture_output=True,
            text=True
        )
    except subprocess.CalledProcessError:
        # Commit might already be available
        pass

    # Get parent commit for diff (use first parent for merge commits)
    try:
        result = subprocess.run(
            ["git", "rev-parse", f"{commit_sha}^"],
            cwd=repo_path,
            check=True,
            capture_output=True,
            text=True
        )
        parent_sha = result.stdout.strip()
    except subprocess.CalledProcessError as e:
        raise GitHubPRError(f"Failed to get parent commit: {e.stderr}")

    # Get commit message
    try:
        result = subprocess.run(
            ["git", "log", "-1", "--pretty=%s", commit_sha],
            cwd=repo_path,
            check=True,
            capture_output=True,
            text=True
        )
        commit_message = result.stdout.strip()
    except subprocess.CalledProcessError:
        commit_message = "Commit analysis"

    # Generate workspace name
    workspace_name = f"{owner}_{repo}_commit_{commit_sha[:8]}"

    return {
        "repo_path": str(repo_path),
        "base_commit": parent_sha,
        "target_commit": commit_sha,
        "workspace_name": workspace_name,
        "pr_title": commit_message,
        "pr_url": f"https://github.com/{owner}/{repo}/commit/{commit_sha}",
        "pr_state": "commit",
    }


def process_github_pr(owner: str, repo: str, pr_number: str, repos_dir: Path) -> Dict:
    """
    Complete workflow to process a GitHub PR.

    Args:
        owner: GitHub repository owner
        repo: Repository name
        pr_number: Pull request number
        repos_dir: Directory where repositories are stored

    Returns:
        Dict containing processing information

    Raises:
        GitHubPRError: If any step fails
    """
    # Validate PR is public
    pr_data = validate_pr_is_public(owner, repo, pr_number)

    # Clone repository
    repo_path = clone_repository(owner, repo, repos_dir)

    # Fetch PR branch
    head_sha = fetch_pr_branch(repo_path, pr_number)

    # Get base commit
    base_sha, _ = get_pr_commits(pr_data)

    # Generate workspace name
    workspace_name = get_workspace_name(owner, repo, pr_number)

    return {
        "repo_path": str(repo_path),
        "base_commit": base_sha,
        "target_commit": head_sha,
        "workspace_name": workspace_name,
        "pr_title": pr_data.get("title", ""),
        "pr_url": pr_data.get("html_url", ""),
        "pr_state": pr_data.get("state", ""),
    }

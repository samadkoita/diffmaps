import re
import subprocess
from dataclasses import dataclass
from typing import Optional


def get_current_git_diff(
    repo_path: str,
    base_commit: str = "81597cd616900191bd0f30f8edd2b9cff2f674f3",
    target_commit: str = "8892470f2975d80e6ef8c2f25d72d890beb50398",
    use_delta: bool = False
) -> str:
    """
    Get the git diff between two commits and checkout to the base commit.

    Args:
        repo_path: The path to the git repository
        base_commit: The base commit ID (default: 81597cd616900191bd0f30f8edd2b9cff2f674f3)
        target_commit: The target commit ID (default: 8892470f2975d80e6ef8c2f25d72d890beb50398)
        use_delta: If True, pipe output through delta for formatted display

    Returns:
        The git diff output as a string

    Raises:
        subprocess.CalledProcessError: If git command fails
        FileNotFoundError: If git is not installed
    """
    try:
        # First, checkout to the base commit
        subprocess.run(
            ["git", "checkout", base_commit],
            capture_output=True,
            text=True,
            check=True,
            cwd=repo_path
        )

        # Get the diff between the two commits
        if use_delta:
            # Run git diff and pipe through delta for formatted output
            git_process = subprocess.Popen(
                ["git", "diff", base_commit, target_commit],
                stdout=subprocess.PIPE,
                stderr=subprocess.PIPE,
                text=True,
                cwd=repo_path
            )
            delta_process = subprocess.Popen(
                ["delta"],
                stdin=git_process.stdout,
                stdout=subprocess.PIPE,
                stderr=subprocess.PIPE,
                text=True
            )
            git_process.stdout.close()
            output, error = delta_process.communicate()

            if delta_process.returncode != 0:
                raise subprocess.CalledProcessError(
                    delta_process.returncode,
                    ["delta"],
                    output=output,
                    stderr=error
                )

            return output
        else:
            result = subprocess.run(
                ["git", "diff", base_commit, target_commit],
                capture_output=True,
                text=True,
                check=True,
                cwd=repo_path
            )
            return result.stdout
    except subprocess.CalledProcessError as e:
        raise subprocess.CalledProcessError(
            e.returncode,
            e.cmd,
            output=e.stdout,
            stderr=e.stderr
        )


@dataclass
class TreeNode:
    """Represents a node in the text tree diagram."""
    text: str
    reference: Optional[str] = None
    indent_level: int = 0
    children: list['TreeNode'] = None

    def __post_init__(self):
        if self.children is None:
            self.children = []


def parse_text_tree(content: str) -> list[TreeNode]:
    """
    Parse a text tree diagram into a structured format.

    Args:
        content: The text tree diagram as a string

    Returns:
        A list of root TreeNode objects representing the tree structure

    Example:
        >>> content = '''
        ... SpellingBee Task Integration Flow
        ... └── Task Requirements
        ...     ├── SpellingBee task needs .count() method <-- nanochat://b/../tasks/spellingbee.py:188
        ... '''
        >>> nodes = parse_text_tree(content)
    """
    lines = content.strip().split('\n')
    root_nodes = []
    stack = []  # Stack of (indent_level, node)

    for line in lines:
        # Skip empty lines
        if not line.strip():
            continue

        # Remove line number prefix if present
        line = re.sub(r'^\s*\d+→', '', line)

        # Calculate indent level (count leading spaces/tree chars)
        indent_match = re.match(r'^(\s*[│├└─\s]*)', line)
        indent_str = indent_match.group(1) if indent_match else ''
        indent_level = len(indent_str.replace('│', ' ').replace('├', ' ').replace('└', ' ').replace('─', ' '))

        # Extract text and reference
        text_part = line[len(indent_str):].strip()

        # Skip lines that are only tree structure characters (empty nodes)
        if not text_part:
            continue

        # Look for reference pattern: <-- something
        ref_match = re.search(r'<--\s*(.+?)(?:\s+<--.*)?$', text_part)
        reference = ref_match.group(1).strip() if ref_match else None
        text = text_part.split('<--')[0].strip() if '<--' in text_part else text_part

        # Create node
        node = TreeNode(text=text, reference=reference, indent_level=indent_level)

        # Find parent and attach
        while stack and stack[-1][0] >= indent_level:
            stack.pop()

        if stack:
            parent_node = stack[-1][1]
            parent_node.children.append(node)
        else:
            root_nodes.append(node)

        stack.append((indent_level, node))

    return root_nodes


def print_tree(nodes: list[TreeNode], indent: int = 0):
    """Pretty print the parsed tree structure (for debugging/testing)."""
    for node in nodes:
        prefix = '  ' * indent
        ref_str = f' [{node.reference}]' if node.reference else ''
        print(f'{prefix}{node.text}{ref_str}')
        if node.children:
            print_tree(node.children, indent + 1)


# print(get_current_git_diff("repo/nanochat"))
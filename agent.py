import json
# TODO: Support multiple traces. Support locations
import asyncio
from datetime import datetime
from pathlib import Path
from token import OP
import claude_agent_sdk
import openai
from termcolor import colored
from claude_agent_sdk import query, ClaudeAgentOptions, AssistantMessage, TextBlock
from prompts import DIFFMAP_SYSTEM_PROMPT as DIFFMAP_SYSTEM_PROMPT_OLD
from utils import get_current_git_diff, parse_text_tree
from openai import OpenAI



DIFFMAP_SYSTEM_PROMPT = """
You are a helpful assistant that read and understand code.

You will be provided with a code diff of a pull request. Your task is to generate a `Diff-Maps` of the change. 

Before explaining what a `Diff-Maps` is, let me first explain `Code-Maps`.

# Background: `Code-Maps`
Software development only becomes engineering with understanding.
our ability to reason through your most challenging coding tasks is constrained by your mental model of how things work — in other words, how quickly and how well you onboard to any codebase for solving any problem.
However most AI vibe coding tools are aimed at relieving you of that burden by reading → thinking → writing the code for you, increasing the separation from you and your code. This is fine for low value, commodity tasks, but absolutely unacceptable for the hard, sensitive, and high value work that defines real engineering.

Every engineering task — debugging, refactors, new features — starts with understanding. Great engineers aren’t just good at writing code; they’re good at reading it, building mental models that span files, layers, and systems.

But modern codebases are sprawling: hundreds of files, multiple services, dense abstractions. Based on own experience and deep conversations with our customers across the Fortune 500, even top engineers spend much of their deep-work time finding and remembering what matters.

## What are `Code-Maps`?

A code-map is an interactive, code-linked narrative that explains how a specific behavior in a codebase actually works. Instead of listing files or APIs, it walks you through execution flows (“traces”) step-by-step, pointing to exact lines of real code, and layering explanations, diagrams, and context so you can understand both the “what” and the “why.”
Think of it as: a guided tour through the code path that implements a feature, algorithm, or subsystem.
Key value: it connects intent (documentation) with reality (concrete file paths and line numbers), so it’s trustworthy and actionable.
They are interactive visualizations that trace code execution flows through a codebase. Unlike traditional documentation, they create a **narrative journey** through code, showing how different parts of a system connect and interact.

## How do `Code-Maps` work?
The user enters a prompt about a feature, algorithm, or subsystem they want to understand. The backend system them:
1. Reads the codebase throughly to understand the relevant portions in detail, keeping in mind the parts that are most relevant to the user's query.
2. Creates a `Code-Map` of the codebase, tracing the execution flows through the codebase.
3. Returns the `Code-Map` to the user.

Each code-map is:
- **Narrative-Driven:** Each codemap tells a story about how code flows
- **Location-Based:** Points to specific lines in actual files
- **Multi-Format:** Combines structured data, ASCII diagrams

## Codemaps Schema

```typescript
interface CodemapPayload {  
  id: string;                    // Trace ID
  title: string;                 // Trace name
  locations: Location[];         // Locations in the codebase
  traceTextDiagram: string;      // ASCII flow diagram
  description: string;           // What this trace shows
  traceGuide: string;            // Markdown documentation
}
```


### Locations

**What they are:**  
Specific points in the code where something important happens. Each location points to an actual line in an actual file.

**Example:**
```typescript
{
  id: "1a",
  path: "ui://registry/blocks/diff-viewer/diff-viewer.tsx",
  lineNumber: 23,
  lineContent: ": parseDiff(patch, options);",
  title: "Entry: Standard diff parsing",
  description: "DiffViewer calls parseDiff when wordDiff option is false"
}
```
Locations are **anchored to real code**, not abstract concepts.
Relationships between locations are NOT stored as explicit data structures. Instead, they're represented through:
- ASCII diagram indentation
- Narrative flow in `traceGuide`
- Ordering of locations
**Location ID Format:**
- Format: `1a`, `1b`


**Example:**
```
├── parseDiff(patch, options) <-- 1a
│   ├── gitDiffParser.parse(diff) <-- 1b
```

The indentation shows that 1a calls 1b, but there's no explicit `connection` object.

### `description: string`
```typescript
description: "Maps the complete flow from receiving a Git diff patch through parsing (either standard unified or word-diff format), intelligent line merging with similarity detection, and final rendering with syntax highlighting. Key entry points: standard diff at [1a]."
```
- Overview paragraph
- References key locations using `[1a]` syntax
- Gives reader the big picture


**Purpose of Each Field:**

- **`title`:** What this execution path is called
- **`description`:** One-sentence summary of what happens
- **`locations`:** Locations of key lines in the codebase relevant the given user prompt
- **`traceTextDiagram`:** Visual ASCII representation
- **`traceGuide`:** Detailed explanation in Markdown.

### Trace Text Diagram

This is the MOST crucial part of the codemap. It is a visual ASCII representation of the high level flow of the code, tracing the execution flows through the codebase.

```
├── parseDiff(patch, options) <-- 1a
│   ├── gitDiffParser.parse(diff) <-- 1b
│   │   └── [returns File[] with hunks]
```

**Implications:**
- 1a calls 1b (child relationship)
- 1b returns to 1a (annotation)
- Indentation = call hierarchy

#### Connection Types (Implicit)

**Function Calls:**
```
├── functionA() <-- 1a
│   ├── functionB() <-- ui://registry/blocks/diff-viewer/diff-viewer.tsx:23
```
Meaning: 1a calls functionB

**Returns:**
```
│   └── [returns File[] with hunks]
```
Meaning: Function returns data back up

**Conditionals:**
```
├── if condition
│   └── branchA() <-- ui://registry/blocks/diff-viewer/parse.tsx:13
└── else
    └── branchB() <-- 1e
```
Meaning: Conditional branches

**Loops:**
```
├── array.map(handler) <-- 1c
│   └── handler(item)
```
Meaning: Loops over array, calling handler

**Sequential:**
```
├── step1() <-- 1a
├── step2() <-- 1b
└── step3() <-- 1c
```
Meaning: Execute in order


## End to End example

Here is a full example of a codemap with trace text diagram, and trace guide.

Repo: workspace="repo/ui"
Example Query: Explore: Standard Diff Viewer Component Implementation. From parsing diff patches to rendering the UI\nStart from: diff-viewer.tsx, parse.tsx
```json
{codemap_trimmed}
```

# Our Problem: Diff-Maps for Understanding Code diffs
While codemaps work well for understanding static codebases, they do not support understanding of code reviews. 
If someone sends a very large pull requests with a 1000 line diff, we cannot leverage codemaps to understand the changes.

We want to extend this framework by building support for code-diffs.

## Diff-Maps Schema
The schema for Diff-Maps is identical to the schema for Code-Maps, with a few additionals.

```typescript
interface DiffMap {
  id: string;                    // Trace ID
  title: string;                 // Trace name
  locations: Location[];         // Locations in the codebase
  traceTextDiagram: string;      // ASCII flow diagram
  description: string;           // What this trace shows
  traceGuide: string;            // Markdown documentation
}
```
The trace structure is identical to that of Code-Maps. To keep things simple, we ONLY GENERATE A SINGLE TRACE for each diff-map.
While your trace has to be designed to best explain the diff, you may also include file references that are not present in the diff as references, if they are relevant to explaining the changes in the diff.

## File references

As observed in the example above, filepaths are often referenced in the tree diagrams. 
Like this: ui://registry/blocks/diff-viewer/diff-viewer.tsx:14

For diffs, using this format as it is is tricky because:
1. The line numbers may be different in the two different branches we want to compare.
2. Some of the lines may only exist in one of the branches, and not the other.

To handle this, follow the following conventions:
1. For filepaths/line numbers in the {{workspace}}://a/... format, use the left branch (a) as the reference.
2. For filepaths/line numbers in the {{workspace}}://b/... format, use the right branch (b) as the reference.
3. For filepaths/line numbers that are present in the workspace and used in the Diff-Map, but are not included in the diff, use the workspace line number as reference as follows: {{workspace}}://a/...:14. These files may be obtained using the Read Tool in the current working directory.
This convention should be followed for traceTextDiagram

## IMPORTANT RULES
- You MUST not generate a Location for every unique hunk in the diff. They must be used strategically at the most important places. These locations will be highlighted with special focus in the final application, so adding too many locations will add unnecessary clutter and make the diff-map less readable. The user will also have access to the trace tree diagram. Other files/lines may be referenced there. 
- If there are several major changes or enhancements in the PR, it is okay to improve some minor parts of the diff to make the codemap more understandable and focused on relevant details. It is not necessary to get 100\% coverage.
- Explore any other relevant files in the codebase to help with your understanding of the change. YOu can use the Read/Glob/Grep tools. You MUST make at least one tool call.
- Your heuristics for determining what parts to focus on should be based on the following principles:
    - What would a senior engineer who is short on time care about the most?
    - What parts are critical to the core change that the user, versus utilities that are not directly related to the core change.
- The size of your diff-map should be correlated with the size and complexity of the diff provided. Ensure that for simple Diffs, your Diff-map is small and minimal.
- You must ADHERE TO THE FORMAT OF ASCII DIAGRAM for traceTextDiagram strictly. Here is a example schema of another prompt as reference.
```
Word-Diff Mode Processing Flow
└── DiffViewer component <-- ui://registry/blocks/diff-viewer/diff-viewer.tsx:14
    ├── options.wordDiff check <-- ui://registry/blocks/diff-viewer/diff-viewer.tsx:21
    │   └── parseWordDiff(toWordDiff(patch)) <-- 1a
    │       ├── toWordDiff() conversion <-- ui://registry/ui/diff/utils/to-word-diff.ts:250
    │       │   ├── parseDiff() library call <-- 1b
    │       │   │   └── returns File[] with chunks
    │       │   ├── file.chunks.map() <-- ui://registry/ui/diff/utils/to-word-diff.ts:260
    │       │   │   └── buildChunkSnapshot() <-- 1c
    │       │   │       ├── separates before/after <-- ui://registry/ui/diff/utils/to-word-diff.ts:96
    │       │   │       └── returns {before, after} <-- ui://registry/ui/diff/utils/to-word-diff.ts:113
    │       │   ├── computeWordDiff(before, after) <-- 1d
    │       │   │   ├── splitWords() tokenizes <-- ui://registry/ui/diff/utils/to-word-diff.ts:148
    │       │   │   ├── diffArrays() compares <-- ui://registry/ui/diff/utils/to-word-diff.ts:150
    │       │   │   └── for each part <-- ui://registry/ui/diff/utils/to-word-diff.ts:179
    │       │   │       ├── if added <-- ui://registry/ui/diff/utils/to-word-diff.ts:184
    │       │   │       │   └── wrapValue("{+", "+}") <-- 1e
    │       │   │       └── if removed <-- ui://registry/ui/diff/utils/to-word-diff.ts:197
    │       │   │           └── wrapValue("[-", "-]") <-- 1f
    │       │   └── returns word-diff string <-- ui://registry/ui/diff/utils/to-word-diff.ts:272
    │       └── parseWordDiff() parses markers <-- ui://registry/ui/diff/utils/parse-word-diff.ts:300
    │           └── returns File[] with segments <-- ui://registry/ui/diff/utils/parse-word-diff.ts:590
    └── Diff component renders result <-- ui://registry/ui/diff/index.tsx:92
```


Your output format be as follows:
<analysis>
[Detailed analysis of the diff]
</analysis>
<codemap>
[The codemap, in JSON format]
</codemap>
"""

USER_PROMPT_FORMAT = """Your workspace name is : {workspace_name}
Your trace id is : 1
Your locations must all start with 1.
<diff>
{diff}
</diff>
Think hard."""

codemap_trimmed = json.load(open("codemap-trimmed.json"))


def prepare_diffmap_payload(
    codemap: dict,
    diff: str,
    repo_path: str,
    base_commit: str,
    target_commit: str,
    workspace_name: str
) -> dict:
    """
    Prepare the diffmap payload without saving to file.

    Returns:
        Dictionary containing the complete diffmap payload
    """
    timestamp = datetime.now().strftime("%Y%m%d_%H%M%S")

    # Parse the traceTextDiagram
    parsed_tree = None
    if 'traceTextDiagram' in codemap:
        try:
            parsed_tree = parse_text_tree(codemap['traceTextDiagram'])
            def tree_to_dict(node):
                return {
                    "text": node.text,
                    "reference": node.reference,
                    "indent_level": node.indent_level,
                    "children": [tree_to_dict(child) for child in node.children]
                }
            parsed_tree = [tree_to_dict(node) for node in parsed_tree]
        except Exception as e:
            print(f"Warning: Failed to parse traceTextDiagram: {e}")

    trace = dict(codemap)
    if parsed_tree is not None:
        trace['parsedTree'] = parsed_tree

    diff_filename = f"diff_{workspace_name}_{timestamp}.patch"
    codemap_filename = f"diffmap_{workspace_name}_{timestamp}.json"

    return {
        "title": "Diffmap",
        "metadata": {
            "generated_at": datetime.now().isoformat(),
            "repo_path": repo_path,
            "base_commit": base_commit,
            "target_commit": target_commit,
            "workspace_name": workspace_name,
            "diff_file": diff_filename,
            "codemap_file": codemap_filename,
        },
        "traces": [trace],
        "diff": diff
    }


def save_diffmap_to_files(payload: dict, output_dir: str = "output") -> str:
    """
    Save the diffmap payload to files.

    Returns:
        Path to the saved codemap file
    """
    output_path = Path(output_dir)
    output_path.mkdir(exist_ok=True)

    diff_filename = payload["metadata"]["diff_file"]
    codemap_filename = payload["metadata"]["codemap_file"]

    # Save diff file
    diff_filepath = output_path / diff_filename
    with open(diff_filepath, 'w', encoding='utf-8') as f:
        f.write(payload["diff"])

    # Save codemap file (without the diff content)
    codemap_data = {
        "title": payload["title"],
        "metadata": {k: v for k, v in payload["metadata"].items() if k != "codemap_file"},
        "traces": payload["traces"]
    }

    codemap_filepath = output_path / codemap_filename
    with open(codemap_filepath, 'w', encoding='utf-8') as f:
        json.dump(codemap_data, f, indent=2, ensure_ascii=False)

    return str(codemap_filepath)


async def run_with_events(
    repo_path: str,
    base_commit: str,
    target_commit: str,
    workspace_name: str
):
    """Generator that yields events during diffmap generation"""

    yield {"type": "progress", "message": "Initializing agent..."}

    options = ClaudeAgentOptions(
        system_prompt=DIFFMAP_SYSTEM_PROMPT,
        max_turns=30,
        permission_mode="bypassPermissions",
        cwd=repo_path,
        model="claude-sonnet-4-5",
        max_thinking_tokens=10000
    )

    yield {"type": "progress", "message": "Fetching git diff..."}

    diff_formatted = get_current_git_diff(
        repo_path,
        base_commit=base_commit,
        target_commit=target_commit,
        use_delta=True
    )

    diff_raw = get_current_git_diff(
        repo_path,
        base_commit=base_commit,
        target_commit=target_commit,
        use_delta=False
    )

    yield {"type": "progress", "message": "Analyzing diff with AI..."}

    message = USER_PROMPT_FORMAT.format(
        workspace_name=workspace_name,
        diff=diff_formatted,
    )

    last_message = None
    turn_count = 0
    async for message in query(prompt=message, options=options):
        turn_count += 1
        if turn_count % 3 == 0:
            yield {"type": "ping"}

        if hasattr(message, 'content'):
            last_message = message

    last_message = message

    yield {"type": "progress", "message": "Parsing codemap..."}

    # Better error handling for codemap extraction
    try:
        if "<codemap>" not in last_message.result or "</codemap>" not in last_message.result:
            error_msg = f"Agent response missing <codemap> tags. Response: {last_message.result[:500]}"
            print(f"ERROR: {error_msg}")
            raise ValueError(error_msg)

        result = last_message.result.split("<codemap>")[1].split("</codemap>")[0].strip()

        if not result:
            error_msg = "Empty codemap result after extraction"
            print(f"ERROR: {error_msg}")
            raise ValueError(error_msg)

        print(f"Extracted codemap (first 200 chars): {result[:200]}")
        codemap = json.loads(result)
    except json.JSONDecodeError as e:
        print(f"JSON decode error: {e}")
        print(f"Attempting to fix with GPT-4...")
        result = OpenAI().responses.create(input=f"Convert the following codemap to valid JSON format: {result}. Response should be Valid JSON.", model='gpt-4.1')
        codemap = json.loads(result.output_text)
    except Exception as e:
        print(f"Fatal error parsing codemap: {e}")
        print(f"Full agent response: {last_message.result}")
        raise

    yield {"type": "progress", "message": "Preparing diffmap payload..."}

    payload = prepare_diffmap_payload(
        codemap=codemap,
        diff=diff_raw,
        repo_path=repo_path,
        base_commit=base_commit,
        target_commit=target_commit,
        workspace_name=workspace_name
    )

    yield {"type": "progress", "message": "Saving to files..."}

    saved_path = save_diffmap_to_files(payload)

    yield {"type": "complete", "path": saved_path, "payload": payload}


async def run():
    repo_path = "repo/nanochat"
    base_commit = "81597cd616900191bd0f30f8edd2b9cff2f674f3"
    target_commit = "8892470f2975d80e6ef8c2f25d72d890beb50398"
    workspace_name = "nanochat"

    async for event in run_with_events(repo_path, base_commit, target_commit, workspace_name):
        if event["type"] == "progress":
            print(colored("Progress:", 'blue'), event["message"])
        elif event["type"] == "complete":
            print(colored("Complete! Saved to:", 'green'), event["path"])

    print("DONE")

if __name__ == "__main__":
    asyncio.run(run())


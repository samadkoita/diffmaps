import asyncio
from termcolor import colored
from claude_agent_sdk import query, ClaudeAgentOptions, AssistantMessage, TextBlock


async def run():

    # # Simple query
    # async for message in query(prompt="Hello Claude"):
    #     if isinstance(message, AssistantMessage):
    #         for block in message.content:
    #             if isinstance(block, TextBlock):
    #                 print(block.text)
    # With options
    options = ClaudeAgentOptions(
        system_prompt="You are a helpful assistant",
        max_turns=20,
        permission_mode="bypassPermissions"
    )
    messages = ["Can you read the main files in this directory"]
    async for message in query(prompt=messages[0], options=options):
        if hasattr(message, 'content'):
            classname = message.__class__.__name__
            if hasattr(message.content[0], 'text'):
                print(colored(classname, 'green'), message.content[0].text)
            else:
                print(colored(classname, 'blue'), message.content[0])
            pass
        messages.append(message)

asyncio.run(run())


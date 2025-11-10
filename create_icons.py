#!/usr/bin/env python3
"""Generate simple placeholder icons for the Chrome extension"""

from PIL import Image, ImageDraw

def create_icon(size, output_path):
    """Create a simple icon with DM text"""
    # Create image with green background (GitHub green)
    img = Image.new('RGB', (size, size), color='#238636')
    draw = ImageDraw.Draw(img)

    # Draw border
    border_width = max(2, size // 16)
    draw.rectangle(
        [(border_width, border_width), (size - border_width, size - border_width)],
        outline='#ffffff',
        width=border_width
    )

    # Draw a simple geometric pattern instead of text
    # Draw two overlapping circles to represent "diff" concept
    circle_size = size // 3
    margin = size // 4

    # Left circle
    draw.ellipse(
        [(margin, margin), (margin + circle_size, margin + circle_size)],
        fill='#2ea043',
        outline='#ffffff',
        width=max(1, size // 32)
    )

    # Right circle (overlapping)
    draw.ellipse(
        [(size - margin - circle_size, size - margin - circle_size),
         (size - margin, size - margin)],
        fill='#3fb950',
        outline='#ffffff',
        width=max(1, size // 32)
    )

    # Save
    img.save(output_path, 'PNG')
    print(f"Created {output_path} ({size}x{size})")

if __name__ == '__main__':
    create_icon(16, 'extension/icons/icon16.png')
    create_icon(48, 'extension/icons/icon48.png')
    create_icon(128, 'extension/icons/icon128.png')

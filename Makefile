.PHONY: init install-python install-node sync clean help

# Default target
help:
	@echo "Available commands:"
	@echo "  make init          - Initialize project (install all dependencies)"
	@echo "  make install-python - Install Python dependencies only"
	@echo "  make install-node   - Install Node.js dependencies only"
	@echo "  make sync          - Sync Python dependencies with uv"
	@echo "  make clean         - Remove node_modules and Python cache"
	@echo "  make run-agent     - Run the agent.py script"
	@echo "  make dev           - Start the development server"

# Initialize everything
init: install-uv install-delta install-python install-node
	@echo "✓ All dependencies installed successfully!"

# Install uv for Python package management
install-uv:
	@echo "Checking for uv..."
	@which uv > /dev/null || (echo "Installing uv..." && curl -LsSf https://astral.sh/uv/install.sh | sh)

# Install delta for git diff formatting
install-delta:
	@echo "Installing git-delta..."
	@which delta > /dev/null || brew install git-delta

# Install Python dependencies
install-python:
	@echo "Installing Python dependencies..."
	@PATH="$$HOME/.local/bin:$$PATH" uv sync

# Install Node.js dependencies
install-node:
	@echo "Installing Node.js dependencies..."
	npm install

# Sync Python dependencies
sync:
	@echo "Syncing Python dependencies..."
	@PATH="$$HOME/.local/bin:$$PATH" uv sync

# Run the agent
run-agent:
	@echo "Running agent.py..."
	@PATH="$$HOME/.local/bin:$$PATH" uv run python3 agent.py

# Start development server
dev:
	@echo "Starting development server..."
	npm run dev

# Clean up
clean:
	@echo "Cleaning up..."
	rm -rf node_modules
	find . -type d -name "__pycache__" -exec rm -rf {} +
	find . -type f -name "*.pyc" -delete
	@echo "✓ Cleanup complete!"


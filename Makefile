.PHONY: init install-python install-node sync clean help backend dev dev-all logs

# Default target
help:
	@echo "Available commands:"
	@echo "  make init          - Initialize project (install all dependencies)"
	@echo "  make install-python - Install Python dependencies only"
	@echo "  make install-node   - Install Node.js dependencies only"
	@echo "  make sync          - Sync Python dependencies with uv"
	@echo "  make clean         - Remove node_modules and Python cache"
	@echo "  make run-agent     - Run the agent.py script"
	@echo "  make backend       - Start the backend API server (port 8000)"
	@echo "  make dev           - Start the frontend development server (port 3000)"
	@echo "  make dev-all       - Start both backend and frontend servers"
	@echo "  make logs          - Tail backend logs (use when running dev-all)"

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

# Start backend server
backend:
	@echo "Starting backend server on port 8000..."
	@PATH="$$HOME/.local/bin:$$PATH" PYTHONUNBUFFERED=1 uv run python3 backend.py

# Start development server
dev:
	@echo "Starting frontend development server on port 3000..."
	npm run dev

# Start both backend and frontend
dev-all:
	@echo "Starting both backend and frontend servers..."
	@echo "Backend will run on http://localhost:8000"
	@echo "Frontend will run on http://localhost:3000"
	@echo "Backend logs: backend.log (use 'make logs' to view)"
	@echo ""
	@trap 'kill 0' EXIT; \
	PATH="$$HOME/.local/bin:$$PATH" PYTHONUNBUFFERED=1 uv run python3 backend.py > backend.log 2>&1 & \
	npm run dev

# View backend logs
logs:
	@echo "Tailing backend logs (Ctrl+C to stop)..."
	@tail -f backend.log

# Clean up
clean:
	@echo "Cleaning up..."
	rm -rf node_modules
	rm -f backend.log
	find . -type d -name "__pycache__" -exec rm -rf {} +
	find . -type f -name "*.pyc" -delete
	@echo "✓ Cleanup complete!"


# Use official lightweight Python image
FROM python:3.12-slim

# Set environment variables
ENV PYTHONDONTWRITEBYTECODE=1
ENV PYTHONUNBUFFERED=1
ENV PYTHONPATH=/app
ENV APP_ENV=production

# Set work directory
WORKDIR /app

# Install system dependencies
RUN apt-get update && apt-get install -y --no-install-recommends \
    build-essential \
    libpq-dev \
    && rm -rf /var/lib/apt/lists/*

# Copy dependency definition
COPY requirements.txt constraints-py312.txt ./backend/

# Install dependencies
RUN pip install --no-cache-dir -r backend/requirements.txt -c backend/constraints-py312.txt

# Copy backend source code
COPY . ./backend/
RUN chmod -R a+rX ./backend && useradd --system --no-create-home --shell /usr/sbin/nologin club
USER club

# Expose backend port
EXPOSE 8000

# Run FastAPI using uvicorn
CMD ["python", "-m", "uvicorn", "backend.main:app", "--host", "0.0.0.0", "--port", "8000", "--no-access-log"]

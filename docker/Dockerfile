# Pre-baked cloud rendering container for Waqqad Cloud Lab
# Includes: Python 3.12 + Manim CE (Cairo/Pango, no texlive-full), Node.js 22 LTS + Chromium (Remotion),
# FFmpeg, and Arabic fonts (Amiri, Reem Kufi, IBM Plex Sans Arabic, Noto Arabic).

FROM python:3.12-slim-bookworm

ENV DEBIAN_FRONTEND=noninteractive \
    PYTHONUNBUFFERED=1 \
    PIP_NO_CACHE_DIR=1 \
    PUPPETEER_EXECUTABLE_PATH=/usr/bin/chromium \
    REMOTION_CHROME_EXECUTABLE=/usr/bin/chromium \
    CHROME_BIN=/usr/bin/chromium

# Copy uv for fast, lean Python package installation
COPY --from=ghcr.io/astral-sh/uv:latest /uv /uvx /usr/local/bin/

# 1. Core system dependencies: Cairo/Pango (Manim), FFmpeg, Chromium (Remotion), Arabic fonts
RUN apt-get update && apt-get install -y --no-install-recommends \
    build-essential \
    pkg-config \
    git \
    curl \
    ca-certificates \
    gnupg \
    ffmpeg \
    sox \
    libcairo2-dev \
    libpango1.0-dev \
    libffi-dev \
    chromium \
    libnss3 \
    libatk1.0-0 \
    libatk-bridge2.0-0 \
    libcups2 \
    libdrm2 \
    libxkbcommon0 \
    libxcomposite1 \
    libxdamage1 \
    libxfixes3 \
    libxrandr2 \
    libgbm1 \
    libasound2 \
    libxshmfence1 \
    fontconfig \
    fonts-hosny-amiri \
    fonts-noto-core \
    fonts-noto-extra \
    && rm -rf /var/lib/apt/lists/*

# 2. Install Node.js 22 LTS
RUN curl -fsSL https://deb.nodesource.com/setup_22.x | bash - \
    && apt-get install -y --no-install-recommends nodejs \
    && rm -rf /var/lib/apt/lists/*

# 3. Install additional Arabic fonts (Reem Kufi & IBM Plex Sans Arabic)
RUN mkdir -p /usr/local/share/fonts/arabic \
    && curl -fsSL -o /usr/local/share/fonts/arabic/ReemKufi-Variable.ttf \
       "https://raw.githubusercontent.com/google/fonts/main/ofl/reemkufi/ReemKufi%5Bwght%5D.ttf" \
    && curl -fsSL -o /usr/local/share/fonts/arabic/IBMPlexSansArabic-Regular.ttf \
       "https://raw.githubusercontent.com/google/fonts/main/ofl/ibmplexsansarabic/IBMPlexSansArabic-Regular.ttf" \
    && curl -fsSL -o /usr/local/share/fonts/arabic/IBMPlexSansArabic-Medium.ttf \
       "https://raw.githubusercontent.com/google/fonts/main/ofl/ibmplexsansarabic/IBMPlexSansArabic-Medium.ttf" \
    && curl -fsSL -o /usr/local/share/fonts/arabic/IBMPlexSansArabic-Bold.ttf \
       "https://raw.githubusercontent.com/google/fonts/main/ofl/ibmplexsansarabic/IBMPlexSansArabic-Bold.ttf" \
    && fc-cache -fv

# 4. Install Manim Community Edition (without 5GB texlive-full) + Telethon (2 GB Telegram MTProto uploads)
RUN uv pip install --system --no-cache manim telethon

WORKDIR /workspace

CMD ["bash"]

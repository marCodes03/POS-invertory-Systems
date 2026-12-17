FROM node:20-alpine

WORKDIR /app

# Install dependencies first for layer caching
COPY package*.json ./
RUN npm install --omit=dev

# Copy application source code
COPY . .

# Environment Defaults
ENV NODE_ENV=production
ENV PORT=4500

EXPOSE 4500

# Use non-root user
USER node

CMD ["node", "src/server.js"]

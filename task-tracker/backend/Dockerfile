# Backend: Node.js API
FROM node:20-alpine

WORKDIR /app

# Copy package.json first (no dependencies to install, but keeps the usual pattern)
COPY package.json ./
COPY server.js ./

ENV PORT=5000
EXPOSE 5000

# Run as the non-root "node" user that comes with the image
USER node

# Lets Docker report whether the API is healthy
HEALTHCHECK --interval=30s --timeout=5s --start-period=5s --retries=3 \
  CMD wget -qO- http://localhost:5000/api/health || exit 1

CMD ["node", "server.js"]

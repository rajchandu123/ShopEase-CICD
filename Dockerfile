
# Use Node.js 24 Alpine as the base image
FROM node:24-alpine

# Set working directory inside container
WORKDIR /app

# Copy package configuration files
COPY package*.json ./

# Install production dependencies
RUN npm ci --omit=dev

# Copy application files
COPY app.js server.js ./
COPY public ./public

# Expose application port
EXPOSE 3000

# Start ShopEase application
CMD ["npm", "start"]

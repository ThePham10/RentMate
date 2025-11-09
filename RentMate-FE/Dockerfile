# Stage 1: Build the app
FROM node:18-alpine AS build
WORKDIR /app

# Copy package files and install dependencies
COPY package*.json ./
RUN npm install

# Copy the rest of the project
COPY . .

# Accept build argument for API URL
ARG VITE_API_BASE_URL=http://localhost:9090
ENV VITE_API_BASE_URL=$VITE_API_BASE_URL

# Build Vite project (output to /app/dist)
RUN npm run build

# Stage 2: Serve with Nginx
FROM nginx:alpine

# Copy built files from build stage
COPY --from=build /app/dist /usr/share/nginx/html

EXPOSE 80
CMD ["nginx", "-g", "daemon off;"]

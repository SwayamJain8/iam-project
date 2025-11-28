FROM node:18-alpine

WORKDIR /app

# Copy root package files
COPY package.json ./

# Copy workspace package files
COPY services/api-user/package.json ./services/api-user/
COPY services/api-report/package.json ./services/api-report/
COPY apps/admin-ui/package.json ./apps/admin-ui/
COPY apps/client-app-1/package.json ./apps/client-app-1/
COPY apps/client-app-2/package.json ./apps/client-app-2/
COPY shared/package.json ./shared/

# Install dependencies at root
RUN npm install

# Copy source code
COPY . .

# Build api-report
WORKDIR /app/services/api-report
RUN npm run build

EXPOSE 4002

CMD ["npm", "start"]

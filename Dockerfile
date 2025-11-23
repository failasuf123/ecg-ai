# Step 1 — Build the React App
FROM node:18 as build

WORKDIR /app

COPY package.json package-lock.json ./
RUN npm install

COPY . .
RUN npm run build

# Step 2 — Use Nginx to serve the build
FROM nginx:stable-alpine

# Remove default config
RUN rm /etc/nginx/conf.d/default.conf

# Copy custom Nginx config
COPY nginx.conf /etc/nginx/conf.d

# Copy build files to Nginx html folder
COPY --from=build /app/build /usr/share/nginx/html

# Expose port 3000 externally
EXPOSE 3000

CMD ["nginx", "-g", "daemon off;"]

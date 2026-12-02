FROM nginx:1.25-alpine
COPY web/ /usr/share/nginx/html/
EXPOSE 80

FROM nginx:1.30.7-alpine

COPY index.html styles.css *.js /usr/share/nginx/html/
COPY assets/ /usr/share/nginx/html/assets/

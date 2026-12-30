FROM nginx:alpine
# Senza, dopo un aggiornamento il browser continua a usare i file vecchi: così li ricontrolla ogni volta.
RUN echo 'add_header Cache-Control no-cache;' > /etc/nginx/conf.d/cache.conf
COPY public /usr/share/nginx/html

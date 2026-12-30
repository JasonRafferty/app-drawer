FROM nginx:1.29-alpine

COPY nginx.conf /etc/nginx/conf.d/default.conf
COPY . /usr/share/nginx/html
RUN cd /usr/share/nginx/html && mv build.sh /tmp/build.sh && rm -f nginx.conf serve.py && sh /tmp/build.sh /usr/share/nginx/html

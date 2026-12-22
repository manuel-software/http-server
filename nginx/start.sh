chown -R www-data /var/www/*
chmod -R 755 /var/www/*

# cat /etc/nginx/nginx.conf
cp /tmp/default.conf /etc/nginx/nginx.conf
# cp /tmp/default.conf /etc/nginx/sites-available/server.conf
# ln -s /etc/nginx/sites-available/server.conf /etc/nginx/sites-enabled/server.conf

service php7.3-fpm start
service php7.3-fpm status

service nginx start
nginx -t
service nginx status

bash

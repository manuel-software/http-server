PORT1="-p 80:80"
# PORT1="-p 10000:10000"
# PORT2="-p 10001:10001"
# PORT3="-p 10003:10003"

docker build -t nginx_server -f Dockerfile_nginx .
docker run --rm -it --name ft_server $PORT1 $PORT2 $PORT3 nginx_server

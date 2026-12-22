docker build -t manual_server .
docker run --rm --security-opt seccomp=unconfined -it --name manual_server -v $(PWD):/usr/src/http-server -p 80:80 manual_server
# --cap-add=SYS_PTRACE

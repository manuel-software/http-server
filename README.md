# http server

A non-blocking HTTP/1.1 server in C++98 on one epoll (Linux) or kqueue (macOS) loop, with an nginx-style config: several servers and ports, virtual hosts, autoindex, redirects, error pages, body limits, allowed methods, multipart upload, DELETE and PHP CGI.

Team project by [@coderMeira](https://www.github.com/coderMeira), [@mlrcbsousa](https://www.github.com/mlrcbsousa) and [@gleal42](https://www.github.com/gleal42). Personal learning project.

- **Docs:** https://mlrcbsousa.github.io/http-server/
- **Explorer:** https://mlrcbsousa.github.io/http-server/demo/ (31 requests recorded from the real server, with the config lines that decided each answer)
- [How to contribute](CONTRIBUTE.md) · [Resources](RESOURCES.md)

## Quick start

```bash
make                                    # ./http-server (AddressSanitizer)
./http-server                           # default.conf on http://localhost:8080
./http-server test/configs/9-cgi.conf   # one config per feature in test/configs/
make test                               # unit tests and the recorded exchanges
make help                               # every target
```

CGI on Linux uses the system `php-cgi` (`apt install php-cgi`) when it is installed.

See [Usage](https://mlrcbsousa.github.io/http-server/usage/), [Configuration](https://mlrcbsousa.github.io/http-server/configuration/) and [Testing](https://mlrcbsousa.github.io/http-server/testing/).

## AI usage

An AI assistant helped write the docs site, the request explorer, the recorded HTTP tests and the explanations in the docs.

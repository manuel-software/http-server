UNAME  :=      $(shell uname)
ifeq ($(UNAME), Darwin)
		CXX := c++
else
		CXX := g++
endif

CXXFLAGS := -Wall -Wextra -Werror -std=c++98 -fsanitize=address -g
ifeq ($(UNAME), Linux)
		CXXFLAGS 	+= -DLINUX
endif
ifeq ($(UNAME), Darwin)
		CXXFLAGS 	+= -DDARWIN
endif

CPPFLAGS := -Iinc
NAME := http-server
SRCS := webserver.cpp \
		Server.cpp \
		BaseConfig.cpp \
		LocationConfig.cpp \
		ServerConfig.cpp \
		Event.cpp \
		ConfigParser.cpp \
		Listener.cpp \
		Connection.cpp \
		Request.cpp \
		Response.cpp \
		Socket.cpp \
		Handler.cpp \
		FileHandler.cpp \
		CGIHandler.cpp \
		BaseStatus.cpp \
		URI.cpp \
		url.cpp \
		file.cpp \
		print.cpp \
		utils.cpp
VPATH = src/
OBJ_DIR := obj/
DEP_DIR := dep/
OBJS := $(SRCS:%.cpp=$(OBJ_DIR)%.o)
DEPS := $(SRCS:%.cpp=$(DEP_DIR)%.d)
DEPFLAGS = -MT $@ -MMD -MP -MF $(DEP_DIR)/$*.d

all: $(NAME) ## build ./http-server (with AddressSanitizer)

fd_script: # manually clear open fd's
	@bash scripts/close_fds.sh

$(DEP_DIR): ; mkdir -p $@
$(OBJ_DIR): ; mkdir -p $@

$(NAME): $(OBJS)
	$(CXX) $(CXXFLAGS) $(CPPFLAGS) $(OBJS) -o $@

$(OBJ_DIR)%.o : %.cpp $(DEP_DIR)%.d Makefile | $(OBJ_DIR) $(DEP_DIR)
	$(CXX) $(DEPFLAGS) $(CXXFLAGS) $(CPPFLAGS) -c -o $@ $<

$(DEPS): Makefile
-include $(DEPS)

clean:
	$(RM) $(OBJS)
	$(RM) $(DEPS)

fclean: clean
	$(RM) $(NAME)

resetclean: fclean clean
	$(RM) -r $(OBJ_DIR) $(DEP_DIR)

re: fclean all

vm: # runs the app in a container
	docker run -it --rm -p 8080:8080 --name http-server http-server $(CONFIG_FILE)

vm_build: # build the app in a container
	docker build --no-cache -t http-server .

vm_re: vm_build vm # re-builds and runs the app container

vm_clean: # removes the http-server container and image (only these)
	-docker rm -f http-server
	-docker rmi -f http-server

test: all ## unit tests and the recorded HTTP exchanges (tests/http)
	$(MAKE) test_unit
	tests/http/run.py

test_http: all ## only the recorded HTTP exchanges against ./http-server
	tests/http/run.py

test_unit: ## compiles and runs unit tests
ifeq ($(UNAME), Linux)
	$(MAKE) -C test/unit linux
else
	$(MAKE) -C test/unit
endif

# To run individual unit tests from root:
#			`make socket -C test/unit`
#			`make parser -C test/unit`
# 		etc..

# NOTE: Have ./http-server running in separate terminal
test_e2e: # runs end-to-end tests
	cd test/e2e && npm test

test_e2e_vm: # compiles in docker vm and runs end-to-end tests
	cd test/e2e && docker-compose up --build --abort-on-container-exit

##---  Docs  ---##
web: ## the exchange explorer (web/dist)
	cd web && npm ci && npm run build

docs: web ## docs site in site/ (explorer at /demo/)
	cd website && npm ci && npm run build
	rm -rf site && cp -r website/out site

docs-serve: web ## live-reload docs at http://localhost:3000
	cd website && npm ci && npm run dev

e2e: docs ## Playwright on the built site (SITE_URL=... for the live one)
	cd web && npx playwright test

help: ## list targets
	@grep -E '^[a-z0-9_-]+:.*##' Makefile | sed 's/:.*##/\t/' | expand -t 14

.PHONY: all clean fclean resetclean re test test_http test_unit vm_build vm fd_script web docs docs-serve e2e help

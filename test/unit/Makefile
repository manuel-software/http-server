UNAME			:= $(shell uname)
CXX 			:= c++
CXXFLAGS 	:= -std=c++98 -g -fsanitize=address -DDOCTEST_CONFIG_NO_POSIX_SIGNALS
ifeq ($(UNAME), Linux)
		CXXFLAGS 	+= -DLINUX
endif
ifeq ($(UNAME), Darwin)
		CXXFLAGS 	+= -DDARWIN
endif
INC				:= -I../../inc
CPPFLAGS	:= $(INC)
COMPILE		:= $(CXX) $(CXXFLAGS) $(CPPFLAGS)
# every server source except main(), for tests that pull in most classes
LIB				:= $(filter-out ../../src/webserver.cpp,$(wildcard ../../src/*.cpp))


all:	socket socket_error listener connection parser status handler \
	file_handler server event


# Event.test.cpp tests the kqueue (macOS) event fields, and FileHandler's
# expectations predate the current handler: both run with `make` on macOS.
linux:	socket socket_error listener connection parser status handler server

##---  Socket  ---##
SOCKET := Socket.test.cpp $(LIB)

socket: Socket # run Socket class tests
	./Socket

# compile Socket class tests
Socket:	$(SOCKET) ../../inc/Socket.hpp
	$(COMPILE) $(SOCKET) -o $@


##---  SocketError  ---##
SOCKET_ERROR := SocketError.test.cpp $(LIB)

socket_error: SocketError # run SocketError class tests
	./SocketError

# compile SocketError class tests
SocketError:	$(SOCKET_ERROR) ../../inc/Socket.hpp
	$(COMPILE) $(SOCKET_ERROR) -o $@


##---  Listener  ---##
LISTENER := Listener.test.cpp $(LIB)

listener: Listener # run Listener class tests
	./Listener

# compile Listener class tests
Listener:	$(LISTENER) ../../inc/Listener.hpp
	$(COMPILE) $(LISTENER) -o $@


##---  Connection  ---##
CONNECTION := Connection.test.cpp $(LIB)

connection: Connection # run Connection class tests
	./Connection

# compile Connection class tests
Connection:	$(CONNECTION) ../../inc/Connection.hpp
	$(COMPILE) $(CONNECTION) -o $@


##---  ConfigParser  ---##
PARSER := ConfigParser.test.cpp $(LIB)

parser: ConfigParser # run ConfigParser class tests
	cd ../.. && test/unit/ConfigParser

# compile ConfigParser class tests
ConfigParser:	$(PARSER) ../../inc/ConfigParser.hpp
	$(COMPILE) $(PARSER) -o $@


##---  HTTPStatus  ---##
STATUS := HTTPStatus.test.cpp $(LIB)

status: HTTPStatus # run HTTPStatus class tests
	./HTTPStatus

# compile HTTPStatus class tests
HTTPStatus:	$(STATUS) ../../inc/HTTPStatus.hpp
	$(COMPILE) $(STATUS) -o $@


##---  Handler  ---##
HANDLER := Handler.test.cpp $(LIB)

handler: Handler # run Handler class tests
	./Handler

# compile Handler class tests
Handler:	$(HANDLER) ../../inc/Handler.hpp
	$(COMPILE) $(HANDLER) -o $@


##---  FileHandler  ---##
FILE_HANDLER := FileHandler.test.cpp $(LIB)

file_handler: FileHandler # run FileHandler class tests
	./FileHandler

# compile FileHandler class tests
FileHandler:	$(FILE_HANDLER) ../../inc/FileHandler.hpp
	$(COMPILE) $(FILE_HANDLER) -o $@


##---  Server  ---##
SERVER := Server.test.cpp $(LIB)

server: Server # run Server class tests
	cd ../.. && test/unit/Server

# compile Server class tests
Server:	$(SERVER) ../../inc/Server.hpp
	$(COMPILE) $(SERVER) -o $@


##---  Event  ---##
EVENT := Event.test.cpp $(LIB)

event: Event # run Event class tests
	./Event

# compile Event class tests
Event:	$(EVENT) ../../inc/Event.hpp
	$(COMPILE) $(EVENT) -o $@


.PHONY: all socket socket_error listener connection parser status handler file_handler \
	server event

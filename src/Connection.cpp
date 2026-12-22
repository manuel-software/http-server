# include "Connection.hpp"

Connection::Connection( const Connection & src ) : Socket(src) {
	throw std::runtime_error("Connection copy constructor is private");
}

Connection::~Connection( void ) { /* no-op */ }

Connection & Connection::operator=( const Connection & src ) {
	(void)src;
	throw std::runtime_error("Connection assignment operator is private");
}

Connection::Connection( void ) { /* no-op */ }

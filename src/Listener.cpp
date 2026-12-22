#include "Listener.hpp"
#define MAX_CLIENTS 10 // not defined in config_file

/* Constructors */
Listener::Listener( void ) : Socket() { /* no-op */ }
Listener::Listener( Listener const & src ) : Socket() { *this = src; }

Listener::Listener( ServerConfig const & config ) : Socket(config), _config(config) {
	try {
		listen(MAX_CLIENTS);
	}
	catch(Socket::ListenError & e) {
		ERROR(e.what());
		throw ;
	}
}

/* Destructor */
Listener::~Listener( void ) { /* no-op */ }

/* Assignment operator */
Listener &	Listener::operator = ( Listener const & rhs ) {
	if (this != &rhs) {
		Socket::operator = (rhs);
	}
	return *this;
}

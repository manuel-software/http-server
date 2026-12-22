#ifndef __LISTENER_H__
# define __LISTENER_H__

# include "Socket.hpp"
# include "types.hpp"

// https://en.wikipedia.org/wiki/List_of_HTTP_header_fields

class Listener : public Socket {

public:

	Listener( ServerConfig const & config );
	Listener( Listener const & src );
	~Listener( void );
	Listener &		operator = ( Listener const & rhs );

	ServerConfig _config;
private:

	Listener( void );

};

#endif /* __LISTENER_H__ */

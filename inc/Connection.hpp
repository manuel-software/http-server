#ifndef __CONNECTION_H__
# define __CONNECTION_H__

# include "Listener.hpp"
# include "Request.hpp"
# include "Response.hpp"
# include "types.hpp"

class Connection : public Socket {

public:

	Connection( void );
	~Connection( void );

	Request		request;
	Response	response;

private:

	Connection( const Connection & src );
	Connection &	operator=( const Connection & src );

};

#endif

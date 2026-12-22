#ifndef __HANDLER_H__
# define __HANDLER_H__

# include "Request.hpp"
# include "Response.hpp"

class Handler {
public:
	Handler( void );
	Handler( Handler const & src );
	virtual ~Handler( void );
	Handler &	operator = ( Handler const & rhs );
	void	service( Request & req, Response & res );
	BaseStatus	script_status( void );
	void	set_status_code( int value );
private:
	int	_status_code;
	virtual void  do_GET( Request & req, Response & res );
	virtual void  do_POST( Request & req, Response & res );
	virtual void  do_DELETE( Request & req, Response & res );
};

#endif

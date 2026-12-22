#include "Socket.hpp"
# include "Connection.hpp"

/* Exceptions */
SocketError::SocketError() : std::runtime_error("Error in sockets") { /* No-op */ };
SocketError::~SocketError() throw() { /* No-op */ };

Socket::BindError::BindError( void ) : std::runtime_error("") { /* No-op */ }
Socket::BindError::BindError( int port )
	: std::runtime_error("Failed to bind to port " + to_string(port) + ".")
	{ /* No-op */ }

Socket::CreateError::CreateError( void )
	: std::runtime_error("Failed to create socket.") { /* No-op */ }

Socket::ReusableAddressError::ReusableAddressError( void )
	: std::runtime_error("Failed to make socket address reusable.") { /* No-op */ }

Socket::ReusablePortError::ReusablePortError( void )
	: std::runtime_error("Failed to make socket port reusable.") { /* No-op */ }

Socket::ListenError::ListenError( void )
	: std::runtime_error("Failed to listen on socket.") { /* No-op */ }

Socket::AcceptError::AcceptError( void )
	: std::runtime_error("Failed to Accept new connection.") { /* No-op */ }

Socket::SendError::SendError( void )
	: std::runtime_error("Failed to send on socket.") { /* No-op */ }

Socket::ReceiveError::ReceiveError( void )
	: std::runtime_error("Failed to receive on socket.") { /* No-op */ }

/* Constructors */
Socket::Socket( void ) : _port(PORT_UNSET), _fd(FD_UNSET), _bytes(0){ /* No-op */ }

// Changed to config parameter so that we could copy parent request to connections socket
Socket::Socket( ServerConfig config ) : _port(PORT_UNSET), _fd(FD_UNSET), _bytes(0)
{
	create();
	setsockopt(SO_REUSEPORT);
	setsockopt(SO_REUSEADDR);
	bind(config.get_ip(), config.get_port());
}

Socket::Socket( Socket const & src ) { *this = src; }

/* Destructor */
Socket::~Socket( void )
{
	// if (_host != NULL)
	// 	freeaddrinfo(_host);
	this->close();
}

/* Assignment operator */
Socket &	Socket::operator = ( Socket const & rhs )
{
	if (this != &rhs) {
		_fd = rhs._fd;
		_port = rhs._port;
		_address = rhs._address;
		_buffer = rhs._buffer;
		_bytes = rhs._bytes;
	}
	return *this;
}

// Getters
int				Socket::fd( void ) const { return _fd; }
int				Socket::port( void ) const { return _port; }
int				Socket::bytes( void ) const { return _bytes; }
const in_addr &	Socket::address( void ) const { return _address.sin_addr; }

// Setters
void	Socket::set_fd( int fd ) { _fd = fd; }

// C `socket` function wrapper
void	Socket::create( void )
{
	_fd = socket(AF_INET, SOCK_STREAM, 0);

  	if (_fd == FD_UNSET) {
		throw Socket::CreateError();
	}
	fcntl(_fd, F_SETFL, O_NONBLOCK); // Setting socket to NONBLOCKING
}

// C 'setsockopt' function wrapper for setting Socket port as reusable
void	Socket::setsockopt( int option )
{
    const int val = 1;
	if (::setsockopt(_fd, SOL_SOCKET, option, &val, sizeof(int)) < 0)
	{
		if (option == SO_REUSEPORT)
			throw Socket::ReusablePortError();
		else if (option == SO_REUSEADDR)
			throw Socket::ReusableAddressError();
	}
}

/**
 * Function to bind socket to the address and ports
 * defined in the Configuration file
 *
 * @param address -	Interfaces that will listen to requests
 * 					(e.g. 172.0.0.1 converted to binary)
 * @param port -	Port in which interfaces will listen
 * 					(e.g. 80)
 */

void	Socket::bind( const std::string &hostname, int port )
{
	_host = get_host(hostname);
	if (_host == NULL) {
		throw Socket::BindError(port);
	}

	_address = *(SocketAddress *)_host->ai_addr;
	_address.sin_port = htons(port);
	if (::bind(_fd, (const sockaddr *)&_address, sizeof(_address)) < 0) {
		throw Socket::BindError(port);
	}

	_port = port;	// only set port if did't fail `bind` call
	freeaddrinfo(_host); // okay because _address is a copy
	LOG("Bound to address " << inet_ntoa(_address.sin_addr) << " and port " << _port);
}

// C `close` function wrapper
void	Socket::close( void ) { if (_fd != FD_UNSET) ::close(_fd); }

// C `listen` function wrapper
void	Socket::listen( int max_connections ) { // Coming from server config or should be const?
	if (_port == PORT_UNSET || ::listen(_fd, max_connections) < 0) {
		throw Socket::ListenError();
	}
}

// `send` function wrapper
int	Socket::send( const std::string & response ) const {
	int		sent_chars;

	sent_chars = ::send(_fd, response.c_str(), response.size(), 0);
	if (sent_chars == -1) {
		throw Socket::SendError();
	}

	return (sent_chars);
}

// `recv` function wrapper
void	Socket::receive( int buffer_size ) {
	// https://stackoverflow.com/questions/51318393/recv-function-for-tcp-socket-in-c
	_buffer = std::vector<char>(buffer_size + 1, '\0'); // One more for null terminated string

	_bytes = recv(_fd, _buffer.data(), buffer_size, 0);
	if (_bytes == -1) {
		throw Socket::ReceiveError();
	}

	LOG("We just received " << _bytes << " bytes.");
	// What is this comparison for and what does it mean?
	if (buffer_size != _bytes)
		throw std::runtime_error("UH OHHHHHHHHHHHH");
	// LOG("The data received was :");
	// LOG(_buffer.data());
}

std::string	Socket::to_s( void ) const { return std::string(_buffer.data()); }

// C `accept` function wrapper
Connection *	Socket::accept( void ) {
	Connection *	s = new Connection();
	socklen_t	length = sizeof(s->_address);
	sockaddr *	address = (sockaddr *)&s->_address;

	s->set_fd(::accept(_fd, address, &length));
	if ((s->fd() == FD_UNSET)) {
		delete s;
        throw Socket::AcceptError();
	}

	fcntl(s->fd(), F_SETFL, O_NONBLOCK);
	return s;
}

/* ostream override */
std::ostream &	operator << ( std::ostream & o, Socket const & i )
{
	o << i.to_s();
	return o;
}

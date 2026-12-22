#ifndef __FILE_H__
# define __FILE_H__

# include <string>
# include <map>
# include <set>
# include "webserver.hpp"
# include "HTTPStatus.hpp"

// # include "Response.hpp"

namespace file
{
	std::string const	content_type( const std::string & path );
	std::streampos		size( const std::string & full_path );
	long				size( FILE *open_file );
	void				save( const std::string & file_body, const std::string & file_name );
	void				remove( const std::string & file_name );
	std::string			get_string( FILE *file_ptr, int file_fd );
	Indexes_cit		find_valid_index( const std::string & root, const StringVector & indexes );
}


#endif /* __FILE_H__ */

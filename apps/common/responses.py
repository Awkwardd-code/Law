"""Helpers for standardized API responses."""


def success_response(data=None, message='Success'):
    """TODO: Create a standardized success payload."""
    return {'success': True, 'message': message, 'data': data}


def error_response(message='Error', errors=None):
    """TODO: Create a standardized error payload."""
    return {'success': False, 'message': message, 'errors': errors or {}}

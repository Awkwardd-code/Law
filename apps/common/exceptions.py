"""Custom exceptions."""


class AnweshonException(Exception):
    """Base exception for Law Anweshon."""


class ValidationError(AnweshonException):
    """TODO: Implement domain validation errors."""
    pass


class NotFoundError(AnweshonException):
    """TODO: Implement missing resource errors."""
    pass

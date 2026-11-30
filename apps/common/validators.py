import os

from django.core.exceptions import ValidationError


def validate_file_extension(value):
    """TODO: Validate allowed media extensions."""
    ext = os.path.splitext(value.name)[1].lower()
    if ext not in {'.pdf', '.doc', '.docx', '.png', '.jpg', '.jpeg'}:
        raise ValidationError('Unsupported file extension.')


def validate_file_size(value, max_size_mb=10):
    """TODO: Validate upload size."""
    max_size = max_size_mb * 1024 * 1024
    if value.size > max_size:
        raise ValidationError(f'File size cannot exceed {max_size_mb}MB.')

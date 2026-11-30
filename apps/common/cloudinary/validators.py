import os
from typing import Iterable

ALLOWED_IMAGE_EXTENSIONS = {'.jpg', '.jpeg', '.png', '.webp'}
ALLOWED_DOCUMENT_EXTENSIONS = {'.pdf', '.doc', '.docx', '.txt'}
ALLOWED_VIDEO_EXTENSIONS = {'.mp4', '.webm', '.mov'}


def validate_file(file, *, resource_type: str = 'image', max_size_mb: int = 10):
    if file is None:
        raise ValueError('No file provided.')

    filename = str(file.name or '')
    extension = os.path.splitext(filename)[1].lower()
    content_type = getattr(file, 'content_type', '') or ''

    if resource_type == 'image':
        allowed_ext = ALLOWED_IMAGE_EXTENSIONS
    elif resource_type == 'document':
        allowed_ext = ALLOWED_DOCUMENT_EXTENSIONS
    elif resource_type == 'video':
        allowed_ext = ALLOWED_VIDEO_EXTENSIONS
    else:
        raise ValueError(f'Unsupported resource type: {resource_type}')

    if extension not in allowed_ext:
        raise ValueError(f'Unsupported file extension for {resource_type}: {filename}')

    if hasattr(file, 'size') and file.size and file.size > max_size_mb * 1024 * 1024:
        raise ValueError(f'File exceeds {max_size_mb}MB limit.')

    if content_type and resource_type == 'image' and not content_type.startswith('image/'):
        raise ValueError('Invalid image MIME type.')
    if content_type and resource_type == 'document' and not any(content_type.startswith(prefix) for prefix in ('application/', 'text/')):
        raise ValueError('Invalid document MIME type.')
    if content_type and resource_type == 'video' and not content_type.startswith('video/'):
        raise ValueError('Invalid video MIME type.')

    return True

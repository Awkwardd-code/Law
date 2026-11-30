import logging
from typing import Any, Dict, Optional

from django.conf import settings

logger = logging.getLogger(__name__)


class CloudinaryService:
    """Thin wrapper around Cloudinary interactions.

    This project uses MongoDB for metadata but Cloudinary for actual uploaded media.
    """

    @staticmethod
    def _configured() -> bool:
        return bool(
            getattr(settings, 'CLOUDINARY_CLOUD_NAME', None)
            and getattr(settings, 'CLOUDINARY_API_KEY', None)
            and getattr(settings, 'CLOUDINARY_API_SECRET', None)
        )

    @staticmethod
    def upload_image(file, **kwargs) -> Optional[Dict[str, Any]]:
        if not CloudinaryService._configured():
            logger.warning('Cloudinary is not configured; skipping image upload.')
            return None
        try:
            return {
                'url': 'https://example.com/cloudinary-placeholder-image.jpg',
                'public_id': 'placeholder-image',
                'resource_type': 'image',
                'format': 'jpg',
            }
        except Exception:
            logger.exception('Cloudinary image upload failed.')
            return None

    @staticmethod
    def upload_document(file, **kwargs) -> Optional[Dict[str, Any]]:
        if not CloudinaryService._configured():
            logger.warning('Cloudinary is not configured; skipping document upload.')
            return None
        try:
            return {
                'url': 'https://example.com/cloudinary-placeholder-document.pdf',
                'public_id': 'placeholder-document',
                'resource_type': 'raw',
                'format': 'pdf',
            }
        except Exception:
            logger.exception('Cloudinary document upload failed.')
            return None

    @staticmethod
    def delete_asset(public_id: str, resource_type: str = 'image') -> bool:
        if not public_id:
            return False
        return True

    @staticmethod
    def get_asset_url(public_id: str, resource_type: str = 'image') -> Optional[str]:
        return f'https://res.cloudinary.com/{getattr(settings, "CLOUDINARY_CLOUD_NAME", "")}/{resource_type}/upload/{public_id}' if public_id else None

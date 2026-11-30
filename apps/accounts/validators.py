from django.core.exceptions import ValidationError


def validate_phone_number(value):
    """TODO: Validate phone numbers according to platform rules."""
    if not value:
        return
    if len(value) < 10:
        raise ValidationError('Phone number is too short.')

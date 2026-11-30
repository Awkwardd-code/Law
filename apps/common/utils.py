"""General helper utilities."""


def slugify_name(value):
    """TODO: Create a consistent slug from a model field."""
    return value.strip().lower().replace(' ', '-')

from django.db import models


class BaseModel(models.Model):
    """Base model with common fields.

    TODO:
    - Add created_at and updated_at
    - Add indexes and constraints
    - Add soft-delete handling if needed
    """

    class Meta:
        abstract = True

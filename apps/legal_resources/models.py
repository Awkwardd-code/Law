from django.db import models


class ResourceCategory(models.Model):
    name = models.CharField(max_length=255)
    slug = models.SlugField(unique=True)


class ResourceTag(models.Model):
    name = models.CharField(max_length=100)


class LegalResource(models.Model):
    """TODO: Add legal resource metadata and content types."""
    title = models.CharField(max_length=255)
    slug = models.SlugField(unique=True)
    resource_type = models.CharField(max_length=50, default='article')
    category = models.ForeignKey(ResourceCategory, on_delete=models.SET_NULL, null=True, blank=True, related_name='resources')
    tags = models.ManyToManyField(ResourceTag, blank=True)
    content = models.TextField(blank=True)
    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return self.title


class ResourceDownload(models.Model):
    resource = models.ForeignKey(LegalResource, on_delete=models.CASCADE, related_name='downloads')
    file = models.FileField(upload_to='legal_resources/', blank=True, null=True)

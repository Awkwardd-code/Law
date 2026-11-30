from rest_framework import serializers


class LegalResourceSerializer(serializers.Serializer):
    """TODO: Serialize legal resources."""
    id = serializers.IntegerField(read_only=True)
    title = serializers.CharField()

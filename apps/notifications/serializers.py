from rest_framework import serializers


class NotificationSerializer(serializers.Serializer):
    """TODO: Serialize notification payloads."""
    id = serializers.IntegerField(read_only=True)
    message = serializers.CharField()

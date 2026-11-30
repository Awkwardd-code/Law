from rest_framework import serializers


class DashboardStatsSerializer(serializers.Serializer):
    """TODO: Serialize admin dashboard statistics."""
    total_users = serializers.IntegerField(required=False, default=0)

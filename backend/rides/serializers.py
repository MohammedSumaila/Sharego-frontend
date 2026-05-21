from rest_framework import serializers
from .models import Ride, RideMember


class RideMemberSerializer(serializers.ModelSerializer):
    username = serializers.CharField(source="user.username", read_only=True)

    class Meta:
        model = RideMember
        fields = ["id", "username", "joined_at"]


class RideSerializer(serializers.ModelSerializer):
    creator = serializers.PrimaryKeyRelatedField(read_only=True)
    members = RideMemberSerializer(many=True, read_only=True)
    creator_username = serializers.CharField(
        source="creator.username",
        read_only=True
    )

    class Meta:
        model = Ride
        fields = "__all__"
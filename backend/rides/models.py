from django.conf import settings
from django.db import models


class Ride(models.Model):
    STATUS_CHOICES = [
        ("waiting", "Waiting"),
        ("confirmed", "Confirmed"),
        ("meeting_up", "Meeting Up"),
        ("trip_started", "Trip Started"),
        ("completed", "Completed"),
        ("cancelled", "Cancelled"),
    ]

    creator = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name="created_rides",
    )

    destination = models.CharField(max_length=255)

    pickup_latitude = models.FloatField()
    pickup_longitude = models.FloatField()

    destination_latitude = models.FloatField(null=True, blank=True)
    destination_longitude = models.FloatField(null=True, blank=True)

    capacity = models.IntegerField(default=4)

    status = models.CharField(
        max_length=20,
        choices=STATUS_CHOICES,
        default="waiting",
    )

    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"{self.creator.username} → {self.destination}"


class RideMember(models.Model):
    ride = models.ForeignKey(
        Ride,
        on_delete=models.CASCADE,
        related_name="members",
    )

    user = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
    )

    joined_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"{self.user.username} joined {self.ride.destination}"
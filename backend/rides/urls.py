from django.urls import path
from .views import (
    RideListCreateView,
    RideDetailView,
    JoinRideView,
    ConfirmRideView,
    StartRideView,
    CompleteRideView,
    CancelRideView,
)

urlpatterns = [
    path("", RideListCreateView.as_view()),
    path("<int:pk>/", RideDetailView.as_view()),
    path("<int:pk>/join/", JoinRideView.as_view()),
    path("<int:pk>/confirm/", ConfirmRideView.as_view()),
    path("<int:pk>/start/", StartRideView.as_view()),
    path("<int:pk>/complete/", CompleteRideView.as_view()),
    path("<int:pk>/cancel/", CancelRideView.as_view()),
]
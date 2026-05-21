from rest_framework import generics, permissions, status
from rest_framework.views import APIView
from .models import Ride, RideMember
from .serializers import RideSerializer
from rest_framework.response import Response


class RideListCreateView(generics.ListCreateAPIView):
    queryset = Ride.objects.all().order_by("-created_at")
    serializer_class = RideSerializer
    permission_classes = [permissions.IsAuthenticated]

    def perform_create(self, serializer):
        ride = serializer.save(creator=self.request.user)

        RideMember.objects.create(
            ride=ride,
            user=self.request.user
        )


class RideDetailView(generics.RetrieveAPIView):
    queryset = Ride.objects.all()
    serializer_class = RideSerializer
    permission_classes = [permissions.IsAuthenticated]




class JoinRideView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def post(self, request, pk):
        try:
            ride = Ride.objects.get(pk=pk)

            if ride.status != "waiting":
                return Response(
                    {"error": "Ride is not open for joining"},
                    status=status.HTTP_400_BAD_REQUEST
                )

            if ride.members.count() >= ride.capacity:
                return Response(
                    {"error": "Ride is full"},
                    status=status.HTTP_400_BAD_REQUEST
                )

            already_joined = RideMember.objects.filter(
                ride=ride,
                user=request.user
            ).exists()

            if already_joined:
                return Response(
                    {"error": "Already joined"},
                    status=status.HTTP_400_BAD_REQUEST
                )

            RideMember.objects.create(
                ride=ride,
                user=request.user
            )

            serializer = RideSerializer(ride)

            return Response(serializer.data)

        except Ride.DoesNotExist:
            return Response(
                {"error": "Ride not found"},
                status=status.HTTP_404_NOT_FOUND
            )


class ConfirmRideView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def post(self, request, pk):
        try:
            ride = Ride.objects.get(pk=pk)

            if ride.creator != request.user:
                return Response(
                    {"error": "Only the ride creator can confirm the ride."},
                    status=status.HTTP_403_FORBIDDEN,
                )

            if ride.status != "waiting":
                return Response(
                    {"error": "Ride cannot be confirmed at this stage."},
                    status=status.HTTP_400_BAD_REQUEST,
                )

            if ride.members.count() < 2:
                return Response(
                    {"error": "Need at least 2 members to confirm the ride."},
                    status=status.HTTP_400_BAD_REQUEST,
                )

            ride.status = "meeting_up"
            ride.save()

            serializer = RideSerializer(ride)
            return Response(serializer.data)

        except Ride.DoesNotExist:
            return Response(
                {"error": "Ride not found"},
                status=status.HTTP_404_NOT_FOUND,
            )


class StartRideView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def post(self, request, pk):
        try:
            ride = Ride.objects.get(pk=pk)

            if ride.creator != request.user:
                return Response(
                    {"error": "Only the ride creator can start the trip."},
                    status=status.HTTP_403_FORBIDDEN,
                )

            if ride.status not in ["meeting_up", "confirmed"]:
                return Response(
                    {"error": "Trip can only start after the ride is confirmed."},
                    status=status.HTTP_400_BAD_REQUEST,
                )

            ride.status = "trip_started"
            ride.save()

            serializer = RideSerializer(ride)
            return Response(serializer.data)

        except Ride.DoesNotExist:
            return Response(
                {"error": "Ride not found"},
                status=status.HTTP_404_NOT_FOUND,
            )


class CompleteRideView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def post(self, request, pk):
        try:
            ride = Ride.objects.get(pk=pk)

            if ride.creator != request.user:
                return Response(
                    {"error": "Only the ride creator can complete the ride."},
                    status=status.HTTP_403_FORBIDDEN,
                )

            if ride.status != "trip_started":
                return Response(
                    {"error": "Ride can only be completed after the trip has started."},
                    status=status.HTTP_400_BAD_REQUEST,
                )

            ride.status = "completed"
            ride.save()

            serializer = RideSerializer(ride)
            return Response(serializer.data)

        except Ride.DoesNotExist:
            return Response(
                {"error": "Ride not found"},
                status=status.HTTP_404_NOT_FOUND,
            )


class CancelRideView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def post(self, request, pk):
        try:
            ride = Ride.objects.get(pk=pk)

            if ride.creator != request.user:
                return Response(
                    {"error": "Only the ride creator can cancel the ride."},
                    status=status.HTTP_403_FORBIDDEN,
                )

            if ride.status in ["completed", "cancelled"]:
                return Response(
                    {"error": "This ride cannot be cancelled at this stage."},
                    status=status.HTTP_400_BAD_REQUEST,
                )

            ride.status = "cancelled"
            ride.save()

            serializer = RideSerializer(ride)
            return Response(serializer.data)

        except Ride.DoesNotExist:
            return Response(
                {"error": "Ride not found"},
                status=status.HTTP_404_NOT_FOUND,
            )

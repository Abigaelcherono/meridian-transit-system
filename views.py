from django.utils import timezone
from rest_framework import viewsets, status
from rest_framework.decorators import action, api_view
from rest_framework.response import Response
from .models import Vehicle, Trip, LuggageItem, DispatchJob
from .serializers import VehicleSerializer, TripSerializer, LuggageSerializer, DispatchJobSerializer
from .tasks import record_dispatch_check


class VehicleViewSet(viewsets.ModelViewSet):
    queryset = Vehicle.objects.all().order_by("-created_at")
    serializer_class = VehicleSerializer


class TripViewSet(viewsets.ModelViewSet):
    queryset = Trip.objects.select_related("vehicle").all().order_by("scheduled_departure")
    serializer_class = TripSerializer

    @action(detail=True, methods=["post"])
    def depart(self, request, pk=None):
        trip = self.get_object()
        if trip.status not in [Trip.Status.SCHEDULED, Trip.Status.BOARDING]:
            return Response({"detail": "Only scheduled or boarding trips can depart."},
                            status=status.HTTP_400_BAD_REQUEST)
        trip.status = Trip.Status.DEPARTED
        trip.actual_departure = timezone.now()
        trip.vehicle.status = Vehicle.Status.ON_TRIP
        trip.vehicle.save(update_fields=["status"])
        trip.save(update_fields=["status", "actual_departure"])
        return Response(self.get_serializer(trip).data)

    @action(detail=True, methods=["post"])
    def arrive(self, request, pk=None):
        trip = self.get_object()
        if trip.status != Trip.Status.DEPARTED:
            return Response({"detail": "Only departed trips can be marked arrived."},
                            status=status.HTTP_400_BAD_REQUEST)
        trip.status = Trip.Status.ARRIVED
        trip.actual_arrival = timezone.now()
        trip.vehicle.status = Vehicle.Status.AVAILABLE
        trip.vehicle.save(update_fields=["status"])
        trip.save(update_fields=["status", "actual_arrival"])
        return Response(self.get_serializer(trip).data)


class LuggageViewSet(viewsets.ModelViewSet):
    queryset = LuggageItem.objects.select_related("trip").all().order_by("-created_at")
    serializer_class = LuggageSerializer


class DispatchJobViewSet(viewsets.ReadOnlyModelViewSet):
    queryset = DispatchJob.objects.all().order_by("-created_at")
    serializer_class = DispatchJobSerializer


@api_view(["GET"])
def dashboard_summary(request):
    return Response({
        "vehicles_total": Vehicle.objects.count(),
        "vehicles_on_road": Vehicle.objects.filter(status=Vehicle.Status.ON_TRIP).count(),
        "vehicles_available": Vehicle.objects.filter(status=Vehicle.Status.AVAILABLE).count(),
        "trips_scheduled": Trip.objects.filter(status=Trip.Status.SCHEDULED).count(),
        "trips_in_progress": Trip.objects.filter(status=Trip.Status.DEPARTED).count(),
        "luggage_total": LuggageItem.objects.count(),
        "luggage_in_transit": LuggageItem.objects.filter(status=LuggageItem.Status.IN_TRANSIT).count(),
        "recent_trips": TripSerializer(
            Trip.objects.select_related("vehicle").order_by("-created_at")[:5], many=True
        ).data,
    })


@api_view(["POST"])
def enqueue_dispatch_check(request):
    job = DispatchJob.objects.create(task_name="dispatch_readiness_check")
    task = record_dispatch_check.delay(job.id)
    return Response({"job_id": job.id, "task_id": task.id, "status": job.status},
                    status=status.HTTP_202_ACCEPTED)

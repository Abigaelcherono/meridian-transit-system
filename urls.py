from django.urls import path, include
from rest_framework.routers import DefaultRouter
from .views import (
    VehicleViewSet, TripViewSet, LuggageViewSet, DispatchJobViewSet,
    dashboard_summary, enqueue_dispatch_check,
)

router = DefaultRouter()
router.register("vehicles", VehicleViewSet)
router.register("trips", TripViewSet)
router.register("luggage", LuggageViewSet)
router.register("dispatch-jobs", DispatchJobViewSet)

urlpatterns = [
    path("", include(router.urls)),
    path("dashboard/", dashboard_summary, name="dashboard"),
    path("dispatch-check/", enqueue_dispatch_check, name="dispatch-check"),
]

from django.contrib import admin
from .models import Vehicle, Trip, LuggageItem, DispatchJob

@admin.register(Vehicle)
class VehicleAdmin(admin.ModelAdmin):
    list_display = ("plate_number", "model", "status", "capacity")
    list_filter = ("status", "vehicle_type")
    search_fields = ("plate_number", "model", "driver_name")

@admin.register(Trip)
class TripAdmin(admin.ModelAdmin):
    list_display = ("reference", "origin", "destination", "scheduled_departure", "status")
    list_filter = ("status",)
    search_fields = ("reference", "origin", "destination")

@admin.register(LuggageItem)
class LuggageAdmin(admin.ModelAdmin):
    list_display = ("tag_code", "passenger_name", "trip", "status")
    list_filter = ("status", "bag_type")
    search_fields = ("tag_code", "passenger_name")

@admin.register(DispatchJob)
class DispatchJobAdmin(admin.ModelAdmin):
    list_display = ("task_name", "status", "created_at", "completed_at")
    list_filter = ("status",)

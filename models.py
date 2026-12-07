import uuid
from django.db import models
from django.utils import timezone


class Vehicle(models.Model):
    class Status(models.TextChoices):
        AVAILABLE = "available", "Available"
        ON_TRIP = "on_trip", "On trip"
        MAINTENANCE = "maintenance", "Maintenance"
        INACTIVE = "inactive", "Inactive"

    plate_number = models.CharField(max_length=20, unique=True)
    model = models.CharField(max_length=100)
    vehicle_type = models.CharField(max_length=60, default="Shuttle")
    capacity = models.PositiveIntegerField(default=14)
    driver_name = models.CharField(max_length=120, blank=True)
    driver_phone = models.CharField(max_length=30, blank=True)
    status = models.CharField(max_length=20, choices=Status.choices, default=Status.AVAILABLE)
    last_latitude = models.DecimalField(max_digits=9, decimal_places=6, null=True, blank=True)
    last_longitude = models.DecimalField(max_digits=9, decimal_places=6, null=True, blank=True)
    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return self.plate_number


class Trip(models.Model):
    class Status(models.TextChoices):
        SCHEDULED = "scheduled", "Scheduled"
        BOARDING = "boarding", "Boarding"
        DEPARTED = "departed", "Departed"
        ARRIVED = "arrived", "Arrived"
        CANCELLED = "cancelled", "Cancelled"

    reference = models.CharField(max_length=20, unique=True, blank=True)
    vehicle = models.ForeignKey(Vehicle, on_delete=models.PROTECT, related_name="trips")
    origin = models.CharField(max_length=120)
    destination = models.CharField(max_length=120)
    scheduled_departure = models.DateTimeField()
    scheduled_arrival = models.DateTimeField()
    actual_departure = models.DateTimeField(null=True, blank=True)
    actual_arrival = models.DateTimeField(null=True, blank=True)
    passenger_count = models.PositiveIntegerField(default=0)
    status = models.CharField(max_length=20, choices=Status.choices, default=Status.SCHEDULED)
    notes = models.TextField(blank=True)
    created_at = models.DateTimeField(auto_now_add=True)

    def save(self, *args, **kwargs):
        if not self.reference:
            self.reference = f"TRP-{uuid.uuid4().hex[:8].upper()}"
        super().save(*args, **kwargs)

    def __str__(self):
        return self.reference


class LuggageItem(models.Model):
    class Status(models.TextChoices):
        CHECKED_IN = "checked_in", "Checked in"
        LOADED = "loaded", "Loaded"
        IN_TRANSIT = "in_transit", "In transit"
        OFFLOADED = "offloaded", "Offloaded"
        CLAIMED = "claimed", "Claimed"

    class BagType(models.TextChoices):
        SMALL = "small", "Small bag"
        LARGE = "large", "Large suitcase"
        OTHER = "other", "Other"

    tag_code = models.CharField(max_length=24, unique=True, blank=True)
    trip = models.ForeignKey(Trip, on_delete=models.CASCADE, related_name="luggage")
    passenger_name = models.CharField(max_length=120)
    passenger_phone = models.CharField(max_length=30, blank=True)
    ticket_reference = models.CharField(max_length=40, blank=True)
    bag_type = models.CharField(max_length=20, choices=BagType.choices, default=BagType.OTHER)
    weight_kg = models.DecimalField(max_digits=6, decimal_places=2, null=True, blank=True)
    compartment = models.CharField(max_length=40, blank=True)
    status = models.CharField(max_length=20, choices=Status.choices, default=Status.CHECKED_IN)
    created_at = models.DateTimeField(auto_now_add=True)

    def save(self, *args, **kwargs):
        if not self.tag_code:
            self.tag_code = f"BAG-{uuid.uuid4().hex[:8].upper()}"
        super().save(*args, **kwargs)

    def __str__(self):
        return self.tag_code


class DispatchJob(models.Model):
    class Status(models.TextChoices):
        QUEUED = "queued", "Queued"
        RUNNING = "running", "Running"
        COMPLETED = "completed", "Completed"
        FAILED = "failed", "Failed"

    task_name = models.CharField(max_length=120)
    status = models.CharField(max_length=20, choices=Status.choices, default=Status.QUEUED)
    detail = models.TextField(blank=True)
    created_at = models.DateTimeField(auto_now_add=True)
    completed_at = models.DateTimeField(null=True, blank=True)

    def __str__(self):
        return f"{self.task_name} ({self.status})"

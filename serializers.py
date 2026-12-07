from rest_framework import serializers
from .models import Vehicle, Trip, LuggageItem, DispatchJob


class VehicleSerializer(serializers.ModelSerializer):
    class Meta:
        model = Vehicle
        fields = "__all__"
        read_only_fields = ("id", "created_at")


class TripSerializer(serializers.ModelSerializer):
    vehicle_plate = serializers.CharField(source="vehicle.plate_number", read_only=True)

    class Meta:
        model = Trip
        fields = "__all__"
        read_only_fields = ("id", "reference", "created_at", "actual_departure", "actual_arrival")


class LuggageSerializer(serializers.ModelSerializer):
    trip_reference = serializers.CharField(source="trip.reference", read_only=True)

    class Meta:
        model = LuggageItem
        fields = "__all__"
        read_only_fields = ("id", "tag_code", "created_at")


class DispatchJobSerializer(serializers.ModelSerializer):
    class Meta:
        model = DispatchJob
        fields = "__all__"

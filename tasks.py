from celery import shared_task
from django.utils import timezone
from .models import DispatchJob, Trip


@shared_task
def record_dispatch_check(job_id):
    job = DispatchJob.objects.get(id=job_id)
    job.status = DispatchJob.Status.RUNNING
    job.save(update_fields=["status"])

    upcoming = Trip.objects.filter(
        status=Trip.Status.SCHEDULED,
        scheduled_departure__gte=timezone.now(),
    ).count()

    job.status = DispatchJob.Status.COMPLETED
    job.detail = f"Dispatch readiness check completed. Upcoming scheduled trips: {upcoming}."
    job.completed_at = timezone.now()
    job.save(update_fields=["status", "detail", "completed_at"])
    return {"job_id": job.id, "upcoming_trips": upcoming}

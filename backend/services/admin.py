from django.contrib import admin
from .models import ProjectGallery, Service, ServiceInquiry

admin.site.register(Service)
admin.site.register(ServiceInquiry)
admin.site.register(ProjectGallery)

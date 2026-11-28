from django.contrib import admin
from .models import ContactMessage, HomepageBanner, NewsletterSubscriber, WebsiteSettings

admin.site.register(WebsiteSettings)
admin.site.register(HomepageBanner)
admin.site.register(NewsletterSubscriber)
admin.site.register(ContactMessage)

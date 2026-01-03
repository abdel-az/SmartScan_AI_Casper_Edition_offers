from django.urls import path
from .views import apicodebert

urlpatterns =  [
    path('pretrained/', apicodebert),
]

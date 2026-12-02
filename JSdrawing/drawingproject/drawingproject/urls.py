from django.urls import path

from drawing import views

urlpatterns = [
    path("", views.index, name="index"),
]
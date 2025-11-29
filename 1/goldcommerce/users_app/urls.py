from django.urls import path, include
from . import views as user_views


urlpatterns = [
    # Token authentication endpoint
    path('login/', user_views.CustomAuthToken.as_view(), name='api_login'),  # This creates tokens
    path('register/', user_views.UserRegistrationView.as_view(), name='user-register'),
    path('profile/detail/', user_views.UserProfileDetailView.as_view(), name='user-profile-detail'),
    path('profile/update/', user_views.UserProfileUpdateView.as_view(), name='user-profile-update'),
    path('logout/', user_views.LogoutView.as_view(), name='api_logout'),  # For token removal
]
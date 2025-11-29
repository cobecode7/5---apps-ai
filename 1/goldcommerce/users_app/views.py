from rest_framework import generics, status, permissions
from rest_framework.response import Response
from rest_framework.authtoken.models import Token
from rest_framework.authtoken.views import ObtainAuthToken
from rest_framework.views import APIView
from django.contrib.auth import login, logout
from django.contrib.auth import get_user_model
from django.contrib.auth.backends import ModelBackend
from .serializers import UserSerializer, UserRegistrationSerializer
from rest_framework.permissions import IsAuthenticated


User = get_user_model()


class UserRegistrationView(generics.CreateAPIView):
    """
    API endpoint for user registration
    """
    queryset = User.objects.all()
    serializer_class = UserRegistrationSerializer
    permission_classes = [permissions.AllowAny]

    def create(self, request, *args, **kwargs):
        # Handle field name mapping: frontend sends 'confirmPassword', backend expects 'password_confirm'
        # request.data is DRF's way of accessing JSON data
        data = request.data.copy() if hasattr(request.data, 'copy') else dict(request.data)
        if 'confirmPassword' in data:
            data['password_confirm'] = data['confirmPassword']

        serializer = self.get_serializer(data=data)
        serializer.is_valid(raise_exception=True)
        user = serializer.save()

        # Create auth token for the new user
        token, created = Token.objects.get_or_create(user=user)

        # Login the user (for session auth)
        login(request, user)

        data_response = {
            'user': UserSerializer(user).data,
            'token': token.key,
            'message': 'User registered successfully'
        }

        return Response(data_response, status=status.HTTP_201_CREATED)


class UserProfileDetailView(generics.RetrieveAPIView):
    """
    API endpoint for retrieving user profile
    """
    serializer_class = UserSerializer
    permission_classes = [IsAuthenticated]

    def get_object(self):
        return self.request.user


class UserProfileUpdateView(generics.UpdateAPIView):
    """
    API endpoint for updating user profile
    """
    serializer_class = UserSerializer
    permission_classes = [IsAuthenticated]

    def get_object(self):
        return self.request.user


class CustomAuthToken(ObtainAuthToken):
    """
    Custom authentication token view that allows login with email
    """
    def post(self, request, *args, **kwargs):
        # Get email and password from request
        # Handle case where frontend might send 'username' instead of 'email'
        email = request.data.get('email') or request.data.get('username')
        password = request.data.get('password')

        if not email or not password:
            return Response({'error': 'Email and password are required'}, status=status.HTTP_400_BAD_REQUEST)

        # Get the user by email
        try:
            from django.contrib.auth import authenticate
            User = get_user_model()
            # Try to find user by email (since email is the USERNAME_FIELD)
            try:
                user = User.objects.get(email=email)
            except User.DoesNotExist:
                # If user doesn't exist, return invalid credentials
                return Response({'error': 'Invalid credentials'}, status=status.HTTP_400_BAD_REQUEST)

            # Use the authenticate method with the email as the username
            # Since USERNAME_FIELD is 'email', we should authenticate using email
            user_authenticated = authenticate(request, username=user.email, password=password)

            if user_authenticated:
                token, created = Token.objects.get_or_create(user=user_authenticated)
                return Response({
                    'token': token.key,
                    'user_id': user_authenticated.id,
                    'email': user_authenticated.email
                })
            else:
                return Response({'error': 'Invalid credentials'}, status=status.HTTP_400_BAD_REQUEST)
        except Exception as e:
            return Response({'error': 'Invalid credentials'}, status=status.HTTP_400_BAD_REQUEST)


class LogoutView(APIView):
    """
    API endpoint for logging out (deleting auth token)
    """
    def post(self, request):
        # Delete the user's token
        try:
            request.user.auth_token.delete()
        except:
            pass  # User didn't have a token

        # Logout from session
        logout(request)

        return Response({'message': 'Successfully logged out'}, status=status.HTTP_200_OK)
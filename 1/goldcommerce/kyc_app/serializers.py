from rest_framework import serializers
from .models import KYCDocument, KYCVerification
from django.contrib.auth import get_user_model


User = get_user_model()


class KYCDocumentSerializer(serializers.ModelSerializer):
    class Meta:
        model = KYCDocument
        fields = '__all__'
        read_only_fields = ('user', 'status', 'verified_by', 'verified_at', 'created_at', 'updated_at')


class KYCVerificationSerializer(serializers.ModelSerializer):
    class Meta:
        model = KYCVerification
        fields = '__all__'
        read_only_fields = ('user', 'created_at')
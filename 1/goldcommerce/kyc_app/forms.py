from django import forms
from .models import KYCDocument


class KYCForm(forms.ModelForm):
    class Meta:
        model = KYCDocument
        fields = ['document_type', 'document_number', 'document_front', 'document_back']
        widgets = {
            'document_type': forms.Select(attrs={
                'class': 'form-control',
                'placeholder': 'Select document type'
            }),
            'document_number': forms.TextInput(attrs={
                'class': 'form-control',
                'placeholder': 'Enter document number'
            }),
            'document_front': forms.FileInput(attrs={
                'class': 'form-control',
                'accept': 'image/*,application/pdf'
            }),
            'document_back': forms.FileInput(attrs={
                'class': 'form-control',
                'accept': 'image/*,application/pdf'
            }),
        }
    
    def __init__(self, *args, **kwargs):
        # Get user from the form context if provided
        self.user = kwargs.pop('user', None)
        super().__init__(*args, **kwargs)
    
    def save(self, commit=True):
        instance = super().save(commit=False)
        if self.user:
            instance.user = self.user
        if commit:
            instance.save()
        return instance
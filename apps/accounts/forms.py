from django import forms
from django.contrib.auth.password_validation import validate_password
from django.core.exceptions import ValidationError

from .models import User


PASSWORD_MIN_LENGTH = 12


class LoginForm(forms.Form):
    email = forms.EmailField()
    password = forms.CharField(widget=forms.PasswordInput)
    remember = forms.BooleanField(required=False)


class RegistrationForm(forms.Form):
    PROFILE_TYPES = (
        ('', 'Choose a profile type'),
        ('Law Student', 'Law Student'),
        ('Legal Professional', 'Legal Professional'),
        ('Academic / Researcher', 'Academic / Researcher'),
        ('Legal Writer', 'Legal Writer'),
        ('General Reader', 'General Reader'),
    )

    full_name = forms.CharField(max_length=150)
    email = forms.EmailField()
    username = forms.RegexField(
        regex=r'^[A-Za-z0-9_]{3,24}$',
        error_messages={'invalid': 'Use 3–24 letters, numbers, or underscores.'},
    )
    profile_type = forms.ChoiceField(choices=PROFILE_TYPES, required=False)
    password = forms.CharField(widget=forms.PasswordInput)
    confirm_password = forms.CharField(widget=forms.PasswordInput)
    terms = forms.BooleanField(error_messages={'required': 'Please agree to the Terms and Privacy Policy.'})

    def clean_email(self):
        return self.cleaned_data['email'].strip().lower()

    def clean_username(self):
        return self.cleaned_data['username'].strip().lower()

    def clean_full_name(self):
        return ' '.join(self.cleaned_data['full_name'].split())

    def clean(self):
        cleaned_data = super().clean()
        password = cleaned_data.get('password')
        confirmation = cleaned_data.get('confirm_password')

        if password and confirmation and password != confirmation:
            self.add_error('confirm_password', 'Passwords do not match.')

        if password:
            if len(password) < PASSWORD_MIN_LENGTH:
                self.add_error('password', f'Use at least {PASSWORD_MIN_LENGTH} characters.')
            else:
                full_name = cleaned_data.get('full_name', '')
                user = User(
                    email=cleaned_data.get('email', ''),
                    username=cleaned_data.get('username', ''),
                    first_name=full_name.split(' ', 1)[0] if full_name else '',
                )
                try:
                    validate_password(password, user)
                except ValidationError as error:
                    self.add_error('password', error)
        return cleaned_data


class ForgotPasswordForm(forms.Form):
    email = forms.EmailField()

    def clean_email(self):
        return self.cleaned_data['email'].strip().lower()


class ResetPasswordForm(forms.Form):
    password = forms.CharField(widget=forms.PasswordInput)
    confirm_password = forms.CharField(widget=forms.PasswordInput)

    def __init__(self, *args, user=None, **kwargs):
        self.user = user
        super().__init__(*args, **kwargs)

    def clean(self):
        cleaned_data = super().clean()
        password = cleaned_data.get('password')
        confirmation = cleaned_data.get('confirm_password')
        if password and confirmation and password != confirmation:
            self.add_error('confirm_password', 'Passwords do not match.')
        if password:
            if len(password) < PASSWORD_MIN_LENGTH:
                self.add_error('password', f'Use at least {PASSWORD_MIN_LENGTH} characters.')
            else:
                try:
                    validate_password(password, self.user)
                except ValidationError as error:
                    self.add_error('password', error)
        return cleaned_data


class ChangePasswordForm(ResetPasswordForm):
    current_password = forms.CharField(widget=forms.PasswordInput)


class VerificationCodeForm(forms.Form):
    code = forms.RegexField(
        regex=r'^[A-Za-z0-9]{8}$',
        error_messages={'invalid': 'Enter the 8-character code from your email.'},
    )

    def clean_code(self):
        return self.cleaned_data['code'].upper()

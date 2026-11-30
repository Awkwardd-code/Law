from django.template.loader import render_to_string


def render_verification_email(context):
    return render_to_string('emails/verification.html', context)


def render_password_reset_email(context):
    return render_to_string('emails/password_reset.html', context)


def render_contact_confirmation(context):
    return render_to_string('emails/contact_confirmation.html', context)

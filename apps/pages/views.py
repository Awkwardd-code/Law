from django.shortcuts import render


def home_view(request):
    """TODO: Render public landing page."""
    return render(request, 'home/index.html')


def about_view(request):
    """TODO: Render about page."""
    return render(request, 'pages/about.html')


def contact_view(request):
    """TODO: Render contact page."""
    return render(request, 'pages/contact.html')


def faq_view(request):
    """TODO: Render FAQ page."""
    return render(request, 'pages/faq.html')


def privacy_view(request):
    return render(request, 'pages/privacy.html')


def terms_view(request):
    return render(request, 'pages/terms.html')


def community_view(request):
    return render(request, 'pages/community.html')


def authors_view(request):
    return render(request, 'pages/authors.html')


def topics_view(request):
    return render(request, 'pages/topics.html')


def bad_request(request, exception=None):
    return render(request, 'errors/400.html', status=400)


def permission_denied(request, exception=None):
    return render(request, 'errors/403.html', status=403)


def page_not_found(request, exception=None):
    return render(request, 'errors/404.html', status=404)


def server_error(request):
    return render(request, 'errors/500.html', status=500)

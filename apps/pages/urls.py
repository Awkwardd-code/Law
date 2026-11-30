from django.urls import include, path

from .views import about_view, authors_view, community_view, contact_view, faq_view, home_view, privacy_view, terms_view, topics_view

urlpatterns = [
    path('', home_view, name='home'),
    path('about/', about_view, name='about'),
    path('contact/', contact_view, name='contact'),
    path('faq/', faq_view, name='faq'),
    path('community/', community_view, name='community'),
    path('authors/', authors_view, name='authors'),
    path('topics/', topics_view, name='topics'),
    path('articles/', include('apps.legal_resources.urls')),
    path('privacy/', privacy_view, name='privacy'),
    path('terms/', terms_view, name='terms'),
]

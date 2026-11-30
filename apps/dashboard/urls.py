from django.urls import path

from .views import dashboard_page

urlpatterns = [
    path('', dashboard_page, {'page': 'overview'}, name='dashboard_overview'),
    path('profile/', dashboard_page, {'page': 'profile'}, name='dashboard_profile'),
    path('articles/', dashboard_page, {'page': 'articles'}, name='dashboard_articles'),
    path('articles/create/', dashboard_page, {'page': 'editor'}, name='dashboard_article_create'),
    path('articles/<int:article_id>/edit/', dashboard_page, {'page': 'editor'}, name='dashboard_article_edit'),
    path('drafts/', dashboard_page, {'page': 'drafts'}, name='dashboard_drafts'),
    path('submissions/', dashboard_page, {'page': 'submissions'}, name='dashboard_submissions'),
    path('bookmarks/', dashboard_page, {'page': 'bookmarks'}, name='dashboard_bookmarks'),
    path('reading-history/', dashboard_page, {'page': 'reading-history'}, name='dashboard_reading_history'),
    path('following/', dashboard_page, {'page': 'following'}, name='dashboard_following'),
    path('community/', dashboard_page, {'page': 'community'}, name='dashboard_community'),
    path('notifications/', dashboard_page, {'page': 'notifications'}, name='dashboard_notifications'),
    path('settings/', dashboard_page, {'page': 'settings'}, name='dashboard_settings'),
    path('help/', dashboard_page, {'page': 'help'}, name='dashboard_help'),
]

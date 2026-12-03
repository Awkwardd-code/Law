from unittest.mock import patch

from apps.accounts.models import User
from django.contrib.auth.hashers import make_password
from django.test import TestCase
from django.urls import reverse
from unittest.mock import MagicMock


def build_user():
    user = User()
    user.id = '507f1f77bcf86cd799439011'
    user.pk = user.id
    user.email = 'member@example.com'
    user.username = 'member'
    user.first_name = 'Jane'
    user.password = make_password('ExistingStrongPassword#2026')
    user.role = 'student'
    user.is_active = True
    user.is_staff = False
    user.is_superuser = False
    return user


class DashboardTests(TestCase):
    def test_workspace_pages_require_authentication(self):
        pages = {
            "dashboard_overview": "overview",
            "dashboard_profile": "profile",
            "dashboard_articles": "articles",
            "dashboard_article_create": "editor",
            "dashboard_drafts": "drafts",
            "dashboard_submissions": "submissions",
            "dashboard_bookmarks": "bookmarks",
            "dashboard_reading_history": "reading-history",
            "dashboard_following": "following",
            "dashboard_community": "community",
            "dashboard_notifications": "notifications",
            "dashboard_settings": "settings",
            "dashboard_help": "help",
        }

        for route_name, page in pages.items():
            with self.subTest(page=page):
                response = self.client.get(reverse(route_name))
                self.assertEqual(response.status_code, 302)
                self.assertIn('/login?next=', response['Location'])

    def test_authenticated_members_can_open_workspace(self):
        user = build_user()
        with (
            patch('apps.accounts.signals.get_database', return_value=MagicMock()),
            patch('apps.accounts.backends.MongoDBAuthenticationBackend.get_user', return_value=user),
        ):
            self.client.force_login(user, backend='apps.accounts.backends.MongoDBAuthenticationBackend')
            response = self.client.get(reverse('dashboard_overview'))

        self.assertEqual(response.status_code, 200)
        self.assertTemplateUsed(response, 'dashboard/workspace.html')
        self.assertContains(response, 'data-page="overview"')
        self.assertContains(response, 'js/dashboard-data.js')
        self.assertContains(response, 'js/dashboard.js')

    def test_article_edit_route_requires_authentication(self):
        response = self.client.get(reverse('dashboard_article_edit', args=[201]))

        self.assertEqual(response.status_code, 302)
        self.assertIn('/login?next=', response['Location'])

    def test_authenticated_article_edit_route_passes_its_id(self):
        user = build_user()
        with (
            patch('apps.accounts.signals.get_database', return_value=MagicMock()),
            patch('apps.accounts.backends.MongoDBAuthenticationBackend.get_user', return_value=user),
        ):
            self.client.force_login(user, backend='apps.accounts.backends.MongoDBAuthenticationBackend')
            response = self.client.get(reverse('dashboard_article_edit', args=[201]))

        self.assertEqual(response.status_code, 200)
        self.assertContains(response, 'data-page="editor"')
        self.assertContains(response, 'data-article-id="201"')

    def test_admin_preview_sections_render_with_the_requested_page(self):
        pages = [
            "articles", "editorial", "topics", "authors", "members", "community",
            "messages", "newsletter", "announcements", "featured", "analytics",
            "profile", "roles", "audit", "settings", "help",
        ]

        overview = self.client.get(reverse("admin_dashboard_home"))
        self.assertEqual(overview.status_code, 200)
        self.assertTemplateUsed(overview, "admin_dashboard/index.html")
        self.assertContains(overview, 'data-page="overview"')
        self.assertContains(overview, "js/admin-data.js")
        self.assertContains(overview, "js/admin.js")

        for page in pages:
            with self.subTest(page=page):
                response = self.client.get(reverse("admin_dashboard_section", kwargs={"page": page}))
                self.assertEqual(response.status_code, 200)
                self.assertContains(response, f'data-page="{page}"')

    def test_unknown_admin_preview_section_returns_404(self):
        response = self.client.get(reverse("admin_dashboard_section", kwargs={"page": "not-a-section"}))

        self.assertEqual(response.status_code, 404)

    def test_django_admin_login_does_not_use_the_preview_shell(self):
        response = self.client.get(reverse("admin:login"))

        self.assertEqual(response.status_code, 200)
        self.assertContains(response, 'id="login-form"')
        self.assertContains(response, "css/admin-site.css")
        self.assertNotContains(response, "data-admin-shell")

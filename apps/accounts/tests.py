from django.test import TestCase


class AccountTests(TestCase):
    """Frontend-only account page routes."""

    def test_public_auth_routes_render_their_pages(self):
        pages = (
            ('/login/', 'Welcome Back'),
            ('/register/', 'Join the Global Legal Community'),
            ('/forgot-password/', 'Forgot Your Password?'),
            ('/reset-password/', 'Create a New Password'),
            ('/logout/', "You're Signing Out"),
        )
        for path, heading in pages:
            with self.subTest(path=path):
                response = self.client.get(path)
                self.assertEqual(response.status_code, 200)
                self.assertContains(response, heading)

    def test_existing_account_routes_remain_available(self):
        paths = (
            '/accounts/login/',
            '/accounts/register/',
            '/accounts/forgot-password/',
            '/accounts/reset-password/',
            '/accounts/logout/',
        )
        for path in paths:
            with self.subTest(path=path):
                self.assertEqual(self.client.get(path).status_code, 200)

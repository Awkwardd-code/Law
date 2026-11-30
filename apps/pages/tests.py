from django.test import RequestFactory, TestCase, override_settings

from .views import bad_request, page_not_found, permission_denied, server_error


class PagesTests(TestCase):
    def test_branded_error_views_return_expected_statuses(self):
        request = RequestFactory().get('/')
        error_views = (
            (bad_request, 400),
            (permission_denied, 403),
            (page_not_found, 404),
            (server_error, 500),
        )
        for error_view, status_code in error_views:
            with self.subTest(status_code=status_code):
                response = error_view(request)
                self.assertEqual(response.status_code, status_code)
                self.assertIn(b'class="error-page"', response.content)

    @override_settings(DEBUG=False)
    def test_removed_edtech_routes_use_the_branded_not_found_page(self):
        for path in (
            '/courses/',
            '/instructors/',
            '/student/dashboard/',
            '/assignments/',
            '/api/v1/courses/',
        ):
            with self.subTest(path=path):
                response = self.client.get(path)
                self.assertEqual(response.status_code, 404)
                self.assertTemplateUsed(response, 'errors/404.html')
                self.assertContains(response, 'Browse articles', status_code=404)

    def test_privacy_and_terms_pages_render_drafts(self):
        pages = (
            ('/privacy/', 'pages/privacy.html', 'Privacy Policy', 'actual data practices'),
            ('/terms/', 'pages/terms.html', 'Terms &amp; Conditions', 'insert applicable jurisdiction'),
        )
        for path, template, heading, draft_text in pages:
            with self.subTest(path=path):
                response = self.client.get(path)
                self.assertEqual(response.status_code, 200)
                self.assertTemplateUsed(response, template)
                self.assertContains(response, heading)
                self.assertContains(response, draft_text)
                self.assertContains(response, 'data-legal-document')
                self.assertContains(response, 'legal-toc')
                self.assertContains(response, 'Back to top')

    def test_contact_page_has_frontend_only_form_and_placeholders(self):
        response = self.client.get('/contact/')
        self.assertEqual(response.status_code, 200)
        self.assertTemplateUsed(response, 'pages/contact.html')
        self.assertContains(response, 'data-contact-form')
        self.assertContains(response, 'data-contact-character-count')
        self.assertContains(response, 'Thank You for Reaching Out!')
        self.assertContains(response, 'Actual message delivery will be available after backend integration.')
        for address in (
            'info@example.com',
            'support@example.com',
            'editorial@example.com',
            'partnerships@example.com',
        ):
            with self.subTest(address=address):
                self.assertContains(response, address)
        self.assertContains(response, 'FAQ')

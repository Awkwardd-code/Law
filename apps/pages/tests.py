from django.test import RequestFactory, TestCase, override_settings

from .views import bad_request, page_not_found, permission_denied, server_error


class PagesTests(TestCase):
    def test_homepage_renders_editorial_articles_in_three_sections(self):
        response = self.client.get('/')

        self.assertEqual(response.status_code, 200)
        self.assertContains(response, 'class="home-editorial__grid"')
        self.assertContains(response, 'Latest analysis')
        self.assertContains(response, "Editor's selection")
        self.assertContains(response, 'The Living Constitution: Rights Beyond the Written Text')
        self.assertContains(response, 'Digital Privacy as a Fundamental Right')
        self.assertContains(response, 'Access to Justice in a Digital World')
        trending_html = response.content.decode().split('<ol class="trending-grid">', 1)[1].split('</ol>', 1)[0]
        self.assertEqual(trending_html.count('class="trending-card__publisher"'), 3)
        self.assertEqual(trending_html.count('/static/images/law-anweshon-logo.svg'), 3)
        self.assertIn('Technology &amp; Law · 22 Nov 2026', trending_html)
        self.assertNotIn('Ada Okafor', trending_html)
        self.assertNotIn('Rafael Silva', trending_html)
        self.assertNotIn('Jia Chen', trending_html)

    def test_primary_navigation_destinations_resolve(self):
        for path in ('/articles', '/community', '/about'):
            with self.subTest(path=path):
                response = self.client.get(path)
                self.assertEqual(response.status_code, 200)

    def test_article_detail_uses_a_slash_free_url(self):
        response = self.client.get('/articles/living-constitution')

        self.assertEqual(response.status_code, 200)
        self.assertContains(response, 'href="/articles"')

    def test_article_detail_places_feature_image_before_title_with_sidebar(self):
        response = self.client.get('/articles/living-constitution')
        html = response.content.decode()

        self.assertEqual(response.status_code, 200)
        self.assertLess(html.index('class="article-detail__cover"'), html.index('<h1>'))
        self.assertLess(html.index('<h1>'), html.index('class="article-detail__content"'))
        self.assertContains(response, 'data-coupled-article-scroll')
        self.assertContains(response, 'class="article-detail__topbar"')
        self.assertContains(response, 'class="article-detail__main" tabindex="0"')
        self.assertContains(response, 'class="article-detail__sidebar" tabindex="0"')
        self.assertContains(response, 'class="article-detail__sidebar"')
        self.assertContains(response, 'class="article-detail__promo"')
        self.assertContains(response, 'class="article-detail__promo-visual"')
        self.assertContains(response, 'class="article-detail__story"')
        self.assertContains(response, 'class="article-share"')
        self.assertContains(response, 'class="article-detail__feedback"')
        self.assertContains(response, 'class="article-detail__related"')
        self.assertContains(response, 'class="article-detail__archive"')
        self.assertContains(response, 'data-article-calendar')
        self.assertContains(response, 'data-calendar-month')
        self.assertContains(response, 'data-calendar-year')
        self.assertContains(response, 'data-calendar-days')
        self.assertContains(response, 'sharer/sharer.php?u=http%3A//testserver/articles/living-constitution')

    def test_about_story_slider_includes_navigation_controls(self):
        response = self.client.get('/about')

        self.assertEqual(response.status_code, 200)
        self.assertContains(response, 'data-slider-prev')
        self.assertContains(response, 'data-slider-next')
        self.assertContains(response, 'data-slider-dots')

    def test_topic_dropdown_shows_topics_without_group_headings(self):
        response = self.client.get('/about')

        self.assertEqual(response.status_code, 200)
        self.assertContains(response, 'Constitutional Law')
        self.assertContains(response, 'International Law')
        self.assertNotContains(response, 'Public &amp; criminal justice')
        self.assertNotContains(response, 'People, commerce &amp; society')
        self.assertNotContains(response, 'Global &amp; emerging fields')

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
            '/courses',
            '/instructors',
            '/student/dashboard',
            '/assignments',
            '/api/v1/courses',
        ):
            with self.subTest(path=path):
                response = self.client.get(path)
                self.assertEqual(response.status_code, 404)
                self.assertTemplateUsed(response, 'errors/404.html')
                self.assertContains(response, 'Browse articles', status_code=404)

    def test_privacy_and_terms_pages_render_drafts(self):
        pages = (
            ('/privacy', 'pages/privacy.html', 'Privacy Policy', 'actual data practices'),
            ('/terms', 'pages/terms.html', 'Terms &amp; Conditions', 'insert applicable jurisdiction'),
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
        response = self.client.get('/contact')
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

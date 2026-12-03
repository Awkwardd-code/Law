from django.test import TestCase


class LegalResourceTests(TestCase):
    def test_article_listing_uses_compact_layout_and_two_bottom_sections(self):
        response = self.client.get('/articles')

        self.assertEqual(response.status_code, 200)
        self.assertContains(response, 'article-index-header')
        self.assertContains(response, 'article-sidebar')
        self.assertContains(response, 'Most Read')
        self.assertContains(response, 'Explore by Topic')
        self.assertContains(response, 'data-article-list')
        self.assertNotContains(response, 'directory-hero')
        self.assertNotContains(response, 'Featured perspective')

    def test_article_listing_shows_publisher_not_author(self):
        response = self.client.get('/articles')

        self.assertEqual(response.status_code, 200)
        self.assertContains(response, 'article-card__publisher')
        self.assertContains(response, 'article-card__publisher-logo')
        self.assertContains(response, '<b>Law Anweshon</b>')
        self.assertContains(response, 'Constitutional Law · 28 Nov 2026')
        self.assertNotContains(response, 'article-card__byline')
        self.assertNotContains(response, 'Maya Rahman')

    def test_article_author_appears_in_detail_footer(self):
        response = self.client.get('/articles/living-constitution')

        self.assertEqual(response.status_code, 200)
        content = response.content.decode()
        self.assertIn('article-detail__author', content)
        self.assertIn('Maya Rahman', content)
        self.assertNotIn('class="author-line"', content)
        self.assertLess(content.index('article-detail__footer'), content.index('Maya Rahman'))

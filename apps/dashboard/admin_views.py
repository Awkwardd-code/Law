from django.http import Http404
from django.shortcuts import render
from django.urls import reverse
from django.utils import timezone


ADMIN_PAGES = {
    'overview': ('Overview', 'A clear view of publishing activity and community health.'),
    'articles': ('Articles', 'Manage published stories, drafts, and scheduled pieces.'),
    'editorial': ('Editorial queue', 'Review submissions and move quality work forward.'),
    'topics': ('Topics & taxonomy', 'Keep the legal knowledge library organized.'),
    'authors': ('Authors', 'Support contributors and manage publishing access.'),
    'members': ('Members', 'Understand and support the Law Anweshon community.'),
    'community': ('Community moderation', 'Review reports and keep conversations constructive.'),
    'messages': ('Messages', 'Respond to questions from readers and contributors.'),
    'newsletter': ('Newsletter', 'Manage subscriber growth and editorial campaigns.'),
    'announcements': ('Announcements', 'Share timely updates with the community.'),
    'featured': ('Featured content', 'Curate the stories readers see first.'),
    'analytics': ('Analytics', 'Explore readership and publishing performance.'),
    'profile': ('Admin profile', 'Manage the details shown to your team.'),
    'roles': ('Roles & permissions', 'Review workspace access at a glance.'),
    'audit': ('Audit log', 'Track recent administrative activity.'),
    'settings': ('Settings', 'Configure the editorial workspace experience.'),
    'help': ('Help & support', 'Find guidance for running the publication.'),
}

ADMIN_NAV_GROUPS = (
    ('Workspace', (('overview', 'Overview', 'grid'),)),
    ('Publishing', (
        ('articles', 'Articles', 'article'),
        ('editorial', 'Editorial queue', 'inbox'),
        ('topics', 'Topics & taxonomy', 'tag'),
        ('featured', 'Featured content', 'star'),
    )),
    ('Community', (
        ('authors', 'Authors', 'author'),
        ('members', 'Members', 'users'),
        ('community', 'Moderation', 'shield'),
        ('messages', 'Messages', 'message'),
        ('newsletter', 'Newsletter', 'mail'),
        ('announcements', 'Announcements', 'megaphone'),
    )),
    ('Insights', (('analytics', 'Analytics', 'chart'),)),
    ('Administration', (
        ('roles', 'Roles & permissions', 'key'),
        ('audit', 'Audit log', 'clock'),
        ('settings', 'Settings', 'settings'),
        ('help', 'Help & support', 'help'),
    )),
)


def admin_dashboard_page(request, page='overview'):
    page_details = ADMIN_PAGES.get(page)
    if page_details is None:
        raise Http404('Admin dashboard page not found.')

    nav_groups = []
    for group_name, items in ADMIN_NAV_GROUPS:
        nav_groups.append({
            'label': group_name,
            'items': [{
                'slug': slug,
                'label': label,
                'icon': icon,
                'url': (
                    reverse('admin_dashboard_home')
                    if slug == 'overview'
                    else reverse('admin_dashboard_section', kwargs={'page': slug})
                ),
            } for slug, label, icon in items],
        })

    return render(request, 'admin_dashboard/index.html', {
        'admin_page': page,
        'admin_title': page_details[0],
        'admin_description': page_details[1],
        'admin_nav_groups': nav_groups,
        'admin_home_url': reverse('admin_dashboard_home'),
        'admin_date': timezone.localdate(),
    })

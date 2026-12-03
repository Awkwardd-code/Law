from django.contrib.auth.decorators import login_required
from django.shortcuts import render
from django.utils import timezone


PAGE_DETAILS = {
    'overview': ('Overview', 'Your legal knowledge workspace at a glance.'),
    'profile': ('My Profile', 'Shape the professional profile the community sees.'),
    'articles': ('My Articles', 'Manage your legal publications, drafts, and submissions.'),
    'editor': ('Write an Article', 'Develop a thoughtful, well-sourced contribution.'),
    'drafts': ('My Drafts', 'Continue working on articles saved for later.'),
    'submissions': ('Submission Status', 'Follow the editorial journey of your work.'),
    'bookmarks': ('Bookmarks', 'Return to the articles you have saved.'),
    'reading-history': ('Reading History', 'Pick up where your legal reading left off.'),
    'following': ('Following', 'Manage the authors and topics in your reading circle.'),
    'community': ('Community Activity', 'Keep up with conversations and connections.'),
    'notifications': ('Notifications', 'Updates from your articles, community, and network.'),
    'settings': ('Account Settings', 'Manage your profile, privacy, and notification preferences.'),
    'help': ('Help & Support', 'Find guidance for publishing and participating on Law Anweshon.'),
}


@login_required
def dashboard_page(request, page='overview', article_id=None):
    title, description = PAGE_DETAILS[page]
    return render(request, 'dashboard/workspace.html', {
        'dashboard_page': page,
        'dashboard_title': title,
        'dashboard_description': description,
        'dashboard_date': timezone.localdate(),
        'article_id': article_id,
    })

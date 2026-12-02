from django.shortcuts import render


def legal_resource_list(request):
    """TODO: Render list of legal resources."""
    return render(request, 'legal_resources/list.html')


def legal_resource_detail(request, slug):
    return render(request, 'legal_resources/detail.html', {
        'slug': slug,
        'share_url': request.build_absolute_uri(request.path),
    })

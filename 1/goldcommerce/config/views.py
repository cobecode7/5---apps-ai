from django.conf import settings
from django.http import HttpResponseRedirect
from django.utils.http import url_has_allowed_host_and_scheme
from django.utils.translation import activate
from django.views.decorators.cache import never_cache


@never_cache
def set_language(request):
    """
    Set the language for the current session
    """
    # Get the language code from the request
    lang_code = request.GET.get('language', None)
    
    # Validate the language code
    if lang_code and lang_code in [code for code, name in settings.LANGUAGES]:
        # Activate the selected language
        activate(lang_code)
        
        # Set the session language
        request.session[settings.LANGUAGE_SESSION_KEY] = lang_code
    
    # Redirect back to the previous page or to the home page
    next_url = request.GET.get('next', '/')
    
    # Security check to prevent open redirect vulnerabilities
    if not url_has_allowed_host_and_scheme(next_url, allowed_hosts={request.get_host()}):
        next_url = '/'
    
    return HttpResponseRedirect(next_url)


def get_current_language(request):
    """
    Return the current language as JSON
    """
    import json
    from django.http import HttpResponse

    current_lang = request.LANGUAGE_CODE
    # Get the actual language name using gettext
    lang_name = ""
    for code, name in settings.LANGUAGES:
        if code == current_lang:
            lang_name = str(name)  # Convert lazy translation to string
            break

    response_data = {
        'current_language': current_lang,
        'language_name': lang_name or current_lang,
        'is_rtl': current_lang in settings.LANGUAGES_BIDI
    }

    return HttpResponse(
        json.dumps(response_data, ensure_ascii=False),
        content_type='application/json'
    )
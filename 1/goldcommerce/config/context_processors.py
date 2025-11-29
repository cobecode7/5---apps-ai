from django.utils.translation import get_language_info
from django.conf import settings


def language_info(request):
    """
    Add language information to template context
    """
    current_language = request.LANGUAGE_CODE
    try:
        language_info = get_language_info(current_language)
    except KeyError:
        language_info = {
            'name': current_language,
            'name_local': current_language,
            'bidi': False  # Right-to-left or left-to-right
        }
    
    # Determine if the current language is RTL (right-to-left) for Arabic
    is_rtl = current_language in settings.LANGUAGES_BIDI
    
    return {
        'LANGUAGE_CODE': current_language,
        'LANG_INFO': language_info,
        'IS_RTL': is_rtl,
    }
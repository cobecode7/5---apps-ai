from django.core.management.base import BaseCommand
from django.core.management import call_command


class Command(BaseCommand):
    help = 'Extract translatable strings to .po files for Arabic and English'

    def handle(self, *args, **options):
        # Collect translatable strings from all apps
        self.stdout.write('Extracting translations for Arabic...')
        call_command('makemessages', locale=['ar'], domain='django')
        
        self.stdout.write('Extracting translations for English...')
        call_command('makemessages', locale=['en'], domain='django')
        
        self.stdout.write(
            self.style.SUCCESS('Successfully extracted translations for Arabic and English')
        )
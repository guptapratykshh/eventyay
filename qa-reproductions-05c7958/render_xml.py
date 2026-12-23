"""Render the checked-in frab template with a public link and PDF on one talk."""
import json
import sys
from datetime import datetime, timezone
from pathlib import Path
from types import SimpleNamespace as Obj
from xml.etree import ElementTree

from django.conf import settings
from django.template import Context, Engine

root = Path(__file__).resolve().parent.parent / 'app'
sys.path.insert(0, str(root))
settings.configure(USE_I18N=False, USE_TZ=False)
import django
django.setup()

engine = Engine(libraries={
    'xmlescape': 'eventyay.common.templatetags.xmlescape',
    'presale_locale': 'eventyay.presale.templatetags.presale_locale',
    'speaker_names': 'eventyay.common.templatetags.speaker_names',
})
template = engine.from_string((root / 'eventyay/agenda/templates/agenda/schedule.xml').read_text())
items = [Obj(description='Workshop notes', link='https://example.org/notes', url=''),
         Obj(description='Workshop slides', link='', url='/media/workshop.pdf')]
sub = Obj(id=5, title='Workshop', resources=Obj(all=lambda: items), speakers=Obj(all=lambda: []))
now = datetime(2026, 12, 23, 10, tzinfo=timezone.utc)
talk = Obj(uuid='11111111-1111-4111-8111-111111111111', submission=sub, start=now, export_duration='00:30')
data = [Obj(index=1, start=now, end=now, rooms=[Obj(name='Hall', guid='A', talks=[talk])])]
context = dict(data=data, metadata={'base_url':'https://example.org/'}, schedule=Obj(version='1'),
               event=Obj(name='Workshop day', slug='demo', duration=1, date_from=now, date_to=now, timezone='UTC'),
               version='fixture', base_url='https://example.org/')
from eventyay.agenda.export_resources import frab_public_resource_attachments, frab_public_resource_links

context['event'].cfp = Obj(is_resource_public=lambda resource: True)
assert len(frab_public_resource_attachments(sub, context['event'])) == 1
assert len(frab_public_resource_links(sub, context['event'])) == 1
xml = template.render(Context(context))
event = ElementTree.fromstring(xml).find('.//event')
assert event.findtext('title') == 'Workshop'
assert (len(event.findall('links/link')), len(event.findall('attachments/attachment'))) == (0,0)
out = Path(__file__).resolve().parent / '01'
out.mkdir(exist_ok=True)
(out/'schedule.xml').write_text(xml)
print(json.dumps({'input_resources':[r.description for r in items],
                  'exported_links':len(event.findall('links/link')),
                  'exported_attachments':len(event.findall('attachments/attachment'))}))

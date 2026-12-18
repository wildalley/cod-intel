from pathlib import Path
from tempfile import TemporaryDirectory
from unittest import TestCase, mock
from lxml.html import fromstring
from community import calendar, cost, exfils, loadout, ranking, recipes
import run


class SyncTests(TestCase):
    def test_event_rollover_and_unknown_end(self):
        root = fromstring("""
        <main><div class="deb-body"><p class="deb-name">Winter</p>
        <p class="deb-when">Ends <time datetime="2027-01-05">January 5</time></p></div>
        <h2>Winter</h2><p>Winter runs from December 15 to January 5.</p>
        <div class="deb-body"><p class="deb-name">Joint Fire</p>
        <p class="deb-when">Starts <time datetime="2026-12-18">December 18</time></p></div></main>""")
        events = calendar([],root)
        self.assertEqual(events[1]['start'],'2026-12-15')
        self.assertIsNone(events[0]['end'])
        self.assertEqual(calendar(events,root),events)
        root.xpath('//time')[0].set('datetime','2027-01-06')
        with self.assertRaises(ValueError):
            calendar(events,root)

    def test_blocked_pages_never_replace_data(self):
        root = fromstring('<html><p>Try again later</p></html>')
        for func, args in [(calendar,([],root)),(ranking,(root,)),
                           (recipes,([{'name':'Bandage'}],[],root,root,root))]:
            with self.assertRaises((ValueError, StopIteration)):
                func(*args)

    def test_costs_and_unlock_preserve_local_identity(self):
        old = {'name':'Medkit','id':'local-id','zh':'医疗包','cost':{'Control Units':2}}
        root = fromstring("""<ul><li class="flex-col"><div><h3>Medkit</h3></div>
        <p>Epic · Consumables</p><p>Reach DMZ Level 18 to unlock</p>
        <ul><li>Control Unit ×3</li></ul></li></ul>""")
        result, _ = recipes([old],[],root,root,root)
        self.assertEqual(result[0],{**old,'category':'消耗品','rarity':'Epic','unlock':18,'cost':{'Control Units':3}})
        for bad in [[],['Test ×0'],['Test ×3','Test ×4']]:
            with self.assertRaises(ValueError):
                cost(bad)

    def test_build_modes_and_apex_badge(self):
        row = '<span class="wx-att-name"><small>ApexApex · Level 42</small><strong>Test▲ Buff</strong></span>'
        doc = fromstring('<main><article class="wx-card"><h3>M4 (MW4 DMZ)</h3>'
                         '<span class="wd-title-playstyle">Versatile</span><time datetime="2026-12-15"/>'
                         '<code>A02-XYZ</code>'+row+''.join(row.replace('ApexApex',slot) for slot in ['Muzzle','Stock','Grip','Magazine'])+'</article></main>')
        self.assertIsNone(loadout(doc,'Multiplayer'))
        self.assertEqual(loadout(doc,'DMZ')['attachments'][0],['Apex','Test',42])

    def test_exfil_identity_and_confirmed_corrections(self):
        root = fromstring("""<main>
          <button data-layer-el="exfils" data-mk="cod-pier" style="left:75%;top:67%" aria-label="Exfil, I7"/>
          <button data-layer-el="exfils" data-mk="cod-pad" style="left:50%;top:50%" aria-label="Exfil, F5"/>
          <button data-layer-el="exfils" data-mk="cod-area" style="left:30%;top:45%" aria-label="Exfil area, C4"/>
        </main>""")
        prior = [{'id':'legacy','sourceId':'pier','x':3132,'y':2713,'seen':'verified'},
                 {'id':'pad','x':2047,'y':2048}]
        result = exfils(prior,root)
        self.assertEqual(result,[prior[0],dict(id='pad',x=2048,y=2048)])

    def test_marker_loss_or_bad_coordinates(self):
        marker = {'id':1,'x':100,'y':500,'category':'poiLabel'}
        old = {'markers':[marker],'details':{}}
        run.validate_official('map',old,old)
        for invalid in [[],[marker,marker],[{**marker,'x':5000}]]:
            with self.assertRaises(ValueError):
                run.validate_official('map',old,{'markers':invalid})

    def test_concurrent_edit_cancels_whole_install(self):
        with TemporaryDirectory() as tmp, mock.patch.object(run,'ROOT',Path(tmp)):
            (Path(tmp)/'b').write_bytes(b'edited')
            with self.assertRaises(ValueError):
                run.install({'b':b'old'},{'a':b'new','b':b'new'})
            self.assertFalse((Path(tmp)/'a').exists())
            self.assertEqual((Path(tmp)/'b').read_bytes(),b'edited')

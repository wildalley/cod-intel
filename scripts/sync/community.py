"""Public HTML only. Never evaluate page scripts or follow links supplied by a page."""
from concurrent.futures import ThreadPoolExecutor
from datetime import date, datetime
import json
import re
import subprocess
from lxml import html

EVENTS = 'https://codcentral.net/blog/mw4-dmz-events/'
PRINTER = 'https://dmzmap.com/3d-printer'
BOXES = 'https://dmzmap.com/guides/supply-boxes'
FIELD = 'https://www.dmztracker.gg/guides/3d-printer-crafting-guide/'
META = 'https://codmunity.gg/mw4'
ALIASES = {'oris-86': 'oris-8-6', 'wz55-striga': 'wz-55-striga'}


def require(condition, message):
    if not condition:
        raise ValueError(message)


def page(url):
    raw = subprocess.check_output([
        'curl', '-fsSL', '--proto', '=https', '--max-time', '22', '--retry', '1',
        '--max-filesize', '8000000', url
    ], timeout=52)
    return html.fromstring(raw, parser=html.HTMLParser(encoding='utf-8', no_network=True))


def text(node):
    return ' '.join(node.text_content().split())


def calendar(previous, root):
    # End dates are ISO in the cards. Only use matching prose for the start.
    rows = {(e['name'], e['start']): e for e in previous}
    seen = set()
    for node in root.xpath('//div[@class="deb-body"][p/time]'):
        label = text(node.find('p[@class="deb-when"]'))
        if not label.startswith(('Ends ', 'Starts ')):
            continue
        name = text(node.find('p[@class="deb-name"]'))
        require(0 < len(name) < 100, 'Invalid event title')
        day = date.fromisoformat(node.find('.//time').get('datetime'))
        if label.startswith('Starts '):
            start, end = day, None
        else:
            end = day
            heading = root.xpath('//*[self::h2 or self::h3][normalize-space(.)=$title]/following-sibling::p[1]', title=name)
            match = heading and re.search(r'\b(?:runs|running|ran) from (\w+ \d{1,2}) to (\w+ \d{1,2})\b', text(heading[0]))
            if match:
                require(match[2] == end.strftime('%B %d').replace(' 0', ' '), f'Conflicting dates: {name}')
                start = datetime.strptime(f'{match[1]} {end.year}', '%B %d %Y').date()
                if start > end:
                    start = start.replace(year=end.year - 1)
            else:
                candidates = [date.fromisoformat(e['start']) for e in previous if e['name'] == name
                              and e['end'] in (None, end.isoformat())]
                if len(candidates) != 1:
                    print(f'No reliable start for {name}, needs review')
                    continue
                start = candidates[0]
            require(0 <= (end-start).days <= 120, 'Unlikely event range')
        key = (name, start.isoformat())
        require(key not in seen, 'Duplicate event')
        seen.add(key)
        if end or key not in rows:
            rows[key] = dict(name=name, start=key[1], end=end.isoformat() if end else None)
    require(seen, 'No dated event cards found')
    # Keep completed events. Drop stale announcements whose end was never supplied.
    return sorted((e for k,e in rows.items() if e['end'] or k in seen), key=lambda e:(e['start'], e['name']), reverse=True)


UNLOCK = {'Available from the start':'start', 'Find this recipe in game to unlock':'field',
          'Complete DMZ Orders to unlock':'orders', 'Complete Operation Critical Extraction Story Mission to unlock':'critical',
          'Needs the Uncommon Ingredient Printing upgrade':'uncommon', 'Needs the Epic Ingredient Printing upgrade':'epic'}
CATEGORIES = {'Consumables':'消耗品','Plate Carriers':'插板背心','Backpacks':'背包','Tacticals':'战术装备',
              'Lethals':'杀伤装备','Field Upgrades':'战场升级','Fire Support':'火力支援','Gear':'头部装备',
              'Ingredients':'材料','Keys':'钥匙卡'}
MATERIALS = {'Control Unit':'Control Units', 'Comms Modules':'Comms Module', 'Printed Circuit Boards':'Printed Circuit Board'}


def cost(items, first=False):
    result = {}
    for item in items:
        if first:
            count, name = item.split(' ', 1)
        else:
            name, count = item.rsplit(' ', 1)
        name = MATERIALS.get(name, name)
        n = int(count.lstrip('×'))
        require(0 < n <= 10000 and name not in result, 'Duplicate or invalid cost')
        result[name] = n
    require(result, 'Empty cost')
    return result


def recipes(fob, field, catalog, boxes, tracker):
    known = {r['name']:r for r in fob+field}
    output = {}
    def record(name, values, is_field):
        require(name not in output, f'Duplicate recipe {name}')
        old = known.get(name)
        if old:
            require((old in field) == is_field, f'Station changed for {name}')
        else:
            slug = re.sub('[^a-z0-9]+','-',name.lower()).strip('-')
            require(slug and len(name)<100, 'Invalid recipe name')
            old = dict(id=('x01-' if is_field else '')+slug, name=name, zh=name)
            if is_field:
                old['desc'] = ''
            (field if is_field else fob).append(old)
            print(f'New recipe needs a Chinese name: {name}')
        output[name] = {**old, **values}

    for h in catalog.xpath('//li[contains(@class,"flex-col")]/div/h3'):
        name = text(h)
        props = [text(p) for p in h.xpath('../../p')]
        require(len(props) in (1,2), f'Unknown recipe layout: {name}')
        rarity, group, *_ = props[0].split(' · ')
        values = dict(category=CATEGORIES[group], cost=cost(text(li) for li in h.xpath('../../ul/li')))
        if len(props) == 2:
            level = re.fullmatch(r'Reach DMZ Level (\d+) to unlock', props[1])
            values.update(rarity=rarity, unlock=int(level[1]) if level else UNLOCK[props[1]])
        else:
            require(name in {r['name'] for r in field}, f'Check printer location for {name}')
        record(name, values, len(props)==1)

    for h in boxes.xpath('//h3[contains(.,"Box (")]'):
        name, rarity = text(h).rstrip(')').split(' (')
        if name not in known or name in output:
            continue
        items = [text(li).split(':')[0] for li in h.xpath('following-sibling::ul[1]/li')]
        require(len(items)==3, 'Incomplete supply box')
        record(name, dict(cost=cost(items, True), rarity=rarity), False)
    for row in tracker.xpath('//tr[td]'):
        cols = [text(td) for td in row.xpath('./td')]
        if cols[0] in {r['name'] for r in field} and cols[0] not in output:
            record(cols[0], dict(cost=cost(cols[1].split(', '), True)), True)

    missing = set(known)-output.keys()
    require(not missing, f'Missing recipes: {sorted(missing)}')
    for name, old in known.items():
        require(old['cost'].keys() <= output[name]['cost'].keys(), f'Missing ingredients: {name}')
    return [[output[r['name']] for r in group] for group in (fob,field)]


def weapon_id(url):
    match = re.fullmatch(r'/weapon/mw4/([a-z0-9-]+)(?:#[a-z-]+)?',url)
    require(match, 'Unexpected weapon link')
    return ALIASES.get(match[1], match[1])


def ranking(root):
    modified = next(o['dateModified'][:10] for tag in root.xpath('//script[@type="application/ld+json"]')
                    if (o:=json.loads(tag.text)).get('@type') == 'CollectionPage')
    date.fromisoformat(modified)
    picks, codes, tiers, seen = {}, {}, {}, set()
    for link in root.xpath('//a[@class="wl3-go"]'):
        key = weapon_id(link.get('href'))
        row = link.getparent().getparent()
        pick = re.search(r'([\d.]+%) Pick Rate', text(row))
        if pick:
            picks.setdefault(key,pick[1])
        code = row.xpath('.//code/text()')
        if code:
            codes.setdefault(key,code[0])
    for section in root.xpath('//section[contains(@class,"mr-tier")]'):
        tier = text(section.xpath('.//h2|.//h3')[0])[0]
        keys = dict.fromkeys(weapon_id(url) for url in section.xpath('.//a[contains(@href,"/weapon/mw4/")]/@href'))
        tiers[tier] = [k for k in keys if k not in seen]
        seen.update(keys)
    require(picks and {'S','A','B','C'} <= tiers.keys(), 'Incomplete tier list')
    return modified, tiers, picks, codes


def loadout(root, label, preferred=None):
    cards = [c for c in root.xpath('//article[contains(@class,"wx-card")]')
             if f'MW4 {label})' in ''.join(c.xpath('.//h3//text()'))]
    if not cards:
        return None
    card = next((c for c in cards if c.xpath('.//code/text()') == [preferred]), cards[0])
    updated = card.xpath('.//time/@datetime')[0][:10]
    date.fromisoformat(updated)
    style = card.xpath('.//span[@class="wd-title-playstyle"]/text()')[0]
    attachments = []
    for item in card.xpath('.//span[@class="wx-att-name"]'):
        slot = text(item.find('small')).split(' · ')
        level = re.search(r'Level (\d+)', slot[-1])
        attachments.append([slot[0].replace('ApexApex','Apex'),re.sub(r'[▲▼].*$', '', text(item.find('strong'))).strip(),int(level[1]) if level else None])
    code = card.xpath('.//code/text()')[0]
    require(len(set(a[0] for a in attachments)) == len(attachments) and all(a[0] and a[1] for a in attachments),
            'Empty or duplicate attachment slots')
    require(5 <= len(attachments) <= 6 and re.fullmatch('[A-Za-z0-9-]{5,64}',code), 'Incomplete weapon build')
    return dict(style=style,updated=updated,attachments=attachments,code=code)


def builds(old, fetch=page):
    modified, tiers, picks, codes = ranking(fetch(META))
    require(modified >= old['rankingUpdated'], 'Stale ranking')
    ids = set(sum(tiers.values(), []))
    weapons = old['weapons'].copy()
    require(len(ids & weapons.keys()) >= len(weapons)*0.8, 'Ranking coverage dropped')
    aliases = {v:k for k,v in ALIASES.items()}
    def get_weapon(key):
        require(re.fullmatch('[a-z0-9-]+',key), 'Invalid weapon slug')
        return key,fetch('https://codmunity.gg/weapon/mw4/'+aliases.get(key,key))
    with ThreadPoolExecutor(max_workers=3) as pool:
        docs = list(pool.map(get_weapon,sorted(ids | weapons.keys())))
    for key,doc in docs:
        item = {'pick':picks.get(key)}
        for mode, label in [('mp','Multiplayer'),('dmz','DMZ')]:
            card = loadout(doc, label, codes.get(key) if mode=='mp' else None)
            prior = weapons.get(key,{}).get(mode)
            require(card or not prior, f'Missing build: {key}/{mode}')
            if card:
                item[mode] = prior if prior and prior['updated'] > card['updated'] else card
        if len(item)>1:
            weapons[key] = item
    return {**old,'rankingUpdated':modified,'tiers':{k:[i for i in v if weapons.get(i,{}).get('mp')] for k,v in tiers.items()},'weapons':weapons}


EXFILS = 'https://dmzcodex.com/map/'


def exfil_pins(root):
    pins = {}
    for node in root.xpath('//*[@data-layer-el="exfils"]'):
        key = node.get('data-mk','').removeprefix('cod-')
        require(key not in pins and re.fullmatch('[a-z0-9-]+',key),'Unknown or duplicate exfil id')
        label = node.get('aria-label','').lower()
        require('exfil' in label, 'Missing exfil type')
        pos = dict(re.findall(r'(left|top):\s*([\d.]+)%', node.get('style','')))
        x,y = (round(float(pos[k])*4096/100) for k in ('left','top'))
        require(0<x<4096 and 0<y<4096,'Exfil position out of range')
        pins[key] = dict(x=x,y=y,approx='area' in label,final='final' in label)
    require(pins,'Missing exfil layer')
    return pins


def exfils(previous, root):
    pins = exfil_pins(root)
    result = []
    for entry in previous:
        key = entry.get('sourceId',entry['id'])
        pin = pins.pop(key)
        # Player-confirmed corrections take precedence over guide coordinates.
        if entry.get('seen'):
            result.append(entry)
            continue
        require(entry.get('approx',False)==pin['approx'] and entry.get('final',False)==pin['final'],
                f'Exfil type changed: {key}')
        require((entry['x']-pin['x'])**2+(entry['y']-pin['y'])**2 <= 80**2,
                f'Exfil moved too far: {key}')
        result.append({**entry,'x':pin['x'],'y':pin['y']})
    for key,pin in sorted(pins.items()):
        # Extra survey areas often overlap known pads. Only add distinct exact pins.
        if pin['approx'] or any((e['x']-pin['x'])**2+(e['y']-pin['y'])**2 < 75**2 for e in result):
            continue
        result.append(dict(id=key, **pin))
    return result

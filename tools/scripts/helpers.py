import os
import re
import xml.etree.ElementTree as ET


def get_app_version() -> str:
    """App-Version aus tools/VERSION."""
    vpath = os.path.join(os.path.dirname(__file__), '..', 'VERSION')
    if os.path.isfile(vpath):
        with open(vpath) as f:
            return f.read().strip()
    return '0.0.0'

# ── Mappings ──────────────────────────────────────────────────────────────────

SPELL_GROUP_MAP = {
    'Beherrschen': 'Beherrschen',
    'Bewegen': 'Bewegen',
    'Dweomer': 'Dweomer',
    'Erkennen': 'Erkennen',
    'Erschaffen': 'Erschaffen',
    'Formen': 'Formen',
    'Verändern': 'Verändern',
    'Wundertat': 'Wundertaten',
    'Zauberlied': 'Zauberlieder',
    'Zerstören': 'Zerstören',
}

SPELL_GROUP_KEYS = set(SPELL_GROUP_MAP.keys())

GROUP_NAME_MAP = {
    # 'Halbwelt': 'Halbw.',
}

def normalize_group_name(name: str) -> str:
    return GROUP_NAME_MAP.get(name, name)

RACE_PROPERTY_KEYS = {'St', 'Gs', 'Gw', 'Ko', 'In', 'Zt', 'pA', 'Wk', 'Au'}

# ── DOM Helpers ───────────────────────────────────────────────────────────────

def get_child(el: ET.Element, tag: str) -> ET.Element:
    """Returns the first child element with the matching tag."""
    if el is None:
        return None
    return el.find(tag)

def attr(el: ET.Element, name: str, default: str = '') -> str:
    """Returns the value of the attribute for the element, or a default value."""
    if el is None:
        return default
    return el.attrib.get(name, default)

# ── Spell text normalization ──────────────────────────────────────────────────

# Abkürzungen der EVA-Daten in AP-Angaben ("2:Ws") → ausgeschriebene Einheit
AP_UNIT_ABBREVIATIONS = {
    'Ws': 'Wesen',
    'WS': 'Wesen',
    'Gr': 'Grad',
    'SchP': 'Schadenspunkt',
    'Br': 'Breite',
    'Eff': 'Effekt',
}

_SUPERSCRIPTS = {'2': '²', '3': '³'}
# "m 2", "m2", "km 2" → "m²"; nicht bei Zahlen wie "m 20" oder "m 2,5"
_UNIT_POWER_RE = re.compile(r'\b(c?m|km)\s?([23])(?![\d,.²³])')
# EVA-Schreibweise "<AP>:<Einheit>", z. B. "2:Ws", "2-3:Gr", "1:4 Gr"
_AP_PER_UNIT_RE = re.compile(r'^\s*(\d+(?:\s*-\s*\d+)?)\s*:\s*(.+?)\s*$')


def fix_unit_superscripts(text: str) -> str:
    """Restore superscripts lost in PDF extraction: "10 m 2" → "10 m²", "1 m 3" → "1 m³"."""
    if not text:
        return text
    return _UNIT_POWER_RE.sub(lambda m: m.group(1) + _SUPERSCRIPTS[m.group(2)], text)


def normalize_ap_cost(text: str) -> str:
    """Normalize AP costs to "<AP> je <Einheit>": "2:Ws" → "2 je Wesen", "1 je m 2" → "1 je m²"."""
    if not text:
        return text
    text = fix_unit_superscripts(text.strip())
    m = _AP_PER_UNIT_RE.match(text)
    if m:
        amount = re.sub(r'\s*-\s*', '-', m.group(1))
        unit = ' '.join(AP_UNIT_ABBREVIATIONS.get(token, token) for token in m.group(2).split())
        text = f'{amount} je {unit}'
    return text

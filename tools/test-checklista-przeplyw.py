#!/usr/bin/env python3
"""Test przepływu zapisu na checklistę (PAK2-009) na atrapach: bramka, Attio, poczta. Tylko stdlib, bez sieci zewnętrznej.

Atrapa bramki odwzorowuje PROPONOWANY kontrakt (lead.v2 + lead_magnet + marketing_consent, POST /api/checklista).
To test kontraktu po stronie serwera; nie uruchamia przeglądarki ani kodu public/assets/js/checklista.js.
Użycie: python3 -I tools/test-checklista-przeplyw.py <sciezka-do-PDF>
"""
import hashlib, http.server, json, re, sys, threading, urllib.request, uuid

PDF = sys.argv[1]
PDF_SHA = hashlib.sha256(open(PDF, 'rb').read()).hexdigest()
SOURCE = 'lead-magnet:checklista-automatyzacji'
NOTICE = 'revagy-2026-12-lm-checklista-draft'
CLAUSE = 'revagy-marketing-test-v1'
EMAIL_RE = re.compile(r'^[^@\s]+@[^@\s]+\.[^@\s]+$')

crm = {}          # atrapa Attio: klucz = e-mail (upsert), wartość = rekord
mails = []        # atrapa poczty: wysłane wiadomości
delivery = {}     # atrapa webhooka dostawy: lead_id -> 'delivered'
seen = {}         # idempotencja: key -> (sha payloadu, lead_id)

def payload_hash(b):
    n = {k: v for k, v in sorted(b.items()) if k not in ('cf-turnstile-response', 't_ms', 'website')}
    return hashlib.sha256(json.dumps(n, sort_keys=True).encode()).hexdigest()

def submit(b, key):
    bad = []
    if len(str(b.get('name', '')).strip()) < 2 or len(b.get('name', '')) > 120: bad.append('name')
    if not EMAIL_RE.match(str(b.get('email', ''))) or len(b.get('email', '')) > 254: bad.append('email')
    if not str(b.get('company', '')).strip() or len(b.get('company', '')) > 160: bad.append('company')
    for f in ('name', 'email', 'company'):
        if re.search(r'[\r\n]', str(b.get(f, ''))) and f not in bad: bad.append(f)
    if not isinstance(b.get('marketing_consent'), bool): bad.append('marketing_consent')
    if b.get('lead_magnet') != 'checklista-automatyzacji': bad.append('lead_magnet')
    if bad: return 400, {'error': 'validation', 'fields': bad}
    if b.get('notice_version') != NOTICE: return 409, {'error': 'notice_outdated'}
    if b['marketing_consent'] and b.get('marketing_clause_version') != CLAUSE:
        return 409, {'error': 'clause_outdated'}
    h = payload_hash(b)
    if key in seen:
        if seen[key][0] != h: return 409, {'error': 'idempotency_conflict'}
        return 202, {'ok': True, 'lead_id': seen[key][1]}          # odtworzenie bez efektów ubocznych
    lead_id = 'ld_' + uuid.uuid4().hex
    seen[key] = (h, lead_id)
    email = b['email'].lower()
    rec = crm.setdefault(email, {'lead_ids': []})
    rec.update(name=b['name'], company=b['company'], source=SOURCE, lead_magnet=b['lead_magnet'],
               marketing_consent=b['marketing_consent'], notice_version=b['notice_version'],
               **{k: v for k, v in b.items() if k.startswith('utm_') or k in ('referrer', 'landing_path')})
    rec['lead_ids'].append(lead_id)
    # Dostarczenie PDF-u nie zależy od zgody marketingowej; jedna wiadomość na adres i lead magnet.
    if not any(m['to'] == email and m['kind'] == 'pdf' for m in mails):
        mails.append({'to': email, 'kind': 'pdf', 'subject': 'Twoja checklista gotowości do automatyzacji',
                      'attachment_sha256': PDF_SHA, 'lead_id': lead_id})
    return 202, {'ok': True, 'lead_id': lead_id}

def consult(b):   # atrapa /api/kontakt: znaczenie konsultacji bez zmian
    email = b['email'].lower()
    crm.setdefault(email, {'lead_ids': []}).update(source='formularz-kontaktowy', topic=b['topic'])
    return 202, {'ok': True, 'lead_id': 'ld_' + uuid.uuid4().hex}

class H(http.server.BaseHTTPRequestHandler):
    def log_message(self, *a): pass
    def do_POST(self):
        body = json.loads(self.rfile.read(int(self.headers['Content-Length'])))
        if self.path == '/api/checklista': code, out = submit(body, self.headers.get('Idempotency-Key'))
        elif self.path == '/api/kontakt': code, out = consult(body)
        elif self.path == '/mail-webhook/delivered': delivery[body['lead_id']] = 'delivered'; code, out = 200, {}
        else: code, out = 404, {}
        data = json.dumps(out).encode()
        self.send_response(code); self.send_header('Content-Type', 'application/json'); self.send_header('Content-Length', str(len(data))); self.end_headers(); self.wfile.write(data)

srv = http.server.ThreadingHTTPServer(('127.0.0.1', 0), H)
threading.Thread(target=srv.serve_forever, daemon=True).start()
BASE = 'http://127.0.0.1:%d' % srv.server_port

def post(path, body, key=None):
    req = urllib.request.Request(BASE + path, json.dumps(body).encode(), {'Content-Type': 'application/json', 'Idempotency-Key': key or uuid.uuid4().hex})
    try:
        with urllib.request.urlopen(req) as r: return r.status, json.load(r)
    except urllib.error.HTTPError as e: return e.code, json.load(e)

def base(**o):
    b = {'schema_version': 'lead.v2', 'lead_magnet': 'checklista-automatyzacji', 'name': 'Test Atrapa', 'email': 'test-a@example.invalid',
         'company': 'Atrapa Sp. z o.o.', 'marketing_consent': False, 'notice_version': NOTICE, 'website': '', 'cf-turnstile-response': 'x', 't_ms': 5000,
         'utm_source': 'facebook', 'utm_medium': 'paid-social', 'utm_campaign': 'grudzien-plan-2027', 'utm_content': 'reklama-checklista-gotowosci',
         'referrer': '', 'landing_path': '/checklista-automatyzacji.html'}
    b.update(o); return b

results = []
def check(name, cond, detail=''):
    results.append((name, bool(cond))); print(('PASS ' if cond else 'FAIL ') + name + (' | ' + detail if detail else ''))

# 1. walidacja
for label, patch, field in [('zły e-mail', {'email': 'nie-email'}, 'email'), ('za krótkie imię', {'name': 'A'}, 'name'),
                            ('pusta firma', {'company': '  '}, 'company'), ('CRLF w firmie', {'company': 'X\r\nBcc: a@b.c'}, 'company'),
                            ('brak jawnej zgody (nie bool)', {'marketing_consent': 'on'}, 'marketing_consent')]:
    c, o = post('/api/checklista', base(**patch)); check('walidacja: ' + label, c == 400 and field in o.get('fields', []), str(o))
check('walidacja: żadnych skutków ubocznych', not crm and not mails)
c, o = post('/api/checklista', base(notice_version='stara')); check('nieaktualna informacja o danych = 409', c == 409)

# 2. zgłoszenie bez zgody marketingowej: UTM, jeden rekord, jedno źródło, jeden mail z właściwym PDF
key = 'k-1'
c, o = post('/api/checklista', base(), key); lead = o.get('lead_id')
check('202 i lead_id', c == 202 and re.fullmatch(r'ld_[0-9a-f]{32}', lead or ''))
rec = crm['test-a@example.invalid']
check('UTM zachowane w rekordzie', rec['utm_source'] == 'facebook' and rec['utm_medium'] == 'paid-social' and rec['utm_campaign'] == 'grudzien-plan-2027' and rec['utm_content'] == 'reklama-checklista-gotowosci')
check('rozróżnialne źródło w CRM', rec['source'] == SOURCE and 'topic' not in rec, rec['source'])
check('jedna wiadomość z właściwym PDF (sha256)', len(mails) == 1 and mails[0]['attachment_sha256'] == PDF_SHA, PDF_SHA[:12])
# 3. obserwacje rozdzielone: lead przyjęty != dostawa potwierdzona
check('obserwacja A (wynik leada) bez obserwacji B (dostawa)', lead in [rec['lead_ids'][0]] and lead not in delivery)
post('/mail-webhook/delivered', {'lead_id': lead})
check('obserwacja B: potwierdzenie dostawy osobnym zdarzeniem', delivery.get(lead) == 'delivered')
# 4. ponowienie z tym samym kluczem
c2, o2 = post('/api/checklista', base(t_ms=9999, **{'cf-turnstile-response': 'inny-token'}), key)
check('ponowienie: ten sam lead_id', c2 == 202 and o2['lead_id'] == lead)
check('ponowienie: nadal 1 rekord i 1 mail', len(crm) == 1 and len(crm['test-a@example.invalid']['lead_ids']) == 1 and len(mails) == 1)
c3, _ = post('/api/checklista', base(company='Inna firma'), key); check('ten sam klucz, inna treść = 409', c3 == 409)
# 5. odmowa zgody marketingowej: brak sekwencji i brak drugiej wysyłki
check('odmowa zgody: false w CRM, PDF niezależny od zgody', rec['marketing_consent'] is False)
c4, o4 = post('/api/checklista', base(), 'k-2')   # ten sam adres, nowy klucz (np. ponowne kliknięcie po odświeżeniu)
check('nowy klucz, ten sam adres: nadal 1 rekord, brak drugiej wysyłki PDF', c4 == 202 and len(crm) == 1 and len(mails) == 1)
# 6. zgoda udzielona: PDF + sekwencja; osobny adres
c5, o5 = post('/api/checklista', base(email='test-b@example.invalid', marketing_consent=True, marketing_clause_version=CLAUSE), 'k-3')
check('zgoda tak: rekord true i 1 PDF', crm['test-b@example.invalid']['marketing_consent'] is True and len(mails) == 2)
# 7. konsultacja bez zmian znaczenia
c6, _ = post('/api/kontakt', {'schema_version': 'lead.v2', 'name': 'Test', 'email': 'test-c@example.invalid', 'company': 'F', 'topic': 'audyt'})
cr = crm['test-c@example.invalid']
check('konsultacja: źródło i temat bez zmian, bez PDF', c6 == 202 and cr['source'] == 'formularz-kontaktowy' and cr['topic'] == 'audyt' and len(mails) == 2)

srv.shutdown()
bad = [n for n, ok in results if not ok]
print('\nWYNIK: %d/%d PASS' % (len(results) - len(bad), len(results)))
sys.exit(1 if bad else 0)

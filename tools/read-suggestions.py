"""Print the suggestions people sent from the app, most urgent first. Reads only: the login cannot change anything.
Usage: python3 -I tools/read-suggestions.py [--all]   (--all also shows the ones marked done)"""
import json, os, sys, urllib.error, urllib.request

KEY = 'AIzaSyBrQ-9X_lQyilsU5VBuRWSEAsJWgSv8DmQ'  # public, the same one as in friends.js
EMAIL = 'claude-reader@two-plates-9559b.firebaseapp.com'
DOCS = 'https://firestore.googleapis.com/v1/projects/two-plates-9559b/databases/(default)/documents'


def call(url, body, token=None):
    head = {'Content-Type': 'application/json', **({'Authorization': f'Bearer {token}'} if token else {})}
    try:
        with urllib.request.urlopen(urllib.request.Request(url, json.dumps(body).encode(), head), timeout=30) as r:
            return json.load(r)
    except urllib.error.HTTPError as e:
        sys.exit(f'{e.code}: {e.read().decode(errors="replace")[:500]}')


password = os.environ.get('TWO_PLATES_READER_PASSWORD')
if not password:
    sys.exit('TWO_PLATES_READER_PASSWORD is not set in this environment')
token = call(f'https://identitytoolkit.googleapis.com/v1/accounts:signInWithPassword?key={KEY}',
             {'email': EMAIL, 'password': password, 'returnSecureToken': True})['idToken']
rows = call(f'{DOCS}:runQuery', {'structuredQuery': {'from': [{'collectionId': 'suggestions'}],
            'orderBy': [{'field': {'fieldPath': 'at'}, 'direction': 'DESCENDING'}], 'limit': 200}}, token)
found = [r['document']['fields'] for r in rows if 'document' in r]
get = lambda f, k, kind, default: f.get(k, {}).get(kind, default)
found = [f for f in found if '--all' in sys.argv or not get(f, 'done', 'booleanValue', False)]
found.sort(key=lambda f: -int(get(f, 'u', 'integerValue', 0)))
print(f'{len(found)} suggestions')
for f in found:
    u = int(get(f, 'u', 'integerValue', 0))
    done = ', done' if get(f, 'done', 'booleanValue', False) else ''
    print(f"\n[{f'{u}/5' if u else 'not rated'}{done}] {get(f, 'n', 'stringValue', '') or 'No name'}, {get(f, 'at', 'timestampValue', '')[:10]}\n{json.dumps(get(f, 't', 'stringValue', ''), ensure_ascii=False)}")

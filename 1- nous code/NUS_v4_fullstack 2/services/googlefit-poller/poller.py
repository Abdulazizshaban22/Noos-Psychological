import os, time, requests, psycopg2, datetime, json

DB = os.getenv('DATABASE_URL')
def conn(): return psycopg2.connect(DB)
TOKEN_REFRESH_URL = "https://oauth2.googleapis.com/token"

def refresh(rt, cid, sec):
    data = {"client_id": cid, "client_secret": sec, "refresh_token": rt, "grant_type":"refresh_token"}
    r = requests.post(TOKEN_REFRESH_URL, data=data, timeout=20); r.raise_for_status(); return r.json()

poll = int(os.getenv("GOOGLEFIT_POLL_INTERVAL_SEC","900"))
while True:
    try:
        with conn() as c:
            with c.cursor() as cur:
                cur.execute("SELECT id,user_id,access_token,refresh_token,expires_at FROM oauth_tokens WHERE provider='google_fit'")
                for id_,uid,at,rt,exp in cur.fetchall():
                    headers = {"Authorization": f"Bearer {at}"}
                    # TODO: fetch datasets for steps/hr/sleep via Google Fit REST (scopes in env)
                    # placeholder: create heartbeat event
                    cur.execute("INSERT INTO events(user_id,type,meta) VALUES(%s,%s,%s)", (uid, 'FIT_POLL', json.dumps({"ts": datetime.datetime.utcnow().isoformat()+"Z"})))
            c.commit()
    except Exception as e:
        print("poller error:", e)
    time.sleep(poll)

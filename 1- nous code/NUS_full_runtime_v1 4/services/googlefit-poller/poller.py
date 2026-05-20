
import os, time, requests, psycopg2, datetime, json

DB = os.getenv('DATABASE_URL')
def get_conn():
    return psycopg2.connect(DB)

TOKEN_REFRESH_URL = "https://oauth2.googleapis.com/token"

def refresh_token(refresh_token, cid, csecret):
    data = {
        "client_id": cid, "client_secret": csecret,
        "refresh_token": refresh_token, "grant_type":"refresh_token"
    }
    r = requests.post(TOKEN_REFRESH_URL, data=data, timeout=20)
    r.raise_for_status()
    return r.json()

def ingest_metric(cur, user_id, date, src, steps=None, hr=None, hrv=None, sleep=None, sleepq=None):
    sql = "INSERT INTO wearable_metrics(user_id, source, metric_date, steps, heart_rate_avg, hrv_ms, sleep_minutes, sleep_quality) VALUES (%s,%s,%s,%s,%s,%s,%s,%s)"
    cur.execute(sql, (user_id, src, date, steps, hr, hrv, sleep, sleepq))

def run():
    poll = int(os.getenv("GOOGLEFIT_POLL_INTERVAL_SEC","900"))
    while True:
        try:
            with get_conn() as conn:
                with conn.cursor() as cur:
                    cur.execute("SELECT id,user_id,access_token,refresh_token,expires_at FROM oauth_tokens WHERE provider='google_fit'")
                    rows = cur.fetchall()
                    for id_, uid, at, rt, exp in rows:
                        if not at and not rt: 
                            continue
                        if exp:
                            try:
                                exp_utc = exp if isinstance(exp, datetime.datetime) else datetime.datetime.fromisoformat(exp.replace('Z','+00:00'))
                                if (exp_utc - datetime.datetime.utcnow()).total_seconds() < 300:
                                    j = refresh_token(rt, os.getenv('GOOGLE_CLIENT_ID'), os.getenv('GOOGLE_CLIENT_SECRET'))
                                    at = j.get('access_token', at)
                                    new_exp = datetime.datetime.utcnow() + datetime.timedelta(seconds=j.get('expires_in', 3600))
                                    cur.execute("UPDATE oauth_tokens SET access_token=%s, expires_at=%s WHERE id=%s", (at, new_exp, id_))
                                    conn.commit()
                            except Exception as e:
                                print("refresh err", e)

                        headers = {"Authorization": f"Bearer {at}"}
                        now = datetime.datetime.utcnow()
                        start = (now - datetime.timedelta(hours=24)).isoformat("T")+"Z"
                        end = now.isoformat("T")+"Z"
                        # example sessions
                        try:
                            url = "https://www.googleapis.com/fitness/v1/users/me/sessions"
                            sess = requests.get(url, params={"startTime":start, "endTime":end}, headers=headers, timeout=20).json()
                            # TODO: fetch heart rate / sleep datasets via dataSources
                        except Exception as e:
                            print("fetch err", e)
        except Exception as e:
            print("poller error", e)
        time.sleep(poll)

if __name__=="__main__":
    run()

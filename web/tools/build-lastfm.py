"""Rebuilds the notebook pipeline (docs/kapsel-demo-lastfm-1k.ipynb) on the full Last.fm-1K and exports
the browser data in web/data/. Functions marked "notebook" are copied from the notebook's cells.

Run: .venv/bin/python web/tools/build-lastfm.py [--archive .cache/lastfm/lastfm-dataset-1K.tar.gz]
Needs numpy, pandas (in the project .venv). Reads the archive as a stream, so the 2.4 GB TSV is never extracted.
"""

import argparse
import csv
import json
import pathlib
import tarfile
import time
from types import SimpleNamespace

import numpy as np
import pandas as pd

ROOT = pathlib.Path(__file__).resolve().parents[2]
TSV_NAME = "userid-timestamp-artid-artname-traid-traname.tsv"
PROFILE_NAME = "userid-profile.tsv"
CLASSES = ["negative", "low", "mid", "high"]
FEATS = ["pop", "bla", "affinity", "release"]
DAY = 86400.0
CFG = SimpleNamespace(
    lt_days=182, st_days=30, win_days=7, min_ev=3, max_ev=200, min_age_days=1 / 24, bla_unknown=-5.0,
    level_encoding="onehot", emb_dim=16, hidden=64, epochs=100, batch=1024, lr=1e-3, patience=5,
    class_weight="balanced", exposure="all", seed=42,
)


def log(*a):
    print(time.strftime("[%H:%M:%S]"), *a, flush=True)


def load_data(archive):
    """notebook load_data(), read in chunks from the tar stream. Category codes and item ids match the
    notebook: categories are the sorted uniques, items are factorized in first-appearance order."""
    chunks = []
    with tarfile.open(archive, "r:gz") as tf:
        member = next(m for m in tf if m.name.endswith(TSV_NAME))
        src = tf.extractfile(member)
        reader = pd.read_csv(src, sep="\t", header=None, usecols=[0, 1, 3, 5],
                             names=["user", "ts", "artist_mbid", "artist", "track_mbid", "track"],
                             dtype={"user": "category", "ts": str, "artist": "category", "track": "category"},
                             quoting=csv.QUOTE_NONE, on_bad_lines="skip", engine="c", chunksize=2_000_000)
        total = 0
        for D in reader:
            total += len(D)
            D = D.dropna(subset=["user", "ts", "artist", "track"])
            t = pd.to_datetime(D["ts"], format="%Y-%m-%dT%H:%M:%SZ", errors="coerce")
            ok = t.notna() & (t >= "2005-02-01") & (t <= "2009-05-06")
            D, t = D[ok], t[ok]
            chunks.append(dict(
                ts=((t - pd.Timestamp("1970-01-01")).dt.total_seconds()).to_numpy(np.int64),
                **{c: (D[c].cat.codes.to_numpy(np.int64), D[c].cat.categories.astype(str)) for c in ["user", "artist", "track"]},
            ))
            log(f"  baca {total:,} baris")
    cats, codes = {}, {}
    for c in ["user", "artist", "track"]:
        cats[c] = pd.Index(sorted(set().union(*[set(ch[c][1]) for ch in chunks])))
        codes[c] = np.concatenate([cats[c].get_indexer(ch[c][1])[ch[c][0]] for ch in chunks]).astype(np.int64)
    ts = np.concatenate([ch["ts"] for ch in chunks])
    log(f"baris valid: {len(ts):,} dari {total:,}")
    a, tr = codes["artist"], codes["track"]
    item, _ = pd.factorize(a * (int(tr.max()) + 1) + tr)
    t_min = int(ts.min())
    L = pd.DataFrame(dict(uid=codes["user"], item_id=item.astype(np.int64), timestamp=ts - t_min))
    L["played_ratio_pct"] = np.int32(100)
    L["track_length_seconds"] = np.int32(240)
    L["is_organic"] = np.int8(-1)
    A = pd.DataFrame(dict(item_id=item.astype(np.int64), artist_id=a)).drop_duplicates("item_id")
    first = pd.DataFrame(dict(item_id=item.astype(np.int64), tr=tr)).drop_duplicates("item_id")
    NAMES = dict(
        track=pd.Series(cats["track"][first.tr.to_numpy()], index=first.item_id.to_numpy()),
        artist=cats["artist"], user=cats["user"], t_min=t_min,
    )
    log(f"{L.uid.nunique():,} user | {L.item_id.nunique():,} lagu | {A.artist_id.nunique():,} artis")
    return L, A, NAMES


def load_profiles(archive):
    with tarfile.open(archive, "r:gz") as tf:
        member = next(m for m in tf if m.name.endswith(PROFILE_NAME))
        P = pd.read_csv(tf.extractfile(member), sep="\t", dtype=str)
    P.columns = ["user", "gender", "age", "country", "registered"]
    return P.set_index("user")


def preprocess(L, A, cfg):
    """notebook preprocess(); also returns L with day/completed so the export can reuse it."""
    L = L.copy()
    L["day"] = L["timestamp"].to_numpy(np.float64) / DAY
    ratio = np.minimum(L["played_ratio_pct"].to_numpy(), 100) / 100.0
    L["play_sec"] = ratio * L["track_length_seconds"].to_numpy()
    L["completed"] = (L["played_ratio_pct"] >= 80) & (L["play_sec"] >= 30)
    L["key"] = (L["uid"].to_numpy() << 24) | L["item_id"].to_numpy()
    L["play_sec"] = L["play_sec"].astype(np.float32)
    L = L.drop(columns=["timestamp", "played_ratio_pct", "track_length_seconds"])

    t_end = L["day"].max()
    T0 = t_end - cfg.st_days - cfg.win_days
    lt_start = max(T0 - cfg.lt_days, L["day"].min())

    first = L.groupby("key", sort=False).agg(first_day=("day", "min"))
    first_idx = L.groupby("key", sort=False)["day"].idxmin()
    disc = first[(first.first_day >= T0) & (first.first_day < T0 + cfg.st_days)].copy()
    disc["is_organic"] = L.loc[first_idx.loc[disc.index], "is_organic"].to_numpy()
    C = L[L["completed"] & L["key"].isin(disc.index)][["key", "day"]]
    C = C.join(disc["first_day"], on="key")
    C = C[C["day"] < C["first_day"] + cfg.win_days]
    disc["count"] = C.groupby("key").size().reindex(disc.index, fill_value=0)
    disc = disc.reset_index()
    kk = disc["key"].to_numpy(np.int64)
    disc["uid"] = kk >> 24
    disc["item_id"] = kk & ((1 << 24) - 1)

    n_ev = disc.groupby("uid").size()
    keep = n_ev[(n_ev >= cfg.min_ev) & (n_ev <= cfg.max_ev)].index
    disc = disc[disc.uid.isin(keep)].copy()

    disc["cls"] = 0
    pos = disc["count"] >= 2
    norm = disc.loc[pos, "count"] / disc.loc[pos].groupby("uid")["count"].transform("max")
    r = norm.groupby(disc.loc[pos, "uid"]).rank(method="min", pct=True)
    disc.loc[pos, "cls"] = np.where(r <= 1 / 3, 1, np.where(r <= 2 / 3, 2, 3))

    LT = L[L["completed"] & (L["day"] >= lt_start) & (L["day"] < T0)][["uid", "item_id", "key", "day", "play_sec"]]
    cnt = LT.groupby("key").size()
    LT = LT[LT["key"].isin(cnt[cnt >= 2].index)]
    LT = LT.merge(A, on="item_id", how="inner")
    prof = LT.groupby(["uid", "artist_id"]).agg(n=("day", "size"), first_day=("day", "min"),
                                                last_day=("day", "max"), sec=("play_sec", "sum")).reset_index()
    tot = prof.groupby("uid")["sec"].transform("sum")
    prof["affinity"] = prof["sec"] / tot
    t1 = np.maximum(T0 - prof["last_day"].to_numpy(), cfg.min_age_days)
    tn = np.maximum(T0 - prof["first_day"].to_numpy(), cfg.min_age_days)
    n = prof["n"].to_numpy()
    prof["bla"] = np.log(1 / np.sqrt(t1) + np.where(n > 1, 2 * (n - 1) / (np.sqrt(tn) + np.sqrt(t1)), 0))
    prof["t1"], prof["tn"] = t1, tn
    pop = prof.groupby("artist_id")["uid"].nunique().rename("pop")
    release = L.groupby("item_id")["day"].min().rename("release")

    disc = disc.merge(A, on="item_id", how="left")
    disc["artist_id"] = disc["artist_id"].fillna(-1).astype("int64")
    disc = disc.merge(prof[["uid", "artist_id", "bla", "affinity"]], on=["uid", "artist_id"], how="left")
    disc["known"] = disc["bla"].notna()
    disc["bla"] = disc["bla"].fillna(cfg.bla_unknown)
    disc["affinity"] = disc["affinity"].fillna(0.0)
    disc = disc.join(pop, on="artist_id").join(release, on="item_id")
    disc["pop"] = disc["pop"].fillna(0).astype(int)
    disc = disc.drop(columns=["key"]).reset_index(drop=True)
    W = dict(T0=float(T0), lt_start=float(lt_start), t_end=float(t_end))
    return disc, prof, LT, pop, release, L, W


def fit_cuts(df):
    """notebook fit_cuts()"""
    cuts = {}
    for f in FEATS:
        v = df[f].to_numpy(float)
        if f in ("bla", "affinity"):
            v = v[df["known"].to_numpy()]
            cuts[f] = np.quantile(v, [0.25, 0.5, 0.75]).tolist() if len(v) else [0, 0, 0]
        else:
            cuts[f] = np.quantile(v, [0.2, 0.4, 0.6, 0.8]).tolist()
    return cuts


def apply_levels(df, cuts):
    """notebook apply_levels()"""
    out = {}
    known = df["known"].to_numpy()
    for f in FEATS:
        v = df[f].to_numpy(float)
        c = np.array(cuts[f])
        lv = 1 + (v[:, None] > c[None, :]).sum(1)
        if f in ("bla", "affinity"):
            lv = np.where(known, 2 + (v[:, None] > c[None, :]).sum(1), 1)
        out["lvl_" + f] = lv.astype(int)
    return pd.DataFrame(out, index=df.index)


def encode(levels, cols):
    """notebook encode(), one-hot branch"""
    X = levels[["lvl_" + f for f in cols]].to_numpy()
    oh = np.zeros((len(X), 5 * len(cols)))
    for j in range(len(cols)):
        oh[np.arange(len(X)), 5 * j + X[:, j] - 1] = 1
    return oh


class MLP:
    """notebook MLP, learned user + artist embeddings only (the mlp-artist-emb variant)"""

    def __init__(self, n_fam, n_users, n_items, d=16, H=64, seed=0, l2=1e-5, cw=None):
        r = np.random.default_rng(seed)
        self.cw = np.ones(4) if cw is None else np.asarray(cw, float)
        self.d, self.l2 = d, l2
        n_in = n_fam + d * 2
        self.P = dict(W1=r.normal(0, np.sqrt(2 / n_in), (H, n_in)), b1=np.zeros(H),
                      W2=r.normal(0, np.sqrt(1 / H), (4, H)), b2=np.zeros(4))
        self.P["EU"] = r.normal(0, 0.1, (n_users, d))
        self.P["EI0"] = r.normal(0, 0.1, (n_items, d))
        self.m = {k: np.zeros_like(v) for k, v in self.P.items()}
        self.v = {k: np.zeros_like(v) for k, v in self.P.items()}
        self.t = 0

    def build_x(self, F, U, I):
        return np.hstack([F, self.P["EU"][U], self.P["EI0"][I]])

    def forward(self, F, U, I):
        X = self.build_x(F, U, I)
        Z1 = X @ self.P["W1"].T + self.P["b1"]
        H = np.maximum(Z1, 0)
        Z2 = H @ self.P["W2"].T + self.P["b2"]
        E = np.exp(Z2 - Z2.max(1, keepdims=True))
        return X, Z1, H, Z2, E / E.sum(1, keepdims=True)

    def predict(self, F, U, I, bs=65536):
        return np.vstack([self.forward(F[i:i + bs], U[i:i + bs], I[i:i + bs])[4] for i in range(0, len(F), bs)])

    def loss(self, F, U, I, y):
        P = self.predict(F, U, I)
        w = self.cw[y]
        return float(-np.sum(w * np.log(P[np.arange(len(y)), y] + 1e-12)) / w.sum())

    def step(self, F, U, I, y, lr):
        X, Z1, H, Z2, P = self.forward(F, U, I)
        n = len(y)
        w = self.cw[y]
        dZ2 = P.copy()
        dZ2[np.arange(n), y] -= 1
        dZ2 *= (w / w.sum())[:, None]
        g = dict(W2=dZ2.T @ H + self.l2 * self.P["W2"], b2=dZ2.sum(0))
        dZ1 = (dZ2 @ self.P["W2"]) * (Z1 > 0)
        g["W1"] = dZ1.T @ X + self.l2 * self.P["W1"]
        g["b1"] = dZ1.sum(0)
        dX = dZ1 @ self.P["W1"]
        nf, d = F.shape[1], self.d
        g["EU"] = np.zeros_like(self.P["EU"])
        np.add.at(g["EU"], U, dX[:, nf:nf + d])
        g["EI0"] = np.zeros_like(self.P["EI0"])
        np.add.at(g["EI0"], I, dX[:, nf + d:nf + 2 * d])
        self.t += 1
        for k in g:
            self.m[k] = 0.9 * self.m[k] + 0.1 * g[k]
            self.v[k] = 0.999 * self.v[k] + 0.001 * g[k] ** 2
            mh = self.m[k] / (1 - 0.9 ** self.t)
            vh = self.v[k] / (1 - 0.999 ** self.t)
            self.P[k] -= lr * mh / (np.sqrt(vh) + 1e-8)


def train_mlp(tr, va, n_users, n_items, cfg, seed):
    """notebook train_mlp()"""
    cnt = np.bincount(tr[3], minlength=4).astype(float)
    cw = cnt.sum() / (4 * np.maximum(cnt, 1))
    m = MLP(tr[0].shape[1], n_users, n_items, d=cfg.emb_dim, H=cfg.hidden, seed=seed, cw=cw)
    rng = np.random.default_rng(seed)
    best, bestP, wait = 1e9, None, 0
    for ep in range(cfg.epochs):
        perm = rng.permutation(len(tr[3]))
        for i in range(0, len(perm), cfg.batch):
            b = perm[i:i + cfg.batch]
            m.step(tr[0][b], tr[1][b], tr[2][b], tr[3][b], cfg.lr)
        vl = m.loss(*va)
        if vl < best - 1e-5:
            best, bestP, wait = vl, {k: v.copy() for k, v in m.P.items()}, 0
        else:
            wait += 1
            if wait >= cfg.patience:
                break
    m.P = bestP
    log(f"   selesai epoch {ep + 1}, val loss terbaik {best:.4f}")
    return m


def rnd(a, d=4):
    return np.round(np.asarray(a, float), d).tolist()


def js(path, call, obj):
    path.parent.mkdir(parents=True, exist_ok=True)
    path.write_text(f"{call}({json.dumps(obj, ensure_ascii=False, separators=(',', ':'))});\n", encoding="utf-8")


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--archive", default=str(ROOT / ".cache/lastfm/lastfm-dataset-1K.tar.gz"))
    ap.add_argument("--out", default=str(ROOT / "web/data"))
    ap.add_argument("--check", default=str(ROOT / "docs/kaggle/discovery_events.csv.gz"))
    args = ap.parse_args()
    out = pathlib.Path(args.out)

    L, A, NAMES = load_data(args.archive)
    ev, prof, LT, pop, release, L, W = preprocess(L, A, CFG)
    log("discovery events:", len(ev), ev.cls.value_counts().sort_index().to_dict())

    # notebook cell 54: split and levels, same rng order
    rng = np.random.default_rng(CFG.seed)
    idx = rng.permutation(len(ev))
    nt = int(0.2 * len(ev))
    te_i, rest = idx[:nt], idx[nt:]
    nv = int(0.2 * len(rest))
    va_i, tr_i = rest[:nv], rest[nv:]
    ev["split"] = "train"
    ev.loc[va_i, "split"] = "val"
    ev.loc[te_i, "split"] = "test"
    cuts = fit_cuts(ev.loc[tr_i])
    ev = pd.concat([ev, apply_levels(ev, cuts)], axis=1)
    users = np.sort(ev.uid.unique())
    U = np.searchsorted(users, ev.uid.to_numpy())
    y = ev.cls.to_numpy()
    arts = np.sort(ev.artist_id.unique())
    IA = np.searchsorted(arts, ev.artist_id.to_numpy())
    F = encode(ev, FEATS)
    pack = [(F[i], U[i], IA[i], y[i]) for i in (tr_i, va_i, te_i)]
    log("latih mlp-artist-emb, seed", CFG.seed)
    m = train_mlp(pack[0], pack[1], len(users), len(arts), CFG, CFG.seed)
    P = m.predict(F, U, IA)
    ev["S"] = P @ np.arange(4)

    if pathlib.Path(args.check).exists():
        ref = pd.read_csv(args.check, usecols=["uid", "item_id", "split", "S_mlp-artist-emb#0"])
        mrg = ev[ev.split == "test"].merge(ref[ref.split == "test"], on=["uid", "item_id"], suffixes=("", "_ref"))
        diff = np.abs(mrg["S"] - mrg["S_mlp-artist-emb#0"]).max() if len(mrg) else float("nan")
        log(f"cek vs notebook: {len(mrg):,}/{(ev.split == 'test').sum():,} event uji cocok, selisih S maks {diff:.2e}")

    # catalog = every track that is someone's discovery event; its artists have learned embeddings
    items = np.sort(ev.item_id.unique())
    a_of = A.set_index("item_id").artist_id
    item_art = a_of.reindex(items).to_numpy()
    art_pos = {a: i for i, a in enumerate(arts)}
    catalog = dict(
        t=[NAMES["track"].get(i, "?") for i in items],
        a=[art_pos[a] for a in item_art],
        r=rnd(release.reindex(items).to_numpy(), 2),
    )
    artists = dict(
        n=[NAMES["artist"][a] if a >= 0 else "?" for a in arts],
        pop=pop.reindex(arts).fillna(0).astype(int).tolist(),
        emb=rnd(m.P["EI0"], 5),
    )
    eu_mean = m.P["EU"].mean(0)
    item_pos = pd.Series(np.arange(len(items)), index=items)
    user_pos = {u: i for i, u in enumerate(users)}

    profiles = load_profiles(args.archive)
    Lpre = L[L.day < W["T0"]]
    heard = Lpre[Lpre.item_id.isin(items)].groupby("uid").item_id.unique()
    ltp = LT.groupby(["uid", "item_id"]).size().rename("plays").reset_index()
    ev_by_u = {u: g for u, g in ev.groupby("uid")}
    prof_by_u = {u: g for u, g in prof.groupby("uid")}
    ltp_by_u = {u: g.nlargest(30, "plays") for u, g in ltp.groupby("uid")}

    index_users = []
    for uid, name in enumerate(NAMES["user"]):
        pr = prof_by_u.get(uid, prof.iloc[:0]).sort_values("affinity", ascending=False)
        evu = ev_by_u.get(uid, ev.iloc[:0])
        meta = profiles.loc[name] if name in profiles.index else None
        index_users.append([name, *(["" if meta is None or pd.isna(meta[c]) else meta[c] for c in ["gender", "age", "country"]]),
                            len(pr), len(evu), int(uid in user_pos)])
        tops = ltp_by_u.get(uid)
        js(out / "u" / f"{name}.js", "KAPSEL.gotUser", dict(
            id=name,
            emb=rnd(m.P["EU"][user_pos[uid]] if uid in user_pos else eu_mean, 5),
            # profile rows: artist name, catalog artist index or -1, n, t1, tn, affinity
            profile=[[NAMES["artist"][a], art_pos.get(a, -1), int(n), round(float(t1), 4), round(float(tn), 4), round(float(f), 6)]
                     for a, n, t1, tn, f in pr[["artist_id", "n", "t1", "tn", "affinity"]].itertuples(index=False)],
            events=[[int(item_pos[i]), int(c), int(k), s[0], round(float(d), 3)]
                    for i, c, k, s, d in evu[["item_id", "count", "cls", "split", "first_day"]].itertuples(index=False)],
            heard=sorted(int(item_pos[i]) for i in heard.get(uid, [])),
            top=[] if tops is None else [[NAMES["track"].get(i, "?"), NAMES["artist"][a_of[i]], int(p)]
                                         for i, p in tops[["item_id", "plays"]].itertuples(index=False)],
        ))

    js(out / "db.js", "KAPSEL.gotDb", dict(
        source="Last.fm-1K (Celma, 2010), pipeline notebook kapsel-demo-lastfm-1k, model mlp-artist-emb seed 42",
        t0=round(W["T0"], 4), ltStart=round(W["lt_start"], 4), tEnd=round(W["t_end"], 4), epoch0=NAMES["t_min"],
        cfg=dict(lt=CFG.lt_days, st=CFG.st_days, win=CFG.win_days, minAge=CFG.min_age_days, blaUnknown=CFG.bla_unknown),
        cuts=cuts,
        model=dict(W1=rnd(m.P["W1"], 6), b1=rnd(m.P["b1"], 6), W2=rnd(m.P["W2"], 6), b2=rnd(m.P["b2"], 6), d=CFG.emb_dim),
        artists=artists, catalog=catalog,
        users=index_users,
        # (user, catalog index, S from numpy) so the browser engine can be checked against training
        check=[[NAMES["user"][u], int(item_pos[i]), round(float(s), 6)]
               for u, i, s in ev.sample(300, random_state=0)[["uid", "item_id", "S"]].itertuples(index=False)],
    ))
    log(f"selesai: {len(index_users)} user, {len(items):,} lagu katalog, {len(arts):,} artis -> {out}")


if __name__ == "__main__":
    main()

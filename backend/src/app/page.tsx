"use client";

import { useEffect, useState } from "react";
import type { Reel, Shop } from "@/lib/types";

type Tab = "home" | "studio" | "library" | "shops" | "pricing";

const TABS: { id: Tab; label: string; icon: string }[] = [
  { id: "home", label: "الرئيسية", icon: "🏠" },
  { id: "studio", label: "الاستوديو", icon: "🎙️" },
  { id: "library", label: "المكتبة", icon: "🎬" },
  { id: "shops", label: "محلاتي", icon: "🏪" },
  { id: "pricing", label: "الأسعار", icon: "💳" },
];

function pct(oldPrice: number, newPrice: number) {
  if (!oldPrice || oldPrice <= 0) return 0;
  return Math.max(0, Math.round(((oldPrice - newPrice) / oldPrice) * 100));
}

export default function Home() {
  const [tab, setTab] = useState<Tab>("home");
  const [reels, setReels] = useState<Reel[]>([]);
  const [shops, setShops] = useState<Shop[]>([]);
  const [filter, setFilter] = useState("");
  const [styleFilter, setStyleFilter] = useState("");
  const [viewer, setViewer] = useState<Reel | null>(null);
  const [favorites, setFavorites] = useState<string[]>([]);
  const [toast, setToast] = useState("");

  // Studio form
  const [shopName, setShopName] = useState("");
  const [product, setProduct] = useState("");
  const [oldPrice, setOldPrice] = useState("");
  const [newPrice, setNewPrice] = useState("");
  const [durationDays, setDurationDays] = useState("7");
  const [tone, setTone] = useState("حماسية");
  const [generating, setGenerating] = useState(false);
  const [source, setSource] = useState("");

  // Shop form
  const [shopForm, setShopForm] = useState({ name: "", category: "", city: "" });
  // Waitlist form
  const [wl, setWl] = useState({ name: "", phone: "", shopName: "" });

  useEffect(() => {
    fetch("/api/reels").then((r) => r.json()).then((d) => setReels(d.reels || [])).catch(() => {});
    fetch("/api/shops").then((r) => r.json()).then((d) => setShops(d.shops || [])).catch(() => {});
    try {
      setFavorites(JSON.parse(localStorage.getItem("shopreel-favs") || "[]"));
    } catch { /* ignore */ }
  }, []);

  function showToast(msg: string) {
    setToast(msg);
    setTimeout(() => setToast(""), 2500);
  }

  const discount = pct(Number(oldPrice) || 0, Number(newPrice) || 0);
  const checklist = [
    { ok: !!shopName, label: "اسم المحل" },
    { ok: !!product, label: "اسم المنتج / العرض" },
    { ok: !!oldPrice && !!newPrice && Number(newPrice) < Number(oldPrice), label: "السعر قبل وبعد (الجديد أقل)" },
    { ok: !!durationDays, label: "مدة العرض" },
  ];
  const ready = checklist.every((c) => c.ok);

  async function generate() {
    if (!ready) return;
    setGenerating(true);
    try {
      const res = await fetch("/api/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          shopName,
          product,
          oldPrice: Number(oldPrice),
          newPrice: Number(newPrice),
          durationDays: Number(durationDays),
          tone,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "فشل التوليد");
      setSource(data.source);
      setReels((prev) => [...data.reels, ...prev]);
      showToast(`اتولدت 5 ريلز ✅ (${data.source === "openai" ? "ذكاء اصطناعي" : "قوالب جاهزة"})`);
      setTab("library");
    } catch (e) {
      showToast(e instanceof Error ? e.message : "حصل خطأ، حاول تاني");
    } finally {
      setGenerating(false);
    }
  }

  function toggleFav(id: string) {
    const next = favorites.includes(id) ? favorites.filter((f) => f !== id) : [...favorites, id];
    setFavorites(next);
    localStorage.setItem("shopreel-favs", JSON.stringify(next));
  }

  async function copyText(text: string) {
    try {
      await navigator.clipboard.writeText(text);
      showToast("اتنسخ ✅");
    } catch {
      showToast("انسخ يدويًا من الشاشة");
    }
  }

  async function addShop() {
    if (!shopForm.name) return;
    const res = await fetch("/api/shops", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(shopForm),
    });
    const data = await res.json();
    if (res.ok) {
      setShops((p) => [data.shop, ...p]);
      setShopForm({ name: "", category: "", city: "" });
      showToast("المحل اتضاف ✅");
    }
  }

  async function joinWaitlist(plan: string) {
    if (!wl.name || !wl.phone || !wl.shopName) {
      showToast("كمّل الاسم ورقم الموبايل واسم المحل الأول");
      return;
    }
    const res = await fetch("/api/waitlist", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ...wl }),
    });
    if (res.ok) {
      showToast(`اتسجلت في قايمة الانتظار — باقة ${plan} ✅`);
      setWl({ name: "", phone: "", shopName: "" });
    }
  }

  const filtered = reels.filter((r) => {
    if (styleFilter && r.style !== styleFilter) return false;
    if (filter) {
      const q = filter.toLowerCase();
      if (!(r.product.toLowerCase().includes(q) || r.shopName.toLowerCase().includes(q))) return false;
    }
    return true;
  });

  return (
    <div className="phone">
      <header className="header">
        <h1>🎬 ShopReel AI</h1>
        <p>ريلز المحلات — فويس 15 ثانية يتحول لـ 5 ريلز فيرال</p>
      </header>

      <main className="main">
        {toast && <div className="card" style={{ background: "#065f46" }}>{toast}</div>}

        {tab === "home" && (
          <>
            <div className="card">
              <h2>أهلاً بيك 👋</h2>
              <p className="muted">سجّل عرضك في الاستوديو، والذكاء الاصطناعي يعملك 5 ريلز 9:16 بسكريبت وكابشن وحساب الخصم.</p>
              <p>📊 ريلز متولدة: <b>{reels.length}</b> &nbsp;|&nbsp; 🏪 محلات: <b>{shops.length}</b></p>
              <button className="btn" onClick={() => setTab("studio")}>ابدأ عرض جديد 🎙️</button>
            </div>
            {reels[0] && (
              <div className="card">
                <h3>أحدث ريلز</h3>
                <p><b>{reels[0].styleLabel}</b> — {reels[0].hook}</p>
                <p className="muted">{reels[0].shopName} • {reels[0].product} • خصم {reels[0].discountPct}%</p>
                <button className="btn secondary small" onClick={() => setTab("library")}>شوف المكتبة</button>
              </div>
            )}
            <div className="card">
              <h3>الـ 5 أساليب</h3>
              <p className="muted">صدمة السعر • قبل / بعد • سر المحل • التحدي • آخر فرصة — كل ريل بهوك + مشاهد + كابشن + هاشتاجات.</p>
            </div>
          </>
        )}

        {tab === "studio" && (
          <>
            <div className="card">
              <h2>🎙️ الاستوديو</h2>
              <p className="muted">اكتب العرض (أو سجّل فويس 15 ثانية — قريبًا)، وهنولد 5 ريلز.</p>
              <label>اسم المحل</label>
              <input value={shopName} onChange={(e) => setShopName(e.target.value)} placeholder="مثال: محل النور للأحذية" />
              <label>المنتج / العرض</label>
              <input value={product} onChange={(e) => setProduct(e.target.value)} placeholder="مثال: حذاء رياضي أبيض" />
              <div className="price-row">
                <div>
                  <label>السعر قبل (جنيه)</label>
                  <input type="number" value={oldPrice} onChange={(e) => setOldPrice(e.target.value)} placeholder="900" />
                </div>
                <div>
                  <label>السعر بعد (جنيه)</label>
                  <input type="number" value={newPrice} onChange={(e) => setNewPrice(e.target.value)} placeholder="549" />
                </div>
              </div>
              {oldPrice && newPrice && Number(newPrice) < Number(oldPrice) && (
                <p style={{ marginTop: 10 }}>💰 الخصم: <span className="pill">{discount}% — وفّرت {Number(oldPrice) - Number(newPrice)} جنيه</span></p>
              )}
              <label>مدة العرض (أيام)</label>
              <input type="number" value={durationDays} onChange={(e) => setDurationDays(e.target.value)} />
              <label>النبرة</label>
              <select value={tone} onChange={(e) => setTone(e.target.value)}>
                <option>حماسية</option>
                <option>هادية</option>
                <option>مرحة</option>
                <option>رسمية</option>
              </select>

              <div className="preview">
                <span className="badge">9:16 • ريلز</span>
                <div className="hook">{shopName || product ? `🔥 ${product || "منتجك"} في ${shopName || "محلك"}` : "المعاينة الحية هتظهر هنا"}</div>
                <div className="price">{newPrice ? `${newPrice} جنيه` : "—"}</div>
                <div className="muted">{oldPrice && newPrice ? `بدل ${oldPrice} • خصم ${discount}%` : "اكتب السعرين"}</div>
              </div>

              <ul className="checklist">
                {checklist.map((c) => (
                  <li key={c.label}>{c.ok ? "✅" : "⬜"} {c.label}</li>
                ))}
              </ul>
              <button className="btn" disabled={!ready || generating} onClick={generate}>
                {generating ? "بيولد الريلز… ⏳" : "ولّد 5 ريلز 🚀"}
              </button>
              {source && <p className="muted">آخر توليد: {source === "openai" ? "ذكاء اصطناعي (OpenAI)" : "قوالب مصرية جاهزة"}</p>}
            </div>
          </>
        )}

        {tab === "library" && (
          <>
            <div className="card">
              <h2>🎬 المكتبة ({filtered.length})</h2>
              <input value={filter} onChange={(e) => setFilter(e.target.value)} placeholder="ابحث بالمنتج أو المحل…" />
              <label>فلتر بالأسلوب</label>
              <select value={styleFilter} onChange={(e) => setStyleFilter(e.target.value)}>
                <option value="">كل الأساليب</option>
                <option value="price-shock">صدمة السعر</option>
                <option value="before-after">قبل / بعد</option>
                <option value="shop-secret">سر المحل</option>
                <option value="challenge">التحدي</option>
                <option value="last-chance">آخر فرصة</option>
              </select>
            </div>
            {filtered.length === 0 && <p className="muted">لسه مفيش ريلز — روح الاستوديو وولّد أول 5 ريلز.</p>}
            <div className="grid">
              {filtered.map((r) => (
                <div key={r.id} className="reel-tile" onClick={() => setViewer(r)}>
                  <b>{r.styleLabel} {favorites.includes(r.id) ? "⭐" : ""}</b>
                  <span>{r.hook}</span>
                  <br /><span>{r.shopName} • خصم {r.discountPct}%</span>
                </div>
              ))}
            </div>
          </>
        )}

        {tab === "shops" && (
          <>
            <div className="card">
              <h2>🏪 محلاتي</h2>
              <label>اسم المحل</label>
              <input value={shopForm.name} onChange={(e) => setShopForm({ ...shopForm, name: e.target.value })} placeholder="اسم المحل" />
              <label>النشاط</label>
              <input value={shopForm.category} onChange={(e) => setShopForm({ ...shopForm, category: e.target.value })} placeholder="مثال: أحذية" />
              <label>المدينة</label>
              <input value={shopForm.city} onChange={(e) => setShopForm({ ...shopForm, city: e.target.value })} placeholder="مثال: القاهرة" />
              <button className="btn" onClick={addShop}>أضف المحل ➕</button>
            </div>
            {shops.map((s) => (
              <div key={s.id} className="card">
                <h3>{s.name}</h3>
                <p className="muted">{s.category} {s.city ? `• ${s.city}` : ""}</p>
              </div>
            ))}
            {shops.length === 0 && <p className="muted">لسه مفيش محلات مسجلة.</p>}
          </>
        )}

        {tab === "pricing" && (
          <>
            <div className="card">
              <h2>💳 الباقات</h2>
              <h3>الأساسية — $19 / شهر</h3>
              <p className="muted">4 عروض في الشهر • 5 ريلز لكل عرض • مكتبة وحفظ</p>
              <h3>الاحترافية — $49 / شهر</h3>
              <p className="muted">12 عرض في الشهر • كل مميزات الأساسية • أولوية التوليد</p>
            </div>
            <div className="card">
              <h3>انضم لقايمة الانتظار</h3>
              <label>اسمك</label>
              <input value={wl.name} onChange={(e) => setWl({ ...wl, name: e.target.value })} />
              <label>رقم الموبايل</label>
              <input value={wl.phone} onChange={(e) => setWl({ ...wl, phone: e.target.value })} />
              <label>اسم المحل</label>
              <input value={wl.shopName} onChange={(e) => setWl({ ...wl, shopName: e.target.value })} />
              <button className="btn" onClick={() => joinWaitlist("$19")}>سجّلني — باقة $19</button>{" "}
              <button className="btn secondary" onClick={() => joinWaitlist("$49")}>سجّلني — باقة $49</button>
            </div>
          </>
        )}
      </main>

      {viewer && (
        <div className="viewer" onClick={() => setViewer(null)}>
          <div className="viewer-inner" onClick={(e) => e.stopPropagation()}>
            <h3>{viewer.styleLabel} — {viewer.product}</h3>
            <p><b>الهوك:</b> {viewer.hook}</p>
            <ol>{viewer.scenes.map((s, i) => <li key={i}>{s}</li>)}</ol>
            <p><b>الكابشن:</b> {viewer.caption}</p>
            <p className="muted">{viewer.hashtags.join(" ")}</p>
            <p>💰 {viewer.newPrice} بدل {viewer.oldPrice} جنيه — خصم {viewer.discountPct}%</p>
            <button className="btn small" onClick={() => copyText(`${viewer.hook}\n${viewer.caption}\n${viewer.hashtags.join(" ")}`)}>نسخ الكابشن 📋</button>{" "}
            <button className="btn secondary small" onClick={() => toggleFav(viewer.id)}>{favorites.includes(viewer.id) ? "⭐ إزالة من المفضلة" : "☆ أضف للمفضلة"}</button>{" "}
            <button className="btn secondary small" onClick={() => setViewer(null)}>إغلاق ✕</button>
          </div>
        </div>
      )}

      <nav className="tabbar">
        {TABS.map((t) => (
          <button key={t.id} className={tab === t.id ? "active" : ""} onClick={() => setTab(t.id)}>
            <span className="n">{t.icon}</span>{t.label}
          </button>
        ))}
      </nav>
    </div>
  );
}

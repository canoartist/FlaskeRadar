import { Icon, Radar } from "./Radar";
import React, { useEffect, useMemo, useState } from "react";
import { supabase } from "./supabaseClient";

const emptyEvent = {
  name: "",
  city: "",
  event_date: "",
  type: "",
  notes: "",
  address: "",
};
const emptySuggestion = { ...emptyEvent, suggested_by: "" };

function mapsUrl(address) {
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(address || "Danmark")}`;
}

function sortByName(items) {
  return [...items].sort((a, b) =>
    String(a.name).localeCompare(String(b.name), "da-DK", {
      sensitivity: "base",
    }),
  );
}

function sortNewest(items) {
  return [...items].sort(
    (a, b) => new Date(b.created_at || 0) - new Date(a.created_at || 0),
  );
}

function getErrorMessage(error) {
  return error?.message || error?.details || String(error || "Ukendt fejl");
}

function safeFileName(name = "pant-tip.jpg") {
  return name
    .toLowerCase()
    .replace(/æ/g, "ae")
    .replace(/ø/g, "oe")
    .replace(/å/g, "aa")
    .replace(/[^a-z0-9.\-_]/g, "-")
    .replace(/-+/g, "-");
}

function photoPath(file) {
  const random = crypto.randomUUID
    ? crypto.randomUUID()
    : Math.random().toString(36).slice(2);
  return `tips/${Date.now()}-${random}-${safeFileName(file?.name)}`;
}

function addRatings(events, ratings) {
  return events.map((event) => {
    const eventRatings = ratings.filter(
      (rating) => rating.event_id === event.id,
    );
    const votes = eventRatings.length;
    const rating = votes
      ? eventRatings.reduce((sum, item) => sum + Number(item.rating || 0), 0) /
        votes
      : 0;
    return { ...event, rating, votes };
  });
}

function Stars({ value }) {
  return (
    <div className="flex gap-1">
      {[1, 2, 3, 4, 5].map((star) => (
        <span
          key={star}
          className={
            star <= Number(value || 0) ? "text-orange-400" : "text-zinc-600"
          }
        >
          ★
        </span>
      ))}
    </div>
  );
}

function Card({ children, className = "" }) {
  return (
    <div
      className={`rounded-[2rem] border border-white/10 bg-white/[0.04] p-5 shadow-2xl shadow-black/30 backdrop-blur-xl sm:p-6 ${className}`}
    >
      {children}
    </div>
  );
}

function Button({ children, className = "", ...props }) {
  return (
    <button
      className={`rounded-2xl font-black transition hover:-translate-y-0.5 disabled:cursor-not-allowed disabled:opacity-50 ${className}`}
      {...props}
    >
      {children}
    </button>
  );
}

function Input(props) {
  return (
    <input
      aria-label={props.placeholder}
      className="w-full rounded-2xl border border-white/10 bg-zinc-950/70 px-4 py-3 text-zinc-100 outline-none ring-orange-400/40 placeholder:text-zinc-600 focus:border-orange-300/40 focus:ring-4"
      {...props}
    />
  );
}

function TextArea(props) {
  return (
    <textarea
      aria-label={props.placeholder}
      className="w-full rounded-2xl border border-white/10 bg-zinc-950/70 px-4 py-3 text-zinc-100 outline-none ring-orange-400/40 placeholder:text-zinc-600 focus:border-orange-300/40 focus:ring-4"
      {...props}
    />
  );
}

const navigation = [
  ["events", "Events"],
  ["gemte", "Gemte"],
  ["tips-og-tricks", "Tips & tricks"],
  ["merchandise", "Merchandise"],
];
function currentPage() {
  return (
    navigation.find(([key]) => key === location.hash.slice(1))?.[0] || "events"
  );
}

const examples = [
  [
    "Inden du går",
    "Pak en ekstra pose",
    "Fold en tom pose helt flad, og læg den i lommen. Så har du en reserve, hvis den første bliver fyldt hurtigere end ventet.",
  ],
  [
    "På turen",
    "Følg strømmen",
    "Læg mærke til, hvor folk går hen efter koncerten. På vejen fra pladsen til stationen kan der ligge pant, som er let at overse.",
  ],
  [
    "Efter turen",
    "Del det, du fandt",
    "Giv eventet en vurdering på radaren. Var der kun et par dåser, eller fik du fyldt flere poser? Din vurdering hjælper andre med at vælge næste tur.",
  ],
];

function Tips() {
  return (
    <>
      <section className="hero">
        <Radar />
        <div className="copy">
          <strong>
            <i />
            PÅ PANTJAGT
          </strong>
          <h1>
            Tips &amp; <em>tricks</em>
          </h1>
          <p>
            Her kommer Flaskes egne tips til pantjagten. Indtil da kan du se tre
            eksempler på, hvordan guiden kommer til at se ud.
          </p>
        </div>
      </section>
      <div className="tools">
        <h2>Eksempler på tips</h2>
      </div>
      <section className="events guides">
        {examples.map(([label, title, body], index) => (
          <article key={title}>
            <span className="tag">
              0{index + 1} · {label}
            </span>
            <h3>{title}</h3>
            <p>{body}</p>
          </article>
        ))}
      </section>
    </>
  );
}

function Merchandise() {
  const shop = import.meta.env.VITE_SPREADSHIRT_URL;
  return (
    <section className="hero merch">
      <svg className="art" viewBox="0 0 540 360" aria-hidden="true">
        <defs>
          <linearGradient id="fabric" x2="1" y2="1">
            <stop stopColor="#414145" />
            <stop offset=".48" stopColor="#19191d" />
            <stop offset="1" stopColor="#060609" />
          </linearGradient>
        </defs>
        <g fill="none" stroke="#fc762e" strokeOpacity=".35">
          {[110, 145, 180, 215].map((r) => (
            <circle key={r} cx="270" cy="180" r={r} />
          ))}
        </g>
        <g transform="rotate(10 270 180)" strokeLinejoin="round">
          <path
            d="M225 55Q270 74 315 55L384 81 423 155 366 182 354 160 360 303Q270 317 180 303L186 160 174 182 117 155 156 81Z"
            stroke="#ff924d"
            strokeWidth="2"
            fill="url(#fabric)"
          />
          <path
            d="M225 55Q270 74 315 55Q270 133 225 55"
            fill="#080809"
            stroke="#565659"
            strokeWidth="3"
          />
          <path
            d="M182 294Q270 305 358 294M123 146 179 172M361 172 417 146M158 83L186 160 201 138M383 83 354 160 340 145"
            fill="none"
            stroke="#666"
            opacity=".55"
          />
          <g
            transform="translate(234 130) scale(3)"
            fill="none"
            stroke="#ff792f"
            strokeWidth="1.8"
            strokeLinecap="round"
          >
            <path d="M21.5 9A10 10 0 1 1 15 2.5M18 11a6 6 0 1 1-5-5M12 12l9-9M13 12a1 1 0 1 1-2 0 1 1 0 1 1 2 0" />
          </g>
        </g>
      </svg>
      <div className="copy">
        <strong>
          <i />
          MERCHANDISE
        </strong>
        <h1>
          Flaskes <em>shop</em>
        </h1>
        {shop ? (
          <>
            <p>Se hele udvalget af merchandise hos Spreadshirt.</p>
            <a
              className="cta"
              href={shop}
              target="_blank"
              rel="noopener noreferrer"
            >
              Åbn shoppen ↗
            </a>
          </>
        ) : (
          <>
            <p>
              Flaske er ved at gøre sin Spreadshirt-shop klar. Når den åbner,
              finder du den lige her.
            </p>
            <span className="tag">Kommer snart</span>
          </>
        )}
      </div>
    </section>
  );
}

export default function FlaskemanRadarApp() {
  const [events, setEvents] = useState([]);
  const [ratings, setRatings] = useState([]);
  const [tips, setTips] = useState([]);
  const [eventSuggestions, setEventSuggestions] = useState([]);
  const [sentTips, setSentTips] = useState([]);
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState("");
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [panel, setPanel] = useState("");
  const [failed, setFailed] = useState(false);
  const [page, setPage] = useState(currentPage);
  const favorites = page === "gemte";
  useEffect(() => {
    function change() {
      setStatus("");
      setPage(currentPage());
      setQuery("");
      window.scrollTo(0, 0);
    }
    window.addEventListener("hashchange", change);
    return () => window.removeEventListener("hashchange", change);
  }, []);
  useEffect(() => {
    document.title =
      "FlaskeRadar – " + navigation.find(([key]) => key === page)[1];
  }, [page]);
  const [order, setOrder] = useState("score");
  const [saved, setSaved] = useState(() => {
    try {
      const ids = JSON.parse(localStorage.getItem("fr.saved"));
      if (Array.isArray(ids)) return ids;
    } catch {}
    return [];
  });
  const [tip, setTip] = useState({
    name: "",
    location: "",
    message: "",
    photo: null,
  });
  const [suggestion, setSuggestion] = useState(emptySuggestion);
  const [newEvent, setNewEvent] = useState(emptyEvent);
  const [user, setUser] = useState(null);
  const [isAdmin, setIsAdmin] = useState(false);
  const [adminEmail, setAdminEmail] = useState("");
  const [adminPassword, setAdminPassword] = useState("");

  const displayedEvents = useMemo(() => {
    const withRatings = addRatings(events, ratings);
    const q = query.trim().toLowerCase();
    const filtered = q
      ? withRatings.filter((event) =>
          [event.name, event.city, event.type, event.notes]
            .filter(Boolean)
            .join(" ")
            .toLowerCase()
            .includes(q),
        )
      : withRatings;
    const list = sortByName(
      favorites ? filtered.filter((e) => saved.includes(e.id)) : filtered,
    );
    if (order === "new") return sortNewest(list);
    return order === "score"
      ? list.sort((a, b) => b.rating - a.rating || b.votes - a.votes)
      : list;
  }, [events, ratings, query, order, saved, favorites]);

  useEffect(() => {
    let initialTimer;
    const { data } = supabase.auth.onAuthStateChange((_event, session) => {
      const currentUser = session?.user || null;
      setUser(currentUser);
      if (currentUser) setTimeout(() => checkAdmin(currentUser.id), 0);
      else {
        setIsAdmin(false);
        setTips([]);
        setEventSuggestions([]);
      }
      if (_event === "INITIAL_SESSION")
        initialTimer = setTimeout(loadPublicData, 0);
    });
    return () => {
      clearTimeout(initialTimer);
      data.subscription.unsubscribe();
    };
  }, []);

  async function loadPublicData() {
    setLoading(true);
    setFailed(false);
    try {
      const { data: eventData, error: eventError } = await supabase
        .from("events")
        .select("*")
        .eq("approved", true)
        .order("name");
      if (eventError) throw eventError;
      const { data: ratingData, error: ratingError } = await supabase
        .from("ratings")
        .select("id,event_id,rating,created_at");
      if (ratingError) throw ratingError;
      setEvents(eventData || []);
      setRatings(ratingData || []);
    } catch {
      setFailed(true);
    } finally {
      setLoading(false);
    }
  }

  async function checkAdmin(userId) {
    try {
      const { data, error } = await supabase
        .from("admins")
        .select("id")
        .eq("id", userId)
        .maybeSingle();
      if (error) throw error;
      const admin = Boolean(data);
      setIsAdmin(admin);
      if (admin) await loadAdminData();
    } catch (error) {
      setIsAdmin(false);
      setStatus(`Admin-status kunne ikke tjekkes: ${getErrorMessage(error)}`);
    }
  }

  async function loadAdminData() {
    const { data: tipData, error: tipError } = await supabase
      .from("tips")
      .select("*")
      .order("created_at", { ascending: false });
    if (tipError) throw tipError;
    const { data: suggestedEvents, error: eventError } = await supabase
      .from("events")
      .select("*")
      .eq("approved", false)
      .order("created_at", { ascending: false });
    if (eventError) throw eventError;
    setTips(sortNewest(tipData || []));
    setEventSuggestions(sortNewest(suggestedEvents || []));
  }

  async function login(event) {
    event.preventDefault();
    setBusy(true);
    setStatus("");
    try {
      const { data, error } = await supabase.auth.signInWithPassword({
        email: adminEmail.trim(),
        password: adminPassword,
      });
      if (error) throw error;
      setUser(data.user);
      setAdminPassword("");
      await checkAdmin(data.user.id);
      await loadPublicData();
      setStatus("Du er logget ind 🧡");
    } catch (error) {
      setStatus(`Login fejlede: ${getErrorMessage(error)}`);
    } finally {
      setBusy(false);
    }
  }

  async function logout() {
    await supabase.auth.signOut();
    setUser(null);
    setIsAdmin(false);
    setTips([]);
    setEventSuggestions([]);
    await loadPublicData();
    setStatus("Du er logget ud.");
  }

  async function rateEvent(eventId, rating) {
    setBusy(true);
    try {
      const { data, error } = await supabase
        .from("ratings")
        .insert({ event_id: eventId, rating })
        .select("*")
        .single();
      if (error) throw error;
      setRatings((current) => [data, ...current]);
      setStatus("Tak for ratingen 🧡");
    } catch (error) {
      setStatus(`Ratingen kunne ikke gemmes: ${getErrorMessage(error)}`);
    } finally {
      setBusy(false);
    }
  }

  async function submitTip(event) {
    event.preventDefault();
    if (!tip.location.trim() && !tip.message.trim()) {
      setStatus("Skriv lokation eller besked først 🧡");
      return;
    }
    setBusy(true);
    try {
      let photo_url = null;
      if (tip.photo) {
        const path = photoPath(tip.photo);
        const { error } = await supabase.storage
          .from("tip-photos")
          .upload(path, tip.photo, {
            contentType: tip.photo.type || "image/jpeg",
          });
        if (error) throw error;
        photo_url = supabase.storage.from("tip-photos").getPublicUrl(path)
          .data.publicUrl;
      }
      const payload = {
        name: tip.name.trim() || "Anonym følger",
        location: tip.location.trim() || "Ukendt lokation",
        message: tip.message.trim() || "Ingen besked",
        photo_url,
        approved: false,
      };
      const { error } = await supabase.from("tips").insert(payload);
      if (error) throw error;
      setSentTips((current) => [{ ...payload, id: Date.now() }, ...current]);
      setPanel("");
      setTip({ name: "", location: "", message: "", photo: null });
      if (isAdmin) await loadAdminData();
      setStatus("Tak! Tippet er sendt til godkendelse 🧡");
    } catch (error) {
      setStatus(`Tippet kunne ikke sendes: ${getErrorMessage(error)}`);
    } finally {
      setBusy(false);
    }
  }

  async function submitSuggestedEvent(event) {
    event.preventDefault();
    if (!suggestion.name.trim()) {
      setStatus("Eventforslaget skal have et navn 🧡");
      return;
    }
    setBusy(true);
    try {
      const suggestedBy = suggestion.suggested_by.trim();
      const notes = suggestion.notes.trim();
      const payload = {
        name: suggestion.name.trim(),
        city: suggestion.city.trim() || null,
        event_date: suggestion.event_date.trim() || null,
        type: suggestion.type.trim() || "Foreslået event",
        notes: notes
          ? `${notes}${suggestedBy ? `\n\nForeslået af: ${suggestedBy}` : ""}`
          : suggestedBy
            ? `Foreslået af: ${suggestedBy}`
            : "Foreslået af en følger.",
        address: suggestion.address.trim() || suggestion.city.trim() || null,
        approved: false,
      };
      const { error } = await supabase.from("events").insert(payload);
      if (error) throw error;
      setSuggestion(emptySuggestion);
      setPanel("");
      if (isAdmin) await loadAdminData();
      setStatus("Tak! Eventforslaget er sendt til godkendelse 🧡");
    } catch (error) {
      setStatus(`Eventforslaget kunne ikke sendes: ${getErrorMessage(error)}`);
    } finally {
      setBusy(false);
    }
  }

  async function createEvent(event) {
    event.preventDefault();
    if (!newEvent.name.trim()) {
      setStatus("Eventet skal have et navn 🧡");
      return;
    }
    setBusy(true);
    try {
      const { data, error } = await supabase
        .from("events")
        .insert({ ...newEvent, approved: true })
        .select("*")
        .single();
      if (error) throw error;
      setEvents((current) => [...current, data]);
      setNewEvent(emptyEvent);
      setStatus("Eventet er oprettet ✅");
    } catch (error) {
      setStatus(`Eventet kunne ikke oprettes: ${getErrorMessage(error)}`);
    } finally {
      setBusy(false);
    }
  }

  async function approveTip(id) {
    setBusy(true);
    try {
      const { error } = await supabase
        .from("tips")
        .update({ approved: true })
        .eq("id", id);
      if (error) throw error;
      await loadAdminData();
      setStatus("Tippet er godkendt ✅");
    } catch (error) {
      setStatus(`Tippet kunne ikke godkendes: ${getErrorMessage(error)}`);
    } finally {
      setBusy(false);
    }
  }

  async function deleteTip(id) {
    setBusy(true);
    try {
      const { error } = await supabase.from("tips").delete().eq("id", id);
      if (error) throw error;
      await loadAdminData();
      setStatus("Tippet er slettet 🗑️");
    } catch (error) {
      setStatus(`Tippet kunne ikke slettes: ${getErrorMessage(error)}`);
    } finally {
      setBusy(false);
    }
  }

  async function approveEvent(id) {
    setBusy(true);
    try {
      const { error } = await supabase
        .from("events")
        .update({ approved: true })
        .eq("id", id);
      if (error) throw error;
      await loadAdminData();
      await loadPublicData();
      setStatus("Eventforslaget er godkendt ✅");
    } catch (error) {
      setStatus(
        `Eventforslaget kunne ikke godkendes: ${getErrorMessage(error)}`,
      );
    } finally {
      setBusy(false);
    }
  }

  async function deleteEvent(id) {
    setBusy(true);
    try {
      const { error } = await supabase.from("events").delete().eq("id", id);
      if (error) throw error;
      await loadAdminData();
      await loadPublicData();
      setStatus("Eventet er slettet 🗑️");
    } catch (error) {
      setStatus(`Eventet kunne ikke slettes: ${getErrorMessage(error)}`);
    } finally {
      setBusy(false);
    }
  }

  const dialog = React.useRef(null);
  useEffect(() => {
    if (panel) dialog.current.showModal();
    else dialog.current.close();
  }, [panel]);
  useEffect(() => {
    if (!status || panel) return;
    const timer = setTimeout(() => setStatus(""), 6000);
    return () => clearTimeout(timer);
  }, [status, panel]);
  function open(name) {
    if (import.meta.env.MODE === "demo" && name === "admin") {
      setStatus("Admin er slået fra i demoen.");
      return;
    }
    setStatus("");
    setPanel(name);
  }
  function toggle(id) {
    const next = saved.includes(id)
      ? saved.filter((x) => x !== id)
      : [...saved, id];
    setSaved(next);
    try {
      localStorage.setItem("fr.saved", JSON.stringify(next));
    } catch {
      setStatus("Gemt i denne fane, indtil du lukker siden.");
    }
  }
  function tab(value) {
    location.hash = value ? "gemte" : "events";
    setQuery("");
  }
  const notice = status && (
    <button role="status" className="notice" onClick={() => setStatus("")}>
      {status}
      <Icon name="close" />
    </button>
  );
  return (
    <>
      <header>
        <nav className="wrap">
          <button className="logo" onClick={() => tab(false)}>
            <Icon name="radar" size={34} />
            Flaske<span>Radar</span>
          </button>
          <div className="tabs">
            {navigation.map(([key, label]) => (
              <a
                href={"#" + key}
                key={key}
                aria-current={page === key ? "page" : undefined}
                className={page === key ? "active" : ""}
                onClick={() => setQuery("")}
              >
                {key === "gemte" && <Icon name="heart" size={17} />}
                {label}
                {key === "gemte" && saved.length > 0 && (
                  <span> ({saved.length})</span>
                )}
              </a>
            ))}
          </div>
          <button className="cta" onClick={() => open("tip")}>
            <Icon name="send" size={17} />
            Send panttip
          </button>
        </nav>
      </header>
      <main className="wrap">
        {page === "tips-og-tricks" ? (
          <Tips />
        ) : page === "merchandise" ? (
          <Merchandise />
        ) : (
          <>
            <section className="hero">
              <Radar />
              <div className="copy">
                <strong>
                  <i /> FLASKEMANS PANTRADAR
                </strong>
                <h1>
                  Hvor er der <em>pant?</em>
                </h1>
                <p>
                  Find events i hele Danmark, vurder hvor meget pant der er, og
                  tip Flaskeman om dit næste fund.
                </p>
                <button className="secondary" onClick={() => open("suggest")}>
                  <Icon name="plus" />
                  Foreslå event
                </button>
              </div>
            </section>
            <div className="tools">
              <h2>
                {favorites ? "Gemte events" : "På radaren"}{" "}
                <span>{displayedEvents.length}</span>
              </h2>
              <label className="field">
                <Icon name="search" />
                <input
                  type="search"
                  aria-label="Søg efter event, by eller type"
                  placeholder="Søg efter event, by eller type"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                />
              </label>
              <label className="field order">
                <Icon name="sort" />
                <select
                  aria-label="Sortering"
                  value={order}
                  onChange={(e) => setOrder(e.target.value)}
                >
                  <option value="score">Bedst vurderet</option>
                  <option value="name">Navn A–Å</option>
                  <option value="new">Nyeste først</option>
                </select>
                <Icon name="down" size={16} />
              </label>
            </div>
            {loading ? (
              <div className="empty">Henter events …</div>
            ) : failed ? (
              <div className="empty">
                Kunne ikke hente events.{" "}
                <button onClick={loadPublicData}>Prøv igen</button>
              </div>
            ) : !displayedEvents.length ? (
              <div className="empty">
                {query
                  ? "Ingen events matcher din søgning."
                  : favorites
                    ? "Tryk på hjertet ved et event for at gemme det her på enheden."
                    : "Der er endnu ingen events på radaren."}
                <button
                  onClick={() =>
                    query
                      ? setQuery("")
                      : favorites
                        ? tab(false)
                        : open("suggest")
                  }
                >
                  {query
                    ? "Ryd søgning"
                    : favorites
                      ? "Se alle events"
                      : "Foreslå et event"}
                </button>
              </div>
            ) : (
              <section className="events">
                {displayedEvents.map((e) => {
                  const liked = saved.includes(e.id);
                  const date = /^\d{4}-\d\d-\d\d$/.test(e.event_date)
                    ? new Date(e.event_date + "T12:00").toLocaleDateString(
                        "da-DK",
                        { dateStyle: "long" },
                      )
                    : e.event_date;
                  return (
                    <article key={e.id}>
                      <div className="top">
                        <span className="tag">{e.type || "Event"}</span>
                        <button
                          aria-pressed={liked}
                          aria-label={"Gem " + e.name}
                          onClick={() => toggle(e.id)}
                        >
                          <Icon name="heart" filled={liked} />
                        </button>
                      </div>
                      <h3>{e.name}</h3>
                      <div className="meta">
                        <Icon name="pin" size={16} />
                        {e.city || e.address || "By kommer"}
                      </div>
                      <div className="meta">
                        <Icon name="calendar" size={16} />
                        {date || "Dato kommer"}
                      </div>
                      <div className="score">
                        <Stars value={Math.round(e.rating)} />
                        {e.votes ? (
                          <b>{e.rating.toFixed(1).replace(".", ",")}</b>
                        ) : null}
                        <small>
                          {e.votes ? "(" + e.votes + ")" : "Ingen vurderinger"}
                        </small>
                      </div>
                      <details>
                        <summary>
                          Detaljer og vurdering <Icon name="down" />
                        </summary>
                        <p>{e.notes}</p>
                        {(e.address || e.city) && (
                          <a
                            target="_blank"
                            rel="noreferrer"
                            href={mapsUrl(e.address || e.city)}
                          >
                            Vis i Google Maps ↗
                          </a>
                        )}
                        <h4>Hvor meget pant er der?</h4>
                        <div className="votes">
                          {[1, 2, 3, 4, 5].map((n) => (
                            <button
                              key={n}
                              disabled={busy}
                              onClick={() => rateEvent(e.id, n)}
                            >
                              {n}
                            </button>
                          ))}
                        </div>
                        <small>1 = lidt pant · 5 = rigtig meget pant</small>
                      </details>
                    </article>
                  );
                })}
              </section>
            )}
          </>
        )}
        <footer>
          FlaskeRadar.dk{" "}
          {import.meta.env.MODE === "demo" && <b>Demo · eksempeldata</b>}
          <button onClick={() => open("admin")}>Admin</button>
        </footer>
      </main>
      {!panel && notice}
      <dialog
        ref={dialog}
        onCancel={() => setPanel("")}
        className={panel === "admin" && isAdmin ? "wide" : ""}
      >
        <button className="close" aria-label="Luk" onClick={() => setPanel("")}>
          <Icon name="close" />
        </button>
        {notice}
        {panel === "suggest" && (
          <Card className="mb-6">
            <div className="mb-4 flex items-start justify-between gap-4">
              <div>
                <h2 className="text-2xl font-black text-white">
                  Foreslå et event
                </h2>
                <p className="mt-1 text-sm text-zinc-400">
                  Forslaget vises først efter admin-godkendelse.
                </p>
              </div>
            </div>
            <form
              onSubmit={submitSuggestedEvent}
              className="grid gap-3 md:grid-cols-2"
            >
              <Input
                value={suggestion.name}
                onChange={(event) =>
                  setSuggestion({ ...suggestion, name: event.target.value })
                }
                placeholder="Eventnavn"
              />
              <Input
                value={suggestion.city}
                onChange={(event) =>
                  setSuggestion({ ...suggestion, city: event.target.value })
                }
                placeholder="By"
              />
              <Input
                value={suggestion.event_date}
                onChange={(event) =>
                  setSuggestion({
                    ...suggestion,
                    event_date: event.target.value,
                  })
                }
                placeholder="Dato"
              />
              <Input
                value={suggestion.type}
                onChange={(event) =>
                  setSuggestion({ ...suggestion, type: event.target.value })
                }
                placeholder="Type"
              />
              <Input
                value={suggestion.address}
                onChange={(event) =>
                  setSuggestion({ ...suggestion, address: event.target.value })
                }
                placeholder="Adresse / Google Maps"
              />
              <Input
                value={suggestion.suggested_by}
                onChange={(event) =>
                  setSuggestion({
                    ...suggestion,
                    suggested_by: event.target.value,
                  })
                }
                placeholder="Dit navn / TikTok-navn"
              />
              <TextArea
                value={suggestion.notes}
                onChange={(event) =>
                  setSuggestion({ ...suggestion, notes: event.target.value })
                }
                placeholder="Hvorfor er der pant at komme efter?"
                rows={4}
              />
              <Button
                type="submit"
                disabled={busy}
                className="bg-gradient-to-r from-orange-300 to-amber-400 px-6 py-4 text-zinc-950 md:col-span-2"
              >
                {busy ? "Sender..." : "Send eventforslag"}
              </Button>
            </form>
          </Card>
        )}
        {panel === "tip" && (
          <div className="space-y-4">
            {" "}
            <Card>
              <h2 className="mb-2 text-2xl font-black text-white">
                Send panttip
              </h2>
              <p className="mb-5 text-sm text-zinc-400">
                Fortæl Flaskeman, hvor der er pant. Fotos kan ses af alle med
                linket. Undgå personer og private oplysninger.
              </p>
              <form onSubmit={submitTip} className="space-y-3">
                <Input
                  value={tip.name}
                  onChange={(event) =>
                    setTip({ ...tip, name: event.target.value })
                  }
                  placeholder="Dit navn / TikTok-navn"
                />
                <Input
                  value={tip.location}
                  onChange={(event) =>
                    setTip({ ...tip, location: event.target.value })
                  }
                  placeholder="Adresse eller lokation"
                />
                <TextArea
                  value={tip.message}
                  onChange={(event) =>
                    setTip({ ...tip, message: event.target.value })
                  }
                  placeholder="Beskriv hvad der kan hentes..."
                  rows={4}
                />
                <label className="flex cursor-pointer justify-center rounded-2xl border border-dashed border-orange-300/30 bg-orange-400/5 px-4 py-4 text-sm font-bold hover:bg-orange-400/10">
                  Vælg foto (valgfrit)
                  <input
                    type="file"
                    accept="image/*"
                    className="sr-only"
                    onChange={(event) =>
                      setTip({ ...tip, photo: event.target.files?.[0] || null })
                    }
                  />
                </label>
                {tip.photo && (
                  <p className="text-xs text-orange-200">
                    Valgt foto: {tip.photo.name}
                  </p>
                )}
                <Button
                  type="submit"
                  disabled={busy}
                  className="w-full bg-gradient-to-r from-orange-300 to-amber-400 py-4 text-zinc-950"
                >
                  {busy ? "Sender..." : "Send tip"}
                </Button>
              </form>
            </Card>
            {sentTips.length > 0 && (
              <Card>
                <h3 className="text-xl font-black">Senest indsendt</h3>
                <div className="mt-3 space-y-3">
                  {sentTips.map((item) => (
                    <div
                      key={item.id}
                      className="rounded-2xl border border-white/10 bg-zinc-950/70 p-3 text-sm"
                    >
                      <strong>{item.location}</strong>
                      <p>{item.message}</p>
                      {item.photo_url && (
                        <a
                          href={item.photo_url}
                          target="_blank"
                          rel="noreferrer"
                          className="text-orange-200 underline"
                        >
                          Se foto
                        </a>
                      )}
                    </div>
                  ))}
                </div>
              </Card>
            )}
          </div>
        )}
        {panel === "admin" && (
          <>
            {" "}
            <Card className="border-orange-300/20 bg-orange-400/10">
              <h3 className="text-xl font-black">Admin</h3>
              {!user ? (
                <form onSubmit={login} className="mt-4 space-y-3">
                  <Input
                    type="email"
                    value={adminEmail}
                    onChange={(event) => setAdminEmail(event.target.value)}
                    placeholder="Admin email"
                  />
                  <Input
                    type="password"
                    value={adminPassword}
                    onChange={(event) => setAdminPassword(event.target.value)}
                    placeholder="Password"
                  />
                  <Button
                    type="submit"
                    disabled={busy}
                    className="w-full bg-gradient-to-r from-orange-300 to-amber-400 py-4 text-zinc-950"
                  >
                    Log ind som admin
                  </Button>
                </form>
              ) : (
                <div className="mt-4 space-y-3">
                  <p className="text-sm">Logget ind som {user.email}</p>
                  <p className="text-sm font-bold">
                    Status:{" "}
                    {isAdmin ? "Administrator ✅" : "Ikke administrator endnu"}
                  </p>
                  <Button
                    type="button"
                    onClick={logout}
                    className="w-full border border-white/10 bg-zinc-950/70 py-3"
                  >
                    Log ud
                  </Button>
                </div>
              )}
            </Card>
            {isAdmin && (
              <section className="mt-8 grid gap-6 lg:grid-cols-[0.85fr_1.15fr]">
                <Card>
                  <h2 className="text-2xl font-black text-white">
                    Opret event
                  </h2>
                  <form onSubmit={createEvent} className="mt-5 space-y-3">
                    <Input
                      value={newEvent.name}
                      onChange={(event) =>
                        setNewEvent({ ...newEvent, name: event.target.value })
                      }
                      placeholder="Eventnavn"
                    />
                    <Input
                      value={newEvent.city}
                      onChange={(event) =>
                        setNewEvent({ ...newEvent, city: event.target.value })
                      }
                      placeholder="By"
                    />
                    <Input
                      value={newEvent.event_date}
                      onChange={(event) =>
                        setNewEvent({
                          ...newEvent,
                          event_date: event.target.value,
                        })
                      }
                      placeholder="Dato"
                    />
                    <Input
                      value={newEvent.type}
                      onChange={(event) =>
                        setNewEvent({ ...newEvent, type: event.target.value })
                      }
                      placeholder="Type"
                    />
                    <Input
                      value={newEvent.address}
                      onChange={(event) =>
                        setNewEvent({
                          ...newEvent,
                          address: event.target.value,
                        })
                      }
                      placeholder="Adresse"
                    />
                    <TextArea
                      value={newEvent.notes}
                      onChange={(event) =>
                        setNewEvent({ ...newEvent, notes: event.target.value })
                      }
                      placeholder="Beskrivelse"
                      rows={4}
                    />
                    <Button
                      disabled={busy}
                      className="w-full bg-gradient-to-r from-orange-300 to-amber-400 py-4 text-zinc-950"
                    >
                      Opret event
                    </Button>
                  </form>
                </Card>

                <Card>
                  <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                    <div>
                      <h2 className="text-2xl font-black text-white">
                        Admin-godkendelse
                      </h2>
                      <p className="text-sm text-zinc-400">
                        Godkend eventforslag og pant-tips.
                      </p>
                    </div>
                    <Button
                      onClick={loadAdminData}
                      disabled={busy}
                      className="border border-white/10 bg-zinc-950/70 px-4 py-3"
                    >
                      Opdater
                    </Button>
                  </div>

                  <div className="mt-6 space-y-6">
                    <div>
                      <h3 className="mb-3 text-lg font-black text-white">
                        Eventforslag
                      </h3>
                      {eventSuggestions.length === 0 ? (
                        <p className="text-sm text-zinc-400">
                          Ingen eventforslag afventer.
                        </p>
                      ) : (
                        eventSuggestions.map((item) => (
                          <div
                            key={item.id}
                            className="mb-3 rounded-2xl border border-white/10 bg-zinc-950/70 p-4 text-sm"
                          >
                            <strong className="text-white">{item.name}</strong>
                            <p className="mt-1 text-zinc-300">
                              {item.city || "Ukendt by"} ·{" "}
                              {item.event_date || "Dato mangler"}
                            </p>
                            <p className="mt-2 whitespace-pre-line text-zinc-400">
                              {item.notes}
                            </p>
                            <div className="mt-3 flex gap-2">
                              <button
                                onClick={() => approveEvent(item.id)}
                                disabled={busy}
                                className="rounded-xl bg-emerald-400 px-3 py-2 font-black text-zinc-950"
                              >
                                Godkend
                              </button>
                              <button
                                onClick={() =>
                                  window.confirm(
                                    "Vil du slette dette permanent?",
                                  ) && deleteEvent(item.id)
                                }
                                disabled={busy}
                                className="rounded-xl bg-red-400 px-3 py-2 font-black text-zinc-950"
                              >
                                Slet
                              </button>
                            </div>
                          </div>
                        ))
                      )}
                    </div>

                    <div>
                      <h3 className="mb-3 text-lg font-black text-white">
                        Pant-tips
                      </h3>
                      {tips.length === 0 ? (
                        <p className="text-sm text-zinc-400">
                          Ingen tips endnu.
                        </p>
                      ) : (
                        tips.map((item) => (
                          <div
                            key={item.id}
                            className="mb-3 rounded-2xl border border-white/10 bg-zinc-950/70 p-4 text-sm"
                          >
                            <strong className="text-white">
                              {item.location}
                            </strong>
                            <p className="mt-1 text-zinc-300">{item.message}</p>
                            <p className="mt-2 text-xs text-zinc-500">
                              Fra: {item.name || "Anonym"}
                            </p>
                            {item.photo_url && (
                              <a
                                href={item.photo_url}
                                target="_blank"
                                rel="noreferrer"
                                className="mt-2 inline-block text-orange-200 underline"
                              >
                                Se foto
                              </a>
                            )}
                            <p className="mt-2 text-xs text-zinc-500">
                              Status: {item.approved ? "Godkendt" : "Afventer"}
                            </p>
                            <div className="mt-3 flex gap-2">
                              {!item.approved && (
                                <button
                                  onClick={() => approveTip(item.id)}
                                  disabled={busy}
                                  className="rounded-xl bg-emerald-400 px-3 py-2 font-black text-zinc-950"
                                >
                                  Godkend
                                </button>
                              )}
                              <button
                                onClick={() =>
                                  window.confirm(
                                    "Vil du slette dette permanent?",
                                  ) && deleteTip(item.id)
                                }
                                disabled={busy}
                                className="rounded-xl bg-red-400 px-3 py-2 font-black text-zinc-950"
                              >
                                Slet
                              </button>
                            </div>
                          </div>
                        ))
                      )}
                    </div>
                  </div>
                </Card>
              </section>
            )}
          </>
        )}
      </dialog>
    </>
  );
}

"use client";

import { useEffect, useMemo, useRef, useState } from "react";

const STORAGE_KEY = "verhaalbeeld-ai-book-v1";

function loadBook() {
  if (typeof window === "undefined") return { title: "Mijn verhaal", pages: [] };
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY)) || { title: "Mijn verhaal", pages: [] };
  } catch {
    return { title: "Mijn verhaal", pages: [] };
  }
}

export default function Home() {
  const [book, setBook] = useState({ title: "Mijn verhaal", pages: [] });
  const [view, setView] = useState("library");
  const [current, setCurrent] = useState(0);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const [speaking, setSpeaking] = useState(false);
  const [showInstallHelp, setShowInstallHelp] = useState(false);
  const fileRef = useRef(null);

  useEffect(() => {
    setBook(loadBook());
    const ua = window.navigator.userAgent.toLowerCase();
    const isIOS = /iphone|ipad|ipod/.test(ua);
    const isStandalone = window.matchMedia?.('(display-mode: standalone)').matches || window.navigator.standalone === true;
    setShowInstallHelp(isIOS && !isStandalone);
  }, []);
  useEffect(() => {
    if (typeof window !== "undefined") {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(book));
    }
  }, [book]);

  const page = book.pages[current];
  const hasPages = book.pages.length > 0;

  function stopSpeaking() {
    if ("speechSynthesis" in window) {
      window.speechSynthesis.cancel();
    }
    setSpeaking(false);
  }

  function readPage() {
    if (!page?.text || !("speechSynthesis" in window)) {
      setMessage("Voorlezen wordt niet ondersteund in deze browser.");
      return;
    }
    stopSpeaking();
    const utterance = new SpeechSynthesisUtterance(page.text);
    utterance.lang = "nl-NL";
    utterance.rate = 0.9;
    utterance.pitch = 1.05;
    utterance.onend = () => setSpeaking(false);
    utterance.onerror = () => setSpeaking(false);
    setSpeaking(true);
    window.speechSynthesis.speak(utterance);
  }

  async function handlePhoto(file) {
    if (!file) return;
    setBusy(true);
    setMessage("Pagina wordt gelezen en geïllustreerd…");
    try {
      const imageDataUrl = await resizeToDataUrl(file, 1600);
      const res = await fetch("/api/process-page", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          imageDataUrl,
          style: "zachte, warme, moderne prentenboekstijl met speelse vormen en vriendelijke gezichtsuitdrukkingen"
        })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Verwerken mislukt.");

      const newPage = {
        id: crypto.randomUUID(),
        text: data.text,
        illustration: data.illustration,
        createdAt: new Date().toISOString()
      };
      setBook((b) => ({ ...b, pages: [...b.pages, newPage] }));
      setCurrent(book.pages.length);
      setView("reader");
      setMessage("");
    } catch (e) {
      setMessage(e.message || "Er ging iets mis.");
    } finally {
      setBusy(false);
      if (fileRef.current) fileRef.current.value = "";
    }
  }

  function removeCurrentPage() {
    if (!page) return;
    stopSpeaking();
    const pages = book.pages.filter((_, i) => i !== current);
    setBook({ ...book, pages });
    setCurrent(Math.max(0, Math.min(current, pages.length - 1)));
    if (!pages.length) setView("library");
  }

  function resetBook() {
    stopSpeaking();
    if (!confirm("Weet je zeker dat je alle pagina's wilt verwijderen?")) return;
    setBook({ title: "Mijn verhaal", pages: [] });
    setCurrent(0);
    setView("library");
  }

  return (
    <main>
      {showInstallHelp && (
        <div className="installBanner">
          <div><b>Installeer VerhaalBeeld op je iPhone</b><span>Tik in Safari op Delen en kies “Zet op beginscherm”.</span></div>
          <button onClick={() => setShowInstallHelp(false)} aria-label="Sluiten">×</button>
        </div>
      )}

      <header className="topbar">
        <button className="brand" onClick={() => { stopSpeaking(); setView("library"); }}>
          <span className="logo">✦</span>
          <span>VerhaalBeeld <b>AI</b></span>
        </button>
        <button className="ghost" onClick={resetBook} disabled={!hasPages}>Nieuw boek</button>
      </header>

      {view === "library" ? (
        <section className="home">
          <div className="hero">
            <div className="badge">Magie voor ieder verhaal</div>
            <h1>Van boekpagina naar<br/><span>levend voorleesverhaal.</span></h1>
            <p>Maak een foto van een pagina. De app leest de tekst, maakt er een passende illustratie bij en leest het verhaal hardop voor.</p>

            <label className={`scanButton ${busy ? "disabled" : ""}`}>
              <input
                ref={fileRef}
                type="file"
                accept="image/*"
                capture="environment"
                onChange={(e) => handlePhoto(e.target.files?.[0])}
                disabled={busy}
              />
              <span className="camera">◉</span>
              {busy ? "Even toveren…" : "Scan een boekpagina"}
            </label>

            {message && <div className="message">{message}</div>}
          </div>

          <div className="bookCard">
            <div className="cover">
              <div className="coverStar">✦</div>
              <h2>{book.title}</h2>
              <p>{book.pages.length ? `${book.pages.length} ${book.pages.length === 1 ? "pagina" : "pagina's"}` : "Nog geen pagina's"}</p>
            </div>
            <div className="cardBody">
              <input
                className="titleInput"
                value={book.title}
                maxLength={60}
                onChange={(e) => setBook({ ...book, title: e.target.value })}
                aria-label="Titel van het boek"
              />
              {hasPages ? (
                <>
                  <button className="primary" onClick={() => { setCurrent(0); setView("reader"); }}>
                    ▶ Lees mijn boek
                  </button>
                  <label className="secondary">
                    <input
                      type="file"
                      accept="image/*"
                      capture="environment"
                      onChange={(e) => handlePhoto(e.target.files?.[0])}
                      disabled={busy}
                    />
                    ＋ Voeg pagina toe
                  </label>
                </>
              ) : (
                <p className="tip">Tip: fotografeer één bladzijde tegelijk, recht van boven en met voldoende licht.</p>
              )}
            </div>
          </div>
        </section>
      ) : (
        <section className="reader">
          <div className="readerHeader">
            <button className="ghost" onClick={() => { stopSpeaking(); setView("library"); }}>← Mijn boek</button>
            <span>Pagina {current + 1} van {book.pages.length}</span>
            <button className="dangerText" onClick={removeCurrentPage}>Verwijder</button>
          </div>

          {page && (
            <div className="spread">
              <div className="imagePanel">
                <img src={page.illustration} alt={`AI-illustratie voor pagina ${current + 1}`} />
              </div>
              <div className="textPanel">
                <div className="textScroll">{page.text}</div>
                <button className="readButton" onClick={speaking ? stopSpeaking : readPage}>
                  {speaking ? "■ Stop met voorlezen" : "▶ Lees deze pagina voor"}
                </button>
              </div>
            </div>
          )}

          <div className="readerControls">
            <button
              className="navButton"
              disabled={current === 0}
              onClick={() => { stopSpeaking(); setCurrent((i) => i - 1); }}
            >← Vorige</button>

            <div className="dots">
              {book.pages.map((p, i) => (
                <button key={p.id} className={i === current ? "dot active" : "dot"} onClick={() => { stopSpeaking(); setCurrent(i); }} />
              ))}
            </div>

            {current < book.pages.length - 1 ? (
              <button className="navButton" onClick={() => { stopSpeaking(); setCurrent((i) => i + 1); }}>Volgende →</button>
            ) : (
              <label className={`navButton add ${busy ? "disabled" : ""}`}>
                <input type="file" accept="image/*" capture="environment" onChange={(e) => handlePhoto(e.target.files?.[0])} disabled={busy}/>
                ＋ Pagina
              </label>
            )}
          </div>
          {message && <div className="message floating">{message}</div>}
        </section>
      )}

      <footer>
        AI kan tekst verkeerd lezen. Controleer belangrijke passages. Gebruik alleen boeken en afbeeldingen die je mag verwerken.
      </footer>
    </main>
  );
}

function resizeToDataUrl(file, maxSide) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    const url = URL.createObjectURL(file);
    img.onload = () => {
      try {
        const scale = Math.min(1, maxSide / Math.max(img.width, img.height));
        const canvas = document.createElement("canvas");
        canvas.width = Math.round(img.width * scale);
        canvas.height = Math.round(img.height * scale);
        const ctx = canvas.getContext("2d");
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        URL.revokeObjectURL(url);
        resolve(canvas.toDataURL("image/jpeg", 0.86));
      } catch (e) {
        reject(e);
      }
    };
    img.onerror = () => reject(new Error("De foto kon niet worden geopend."));
    img.src = url;
  });
}

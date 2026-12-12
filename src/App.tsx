import { useEffect, useRef, useState } from "react";
import { Heart, ArrowDown, ArrowUpRight } from "lucide-react";
import World from "./three/World";
import { COPY } from "./config";
import { useRelationship } from "./hooks/useRelationship";
import { useAmbientAudio } from "./audio/useAmbientAudio";

export default function App() {
  const [letterOpen, setLetterOpen] = useState(false);
  const [finale, setFinale] = useState(false);
  const timer = useRelationship();
  const audio = useAmbientAudio();
  const sections = useRef<(HTMLElement | null)[]>([]);

  useEffect(() => {
    const handleKey = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement | null;
      if (target?.closest("button, a[href], input, textarea, select, [contenteditable='true']")) return;
      if (event.code === "Space") { event.preventDefault(); audio.toggle(); }
    };
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [audio.toggle]);

  const goTo = (index: number) => sections.current[index]?.scrollIntoView({ behavior: "smooth", block: "start" });

  return (
    <main className="story">
      <World />
      <div className="film-grain" aria-hidden="true" />
      <section id="beginning" ref={(el) => { sections.current[0] = el; }} className="chapter chapter-opening">
        <div className="chapter-inner opening-inner">
          <p className="overline"><span>21.08.2026</span><i /> LE PREMIER JOUR</p>
          <h1>Oumy<span className="period">.</span><br /><em>Notre histoire.</em></h1>
          <p className="intro-copy">{COPY.main}</p>
          <button className="text-link" onClick={() => goTo(1)}>Descendre dans notre histoire <ArrowDown size={16} /></button>
        </div>
      </section>

      <section id="time" ref={(el) => { sections.current[1] = el; }} className="chapter chapter-time">
        <div className="chapter-inner time-inner">
          <p className="overline">02 <i /> LE TEMPS QUI PASSE</p>
          <h2>Depuis ce jour,<br /><em>chaque seconde compte.</em></h2>
          <p className="section-lead">Le temps avance. Les souvenirs restent.</p>
          <div className="time-stats">
            <div className="stat stat-large"><strong>{timer.totalDays}</strong><span>jours ensemble</span></div>
            <div className="stat"><strong>{timer.months}<small> mois</small></strong><span>et {timer.days} jours</span></div>
            <div className="stat"><strong>{timer.weeks}<small> sem.</small></strong><span>et {timer.weekDays} jours</span></div>
            <div className="stat"><strong>{String(timer.hours).padStart(2,"0")}:{String(timer.minutes).padStart(2,"0")}:{String(timer.seconds).padStart(2,"0")}</strong><span>heures · minutes · secondes</span></div>
          </div>
          <p className="milestone-note">Prochain moisiversaire : <b>{timer.nextDate}</b> · dans {timer.daysToNext} jours</p>
        </div>
      </section>

      <section id="words" ref={(el) => { sections.current[2] = el; }} className="chapter chapter-words">
        <div className="chapter-inner words-inner">
          <p className="overline">03 <i /> QUELQUES MOTS</p>
          <div className="quote-mark">“</div>
          <blockquote>Depuis le premier instant, tu illumines mon quotidien d'une douceur infinie.</blockquote>
          <p className="dedication">POUR TOI, OUMY <Heart size={13} fill="currentColor" /></p>
        </div>
      </section>

      <section id="letter" ref={(el) => { sections.current[3] = el; }} className="chapter chapter-letter">
        <div className="chapter-inner letter-inner">
          <p className="overline">04 <i /> À CŒUR OUVERT</p>
          <p className="section-lead">Certains mots méritent qu'on prenne le temps de les ouvrir.</p>
          <button className={`letter-object ${letterOpen ? "is-open" : ""}`} onClick={() => setLetterOpen((value) => !value)} aria-expanded={letterOpen} aria-label={letterOpen ? "Refermer la lettre" : "Ouvrir la lettre"}>
            <span className="letter-base" /><span className="letter-flap" /><span className="letter-seal">♥</span>
          </button>
          <p className="letter-instruction">{letterOpen ? "UNE LETTRE ÉCRITE AVEC LE CŒUR" : "OUVRIR LA LETTRE"}</p>
          {letterOpen && <article className="letter-copy">{COPY.letter.replace("113 jours", `${timer.totalDays} jours`)}</article>}
        </div>
      </section>

      <section id="forever" ref={(el) => { sections.current[4] = el; }} className="chapter chapter-ending">
        <div className="chapter-inner ending-inner">
          <p className="overline">05 <i /> ET LA SUITE</p>
          <div className="ending-heart"><Heart fill="currentColor" strokeWidth={0} /></div>
          <h2>Ce n'est que<br /><em>le début.</em></h2>
          <p className="ending-copy">Oumy ❤️ Mon plus beau présent et mon plus bel avenir.</p>
          <button className="text-link" onClick={() => setFinale((value) => !value)}>{finale ? "Garder ce moment" : "Garder ce moment"} <Heart size={15} fill={finale ? "currentColor" : "none"} /></button>
          {finale && <p className="ending-signature">À ÉCRIRE, ENSEMBLE.</p>}
          <button className="back-to-top" onClick={() => goTo(0)}><ArrowUpRight size={15} /> Revenir au début</button>
        </div>
      </section>

    </main>
  );
}

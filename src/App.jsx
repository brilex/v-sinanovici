import React, { useState, useEffect } from "react";
import vaktijaData from "./vaktija2026_final.json";
import { DZAMAT } from "../dzamat.config.js";

const VaktijaBorovnica = () => {
  // Pomoćna funkcija za ključ (YYYY-MM-DD)
  const getTodayKey = (date) => date.toISOString().split("T")[0];

  const [now, setNow] = useState(new Date());

  // Odmah učitavamo podatke za danas bez čekanja na useEffect
  const [vremena, setVremena] = useState(() => {
    const today = getTodayKey(new Date());
    return vaktijaData[today] || null;
  });

  const [activeVakatIdx, setActiveVakatIdx] = useState(-1);
  const [nextVakatIdx, setNextVakatIdx] = useState(-1);

  const imena = [
    "Zora",
    "Iz. sunca",
    "Podne",
    "Ikindija",
    "Akšam",
    "Jacija",
  ];
  const arapski = [
    "الفجر",
    "الشروق",
    "الظهر",
    "العصر",
    "المغرب",
    "العشاء",
  ];

  // EU pravilo: ljetno vrijeme od zadnje nedjelje u martu do zadnje nedjelje u oktobru.
  // Kalendarski (ne oslanja se na TV timezone postavke).
  const zadnjaNedjelja = (year, month) => {
    const d = new Date(year, month + 1, 0);
    d.setDate(d.getDate() - d.getDay());
    return d;
  };
  const isLjetnoVrijeme = (date) => {
    const y = date.getFullYear();
    return date >= zadnjaNedjelja(y, 2) && date < zadnjaNedjelja(y, 9);
  };

  // Podne fiksno: ljeti 13:00, zimi 12:00
  const podneFiksno = isLjetnoVrijeme(now) ? "13:00" : "12:00";

  const prikazVremena = vremena
    ? [
        vremena[0],
        vremena[1],
        podneFiksno,
        vremena[3],
        vremena[4],
        vremena[5],
        vremena[6],
      ]
    : null;
  const mjeseciNas = [
    "Januar",
    "Februar",
    "Mart",
    "April",
    "Maj",
    "Juni",
    "Juli",
    "August",
    "Septembar",
    "Oktobar",
    "Novembar",
    "Decembar",
  ];

  // 1. SAT I OSVJEŽAVANJE DANA
  useEffect(() => {
    const timer = setInterval(() => {
      const d = new Date();
      setNow(d);

      // Ako je tačno ponoć i jedna sekunda, osvježi podatke za novi dan
      if (d.getHours() === 0 && d.getMinutes() === 0 && d.getSeconds() === 1) {
        const noviDan = getTodayKey(d);
        if (vaktijaData[noviDan]) setVremena(vaktijaData[noviDan]);
      }

      // Hard refresh u 02:00 za stabilnost
      if (d.getHours() === 2 && d.getMinutes() === 0 && d.getSeconds() === 0) {
        window.location.reload();
      }
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  // 2. LOGIKA ZA AKTIVNI I SLJEDEĆI VAKAT (Bez setVremena unutra!)
  useEffect(() => {
    if (!prikazVremena) return;

    const currMin = now.getHours() * 60 + now.getMinutes();

    // Aktivni vakat
    let aIdx = -1;
    for (let i = 0; i < 6; i++) {
      if (!prikazVremena[i]) continue;
      const [h, m] = prikazVremena[i].split(":").map(Number);
      if (currMin >= h * 60 + m) aIdx = i;
    }
    setActiveVakatIdx(aIdx);

    // Sljedeći vakat
    let nIdx = -1;
    for (let i = 0; i < 6; i++) {
      if (!prikazVremena[i]) continue;
      const [h, m] = prikazVremena[i].split(":").map(Number);
      if (h * 60 + m > currMin) {
        nIdx = i;
        break;
      }
    }
    setNextVakatIdx(nIdx);
  }, [now, vremena]);

  const izracunajPreostalo = () => {
    if (!prikazVremena) return "00:00:00";
    let vakatDatum;
    if (nextVakatIdx !== -1) {
      const [sati, minuti] = prikazVremena[nextVakatIdx].split(":").map(Number);
      vakatDatum = new Date(now);
      vakatDatum.setHours(sati, minuti, 0, 0);
    } else {
      // Poslije Jacije — odbrojavaj do sutrašnje Zore
      const sutra = new Date(now);
      sutra.setDate(sutra.getDate() + 1);
      const sutraVremena = vaktijaData[getTodayKey(sutra)];
      if (!sutraVremena) return "00:00:00";
      const [sati, minuti] = sutraVremena[0].split(":").map(Number);
      vakatDatum = sutra;
      vakatDatum.setHours(sati, minuti, 0, 0);
    }
    const razlika = vakatDatum - now;
    if (razlika <= 0) return "00:00:00";
    const h = Math.floor(razlika / (1000 * 60 * 60));
    const m = Math.floor((razlika % (1000 * 60 * 60)) / (1000 * 60));
    const s = Math.floor((razlika % (1000 * 60)) / 1000);
    return `${h.toString().padStart(2, "0")}:${m.toString().padStart(2, "0")}:${s.toString().padStart(2, "0")}`;
  };

  if (!vremena)
    return (
      <div className="bg-black h-screen flex items-center justify-center text-white">
        Učitavam vaktiju...
      </div>
    );


    
    // Provjeravamo da li je ekran manji od 768px (tableti i telefoni)
const isMobile = typeof window !== 'undefined' && window.innerWidth < 768;



const wrapperStyle = {
    backgroundImage: isMobile 
      ? `url('/dzamija.jpg')` 
      : `url('/dzamija-rotated.jpg')`,
    backgroundSize: "cover",
    backgroundPosition: "center",
    backgroundRepeat: "no-repeat"
  };

  const contentStyle = isMobile 
    ? { width: "100%", height: "100vh", transform: "none" }
    : { 
        width: "100vh", 
        height: "100vw", 
        transform: "rotate(90deg)", 
        transformOrigin: "center center" 
      };

  return (
   <div 
      className="fixed inset-0 bg-black flex items-center justify-center overflow-hidden font-sans" 
      style={wrapperStyle} // Korištenje wrapperStyle
    >
      <div 
        className="relative bg-[#121212]/30 flex flex-col p-[2.5vh]  border border-white/10" 
        style={contentStyle} // Korištenje contentStyle
      >
        {/* HEADER */}
        <div className="h-[9%] md:h-[8%] rounded-[2vh] bg-[#1e1e1e]/20 flex items-center justify-center gap-[4vh] mb-[1.5vh] px-4 md:px-0">
          <div className="text-center">
           
            <div>
              <h5 className="text-[1.4vh] md:text-[2.6vh] font-bold text-gray-200 uppercase tracking-[0.2em] leading-none pt-1">
                {DZAMAT.medZlis}
              </h5>
            </div>
            <h4 className="text-[1.3vh] md:text-[2.5vh] font-serif italic text-[#fff] mt-1">
              {DZAMAT.punoIme}
            </h4>
          </div>
        </div>

        {/* SAT */}
        <div className="h-[9%] bg-[#1e1e1e]/20  rounded-[2vh]  flex justify-center items-center mb-[1.5vh] border border-white/5">
          <h1 className="text-[7vh] md:text-[10vh] font-semibold text-gray-300 tabular-nums tracking-tighter ">
            {now.toLocaleTimeString("bs-BA")}
          </h1>
        </div>

        {/* DATUM BLOK */}
        <div className="h-[5%] flex gap-[2vh] mb-[1.5vh]">
          <div className="flex-1 bg-[#1e1e1e]/20  rounded-[2vh] flex items-center justify-center">
            <span className="text-[1.6vh] md:text-[2.3vh] font-bold text-gray-300 uppercase tracking-tight">
              {now.getDate()}. {mjeseciNas[now.getMonth()]} {now.getFullYear()}.
            </span>
          </div>
          <div className="flex-1 bg-[#1e1e1e]/20 rounded-[2vh] flex items-center justify-center">
            <span className="text-[1.6vh] md:text-[2.3vh] font-black text-gray-300 uppercase tracking-widest text-center px-4">
              {prikazVremena[6] || "---"}
            </span>
          </div>
        </div>

        {/* TABELA */}
        <div className="flex-1 bg-[#1e1e1e]/20  rounded-[2vh]  flex flex-col overflow-hidden mb-[1.5vh] border border-white/5">
          <div className="bg-[#008348]/50 py-[1vh] text-center text-white text-[1.5vh] md:text-[2.2vh] font-bold uppercase tracking-[0.5em]">
            Vrijeme Namaza
          </div>
          <div className="flex-1 flex flex-col justify-between py-[0.5vh]">
            {imena.map((ime, i) => {
              const isActive = i === activeVakatIdx;
              let prikazIme = ime;
              if (i === 2 && now.getDay() === 5) {
                prikazIme = "Džuma";
              }
              return (
                <div
                  key={ime}
                  className={`flex-1 grid grid-cols-3 items-center px-[10%] transition-all duration-500 ${isActive ? "bg-[#008348]/20  shadow-inner scale-[1.02] z-10" : "border-b border-white/5"}`}
                >
                  <span
                    className={`text-[1.6vh] md:text-[3.5vh] ${isActive ? "text-white font-semibold" : "text-gray-300 font-medium"}`}
                  >
                    {prikazIme}
                  </span>
                  <span
                    className={`text-[2vh] md:text-[7vh] text-center font-semibold tabular-nums ${isActive ? "text-white" : "text-gray-300"}`}
                  >
                    {prikazVremena[i]}
                  </span>
                  <span
                    className={`text-[1.4vh] md:text-[3.5vh] text-right font-bold ${isActive ? "text-white" : "text-[#8B7355]"}`}
                  >
                    {arapski[i]}
                  </span>
                </div>
              );
            })}
          </div>
        </div>

        {/* ODBROJAVANJE */}
        <div className="h-[10%] bg-black/20  rounded-[2.5vh] p-4 text-center mb-[1.5vh] flex flex-col justify-center">
          <h2 className="text-[1.5vh] md:text-[2.2vh] font-bold uppercase tracking-[0.4em] text-[#fff]">
            {nextVakatIdx === -1
              ? "Zora"
              : nextVakatIdx === 2 && now.getDay() === 5
                ? "Džuma"
                : imena[nextVakatIdx]}{" "}
            NASTUPA ZA
          </h2>
          <div className="text-[5vh] md:text-[8vh] font-semibold text-white tabular-nums leading-none mt-2">
            {izracunajPreostalo()}
          </div>
        </div>

        <div className="h-[5%] bg-[#008348]/70  rounded-[2vh] flex items-center justify-center border text-gray-200 relative">
          <p className="text-[1.4vh] md:text-[2.5vh] tracking-[0.1em] font-medium uppercase">
            Dobrodošli u džemat
            <span className="font-black ml-2 text-[#ffffff]">{DZAMAT.ime.toUpperCase()}</span>
          </p>
          <button
            onClick={() => window.location.reload()}
            aria-label="Osvježi aplikaciju"
            className="absolute right-[2vh] top-1/2 -translate-y-1/2 p-[1vh] rounded-full hover:bg-white/10 active:bg-white/20 transition-colors"
          >
            <svg
              xmlns="http://www.w3.org/2000/svg"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.5"
              strokeLinecap="round"
              strokeLinejoin="round"
              className="w-[2.2vh] h-[2.2vh] md:w-[3.5vh] md:h-[3.5vh] text-white"
            >
              <path d="M3 12a9 9 0 0 1 15.5-6.4L21 8" />
              <path d="M21 3v5h-5" />
              <path d="M21 12a9 9 0 0 1-15.5 6.4L3 16" />
              <path d="M3 21v-5h5" />
            </svg>
          </button>
        </div>
      </div>
    </div>
  );
};

export default VaktijaBorovnica;

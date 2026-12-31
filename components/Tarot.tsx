"use client";

import { useCallback, useEffect, useRef, useState, type CSSProperties } from "react";
import { Back, Front, imageOf } from "./CardView";
import type { Topic } from "@/lib/card";
import { deck } from "@/lib/deck";
import { lineOf } from "@/lib/line";
import { questions, themes, type Question, type Theme } from "@/lib/life/questions";
import type { Situation } from "@/lib/love/text";
import { decode, encode, isDraw, localDate, lovePositions, positions, shuffle, situations, summarize, topics, type Draw, type Spread } from "@/lib/reading";

type Phase = "home" | "ask" | "pick" | "read";
type Love = typeof import("@/lib/love");
type Life = typeof import("@/lib/life");
const FAN = 12;
const DAILY = "tarot-daily";

const hints = [["love", "마음과 관계"], ["work", "일과 배움"], ["money", "돈과 살림"]] as const;

/** top: 4:3으로 자를 때 보일 부분의 위쪽 끝(카드 높이의 %) */
const scenes = {
  second: { id: 9, top: 4.5 },
  child: { id: 41, top: 34 },
  couple: { id: 37, top: 9 },
  love: { id: 6, top: 5 },
} as const;
const Picture = ({ id, top }: { id: number; top: number }) =>
  <span className="pic" style={{ "--top": `-${top}%` } as CSSProperties}><img src={`/mucha/${id}.jpg`} width={630} height={1120} alt="" /></span>;

// top: 표지에 보일 부분의 위쪽 끝(카드 높이의 %). 그림을 바꾸면 인물이나 상징이 잘리지 않는지 확인해 다시 맞춘다.
const covers = [
  { kind: "three", id: 38, top: 5, title: "세 장 펼치기", hint: "과거, 현재, 미래" },
  { kind: "life", id: 9, top: 4.5, title: "나를 위한 질문", hint: "인생 2막, 자녀, 부부 이야기" },
  { kind: "love", id: 6, top: 5, title: "연애운", hint: "내 마음, 걸림돌, 조언" },
] as const;

// 사생활 보호 모드 등으로 저장소가 막혀 있어도 앱은 계속 동작해야 한다.
const load = (key: string) => { try { return localStorage.getItem(key); } catch { return null; } };
const save = (key: string, value: string) => { try { localStorage.setItem(key, value); } catch {} };

function loadDaily(): Draw | null {
  try {
    const v = JSON.parse(load(DAILY) ?? "null");
    return v?.date === localDate() && isDraw(v.draw) ? v.draw : null;
  } catch { return null; }
}

export default function Tarot() {
  const [phase, setPhase] = useState<Phase>("home");
  const [topic, setTopic] = useState<Topic>("all");
  const [spread, setSpread] = useState<Spread>("one");
  const [situation, setSituation] = useState<Situation>("solo");
  const [love, setLove] = useState<Love | null>(null);
  const [life, setLife] = useState<Life | null>(null);
  const [question, setQuestion] = useState<Question>(questions[0]);
  const [theme, setTheme] = useState<Theme>("second");
  const [failed, setFailed] = useState(false);
  const [fan, setFan] = useState<Draw[]>([]);
  const [picked, setPicked] = useState<number[]>([]);
  const [draws, setDraws] = useState<Draw[]>([]);
  const [open, setOpen] = useState<boolean[]>([]);
  const [at, setAt] = useState(0); // 결과에서 보고 있는 카드. draws.length이면 종합 풀이
  const [shared, setShared] = useState(false);
  const [daily, setDaily] = useState<Draw | null>(null);
  const [notice, setNotice] = useState("");
  const [zoom, setZoom] = useState<Draw | null>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  const heading = useRef<HTMLHeadingElement>(null);
  const moved = useRef(false);
  const swipe = useRef<[number, number] | null>(null);

  const sync = useCallback(() => {
    const link = decode(window.location.search);
    setDaily(loadDaily());
    setNotice("");
    setShared(!!link);
    if (link) {
      setTopic(link.topic);
      if (link.situation) setSituation(link.situation);
      if (link.question) { setQuestion(link.question); setTheme(link.question.theme); }
      setSpread(link.question ? "life" : link.situation ? "love" : link.draws.length === 1 ? "one" : "three");
      setDraws(link.draws);
      setOpen(link.draws.map(() => true));
      setAt(0);
      setPhase("read");
    } else setPhase("home");
  }, []);

  useEffect(() => {
    sync();
    window.addEventListener("popstate", sync);
    return () => window.removeEventListener("popstate", sync);
  }, [sync]);

  // 연애운과 질문별 글은 양이 많아 필요할 때만 내려받는다.
  const loadTexts = useCallback(() => {
    setFailed(false);
    if (spread === "love") import("@/lib/love").then(setLove, () => setFailed(true));
    if (spread === "life") import("@/lib/life").then(setLife, () => setFailed(true));
  }, [spread]);
  useEffect(loadTexts, [loadTexts]);

  useEffect(() => {
    if (!moved.current) return;
    window.scrollTo(0, 0);
    heading.current?.focus({ preventScroll: true });
  }, [phase]);

  useEffect(() => { if (zoom) dialog.current?.showModal(); }, [zoom]);
  // 확대한 채 뒤로 가면 화면이 바뀌므로 확대도 함께 닫는다.
  useEffect(() => setZoom(null), [phase, draws]);

  // 카드 앞에 서면 잠깐 뒷면을 보여준 뒤 저절로 뒤집는다.
  const waiting = phase === "read" && at < draws.length && !open[at];
  useEffect(() => {
    if (!waiting) return;
    const timer = setTimeout(() => flip(at), 900);
    return () => clearTimeout(timer);
  }, [waiting, at]);

  // 주제를 고르면 아래에 나타난 글이 가려지지 않게 한다.
  useEffect(() => { if (topic !== "all" && moved.current) document.querySelector(".scene .topic")?.scrollIntoView({ block: "nearest", behavior: "smooth" }); }, [topic]);

  function flip(i: number) { setOpen((o) => o.map((v, k) => v || k === i)); }
  function show(i: number) {
    if (i < 0 || i > (draws.length > 1 ? draws.length : 0)) return;
    setNotice("");
    setAt(i);
    // 기다리지 않고 종합으로 건너뛰어도 모든 카드를 연 것으로 본다.
    if (i === draws.length) setOpen(draws.map(() => true));
    window.scrollTo(0, 0);
  }
  function go(next: Phase) { moved.current = true; setNotice(""); setPhase(next); }
  function home() {
    window.history.replaceState(null, "", window.location.pathname);
    setShared(false);
    setDaily(loadDaily());
    go("home");
  }
  function ask(kind: "love" | "life") {
    window.history.replaceState(null, "", window.location.pathname);
    setSpread(kind);
    go("ask");
  }
  /** fresh: 오늘 이미 뽑았어도 새로 뽑는다. 새 카드를 고를 때까지 앞의 카드는 남아 있다. */
  function start(kind: Spread, fresh = false) {
    window.history.pushState(null, "", window.location.pathname);
    setSpread(kind);
    setShared(false);
    // 화면을 켜둔 채 자정이 지났을 수 있어 누르는 순간의 날짜로 다시 확인한다.
    const today = kind === "one" && !fresh ? loadDaily() : null;
    if (today) { setDraws([today]); setOpen([true]); setAt(0); go("read"); return; }
    setFan(shuffle().slice(0, FAN));
    setPicked([]);
    go("pick");
  }
  function pick(i: number) {
    const need = spread === "one" ? 1 : 3;
    if (picked.includes(i) || picked.length >= need) return;
    setPicked([...picked, i]);
  }
  // 마지막 카드가 자리에 놓이는 모습을 보여준 뒤 결과로 넘어간다.
  const ready = phase === "pick" && picked.length === (spread === "one" ? 1 : 3);
  useEffect(() => {
    if (!ready) return;
    const timer = setTimeout(finish, 600);
    return () => clearTimeout(timer);
  }, [ready]);
  function finish() {
    const result = picked.map((k) => fan[k]);
    if (spread === "one") save(DAILY, JSON.stringify({ date: localDate(), draw: result[0] }));
    setDraws(result);
    // 뒤집을 때 그림이 늦게 뜨지 않도록 미리 받아 둔다.
    for (const d of result) new Image().src = imageOf(d.id);
    setOpen(result.map(() => false));
    setAt(0);
    go("read");
  }
  async function share() {
    const url = window.location.origin + window.location.pathname + encode(draws, topic, spread === "love" ? situation : undefined, spread === "life" ? question.id : undefined);
    const text = (spread === "life" ? question.text + "\n" : "") + draws.map((d) => deck[d.id].ko + (d.reversed ? " (역방향)" : "")).join(", ") + (spread === "one" ? "\n" + lineOf(draws[0]) : "");
    if (navigator.share) {
      try { await navigator.share({ title: "타로 결과", text, url }); return; }
      catch (e) { if ((e as Error).name === "AbortError") return; }
    }
    try { await navigator.clipboard.writeText(`${text}\n${url}`); setNotice("결과 링크를 복사했어요."); }
    catch { setNotice(`이 주소를 복사해 주세요: ${url}`); }
  }

  const topicPicker = (
    <div className="ask-topic" role="group" aria-labelledby="ask-topic">
      <h3 id="ask-topic">{at < draws.length ? "이 카드로" : "세 장으로"} 더 알고 싶은 것은?</h3>
      <div className="trio">
        {hints.map(([id, hint]) => (
          <button key={id} aria-pressed={topic === id} onClick={() => setTopic(topic === id ? "all" : id)}><b>{topics.find((t) => t.id === id)!.label}</b>{hint}</button>
        ))}
      </div>
    </div>
  );
  const situationPicker = (
    <fieldset className="chips">
      <legend>상황 바꿔 보기</legend>
      {situations.map((s) => (
        <label key={s.id}><input type="radio" name="situation" checked={situation === s.id} onChange={() => setSituation(s.id)} /><span>{s.label}</span></label>
      ))}
    </fieldset>
  );
  const places = spread === "love" ? lovePositions
    : spread === "life" ? question.places.map((label, i) => ({ label, lead: "", reversed: lovePositions[i].reversed }))
    : positions.map((p) => ({ ...p, reversed: "" }));
  const deep = spread === "love" ? love : spread === "life" ? life : null;
  const top = <div className="top"><button onClick={home}><span aria-hidden="true">←</span> 처음으로</button></div>;

  if (phase === "home") return (
    <main className="home">
      <section className="today">
        <button className="card" onClick={() => start("one")} aria-label={daily ? `오늘의 카드 ${deck[daily.id].ko}, 풀이 보기` : "오늘의 카드 뽑기"}>
          {daily ? <Front draw={daily} /> : <span className="front"><Back /></span>}
        </button>
        <div>
          <p className="lead">{daily ? "오늘 뽑은 카드" : "오늘의 카드"}</p>
          <h1 ref={heading} tabIndex={-1}>{daily ? lineOf(daily) : "오늘, 어떤 카드를 만날까요?"}</h1>
          <p>{daily ? `${deck[daily.id].ko}${daily.reversed ? ", 역방향" : ""}` : "마음속에 떠오르는 것 하나면 충분해요."}</p>
          <button className="cta" onClick={() => start("one")}>{daily ? "풀이 보기" : "오늘의 카드 뽑기"}</button>
          {daily && <button className="redraw" onClick={() => start("one", true)}>다시 뽑기</button>}
        </div>
      </section>
      <section>
        <h2>조금 더 깊이 보고 싶다면</h2>
        <div className="covers">
          {covers.map((c) => (
            <button key={c.kind} onClick={() => { if (c.kind === "three") return start("three"); setTheme("second"); ask(c.kind); }}>
              <Picture id={c.id} top={c.top} />
              <span className="text"><b>{c.title}</b>{c.hint}</span>
            </button>
          ))}
        </div>
      </section>
    </main>
  );

  // 홈에서 누른 표지 그림이 그대로 이어지는 화면. 주제를 바꾸면 그림도 바뀐다.
  if (phase === "ask") return (
    <main className="ask">
      {top}
      <div className="gate">
        <Picture key={spread === "life" ? theme : "love"} {...(spread === "life" ? scenes[theme] : scenes.love)} />
        <div>
          <p className="lead">{spread === "life" ? "나를 위한 질문" : "연애운"}</p>
          <h1 ref={heading} tabIndex={-1}>{spread === "life" ? "어떤 이야기를 나눠볼까요?" : "지금 어떤 상황인가요?"}</h1>
          {spread === "life" && (
            <div className="trio" role="group" aria-label="주제">
              {themes.map((t) => <button key={t.id} aria-pressed={theme === t.id} onClick={() => setTheme(t.id)}><b>{t.label}</b></button>)}
            </div>
          )}
          <div className="rows">
            {spread === "life"
              ? questions.filter((q) => q.theme === theme).map((q) => <button key={q.id} onClick={() => { setQuestion(q); start("life"); }}><b>{q.text}</b></button>)
              : situations.map((s) => <button key={s.id} onClick={() => { setSituation(s.id); start("love"); }}><b>{s.label}</b>{s.hint}</button>)}
          </div>
        </div>
      </div>
    </main>
  );

  if (phase === "pick") return (
    <main className="pick">
      {top}
      <h1 ref={heading} tabIndex={-1} aria-live="polite">{spread === "one" ? "마음이 가는 한\u00a0장을 골라주세요" : `${["첫", "두", "세"][Math.min(picked.length, 2)]} 번째 카드, ${places[Math.min(picked.length, 2)].label}`}</h1>
      <p>{spread === "life" ? question.text : spread === "one" ? "떠오르는 질문이 없어도 괜찮아요." : "마음이 가는 한 장을 골라주세요."}</p>
      <div className="fan">
        {fan.map((_, i) => (
          <button key={i} className={picked.includes(i) ? "gone" : ""} disabled={picked.includes(i)} onClick={() => pick(i)}
            style={{ "--i": i, "--half": i % 6, "--row": Math.floor(i / 6) } as CSSProperties} aria-label={`${i + 1}번째 카드 고르기`}><Back /></button>
        ))}
      </div>
      {spread !== "one" && (
        <ol className="slots">
          {places.map((p, i) => (
            <li key={i} className={i < picked.length ? "set" : i === picked.length ? "next" : ""}><span><Back key={i < picked.length ? "set" : "empty"} /></span>{p.label}</li>
          ))}
        </ol>
      )}
      <button className="again" onClick={() => { setFan(shuffle().slice(0, FAN)); setPicked([]); }}>다시 섞기</button>
    </main>
  );

  const many = draws.length > 1, d = draws[at] as Draw | undefined;
  const title = spread === "life" ? question.text : shared ? "공유받은 카드" : spread === "one" ? "오늘의 카드" : spread === "love" ? "연애운" : "과거, 현재, 미래";
  const c = d && deck[d.id], k = d?.reversed ? 1 : 0;
  const coreOf = (v: Draw) => spread === "love" ? love?.loveCore(v.id, situation) : spread === "life" ? life?.lifeCore(v, question) : lineOf(v);
  const core = d && coreOf(d);
  /** 카드 한 장의 풀이. 한 장씩 볼 때와 함께 볼 때 같은 글을 쓴다. */
  const textOf = (v: Draw, i: number) => deep ? <>
    <p>{spread === "love" ? love!.loveText(v, i, situation) : life!.lifeText(v, i, question)}</p>
    {v.reversed && places[i].reversed && <p>{places[i].reversed}</p>}
  </> : <p>{deck[v.id].text.all[v.reversed ? 1 : 0]}</p>;
  const topicOf = (v: Draw) => topic !== "all" && <div className="topic" key={topic}>
    <h3>{topics.find((t) => t.id === topic)!.label}</h3><p>{deck[v.id].text[topic][v.reversed ? 1 : 0]}</p>
  </div>;
  const stuck = (spread === "love" || spread === "life") && !deep && (failed
    ? <div className="actions"><button onClick={loadTexts}>해석을 불러오지 못했어요. 다시 시도</button></div>
    : <p>해석을 불러오고 있어요.</p>);

  return (
    <main className={`read ${spread}`}>
      {top}
      <h1 ref={heading} tabIndex={-1}>{title}</h1>
      {many && (
        <nav className="steps" aria-label="카드 넘겨 보기">
          {[...places.map((p) => p.label), "함께 보기"].map((label, i) => (
            <button key={i} className={i <= at ? "on" : ""} aria-current={i === at ? "step" : undefined} onClick={() => show(i)}>{label}</button>
          ))}
        </nav>
      )}
      {d && c ? (
        <div className="scene" key={at}>
          <div className="stage"
            onTouchStart={(e) => { swipe.current = e.touches.length === 1 ? [e.touches[0].clientX, e.touches[0].clientY] : null; }}
            onTouchEnd={(e) => {
              if (!swipe.current) return;
              const x = e.changedTouches[0].clientX - swipe.current[0], y = e.changedTouches[0].clientY - swipe.current[1];
              if (many && Math.abs(x) > 50 && Math.abs(x) > Math.abs(y) * 1.5) show(at + (x < 0 ? 1 : -1));
            }}>
            <button className={open[at] ? "flip open" : "flip"} onClick={() => open[at] ? setZoom(d) : flip(at)}
              aria-label={open[at] ? `${c.ko}, ${d.reversed ? "역방향" : "정방향"}, 크게 보기` : "카드 뒤집기"}>
              <span className="inner"><span className="back"><Back /></span><Front draw={d} /></span>
            </button>
          </div>
          <div className="result" aria-live="polite">
            {open[at] && (
              <article>
                {core && <p className="line">{core}</p>}
                {many && <p className="lead">{places[at].lead || places[at].label}</p>}
                <h2>{c.ko} <small>{c.en}, {d.reversed ? "역방향" : "정방향"}</small></h2>
                {spread === "love" || spread === "life" ? stuck || <>
                  {textOf(d, at)}
                  {spread === "love" && situationPicker}
                </> : <>
                  <ul className="keys">{c.keywords[k].split(", ").map((w) => <li key={w}>{w}</li>)}</ul>
                  {textOf(d, at)}
                  {topicPicker}
                  {topicOf(d)}
                </>}
              </article>
            )}
          </div>
        </div>
      ) : (
        <div className="together">
          <div className="table">
            {draws.map((v, i) => (
              <button key={v.id} onClick={() => show(i)} aria-label={`${places[i].label}, ${deck[v.id].ko}, 풀이 다시 보기`}>
                <Front draw={v} /><span className="mark">{places[i].label}</span>
              </button>
            ))}
          </div>
          {stuck || <section className="sum">
            <h2>세 장을 함께 보면</h2>
            {(spread === "love" ? love!.summarizeLove(draws) : spread === "life" ? life!.summarizeLife(draws, question) : summarize(draws)).map((t) => <p key={t}>{t}</p>)}
            {spread === "life" && <p className="close">{question.close}</p>}
          </section>}
          {!stuck && <section className="whole">
            <h2>한 장씩 풀어보면</h2>
            {spread === "three" && topicPicker}
            {draws.map((v, i) => (
              <article key={v.id}>
                <p className="lead">{places[i].label}, {deck[v.id].ko}{v.reversed ? " 역방향" : ""}</p>
                <h3>{coreOf(v)}</h3>
                {textOf(v, i)}
                {spread === "three" && topicOf(v)}
              </article>
            ))}
            {spread === "love" && situationPicker}
          </section>}
          {deep && <p className="care">타로는 마음을 돌아보는 도구예요. 혼자 견디기 힘든 날에는 자살예방 상담전화 109, {spread === "life" ? "가족" : "연인"}에게 위협을 느낀다면 여성긴급전화 1366이 24시간 열려 있어요.</p>}
        </div>
      )}
      <div className="bar">
        <p role="status">{notice}</p>
        {many && at < draws.length ? <button className="main" onClick={() => show(at + 1)}>{at + 1 < draws.length ? `다음 카드, ${places[at + 1].label}` : "세 장 함께 보기"}</button>
          : shared ? <button className="main" onClick={home}>나도 뽑아보기</button>
          : open.every(Boolean) && <>
            <button className="main" onClick={share}>공유하기</button>
            <button onClick={() => start(spread, true)}>다시 뽑기</button>
            {spread === "life" && <button onClick={() => ask("life")}>다른 질문</button>}
          </>}
      </div>
      {zoom && (
        <dialog ref={dialog} className="zoom" aria-label={`${deck[zoom.id].ko} 크게 보기`} onClose={() => setZoom(null)} onClick={() => dialog.current?.close()}>
          <Front draw={zoom} />
          <button>닫기</button>
        </dialog>
      )}
    </main>
  );
}

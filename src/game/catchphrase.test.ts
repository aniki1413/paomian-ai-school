import { describe, expect, it } from "vitest";
import { CATCHPHRASE_VOICE_GAIN_DB, CATCHPHRASES, hasCatchphrase, splitCatchphrase, withCatchphrase } from "./catchphrase";
import { BUDDY_CHEER, CORRECT_LINES, WRONG_LINES, cheerFor } from "./cheer";
import { BUDDIES } from "./content";
import { EPISODES } from "./episodes";
import type { BuddyId } from "./types";

const VOICED = ["ohru", "idee", "goose"] as const;
const FAMILY: BuddyId[] = ["dad", "mom", "lizhang", "ligan"];
const FORMAL = Object.values(CATCHPHRASES);
const VARIANTS = ["喵～", "喵~", "喵〜", "咕嚕", "矮鵝！", "矮鵝!"];

describe("withCatchphrase", () => {
  it("adds the formal ending once and leaves other speakers alone", () => {
    const cat = "問題聽懂了，本貓再睜另一隻眼。";
    const goose = "加我的！永遠給我蛋糕！";
    expect(withCatchphrase("ohru", cat)).toBe(`${cat}喵～`);
    expect(withCatchphrase("ohru", withCatchphrase("ohru", cat))).toBe(`${cat}喵～`);
    expect(withCatchphrase("goose", goose)).toBe(`${goose}矮鵝！`);
    expect(withCatchphrase("goose", withCatchphrase("goose", goose))).toBe(`${goose}矮鵝！`);
    expect(withCatchphrase("idee", "圓圓的重點，記在肚子裡。")).toBe("圓圓的重點，記在肚子裡。咕嚕");
    expect(withCatchphrase("dad", "做決定前，先觀察。")).toBe("做決定前，先觀察。");
    expect(withCatchphrase("mom", "慢慢看，不急。")).toBe("慢慢看，不急。");
    expect(withCatchphrase("lizhang", "我來整理。")).toBe("我來整理。");
    expect(withCatchphrase("ligan", "這題我也好想知道！")).toBe("這題我也好想知道！");
    expect(withCatchphrase("narrator", "客廳桌上，有一個會發亮的小盒子。")).toBe("客廳桌上，有一個會發亮的小盒子。");
    expect(withCatchphrase("box", "會下草莓雨，記得帶盤子。")).toBe("會下草莓雨，記得帶盤子。");
  });

  it("keeps a sentence that already ends with any accepted spelling", () => {
    expect(withCatchphrase("ohru", "本貓閉眼。喵～")).toBe("本貓閉眼。喵～");
    expect(withCatchphrase("ohru", "本貓閉眼。喵~")).toBe("本貓閉眼。喵~");
    expect(withCatchphrase("ohru", "本貓閉眼。喵〜")).toBe("本貓閉眼。喵〜");
    expect(withCatchphrase("idee", "記在肚子裡咕嚕")).toBe("記在肚子裡咕嚕");
    expect(withCatchphrase("goose", "永遠給我蛋糕！矮鵝！")).toBe("永遠給我蛋糕！矮鵝！");
    expect(withCatchphrase("goose", "永遠給我蛋糕！矮鵝!")).toBe("永遠給我蛋糕！矮鵝!");
    expect(hasCatchphrase("ohru", "喵~")).toBe(true);
    expect(hasCatchphrase("dad", "做決定前，先觀察。喵～")).toBe(false);
  });
});

describe("splitCatchphrase", () => {
  it("splitCatchphrase keeps the last character with the tail", () => {
    expect(splitCatchphrase("ohru", "本貓把眼睛閉上。這聽起來不對。喵～")).toEqual({
      body: "本貓把眼睛閉上。這聽起來不對",
      tail: "。喵～",
    });
    expect(splitCatchphrase("goose", "加我的！永遠給我蛋糕！矮鵝！")).toEqual({
      body: "加我的！永遠給我蛋糕",
      tail: "！矮鵝！",
    });
    expect(splitCatchphrase("idee", "圓圓的重點，記在肚子裡。咕嚕")).toEqual({
      body: "圓圓的重點，記在肚子裡",
      tail: "。咕嚕",
    });
    expect(splitCatchphrase("ohru", "問題聽懂了，本貓再睜另一隻眼。喵～").tail).toBe("。喵～");
  });

  it("splitCatchphrase leaves other speakers whole", () => {
    expect(splitCatchphrase("dad", "做決定前，先觀察。")).toEqual({ body: "做決定前，先觀察。", tail: "" });
    expect(splitCatchphrase("mom", "慢慢看，不急。")).toEqual({ body: "慢慢看，不急。", tail: "" });
    expect(splitCatchphrase("lizhang", "我來整理。")).toEqual({ body: "我來整理。", tail: "" });
    expect(splitCatchphrase("ligan", "這題我也好想知道！")).toEqual({ body: "這題我也好想知道！", tail: "" });
    expect(splitCatchphrase("narrator", "客廳桌上，有一個會發亮的小盒子。")).toEqual({
      body: "客廳桌上，有一個會發亮的小盒子。",
      tail: "",
    });
    expect(splitCatchphrase("box", "會下草莓雨，記得帶盤子。")).toEqual({
      body: "會下草莓雨，記得帶盤子。",
      tail: "",
    });
  });

  it("body plus tail equals the original text", () => {
    const lines: Array<[string, string]> = [
      ...EPISODES.flatMap((episode) => episode.beats.map((beat) => [beat.speaker, beat.text] as [string, string])),
      ...BUDDIES.map((buddy) => [buddy.id, buddy.line] as [string, string]),
      ...Object.entries(BUDDY_CHEER).flatMap(([id, row]) =>
        [...row.right, ...row.wrong].map((line) => [id, line] as [string, string]),
      ),
      ["dad", "做決定前，先觀察。"],
      ["ohru", "本貓只在看懂的時候睜眼。喵～"],
    ];
    for (const [id, text] of lines) {
      const parts = splitCatchphrase(id, text);
      expect(parts.body + parts.tail).toBe(text);
    }
  });
});

describe("catchphrase voice spec", () => {
  it("keeps the later mix at half volume and does not ship audio yet", () => {
    expect(CATCHPHRASE_VOICE_GAIN_DB).toBe(-6);
    for (const episode of EPISODES) {
      for (const beat of episode.beats) {
        if (beat.speaker === "ohru" || beat.speaker === "idee" || beat.speaker === "goose") expect(beat.audio).toBe("");
      }
    }
  });
});

describe("spoken catchphrases", () => {
  it("ends every line these three characters say", () => {
    const beats = EPISODES.flatMap((episode) => episode.beats);
    const spoken = beats.filter((beat) => VOICED.includes(beat.speaker as (typeof VOICED)[number]));
    expect(spoken.map((beat) => beat.text)).toEqual([
      "圓圓的重點，記在肚子裡：工具，不是朋友。咕嚕",
      "問題聽懂了，本貓再睜另一隻眼。喵～",
      "加我的！永遠給我蛋糕！矮鵝！",
      "資料不好，本貓閉眼。它需要例子，例子也會害它學歪。喵～",
      "好棒！我要揮翅膀接草莓！矮鵝！",
      "本貓把眼睛閉上。這聽起來不對。喵～",
    ]);
    for (const beat of spoken) {
      const id = beat.speaker as (typeof VOICED)[number];
      expect(beat.text.endsWith(CATCHPHRASES[id])).toBe(true);
      expect(hasCatchphrase(id, beat.text)).toBe(true);
    }

    for (const id of VOICED) {
      expect(BUDDIES.find((buddy) => buddy.id === id)?.line.endsWith(CATCHPHRASES[id])).toBe(true);
      for (const kind of ["right", "wrong"] as const) {
        expect(BUDDY_CHEER[id][kind]).toHaveLength(4);
        for (const line of BUDDY_CHEER[id][kind]) {
          expect(line.endsWith(CATCHPHRASES[id])).toBe(true);
        }
        for (const questionIndex of [0, 2, 4, 6]) {
          const line = cheerFor({ kind, buddy: id, questionIndex, attempt: 0 });
          expect(line.endsWith(CATCHPHRASES[id])).toBe(true);
        }
      }
    }

    expect(BUDDY_CHEER.ohru.right.slice(0, 2)).toEqual(["本貓睜眼看到了，答得好。喵～", "本貓睜眼了，這題答得好。喵～"]);
    expect(BUDDY_CHEER.ohru.wrong.slice(0, 2)).toEqual(["本貓閉一隻眼，再看一次。喵～", "本貓先閉眼，看解答再來。喵～"]);
    expect(BUDDY_CHEER.idee.right.slice(0, 2)).toEqual(["圓圓的重點，你吞進肚子裡了。咕嚕", "這顆重點，圓圓吞下去了。咕嚕"]);
    expect(BUDDY_CHEER.idee.wrong.slice(0, 2)).toEqual(["把重點再吞一次，圓圓的。咕嚕", "再吞一次重點，圓圓的。咕嚕"]);
    expect(BUDDY_CHEER.goose.right.slice(0, 2)).toEqual(["揮翅膀！答對了！矮鵝！", "翅膀揮起來，答對啦！矮鵝！"]);
    expect(BUDDY_CHEER.goose.wrong.slice(0, 2)).toEqual(["翅膀軟軟的，再試一次！矮鵝！", "翅膀收一收，看解答吧。矮鵝！"]);
    expect(BUDDIES.find((buddy) => buddy.id === "ohru")?.line).toBe("本貓只在看懂的時候睜眼。喵～");
    expect(BUDDIES.find((buddy) => buddy.id === "idee")?.line).toBe("圓圓的重點，記在肚子裡。咕嚕");
    expect(BUDDIES.find((buddy) => buddy.id === "goose")?.line).toBe("答對了我就揮翅膀，還想再搗蛋！矮鵝！");
  });

  it("does not put these endings on family lines or the shared cheers", () => {
    const familyBeats = EPISODES.flatMap((episode) => episode.beats).filter((beat) => FAMILY.includes(beat.speaker as BuddyId));
    const familyCheers = FAMILY.flatMap((buddy) =>
      (["right", "wrong"] as const).flatMap((kind) => [
        ...BUDDY_CHEER[buddy][kind],
        ...[0, 2, 4, 6].map((questionIndex) => cheerFor({ kind, buddy, questionIndex, attempt: 1 })),
      ]),
    );
    const slogans = FAMILY.map((id) => BUDDIES.find((buddy) => buddy.id === id)?.line ?? "");
    for (const line of [...familyBeats.map((beat) => beat.text), ...familyCheers, ...slogans, ...CORRECT_LINES, ...WRONG_LINES]) {
      for (const ending of VARIANTS) expect(line.endsWith(ending)).toBe(false);
    }
    expect(FORMAL).toEqual(["喵～", "咕嚕", "矮鵝！"]);
  });
});

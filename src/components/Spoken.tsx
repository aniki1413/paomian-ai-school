import { splitCatchphrase } from "../game/catchphrase";

/** 語助詞和它前面那個字包在一起，窄螢幕才不會把「喵」和「～」拆開。 */
export function Spoken({ who, text }: { who: string; text: string }) {
  const parts = splitCatchphrase(who, text);
  return (
    <>
      {parts.body}
      <span className="catch-tail">{parts.tail}</span>
    </>
  );
}

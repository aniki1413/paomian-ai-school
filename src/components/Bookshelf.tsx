import { useEffect, useRef, useState } from "react";
import { buddyById, characterSrc } from "../game/content";
import type { PersonaCard, SaveV1 } from "../game/types";
import { removeWork, restoreWork } from "../game/works";
import { useFocusHeading } from "../lib/focus";
import { ChatPanel } from "./ChatPanel";
import { BackIcon, TrashIcon } from "./icons";

type Notice =
  | { kind: "deleted"; name: string; card: PersonaCard; index: number }
  | { kind: "restored"; name: string };

export function Bookshelf({ save, onBack, onChange }: { save: SaveV1; onBack: () => void; onChange: (next: SaveV1) => void }) {
  const [openId, setOpenId] = useState<string | null>(null);
  const [pendingId, setPendingId] = useState<string | null>(null);
  const [notice, setNotice] = useState<Notice | null>(null);
  const heading = useFocusHeading();
  const dialogRef = useRef<HTMLDialogElement>(null);
  const cancelRef = useRef<HTMLButtonElement>(null);
  const returnFocusId = useRef<string | null>(null);
  const focusAfter = useRef<(() => void) | null>(null);
  const works = save.works;
  const card = works.find((item) => item.id === openId) ?? null;
  const pending = works.find((item) => item.id === pendingId) ?? null;
  const publishedBefore = (save.levels.b5?.stars ?? 0) > 0;

  useEffect(() => {
    if (!notice) return;
    const timer = window.setTimeout(() => setNotice(null), notice.kind === "deleted" ? 5000 : 2000);
    return () => window.clearTimeout(timer);
  }, [notice]);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (pendingId) {
      if (!dialog.open) dialog.showModal();
      cancelRef.current?.focus();
      return;
    }
    if (dialog.open) dialog.close();
    const next = focusAfter.current;
    const backTo = returnFocusId.current;
    focusAfter.current = null;
    returnFocusId.current = null;
    if (!next && !backTo) return;
    window.requestAnimationFrame(() => {
      window.requestAnimationFrame(() => {
        if (next) next();
        else if (backTo) document.getElementById(`shelf-delete-${backTo}`)?.focus();
      });
    });
  }, [pendingId]);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    const onCancel = (event: Event) => {
      event.preventDefault();
      setPendingId(null);
    };
    dialog.addEventListener("cancel", onCancel);
    return () => dialog.removeEventListener("cancel", onCancel);
  }, []);

  function askDelete(id: string) {
    focusAfter.current = null;
    returnFocusId.current = id;
    setPendingId(id);
  }

  function cancelDelete() {
    setPendingId(null);
  }

  function confirmDelete() {
    if (!pendingId || !pending) return;
    const index = works.findIndex((work) => work.id === pendingId);
    const result = removeWork(save, pendingId);
    if (!result.removed) {
      setPendingId(null);
      return;
    }
    onChange(result.save);
    setNotice({ kind: "deleted", name: result.removed.name, card: result.removed, index: result.index });
    const nextWorks = result.save.works;
    const focusId = nextWorks[index]?.id ?? nextWorks[index - 1]?.id ?? null;
    const headingEl = heading.current;
    focusAfter.current = () => {
      if (focusId) document.getElementById(`shelf-open-${focusId}`)?.focus();
      else headingEl?.focus();
    };
    returnFocusId.current = null;
    setPendingId(null);
  }

  function undo() {
    if (!notice || notice.kind !== "deleted") return;
    onChange(restoreWork(save, notice.card, notice.index));
    setNotice({ kind: "restored", name: notice.name });
  }

  return (
    <section className="page stack">
      <header className="topbar">
        <button type="button" className="btn-ghost icon-btn" onClick={card ? () => setOpenId(null) : onBack} aria-label={card ? "回到書架" : "回到地圖"}>
          <BackIcon />
        </button>
        <div>
          <p className="kicker">成果書架</p>
          <h1 ref={heading} tabIndex={-1} style={{ fontSize: "1.5rem" }}>
            {card ? card.name : "自己做的機器人"}
          </h1>
        </div>
      </header>
      {card ? (
        <div className="stack">
          <div className="row">
            <img src={characterSrc(buddyById(card.buddyId).img)} alt="" style={{ width: "4.5rem", height: "4.5rem", objectFit: "contain" }} />
            <div>
              <p className="name-script" style={{ margin: 0, fontSize: "2rem" }}>
                {card.name}
              </p>
              <p style={{ margin: 0, fontWeight: 800 }}>
                {card.tone} · {card.bio}
              </p>
            </div>
          </div>
          <ChatPanel card={card} />
        </div>
      ) : works.length === 0 ? (
        publishedBefore ? (
          <div className="sticker shelf-empty" style={{ padding: "1rem" }}>
            <p style={{ margin: 0, fontWeight: 800, lineHeight: 1.5 }}>
              書架空空的。想再做一個機器人，可以回到第二章的「發佈到成果書架」，再發佈一次。
            </p>
            <button type="button" className="btn-main btn-block" onClick={onBack} style={{ marginTop: "0.85rem" }}>
              回到地圖
            </button>
          </div>
        ) : (
          <div className="sticker" style={{ padding: "1rem" }}>
            <p style={{ margin: 0, fontWeight: 800, lineHeight: 1.5 }}>還沒有發佈的機器人。做完第二章，它就會出現在這裡。</p>
          </div>
        )
      ) : (
        works.map((work) => {
          const buddy = buddyById(work.buddyId);
          return (
            <article key={work.id} className="shelf-card">
              <button id={`shelf-open-${work.id}`} type="button" className="choice shelf-open" onClick={() => setOpenId(work.id)}>
                <span className="row">
                  <img src={characterSrc(buddy.img)} alt="" style={{ width: "3rem", height: "3rem", objectFit: "contain" }} />
                  <span>
                    <span className="name-script" style={{ fontSize: "1.6rem" }}>
                      {work.name}
                    </span>
                    <span className="muted shelf-rule" style={{ display: "block", fontWeight: 800 }}>
                      {work.rules.length} 則規則 · 點開就能聊
                    </span>
                  </span>
                </span>
              </button>
              <button
                id={`shelf-delete-${work.id}`}
                type="button"
                className="btn-ghost shelf-delete"
                aria-label={`刪除機器人「${work.name}」`}
                onClick={() => askDelete(work.id)}
              >
                <TrashIcon />
                刪除
              </button>
            </article>
          );
        })
      )}
      <p className="muted" style={{ margin: 0, fontWeight: 800 }}>
        只留在這台裝置。沒有分享，也沒有匯出。
      </p>
      {notice ? (
        <div className="shelf-notice" role="status" aria-live="polite">
          <p>{notice.kind === "deleted" ? `已刪除「${notice.name}」。` : `已復原「${notice.name}」。`}</p>
          {notice.kind === "deleted" ? (
            <button type="button" className="btn-ghost" onClick={undo}>
              復原
            </button>
          ) : null}
        </div>
      ) : null}
      <dialog ref={dialogRef} className="shelf-dialog" aria-labelledby="shelf-delete-title">
        {pending ? (
          <div className="stack">
            <h2 id="shelf-delete-title" style={{ margin: 0, fontSize: "1.35rem" }}>
              確定要刪除這個機器人嗎？
            </h2>
            <p style={{ margin: 0, fontWeight: 800, lineHeight: 1.5 }}>「{pending.name}」會從這台裝置的書架拿掉。</p>
            <button ref={cancelRef} type="button" className="btn-main btn-block" onClick={cancelDelete}>
              取消
            </button>
            <button type="button" className="btn-danger" onClick={confirmDelete}>
              刪除
            </button>
          </div>
        ) : (
          <h2 id="shelf-delete-title" className="sr-only">
            確定要刪除這個機器人嗎？
          </h2>
        )}
      </dialog>
    </section>
  );
}

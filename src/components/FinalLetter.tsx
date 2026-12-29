import { config } from "../experience.config";
import { Modal } from "./Modal";
export function FinalLetter({ onClose }: { onClose: () => void }) {
  let line = 0;
  return (
    <Modal title="Una carta para ti" onClose={onClose} className="letter-modal">
      <p className="eyebrow">LO QUE QUERÍA DECIRTE</p>
      <div className="letter-heading">
        Para {config.recipient},<span>con un pedacito de infinito.</span>
      </div>
      <div className="letter-body">
        {config.letter.map((block) => {
          const delay = `${line++ * 0.5}s`;
          if (block.kind === "poem-title")
            return (
              <p key={block.content} className="poem-title" style={{ animationDelay: delay }}>
                {block.content}
              </p>
            );
          if (block.kind === "verse")
            return (
              <p key={block.content} className="poem-verse" style={{ animationDelay: delay }}>
                {block.content}
              </p>
            );
          if (block.kind === "poem-author")
            return (
              <p key={block.content} className="poem-author" style={{ animationDelay: delay }}>
                {block.content}
              </p>
            );
          return (
            <p key={block.content} style={{ animationDelay: delay }}>
              {block.content}
            </p>
          );
        })}
      </div>
      <div className="signature">
        <span>Con cariño,</span>
        {config.author}.
      </div>
      <div className="letter-rule">✧</div>
      <button className="text-button" onClick={onClose}>
        Volver a nuestro universo <span aria-hidden="true">↗</span>
      </button>
      <a
        className="credits-link"
        href="./credits.html"
        target="_blank"
        rel="noreferrer"
      >
        Créditos de este cielo ↗
      </a>
    </Modal>
  );
}

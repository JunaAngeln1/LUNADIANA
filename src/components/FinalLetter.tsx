import { config } from "../experience.config";
import { Modal } from "./Modal";
export function FinalLetter({ onClose }: { onClose: () => void }) {
  return (
    <Modal title="Una carta para ti" onClose={onClose} className="letter-modal">
      <p className="eyebrow">LO QUE QUERÍA DECIRTE</p>
      <div className="letter-heading">
        Para {config.recipient},<span>con un pedacito de infinito.</span>
      </div>
      <div className="letter-body">
        {config.letter.map((p, i) => (
          <p key={p} style={{ animationDelay: `${i * 0.65}s` }}>
            {p}
          </p>
        ))}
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

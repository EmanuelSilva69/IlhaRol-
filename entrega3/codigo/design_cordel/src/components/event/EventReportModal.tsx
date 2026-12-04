import { useEffect, useState, type FormEvent } from "react";

import Modal from "../editorial/Modal";
import type { CulturalEvent, UserReport } from "../../types/event";

interface EventReportModalProps {
  event: CulturalEvent;
  open: boolean;
  onClose: () => void;
  onReport: (input: {
    eventId: string;
    eventTitle: string;
    targetType: UserReport["targetType"];
    reviewId?: string;
    reason: string;
    description: string;
  }) => void;
}

const REASON_OPTIONS = [
  {
    value: "INFORMACAO_FALSA",
    label: "Informação fraudulenta / Evento falso",
  },
  { value: "DISCURSO_OFENSIVO", label: "Conteúdo ofensivo ou inadequado" },
  { value: "SPAM", label: "Spam / Propaganda enganosa" },
];

/**
 * Denúncia em diálogo nativo: foco preso enquanto aberto, Esc e clique no
 * backdrop fecham, e a entrada usa a curva editorial da camada v4.
 */
export function EventReportModal({
  event,
  open,
  onClose,
  onReport,
}: EventReportModalProps) {
  const [target, setTarget] = useState<UserReport["targetType"]>("EVENTO");
  const [reason, setReason] = useState("INFORMACAO_FALSA");
  const [reviewId, setReviewId] = useState("");
  const [description, setDescription] = useState("");
  const [submitted, setSubmitted] = useState(false);

  // Cada abertura começa limpa, com a confirmação anterior descartada.
  useEffect(() => {
    if (!open) {
      return;
    }

    setSubmitted(false);
    setDescription("");
    setReviewId("");
  }, [open]);

  const handleSubmit = (formEvent: FormEvent) => {
    formEvent.preventDefault();

    onReport({
      eventId: event.id,
      eventTitle: event.title,
      targetType: target,
      reviewId:
        target === "AVALIACAO"
          ? reviewId || event.reviews[0]?.id
          : undefined,
      reason,
      description: description.trim(),
    });

    setSubmitted(true);
    setDescription("");
    setReviewId("");
  };

  return (
    <Modal open={open} onClose={onClose} label="Registrar denúncia de conteúdo">
      <div className="event-report">
        <div className="event-report__head">
          <h2 className="event-report__title">
            Registrar Denúncia para Moderação
          </h2>
          <button
            type="button"
            onClick={onClose}
            className="event-report__close"
          >
            Fechar
          </button>
        </div>

        <p className="event-report__intro">
          Sua denúncia vai direto para a moderação. Sua identidade não é
          exibida publicamente.
        </p>

        {submitted ? (
          <div role="status" className="event-note event-note--success">
            ✓ Denúncia protocolada com sucesso junto à equipe de moderação! O
            conteúdo segue visível até revisão e sua identidade permanece
            protegida.
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="event-report__form">
            <div className="event-report__grid">
              <div>
                <label htmlFor="report-target" className="event-label">
                  O que você quer denunciar?
                </label>
                <select
                  id="report-target"
                  value={target}
                  onChange={(changeEvent) =>
                    setTarget(
                      changeEvent.target.value as UserReport["targetType"],
                    )
                  }
                  className="event-select"
                >
                  <option value="EVENTO">Publicação do Evento</option>
                  <option value="AVALIACAO">Comentário / Avaliação</option>
                </select>
              </div>

              <div>
                <label htmlFor="report-reason" className="event-label">
                  Motivo Principal
                </label>
                <select
                  id="report-reason"
                  value={reason}
                  onChange={(changeEvent) => setReason(changeEvent.target.value)}
                  className="event-select"
                >
                  {REASON_OPTIONS.map((option) => (
                    <option key={option.value} value={option.value}>
                      {option.label}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {target === "AVALIACAO" && (
              <div>
                <label htmlFor="report-review" className="event-label">
                  Comentário / Avaliação denunciada
                </label>
                {event.reviews.length === 0 ? (
                  <p className="event-report__hint">
                    Este evento ainda não possui avaliações. Selecione
                    “Publicação do Evento” ou avalie o evento primeiro.
                  </p>
                ) : (
                  <select
                    id="report-review"
                    value={reviewId || event.reviews[0]?.id}
                    onChange={(changeEvent) =>
                      setReviewId(changeEvent.target.value)
                    }
                    className="event-select"
                  >
                    {event.reviews.map((review) => (
                      <option key={review.id} value={review.id}>
                        {review.author} · {review.rating}/5 ·{" "}
                        {review.comment.slice(0, 60)}
                      </option>
                    ))}
                  </select>
                )}
              </div>
            )}

            <div>
              <label htmlFor="report-description" className="event-label">
                Descrição Adicional (Opcional)
              </label>
              <textarea
                id="report-description"
                rows={2}
                value={description}
                onChange={(changeEvent) =>
                  setDescription(changeEvent.target.value)
                }
                placeholder="Descreva detalhes para auxiliar a moderação..."
                className="event-textarea"
              />
            </div>

            <button type="submit" className="event-submit">
              Enviar Denúncia
            </button>
          </form>
        )}
      </div>
    </Modal>
  );
}

export default EventReportModal;

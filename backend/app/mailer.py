"""Envio de e-mails transacionais.

O serviço monta a mensagem e a rota agenda o envio depois da resposta, de modo
que a demora (ou a falha) do SMTP não aparece para quem chamou a API.
"""

from __future__ import annotations

import logging
import smtplib
import ssl
from dataclasses import dataclass
from email.message import EmailMessage as MimeMessage
from email.utils import formataddr, parseaddr
from typing import Protocol

from .config import Settings, get_settings

logger = logging.getLogger("ilharole.mailer")


@dataclass(frozen=True)
class EmailMessage:
    to: str
    subject: str
    text: str
    html: str | None = None


class Mailer(Protocol):
    def send(self, message: EmailMessage) -> None: ...


class UnconfiguredMailer:
    """Usado quando ``SMTP_HOST`` está vazio: registra o aviso e não envia."""

    def send(self, message: EmailMessage) -> None:
        logger.warning(
            "SMTP não configurado: e-mail '%s' para %s não foi enviado",
            message.subject,
            message.to,
        )


class SmtpMailer:
    def __init__(self, settings: Settings) -> None:
        self._host = settings.smtp_host
        self._port = settings.smtp_port
        self._user = settings.smtp_user
        self._password = settings.smtp_password
        self._security = settings.smtp_security
        self._timeout = settings.smtp_timeout
        self._sender = settings.smtp_from or settings.smtp_user or "no-reply@localhost"

    def _build(self, message: EmailMessage) -> MimeMessage:
        mime = MimeMessage()
        name, address = parseaddr(self._sender)
        mime["From"] = formataddr((name or "IlhaRolê", address))
        mime["To"] = message.to
        mime["Subject"] = message.subject
        mime.set_content(message.text)
        if message.html:
            mime.add_alternative(message.html, subtype="html")
        return mime

    def send(self, message: EmailMessage) -> None:
        mime = self._build(message)
        context = ssl.create_default_context()

        if self._security == "ssl":
            client: smtplib.SMTP = smtplib.SMTP_SSL(
                self._host, self._port, timeout=self._timeout, context=context
            )
        else:
            client = smtplib.SMTP(self._host, self._port, timeout=self._timeout)

        with client:
            if self._security == "starttls":
                client.starttls(context=context)
            if self._user:
                client.login(self._user, self._password)
            client.send_message(mime)


def get_mailer() -> Mailer:
    """Dependência da API; os testes a substituem por um fake."""
    settings = get_settings()
    if not settings.smtp_host:
        return UnconfiguredMailer()
    return SmtpMailer(settings)


def send_safely(mailer: Mailer, message: EmailMessage) -> None:
    """Envia sem propagar erro: a falha é registrada, nunca exposta ao cliente."""
    try:
        mailer.send(message)
    except Exception:
        logger.exception("Falha ao enviar e-mail '%s'", message.subject)

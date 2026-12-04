import smtplib

from app.config import Settings
from app.mailer import (
    EmailMessage,
    SmtpMailer,
    UnconfiguredMailer,
    get_mailer,
    send_safely,
)

MESSAGE = EmailMessage(
    to="ana@ilharole.com", subject="Assunto", text="Corpo", html="<p>Corpo</p>"
)


def make_settings(**overrides) -> Settings:
    values = dict(
        postgres_db="x",
        postgres_user="x",
        postgres_password="x",
        postgres_host="x",
        smtp_host="smtp.example.com",
        smtp_user="usuario",
        smtp_password="segredo",
        smtp_from="IlhaRolê <no-reply@ilharole.example>",
    )
    values.update(overrides)
    return Settings(_env_file=None, **values)


class FakeSMTP:
    instances: list["FakeSMTP"] = []

    def __init__(self, host, port, timeout=None, context=None):
        self.host, self.port, self.timeout = host, port, timeout
        self.calls: list[str] = []
        self.sent = None
        FakeSMTP.instances.append(self)

    def __enter__(self):
        return self

    def __exit__(self, *exc):
        return False

    def starttls(self, context=None):
        self.calls.append("starttls")

    def login(self, user, password):
        self.calls.append(f"login:{user}:{password}")

    def send_message(self, message):
        self.calls.append("send")
        self.sent = message


def patch_smtp(monkeypatch):
    FakeSMTP.instances = []
    monkeypatch.setattr(smtplib, "SMTP", FakeSMTP)
    monkeypatch.setattr(smtplib, "SMTP_SSL", FakeSMTP)


def test_smtp_mailer_uses_starttls_login_and_sends_multipart(monkeypatch):
    patch_smtp(monkeypatch)

    SmtpMailer(make_settings()).send(MESSAGE)

    smtp = FakeSMTP.instances[0]
    assert (smtp.host, smtp.port) == ("smtp.example.com", 587)
    assert smtp.calls == ["starttls", "login:usuario:segredo", "send"]
    assert smtp.sent["To"] == "ana@ilharole.com"
    assert smtp.sent["Subject"] == "Assunto"
    assert "no-reply@ilharole.example" in smtp.sent["From"]
    assert smtp.sent.is_multipart()


def test_smtp_mailer_without_security_or_credentials_only_sends(monkeypatch):
    patch_smtp(monkeypatch)

    SmtpMailer(make_settings(smtp_security="none", smtp_user="")).send(MESSAGE)

    assert FakeSMTP.instances[0].calls == ["send"]


def test_get_mailer_depends_on_smtp_host(monkeypatch):
    monkeypatch.setattr("app.mailer.get_settings", lambda: make_settings(smtp_host=""))
    assert isinstance(get_mailer(), UnconfiguredMailer)

    monkeypatch.setattr("app.mailer.get_settings", lambda: make_settings())
    assert isinstance(get_mailer(), SmtpMailer)


def test_send_safely_swallows_errors():
    class Broken:
        def send(self, message):
            raise ConnectionError("fora do ar")

    send_safely(Broken(), MESSAGE)

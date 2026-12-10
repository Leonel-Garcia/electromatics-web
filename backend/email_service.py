"""
Email Service Module
Handles email sending for verification and notifications
"""
import secrets
import smtplib
from datetime import datetime, timedelta
from typing import Optional
from email.mime.text import MIMEText
from email.mime.multipart import MIMEMultipart
import os
import logging
from dotenv import load_dotenv

# Load environment variables early
load_dotenv()

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)


class EmailService:
    """Email service for sending verification and notification emails"""
    
    def __init__(self):
        # Reiniciar variables de entorno para asegurar que tenemos las últimas después de load_dotenv
        self.sender_email = os.getenv("SMTP_EMAIL", "electromatics.info@gmail.com")
        self.sender_password = os.getenv("SMTP_PASSWORD")
        self.smtp_server = os.getenv("SMTP_SERVER", "smtp.gmail.com")
        self.smtp_port = int(os.getenv("SMTP_PORT", "587"))
        self.sender_name = "ElectrIA (Electromatics)"
        self.last_error: Optional[str] = None
        
        # If no password is provided, we stay in simulation mode
        self.development_mode = not bool(self.sender_password)
        
        if self.development_mode:
            logger.warning("⚠️ MODO SIMULACIÓN: SMTP_PASSWORD no configurado. Los correos se loguearán en consola.")
        else:
            logger.info(f"✅ SMTP configurado para: {self.sender_email}")
        
    def generate_verification_token(self) -> str:
        """Generate a secure random verification token"""
        return secrets.token_urlsafe(32)
    
    def get_token_expiry(self) -> datetime:
        """Get expiry time for verification token (24 hours from now)"""
        return datetime.utcnow() + timedelta(hours=24)

    def get_electria_template(self, title: str, content: str, user_name: Optional[str] = None) -> str:
        """
        Returns a premium HTML template with ElectrIA branding
        """
        greeting = f"Hola, {user_name}" if user_name else "Estimado usuario"
        
        return f"""
        <html>
            <body style="font-family: 'Inter', Arial, sans-serif; background-color: #0b1116; color: #ffffff; padding: 40px; margin: 0;">
                <div style="max-width: 600px; margin: 0 auto; background: #161f29; border: 1px solid #00e5ff; border-radius: 20px; overflow: hidden; box-shadow: 0 10px 30px rgba(0,0,0,0.5);">
                    <!-- Header -->
                    <div style="background: linear-gradient(135deg, #00e5ff, #0066ff); padding: 30px; text-align: center;">
                        <h1 style="margin: 0; color: #000; font-size: 24px; text-transform: uppercase; letter-spacing: 2px;">Electromatics</h1>
                        <p style="margin: 5px 0 0 0; color: #000; font-weight: bold; opacity: 0.8;">Potenciado por ElectrIA</p>
                    </div>
                    
                    <!-- Content -->
                    <div style="padding: 40px; line-height: 1.6;">
                        <div style="display: flex; align-items: center; margin-bottom: 25px;">
                            <img src="https://electromatics-web.onrender.com/images/electria-avatar.png" alt="ElectrIA" style="width: 60px; height: 60px; border-radius: 50%; border: 2px solid #ff6d00; margin-right: 15px; background: #0b1116;">
                            <h2 style="margin: 0; color: #00e5ff;">{title}</h2>
                        </div>
                        
                        <p style="font-size: 16px; color: #b0b8c1;">{greeting},</p>
                        
                        <div style="color: #ffffff; font-size: 16px;">
                            {content}
                        </div>
                        
                        <div style="margin-top: 40px; padding-top: 30px; border-top: 1px solid #2d3a49; display: flex; align-items: center;">
                            <img src="https://electromatics-web.onrender.com/images/electria-avatar.png" alt="ElectrIA" style="width: 50px; height: 50px; border-radius: 50%; border: 2px solid #ff6d00; margin-right: 15px;">
                            <div>
                                <strong style="color: #ff6d00; font-size: 16px;">ElectrIA</strong><br>
                                <span style="font-size: 13px; color: #7a869a;">Agente de Inteligencia Artificial de Electromatics</span>
                            </div>
                        </div>
                    </div>
                    
                    <!-- Footer -->
                    <div style="background: #0b1116; padding: 20px; text-align: center; font-size: 12px; color: #5a667a;">
                        &copy; 2026 Electromatics. Todos los derechos reservados.<br>
                        Innovación Eléctrica bajo Norma Fondonorma 200-2009.
                    </div>
                </div>
            </body>
        </html>
        """

    def _create_message(self, recipient: str, subject: str, html_content: str) -> MIMEMultipart:
        msg = MIMEMultipart()
        msg['From'] = f"{self.sender_name} <{self.sender_email}>"
        msg['To'] = recipient
        msg['Subject'] = subject
        msg.attach(MIMEText(html_content, 'html', 'utf-8'))
        return msg

    def _connect_smtp(self):
        """Create and authenticate an SMTP connection (SSL on 465 or STARTTLS otherwise)."""
        if self.smtp_port == 465:
            server = smtplib.SMTP_SSL(self.smtp_server, self.smtp_port, timeout=20)
        else:
            server = smtplib.SMTP(self.smtp_server, self.smtp_port, timeout=20)
            server.starttls()
        server.login(self.sender_email, self.sender_password)
        return server

    def send_email(self, recipient: str, subject: str, html_content: str) -> bool:
        """Core method to send a single email using SMTP."""
        self.last_error = None
        if self.development_mode:
            logger.info(f"📧 [SIMULADO] Para: {recipient} | Asunto: {subject}")
            return True

        try:
            msg = self._create_message(recipient, subject, html_content)
            with self._connect_smtp() as server:
                server.send_message(msg)
            logger.info(f"✅ Email enviado a {recipient}")
            return True
        except Exception as e:
            self.last_error = str(e)
            logger.error(f"❌ Error enviando email a {recipient}: {self.last_error}")
            return False

    def send_welcome_email(self, email: str, user_name: Optional[str] = None) -> bool:
        """Send an automatic welcome email to newly registered users."""
        frontend_url = os.getenv("FRONTEND_URL", "https://electromatics.com.ve")
        title = "¡Bienvenido a Electromatics!"
        subject = "¡Bienvenido a Electromatics! Tu asistente ElectrIA está listo"
        content = f"""
            ¡Es un placer recibirte en <strong>Electromatics</strong>! Tu cuenta ya está activa y lista para usar.
            <br><br>
            Soy <strong>ElectrIA</strong>, tu asistente de inteligencia artificial especializado en ingeniería eléctrica y en el marco regulatorio venezolano. Desde ahora tienes acceso a:
            <br><br>
            <ul style="padding-left: 20px; margin: 10px 0;">
                <li style="margin-bottom: 8px;"><strong>Consultor Normativo IA:</strong> Fondonorma 200-2009 (CEN) y la Ley Orgánica del Sistema y Servicio Eléctrico (incluyendo la Reforma 2026 - Gaceta N° 7.094).</li>
                <li style="margin-bottom: 8px;"><strong>Cálculos y Tableros:</strong> Dimensionamiento de conductores, protecciones, motores y exportación profesional a PDF/Excel.</li>
                <li style="margin-bottom: 8px;"><strong>Simuladores Interactivos:</strong> Factor de potencia, transformadores, RLC, PID y más.</li>
            </ul>
            <br>
            <a href="{frontend_url}" style="display: inline-block; background: #00e5ff; color: #000; padding: 12px 26px; border-radius: 10px; text-decoration: none; font-weight: bold;">Ir a Electromatics</a>
        """
        html_content = self.get_electria_template(title, content, user_name)
        return self.send_email(email, subject, html_content)

    def send_verification_email(self, email: str, token: str, user_name: Optional[str] = None) -> bool:
        frontend_url = os.getenv("FRONTEND_URL", "https://electromatics.com.ve")
        title = "Verificación de Cuenta"
        content = f"""
            ¡Bienvenido a la comunidad de Electromatics! Estoy aquí para asistirte en tus cálculos y validaciones eléctricas.
            <br><br>
            Para comenzar a utilizar todas mis funciones, por favor verifica tu cuenta haciendo clic en el siguiente enlace:
            <br><br>
            <a href="{frontend_url}/verify?token={token}" style="display: inline-block; background: #00e5ff; color: #000; padding: 12px 25px; border-radius: 10px; text-decoration: none; font-weight: bold;">Verificar mi Cuenta</a>
        """
        html_content = self.get_electria_template(title, content, user_name)
        return self.send_email(email, title, html_content)

    def send_broadcast_email(self, email: str, subject: str, message: str, user_name: Optional[str] = None) -> bool:
        formatted_message = message.replace('\n', '<br>')
        html_content = self.get_electria_template(subject, formatted_message, user_name)
        return self.send_email(email, subject, html_content)

    def send_bulk_emails(self, users: list, subject: str, message: str, progress_callback=None) -> dict:
        """Send broadcast emails in batches, reconnecting every 50 emails and reporting progress."""
        if self.development_mode:
            logger.warning("⚠️ Intento de envío masivo en MODO SIMULACIÓN (SMTP_PASSWORD no configurado).")
            return {
                "simulated": True,
                "sent": 0,
                "failed": len(users),
                "errors": ["SMTP_PASSWORD no configurado en el servidor (modo simulación)."]
            }

        formatted_message = message.replace('\n', '<br>')
        sent = 0
        failed = 0
        errors = []
        batch_size = 50
        server = None

        try:
            for idx, user in enumerate(users):
                recipient = getattr(user, "email", None)
                user_name = getattr(user, "full_name", None)
                if not recipient:
                    continue

                # Open or refresh SMTP connection every batch_size emails to avoid Gmail limits
                if server is None or (idx > 0 and idx % batch_size == 0):
                    if server is not None:
                        try:
                            server.quit()
                        except Exception:
                            pass
                    server = self._connect_smtp()

                html_content = self.get_electria_template(subject, formatted_message, user_name)
                msg = self._create_message(recipient, subject, html_content)

                try:
                    server.send_message(msg)
                    sent += 1
                except smtplib.SMTPServerDisconnected:
                    # Reconnect once and retry this recipient
                    logger.warning(f"🔄 Reconectando SMTP al enviar a {recipient}...")
                    server = self._connect_smtp()
                    try:
                        server.send_message(msg)
                        sent += 1
                    except Exception as retry_err:
                        failed += 1
                        if len(errors) < 10:
                            errors.append(f"{recipient}: {str(retry_err)}")
                except Exception as item_err:
                    failed += 1
                    err_msg = f"{recipient}: {str(item_err)}"
                    logger.error(f"❌ Error enviando broadcast a {err_msg}")
                    if len(errors) < 10:
                        errors.append(err_msg)

                if progress_callback:
                    progress_callback(sent, failed, errors)

        except Exception as conn_err:
            logger.error(f"❌ Error de conexión SMTP en envío masivo: {str(conn_err)}")
            failed = len(users) - sent
            if len(errors) < 10:
                errors.append(str(conn_err))
            return {
                "simulated": False,
                "sent": sent,
                "failed": failed,
                "errors": errors
            }
        finally:
            if server is not None:
                try:
                    server.quit()
                except Exception:
                    pass

        return {
            "simulated": False,
            "sent": sent,
            "failed": failed,
            "errors": errors
        }


# Global email service instance
email_service = EmailService()

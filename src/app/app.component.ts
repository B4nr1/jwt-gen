import { CommonModule } from '@angular/common';
import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Clipboard, ClipboardModule } from '@angular/cdk/clipboard';
import { JwtService } from './jwt.service';

interface JwtFormState {
  issuer: string;
  subject: string;
  audience: string;
  expiredAt: string; // input[type=datetime-local] => "YYYY-MM-DDTHH:mm"
  secret: string;
}

interface VerifyFormState {
  token: string;
  secret: string;
}

type ExpiredAtMode = 'local' | 'utc';
type ActiveTab = 'generate' | 'decode' | 'verify';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [CommonModule, FormsModule, ClipboardModule],
  templateUrl: './app.component.html',
  styleUrls: ['./app.component.css']
})
export class AppComponent {
  form: JwtFormState = {
    issuer: '',
    subject: '',
    audience: '',
    expiredAt: '',
    secret: ''
  };

  verifyForm: VerifyFormState = {
    token: '',
    secret: ''
  };

  activeTab: ActiveTab = 'generate';
  expiredAtMode: ExpiredAtMode = 'local';

  token = '';
  payloadPretty = '';

  isLoading = false;
  isDecodeLoading = false;
  isVerifyLoading = false;

  errorMessage = '';
  decodeError = '';
  verifyError = '';

  submitted = false;
  copyMessage = '';

  decodeTokenInput = '';
  decodeHeader = '';
  decodePayload = '';

  verifyHeader = '';
  verifyPayload = '';
  verifyValid: boolean | null = null;

  constructor(private readonly jwtService: JwtService, private readonly clipboard: Clipboard) {}

  async generateToken(): Promise<void> {
    this.submitted = true;
    this.errorMessage = '';
    this.copyMessage = '';

    const expSeconds = this.getExpUnixSeconds(this.form.expiredAt, this.expiredAtMode);
    if (!this.form.secret.trim() || expSeconds === null) {
      this.errorMessage = 'Проверьте обязательные поля: Secret и Expired At.';
      return;
    }

    const iatSeconds = Math.floor(Date.now() / 1000);

    // Собираем payload как JSON: iss/sub/aud + iat/exp
    const payload: Record<string, unknown> = {
      iat: iatSeconds,
      exp: expSeconds
    };

    const iss = this.cleanOptional(this.form.issuer);
    const sub = this.cleanOptional(this.form.subject);
    const aud = this.cleanOptional(this.form.audience);

    if (iss) payload['iss'] = iss;
    if (sub) payload['sub'] = sub;
    if (aud) payload['aud'] = aud;

    this.isLoading = true;
    this.token = '';
    this.payloadPretty = '';

    try {
      // Rust generate_jwt(req: { payload, secret, algorithm? }) -> String(token)
      const token = await this.jwtService.generateJwt({
        payload,
        secret: this.form.secret,
        algorithm: 'HS256'
      });

      this.token = token;
      this.payloadPretty = JSON.stringify(payload, null, 2);
    } catch (error) {
      this.errorMessage =
          typeof error === 'string'
              ? error
              : (error as any)?.message || 'Не удалось сгенерировать JWT.';
    } finally {
      this.isLoading = false;
    }
  }

  copySecret(): void {
    if (this.form.secret) {
      this.clipboard.copy(this.form.secret);
      this.showCopyMessage('Secret copied');
    }
  }

  copyToken(): void {
    if (this.token) {
      this.clipboard.copy(this.token);
      this.showCopyMessage('Token copied');
    }
  }

  setActiveTab(tab: ActiveTab): void {
    this.activeTab = tab;
    this.copyMessage = '';
  }

  setExpiredAtMode(mode: ExpiredAtMode): void {
    if (this.expiredAtMode === mode) {
      return;
    }

    const parsed = this.parseInputToDate(this.form.expiredAt, this.expiredAtMode);
    this.expiredAtMode = mode;

    if (parsed) {
      this.form.expiredAt = this.formatForInput(parsed, mode);
    }
  }

  applyTtlPreset(minutes: number): void {
    const now = new Date();
    now.setMinutes(now.getMinutes() + minutes);
    this.form.expiredAt = this.formatForInput(now, this.expiredAtMode);
  }

  async decodeToken(): Promise<void> {
    this.decodeError = 'Decode ещё не реализован в Rust backend (нет команды decode_jwt).';
    this.decodeHeader = '';
    this.decodePayload = '';
  }

  async verifyToken(): Promise<void> {
    this.verifyError = 'Verify ещё не реализован в Rust backend (нет команды verify_jwt).';
    this.verifyHeader = '';
    this.verifyPayload = '';
    this.verifyValid = null;
  }

  private showCopyMessage(message: string): void {
    this.copyMessage = message;
    setTimeout(() => {
      this.copyMessage = '';
    }, 2000);
  }

  private cleanOptional(value: string): string | undefined {
    const trimmed = value.trim();
    return trimmed ? trimmed : undefined;
  }

  private getExpUnixSeconds(value: string, mode: ExpiredAtMode): number | null {
    const date = this.parseInputToDate(value, mode);
    if (!date) return null;
    return Math.floor(date.getTime() / 1000);
  }

  private parseInputToDate(value: string, mode: ExpiredAtMode): Date | null {
    const trimmed = value.trim();
    if (!trimmed) {
      return null;
    }

    // input type="datetime-local" даёт "YYYY-MM-DDTHH:mm"
    if (mode === 'local') {
      const date = new Date(trimmed);
      if (Number.isNaN(date.getTime())) {
        return null;
      }
      return date;
    }

    // UTC режим: интерпретируем введённое как UTC
    const [datePart, timePart] = trimmed.split('T');
    if (!datePart || !timePart) {
      return null;
    }

    const [year, month, day] = datePart.split('-').map((part) => Number(part));
    const [hour, minute] = timePart.split(':').map((part) => Number(part));

    if (!year || !month || !day || Number.isNaN(hour) || Number.isNaN(minute)) {
      return null;
    }

    const date = new Date(Date.UTC(year, month - 1, day, hour, minute));
    if (Number.isNaN(date.getTime())) {
      return null;
    }

    return date;
  }

  private formatForInput(date: Date, mode: ExpiredAtMode): string {
    const pad = (value: number) => value.toString().padStart(2, '0');
    const year = mode === 'utc' ? date.getUTCFullYear() : date.getFullYear();
    const month = mode === 'utc' ? date.getUTCMonth() + 1 : date.getMonth() + 1;
    const day = mode === 'utc' ? date.getUTCDate() : date.getDate();
    const hour = mode === 'utc' ? date.getUTCHours() : date.getHours();
    const minute = mode === 'utc' ? date.getUTCMinutes() : date.getMinutes();

    return `${year}-${pad(month)}-${pad(day)}T${pad(hour)}:${pad(minute)}`;
  }
}

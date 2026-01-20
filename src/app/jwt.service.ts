import { Injectable } from '@angular/core';
import { invoke } from '@tauri-apps/api/tauri';

export interface GenerateRequest {
  // Rust backend expects: { payload, secret, algorithm? }
  payload: unknown;
  secret: string;
  algorithm?: string;
}

export type GenerateResponse = string;

export interface DecodeRequest {
  token: string;
}

export interface DecodeResponse {
  header_pretty: string;
  payload_pretty: string;
}

export interface VerifyRequest {
  token: string;
  secret: string;
}

export interface VerifyResponse {
  valid: boolean;
  header_pretty?: string;
  payload_pretty?: string;
  error?: string;
}

@Injectable({ providedIn: 'root' })
export class JwtService {
  generateJwt(req: GenerateRequest): Promise<GenerateResponse> {
    return invoke<GenerateResponse>('generate_jwt', { req });
  }

  decodeJwt(req: DecodeRequest): Promise<DecodeResponse> {
    return invoke<DecodeResponse>('decode_jwt', { req });
  }

  verifyJwt(req: VerifyRequest): Promise<VerifyResponse> {
    return invoke<VerifyResponse>('verify_jwt', { req });
  }
}

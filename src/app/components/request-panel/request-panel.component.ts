import { CommonModule } from '@angular/common';
import { Component, EventEmitter, Input, Output } from '@angular/core';
import { FormsModule } from '@angular/forms';

import { ApiRequestDraft, EnvironmentPreset, HeaderEntry, VariableEntry } from '../../models/api.models';
import { createEmptyHeader, validateJsonBody } from '../../utils/request-utils';

@Component({
  selector: 'app-request-panel',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './request-panel.component.html',
  styleUrls: ['./request-panel.component.css']
})
export class RequestPanelComponent {
  @Input({ required: true }) request!: ApiRequestDraft;
  @Input({ required: true }) environments: EnvironmentPreset[] = [];
  @Input({ required: true }) activeEnvironmentId = 'dev';
  @Input() bodyError: string | null = null;
  @Input() notice = '';
  @Input() noticeTone: 'info' | 'error' = 'info';
  @Input() isSending = false;

  @Output() readonly requestChange = new EventEmitter<ApiRequestDraft>();
  @Output() readonly sendRequest = new EventEmitter<void>();
  @Output() readonly activeEnvironmentChange = new EventEmitter<string>();
  @Output() readonly environmentChange = new EventEmitter<EnvironmentPreset>();
  @Output() readonly importCurl = new EventEmitter<string>();
  @Output() readonly shareRequest = new EventEmitter<void>();

  public curlInput = '';
  public showCurlImport = false;

  get activeEnvironment(): EnvironmentPreset | undefined {
    return this.environments.find((environment) => environment.id === this.activeEnvironmentId);
  }

  updateMethod(method: ApiRequestDraft['method']): void {
    this.emitRequest({ ...this.request, method });
  }

  updateUrl(url: string): void {
    this.emitRequest({ ...this.request, url });
  }

  updateBody(body: string): void {
    this.emitRequest({ ...this.request, body });
  }

  updateHeader(index: number, key: keyof HeaderEntry, value: string | boolean): void {
    const headers = this.request.headers.map((header, currentIndex) =>
      currentIndex === index ? { ...header, [key]: value } : header
    );

    this.emitRequest({ ...this.request, headers });
  }

  addHeader(): void {
    this.emitRequest({ ...this.request, headers: [...this.request.headers, createEmptyHeader()] });
  }

  removeHeader(index: number): void {
    const headers = this.request.headers.filter((_, currentIndex) => currentIndex !== index);
    this.emitRequest({ ...this.request, headers: headers.length ? headers : [createEmptyHeader()] });
  }

  updateActiveEnvironment(environmentId: string): void {
    this.activeEnvironmentChange.emit(environmentId);
  }

  updateEnvironmentVariable(index: number, key: keyof VariableEntry, value: string): void {
    if (!this.activeEnvironment) {
      return;
    }

    const variables = this.activeEnvironment.variables.map((variable, currentIndex) =>
      currentIndex === index ? { ...variable, [key]: value } : variable
    );

    this.environmentChange.emit({ ...this.activeEnvironment, variables });
  }

  addEnvironmentVariable(): void {
    if (!this.activeEnvironment) {
      return;
    }

    this.environmentChange.emit({
      ...this.activeEnvironment,
      variables: [...this.activeEnvironment.variables, { key: '', value: '' }]
    });
  }

  removeEnvironmentVariable(index: number): void {
    if (!this.activeEnvironment) {
      return;
    }

    const variables = this.activeEnvironment.variables.filter((_, currentIndex) => currentIndex !== index);

    this.environmentChange.emit({
      ...this.activeEnvironment,
      variables: variables.length ? variables : [{ key: 'baseUrl', value: '' }]
    });
  }

  formatBody(): void {
    const body = this.request.body.trim();

    if (!body) {
      return;
    }

    try {
      const formatted = JSON.stringify(JSON.parse(body), null, 2);
      this.emitRequest({ ...this.request, body: formatted });
    } catch {
      this.emitRequest({ ...this.request });
    }
  }

  toggleCurlImport(): void {
    this.showCurlImport = !this.showCurlImport;
  }

  applyCurlImport(): void {
    if (!this.curlInput.trim()) {
      return;
    }

    this.importCurl.emit(this.curlInput.trim());
    this.curlInput = '';
    this.showCurlImport = false;
  }

  submitRequest(): void {
    if (!validateJsonBody(this.request.body)) {
      this.sendRequest.emit();
    }
  }

  shareCurrentRequest(): void {
    this.shareRequest.emit();
  }

  private emitRequest(request: ApiRequestDraft): void {
    this.requestChange.emit(request);
  }
}

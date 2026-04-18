import { CommonModule } from '@angular/common';
import { Component, DestroyRef, OnInit, inject } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';

import { HistorySidebarComponent } from './components/history-sidebar/history-sidebar.component';
import { RequestPanelComponent } from './components/request-panel/request-panel.component';
import { ResponsePanelComponent } from './components/response-panel/response-panel.component';
import { ApiRequestDraft, ApiResponseState, EnvironmentPreset, HistoryItem } from './models/api.models';
import { ApiService } from './services/api.service';
import { StateService } from './services/state.service';
import { parseCurlCommand } from './utils/curl-parser';
import { createDefaultEnvironments, createDefaultRequest, validateJsonBody } from './utils/request-utils';
import { buildShareUrl, readSharePayload } from './utils/share-url';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [CommonModule, HistorySidebarComponent, RequestPanelComponent, ResponsePanelComponent],
  templateUrl: './app.component.html',
  styleUrls: ['./app.component.css']
})
export class AppComponent implements OnInit {
  public request: ApiRequestDraft = createDefaultRequest();
  public response: ApiResponseState | null = null;
  public history: HistoryItem[] = [];
  public environments: EnvironmentPreset[] = createDefaultEnvironments();
  public activeEnvironmentId = 'dev';
  public bodyError: string | null = validateJsonBody(this.request.body);
  public panelNotice = 'Browser-first requests work best with APIs that allow CORS.';
  public panelNoticeTone: 'info' | 'error' = 'info';
  public isSending = false;

  private readonly stateService = inject(StateService);
  private readonly apiService = inject(ApiService);
  private readonly destroyRef = inject(DestroyRef);

  ngOnInit(): void {
    this.hydrateSharedRequestFromUrl();

    this.stateService.currentRequest$.pipe(takeUntilDestroyed(this.destroyRef)).subscribe((request) => {
      this.request = request;
      this.bodyError = validateJsonBody(request.body);
    });

    this.stateService.currentResponse$.pipe(takeUntilDestroyed(this.destroyRef)).subscribe((response) => {
      this.response = response;
    });

    this.stateService.history$.pipe(takeUntilDestroyed(this.destroyRef)).subscribe((history) => {
      this.history = history;
    });

    this.stateService.environments$.pipe(takeUntilDestroyed(this.destroyRef)).subscribe((environments) => {
      this.environments = environments;
    });

    this.stateService.activeEnvironmentId$
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe((activeEnvironmentId) => {
        this.activeEnvironmentId = activeEnvironmentId;
      });
  }

  public onRequestChange(request: ApiRequestDraft): void {
    this.stateService.updateRequest(request);
    this.panelNotice = 'Browser-first requests work best with APIs that allow CORS.';
    this.panelNoticeTone = 'info';
  }

  public onActiveEnvironmentChange(environmentId: string): void {
    this.stateService.selectEnvironment(environmentId);
  }

  public onEnvironmentChange(environment: EnvironmentPreset): void {
    this.stateService.updateEnvironment(environment);
  }

  public onSendRequest(): void {
    if (this.bodyError) {
      this.panelNotice = this.bodyError;
      this.panelNoticeTone = 'error';
      return;
    }

    this.isSending = true;
    this.panelNotice = 'Sending request...';
    this.panelNoticeTone = 'info';

    this.apiService.sendRequest(this.request, this.stateService.activeEnvironmentSnapshot).subscribe((response) => {
      this.stateService.updateResponse(response);
      this.stateService.recordHistory(
        this.request,
        response.resolvedUrl,
        this.stateService.activeEnvironmentSnapshot.id
      );

      this.panelNotice = response.error
        ? 'The request finished with an error response. Check the raw output for details.'
        : 'Request completed and saved to history.';
      this.panelNoticeTone = response.error ? 'error' : 'info';
      this.isSending = false;
    });
  }

  public onImportCurl(command: string): void {
    try {
      const parsedRequest = parseCurlCommand(command);
      this.stateService.updateRequest(parsedRequest);
      this.panelNotice = 'cURL imported into the request builder.';
      this.panelNoticeTone = 'info';
    } catch (error) {
      this.panelNotice = error instanceof Error ? error.message : 'Could not parse that cURL command.';
      this.panelNoticeTone = 'error';
    }
  }

  public onSelectHistory(item: HistoryItem): void {
    this.stateService.loadHistoryItem(item);
    this.panelNotice = 'History item restored into the request builder.';
    this.panelNoticeTone = 'info';
  }

  public onShareRequest(): void {
    const shareUrl = buildShareUrl({
      request: this.request,
      environment: this.stateService.activeEnvironmentSnapshot
    });

    navigator.clipboard.writeText(shareUrl).then(
      () => {
        this.panelNotice = 'Share link copied. Opening it will preload this request and environment.';
        this.panelNoticeTone = 'info';
      },
      () => {
        this.panelNotice = `Share link ready: ${shareUrl}`;
        this.panelNoticeTone = 'info';
      }
    );
  }

  private hydrateSharedRequestFromUrl(): void {
    const sharedPayload = readSharePayload();

    if (!sharedPayload) {
      return;
    }

    this.stateService.applySharedPayload(sharedPayload);
    this.panelNotice = 'Shared request loaded from the URL.';
    this.panelNoticeTone = 'info';
  }
}

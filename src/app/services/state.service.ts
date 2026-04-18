import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';

import {
  ApiRequestDraft,
  ApiResponseState,
  EnvironmentPreset,
  HistoryItem,
  PersistedState,
  SharePayload
} from '../models/api.models';
import { StorageService } from './storage.service';
import { createDefaultEnvironments, createDefaultRequest } from '../utils/request-utils';

@Injectable({ providedIn: 'root' })
export class StateService {
  private readonly currentRequestSubject = new BehaviorSubject<ApiRequestDraft>(createDefaultRequest());
  private readonly currentResponseSubject = new BehaviorSubject<ApiResponseState | null>(null);
  private readonly historySubject = new BehaviorSubject<HistoryItem[]>([]);
  private readonly environmentsSubject = new BehaviorSubject<EnvironmentPreset[]>(createDefaultEnvironments());
  private readonly activeEnvironmentIdSubject = new BehaviorSubject<string>('dev');

  readonly currentRequest$ = this.currentRequestSubject.asObservable();
  readonly currentResponse$ = this.currentResponseSubject.asObservable();
  readonly history$ = this.historySubject.asObservable();
  readonly environments$ = this.environmentsSubject.asObservable();
  readonly activeEnvironmentId$ = this.activeEnvironmentIdSubject.asObservable();

  constructor(private readonly storageService: StorageService) {
    this.hydrate();
  }

  get currentRequestSnapshot(): ApiRequestDraft {
    return this.currentRequestSubject.value;
  }

  get currentResponseSnapshot(): ApiResponseState | null {
    return this.currentResponseSubject.value;
  }

  get environmentsSnapshot(): EnvironmentPreset[] {
    return this.environmentsSubject.value;
  }

  get activeEnvironmentSnapshot(): EnvironmentPreset {
    return this.environmentsSubject.value.find(
      (environment) => environment.id === this.activeEnvironmentIdSubject.value
    ) ?? this.environmentsSubject.value[0];
  }

  updateRequest(request: ApiRequestDraft): void {
    this.currentRequestSubject.next(structuredClone(request));
    this.persist();
  }

  updateResponse(response: ApiResponseState | null): void {
    this.currentResponseSubject.next(response ? structuredClone(response) : null);
    this.persist();
  }

  selectEnvironment(environmentId: string): void {
    const nextEnvironmentId = this.environmentsSubject.value.some(
      (environment) => environment.id === environmentId
    )
      ? environmentId
      : this.environmentsSubject.value[0]?.id ?? 'dev';

    this.activeEnvironmentIdSubject.next(nextEnvironmentId);
    this.persist();
  }

  updateEnvironment(updatedEnvironment: EnvironmentPreset): void {
    const environments = this.environmentsSubject.value.map((environment) =>
      environment.id === updatedEnvironment.id ? structuredClone(updatedEnvironment) : environment
    );

    this.environmentsSubject.next(environments);
    this.persist();
  }

  loadHistoryItem(item: HistoryItem): void {
    this.currentRequestSubject.next(structuredClone(item.request));
    this.activeEnvironmentIdSubject.next(item.environmentId);
    this.persist();
  }

  applySharedPayload(payload: SharePayload): void {
    const nextEnvironment = structuredClone(payload.environment);
    const otherEnvironments = this.environmentsSubject.value.filter(
      (environment) => environment.id !== nextEnvironment.id
    );

    this.currentRequestSubject.next(structuredClone(payload.request));
    this.currentResponseSubject.next(null);
    this.environmentsSubject.next([nextEnvironment, ...otherEnvironments]);
    this.activeEnvironmentIdSubject.next(nextEnvironment.id);
    this.persist();
  }

  recordHistory(request: ApiRequestDraft, resolvedUrl: string, environmentId: string): void {
    const item: HistoryItem = {
      id: crypto.randomUUID(),
      timestamp: new Date().toISOString(),
      environmentId,
      resolvedUrl,
      request: structuredClone(request)
    };

    const nextHistory = [item, ...this.historySubject.value].slice(0, 12);
    this.historySubject.next(nextHistory);
    this.persist();
  }

  private hydrate(): void {
    const state = this.storageService.loadState();

    if (!state) {
      this.persist();
      return;
    }

    const environments = state.environments?.length ? state.environments : createDefaultEnvironments();
    const activeEnvironmentId = environments.some((environment) => environment.id === state.activeEnvironmentId)
      ? state.activeEnvironmentId
      : environments[0]?.id ?? 'dev';

    this.currentRequestSubject.next(state.request ?? createDefaultRequest());
    this.currentResponseSubject.next(state.response ?? null);
    this.historySubject.next(state.history ?? []);
    this.environmentsSubject.next(environments);
    this.activeEnvironmentIdSubject.next(activeEnvironmentId);
  }

  private persist(): void {
    const state: PersistedState = {
      request: this.currentRequestSubject.value,
      response: this.currentResponseSubject.value,
      history: this.historySubject.value,
      environments: this.environmentsSubject.value,
      activeEnvironmentId: this.activeEnvironmentIdSubject.value
    };

    this.storageService.saveState(state);
  }
}

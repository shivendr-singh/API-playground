import { Injectable } from '@angular/core';

import { PersistedState } from '../models/api.models';

const STORAGE_KEY = 'api-playground-state';

@Injectable({ providedIn: 'root' })
export class StorageService {
  loadState(): PersistedState | null {
    if (!this.isStorageAvailable()) {
      return null;
    }

    const rawState = localStorage.getItem(STORAGE_KEY);

    if (!rawState) {
      return null;
    }

    try {
      return JSON.parse(rawState) as PersistedState;
    } catch {
      return null;
    }
  }

  saveState(state: PersistedState): void {
    if (!this.isStorageAvailable()) {
      return;
    }

    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  }

  private isStorageAvailable(): boolean {
    return typeof localStorage !== 'undefined';
  }
}

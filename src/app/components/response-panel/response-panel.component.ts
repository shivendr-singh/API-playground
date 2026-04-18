import { CommonModule } from '@angular/common';
import { Component, Input } from '@angular/core';

import { ApiResponseState } from '../../models/api.models';

@Component({
  selector: 'app-response-panel',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './response-panel.component.html',
  styleUrls: ['./response-panel.component.css']
})
export class ResponsePanelComponent {
  @Input() response: ApiResponseState | null = null;

  public mode: 'pretty' | 'raw' = 'pretty';

  setMode(mode: 'pretty' | 'raw'): void {
    this.mode = mode;
  }
}

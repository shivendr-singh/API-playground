import { CommonModule, DatePipe } from '@angular/common';
import { Component, EventEmitter, Input, Output } from '@angular/core';

import { HistoryItem } from '../../models/api.models';

@Component({
  selector: 'app-history-sidebar',
  standalone: true,
  imports: [CommonModule, DatePipe],
  templateUrl: './history-sidebar.component.html',
  styleUrls: ['./history-sidebar.component.css']
})
export class HistorySidebarComponent {
  @Input() history: HistoryItem[] = [];
  @Output() readonly selectHistory = new EventEmitter<HistoryItem>();

  choose(item: HistoryItem): void {
    this.selectHistory.emit(item);
  }
}

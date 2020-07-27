import { Injectable } from '@angular/core';

@Injectable({
  providedIn: 'root'
})
export class ToolbarService {
  customText: string;
  showEdit: boolean = false;
  currentId: string;

  constructor() { }

  setCustomText(customText) {
    this.customText = customText;
  }

  setShowEdit(showEdit) {
    this.showEdit = showEdit;
  }

  setCurrentId(currentId) {
    this.currentId = currentId;
  }

  clear() {
    this.setCustomText('');
    this.setShowEdit('');
    this.setCurrentId('');
  }
}

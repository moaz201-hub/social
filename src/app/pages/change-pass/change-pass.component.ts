import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { MyApiService } from '../../services/my-api.service';

@Component({
  selector: 'app-change-pass',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './change-pass.component.html'
})
export class ChangePassComponent {

  oldPass = '';
  newPass = '';
  rePass = '';

  isLoad = false;
  errMsg = '';
  okMsg = '';

  constructor(private api: MyApiService, private r: Router) {}


  updPass() {
    this.errMsg = '';
    this.okMsg = '';

    if (!this.oldPass || !this.newPass || !this.rePass) {
      this.errMsg = 'Please fill all fields';
      return;
    }

    if (this.newPass !== this.rePass) {
      this.errMsg = 'New passwords do not match';
      return;
    }

    this.isLoad = true;
    this.api.changePass({
      password: this.oldPass,
      newPassword: this.newPass
    }).subscribe({
      next: (res: any) => {
        this.isLoad = false;
        let t = res?.token || res?.data?.token;
        if (t) {
          this.api.saveTok(t);
        }
        this.okMsg = 'Password updated successfully!';
        this.oldPass = '';
        this.newPass = '';
        this.rePass = '';
        setTimeout(() => {
          this.r.navigate(['/profile']);
        }, 1200);
      },
      error: (err) => {
        this.isLoad = false;
        this.errMsg = err?.error?.error || err?.error?.message || 'Failed to change password';
      }
    });
  }

}

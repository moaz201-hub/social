import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { MyApiService } from '../../services/my-api.service';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  templateUrl: './login.component.html'
})
export class LoginComponent {

  frm = {
    email: '',
    password: ''
  };

  isLoad = false;
  errMsg = '';

  constructor(private api: MyApiService, private r: Router) {}


  doLogin() {
    this.errMsg = '';

    if (!this.frm.email || !this.frm.password) {
      this.errMsg = 'Enter email and password';
      return;
    }

    this.isLoad = true;
    this.api.signin(this.frm).subscribe({
      next: (res: any) => {
        this.isLoad = false;
        let t = res?.token || res?.data?.token;
        if (t) {
          this.api.saveTok(t);
          this.api.loadMe();
          this.r.navigate(['/home']);
        } else {
          this.errMsg = 'No token returned from server';
        }
      },
      error: (err) => {
        this.isLoad = false;
        this.errMsg = err?.error?.error || err?.error?.message || 'Invalid email or password';
      }
    });
  }

}

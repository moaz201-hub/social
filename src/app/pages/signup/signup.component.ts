import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { MyApiService } from '../../services/my-api.service';

@Component({
  selector: 'app-signup',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  templateUrl: './signup.component.html'
})
export class SignupComponent {

  frm = {
    name: '',
    email: '',
    password: '',
    rePassword: '',
    dateOfBirth: '',
    gender: 'male'
  };

  isLoad = false;
  errMsg = '';
  okMsg = '';

  constructor(private api: MyApiService, private r: Router) {}


  doSignup() {
    this.errMsg = '';
    this.okMsg = '';

    if (!this.frm.name || !this.frm.email || !this.frm.password || !this.frm.rePassword || !this.frm.dateOfBirth) {
      this.errMsg = 'Please fill all fields';
      return;
    }

    if (this.frm.password !== this.frm.rePassword) {
      this.errMsg = 'Passwords do not match';
      return;
    }

    this.isLoad = true;
    this.api.signup(this.frm).subscribe({
      next: () => {
        this.isLoad = false;
        this.okMsg = 'Account created! Redirecting to login...';
        setTimeout(() => {
          this.r.navigate(['/login']);
        }, 1200);
      },
      error: (err) => {
        this.isLoad = false;
        this.errMsg = err?.error?.error || err?.error?.message || 'Signup failed, check your data';
      }
    });
  }

}

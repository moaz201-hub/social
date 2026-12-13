import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterLink, RouterLinkActive } from '@angular/router';
import { MyApiService } from '../../services/my-api.service';

@Component({
  selector: 'app-navbar',
  standalone: true,
  imports: [CommonModule, RouterLink, RouterLinkActive],
  templateUrl: './navbar.component.html'
})
export class NavbarComponent implements OnInit {

  me: any = null;
    mobOpen = false;

  constructor(public api: MyApiService, private r: Router) {}

  ngOnInit() {
    this.api.usrObj.subscribe((u) => {
      this.me = u;
    });
  }

  logout() {
    this.api.clearTok();
    this.mobOpen = false;
    this.r.navigate(['/login']);
  }

}

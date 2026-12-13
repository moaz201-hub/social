import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { MyApiService } from '../../services/my-api.service';

@Component({
  selector: 'app-profile',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  templateUrl: './profile.component.html'
})
export class ProfileComponent implements OnInit {

  me: any = null;
  myPosts: any[] = [];
  isLoad = false;
  upPic = false;

  txt = '';
  imgFile: File | null = null;
  posting = false;

  editId: string | null = null;
  editTxt = '';
  editFile: File | null = null;

  constructor(private api: MyApiService) {}


  ngOnInit() {
    this.api.usrObj.subscribe((u) => {
      if (u) {
        this.me = u;
        this.getMyPosts();
      }
    });

    if (!this.me) {
      this.api.loadMe();
    }
  }


  getMyPosts() {
    let uId = this.me?._id || this.me?.id;
    if (!uId) return;
    this.isLoad = true;
    this.api.getUserPosts(uId).subscribe({
      next: (res: any) => {
        this.isLoad = false;
        this.myPosts = res?.posts || res?.data?.posts || res?.data || [];
      },
      error: () => {
        this.isLoad = false;
      }
    });
  }


  onPicPick(ev: any) {
    let f = ev.target.files?.[0];
    if (!f) return;
    let fd = new FormData();
    fd.append('photo', f);

    this.upPic = true;
    this.api.uploadPic(fd).subscribe({
      next: () => {
        this.upPic = false;
        this.api.loadMe();
      },
      error: () => {
        this.upPic = false;
      }
    });
  }


  onPostFile(ev: any) {
    let f = ev.target.files?.[0];
    if (f) this.imgFile = f;
  }

  addPost() {
    if (!this.txt.trim() && !this.imgFile) return;
    let fd = new FormData();
    if (this.txt.trim()) fd.append('body', this.txt.trim());
    if (this.imgFile) fd.append('image', this.imgFile);

    this.posting = true;
    this.api.makePost(fd).subscribe({
      next: () => {
        this.posting = false;
        this.txt = '';
        this.imgFile = null;
        this.getMyPosts();
      },
      error: () => {
        this.posting = false;
      }
    });
  }


  startEdit(p: any) {
    this.editId = p._id || p.id;
    this.editTxt = p.body || '';
    this.editFile = null;
  }

  onEditFile(ev: any) {
    let f = ev.target.files?.[0];
    if (f) this.editFile = f;
  }

  saveEdit(pId: string) {
    let fd = new FormData();
    fd.append('body', this.editTxt.trim());
    if (this.editFile) fd.append('image', this.editFile);

    this.api.editPost(pId, fd).subscribe({
      next: () => {
        this.editId = null;
        this.getMyPosts();
      }
    });
  }

  delPost(pId: string) {
    if (!confirm('Delete this post?')) return;
    this.api.delPost(pId).subscribe({
      next: () => {
        this.myPosts = this.myPosts.filter((x) => (x._id || x.id) !== pId);
      }
    });
  }

}

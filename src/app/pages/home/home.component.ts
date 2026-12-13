import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { MyApiService } from '../../services/my-api.service';

@Component({
  selector: 'app-home',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  templateUrl: './home.component.html'
})
export class HomeComponent implements OnInit {

  allPosts: any[] = [];
  me: any = null;
  isLoad = false;
  pg = 1;
  hasMore = true;

  txt = '';
  imgFile: File | null = null;
  imgPrev: string | null = null;
  posting = false;
  errMsg = '';

  editId: string | null = null;
  editTxt = '';
  editFile: File | null = null;
  savingEdit = false;

  constructor(private api: MyApiService) {}


  ngOnInit() {
    this.api.usrObj.subscribe((u) => {
      this.me = u;
    });
    this.getFeed();
  }


  getFeed(append = false) {
    this.isLoad = true;
    this.api.getAllPosts(this.pg, 20).subscribe({
      next: (res: any) => {
        this.isLoad = false;
        let arr = res?.posts || res?.data?.posts || res?.data || [];
        if (append) {
          this.allPosts = [...this.allPosts, ...arr];
        } else {
          this.allPosts = arr;
        }
        if (arr.length < 20) {
          this.hasMore = false;
        }
      },
      error: () => {
        this.isLoad = false;
      }
    });
  }


  loadMore() {
    this.pg++;
    this.getFeed(true);
  }


  onFile(ev: any) {
    let f = ev.target.files?.[0];
    if (!f) return;
    this.imgFile = f;
    let rd = new FileReader();
    rd.onload = () => {
      this.imgPrev = rd.result as string;
    };
    rd.readAsDataURL(f);
  }

  clearImg() {
    this.imgFile = null;
    this.imgPrev = null;
  }


  addPost() {
    this.errMsg = '';
    if (!this.txt.trim() && !this.imgFile) {
      this.errMsg = 'Write something or pick an image';
      return;
    }

    let fd = new FormData();
    if (this.txt.trim()) fd.append('body', this.txt.trim());
    if (this.imgFile) fd.append('image', this.imgFile);

    this.posting = true;
    this.api.makePost(fd).subscribe({
      next: () => {
        this.posting = false;
        this.txt = '';
        this.clearImg();
        this.pg = 1;
        this.hasMore = true;
        this.getFeed(false);
      },
      error: (err) => {
        this.posting = false;
        this.errMsg = err?.error?.error || err?.error?.message || 'Could not create post';
      }
    });
  }


  isOwn(p: any): boolean {
    let myId = this.me?._id || this.me?.id;
    let pUid = p?.user?._id || p?.user?.id || p?.user;
    return !!myId && myId === pUid;
  }

  startEdit(p: any) {
    this.editId = p._id || p.id;
    this.editTxt = p.body || '';
    this.editFile = null;
  }

  cancelEdit() {
    this.editId = null;
    this.editTxt = '';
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

    this.savingEdit = true;
    this.api.editPost(pId, fd).subscribe({
      next: () => {
        this.savingEdit = false;
        this.cancelEdit();
        this.pg = 1;
        this.getFeed(false);
      },
      error: () => {
        this.savingEdit = false;
      }
    });
  }


  delPost(pId: string) {
    if (!confirm('Delete this post?')) return;
    this.api.delPost(pId).subscribe({
      next: () => {
        this.allPosts = this.allPosts.filter((x) => (x._id || x.id) !== pId);
      }
    });
  }

}

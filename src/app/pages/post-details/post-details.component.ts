import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { MyApiService } from '../../services/my-api.service';

@Component({
  selector: 'app-post-details',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  templateUrl: './post-details.component.html'
})
export class PostDetailsComponent implements OnInit {

  pId = '';
  onePost: any = null;
  cmts: any[] = [];
  me: any = null;
  isLoad = false;

  cmtTxt = '';
  addingCmt = false;

  editCId: string | null = null;
  editCTxt = '';

  editMode = false;
  editBody = '';
  editImg: File | null = null;

  constructor(private route: ActivatedRoute, private api: MyApiService, private r: Router) {}


  ngOnInit() {
    this.api.usrObj.subscribe((u) => {
      this.me = u;
    });

    this.pId = this.route.snapshot.paramMap.get('id') || '';
    if (this.pId) {
      this.loadPost();
      this.loadCmts();
    }
  }


  loadPost() {
    this.isLoad = true;
    this.api.getOnePost(this.pId).subscribe({
      next: (res: any) => {
        this.isLoad = false;
        this.onePost = res?.post || res?.data?.post || res?.data || null;
        if (this.onePost?.comments && this.cmts.length === 0) {
          this.cmts = this.onePost.comments;
        }
      },
      error: () => {
        this.isLoad = false;
      }
    });
  }

  loadCmts() {
    this.api.getPostCmts(this.pId).subscribe({
      next: (res: any) => {
        let list = res?.comments || res?.data?.comments || res?.data || [];
        if (Array.isArray(list)) {
          this.cmts = list;
        }
      }
    });
  }


  isOwnPost(): boolean {
    let myId = this.me?._id || this.me?.id;
    let uId = this.onePost?.user?._id || this.onePost?.user?.id || this.onePost?.user;
    return !!myId && myId === uId;
  }

  isOwnCmt(c: any): boolean {
    let myId = this.me?._id || this.me?.id;
    let cUid = c?.commentCreator?._id || c?.user?._id || c?.user || c?.commentCreator;
    return !!myId && myId === cUid;
  }


  startEditPost() {
    this.editMode = true;
    this.editBody = this.onePost?.body || '';
    this.editImg = null;
  }

  onPostImg(ev: any) {
    let f = ev.target.files?.[0];
    if (f) this.editImg = f;
  }

  savePost() {
    let fd = new FormData();
    fd.append('body', this.editBody.trim());
    if (this.editImg) fd.append('image', this.editImg);

    this.api.editPost(this.pId, fd).subscribe({
      next: () => {
        this.editMode = false;
        this.loadPost();
      }
    });
  }

  delPost() {
    if (!confirm('Delete this post?')) return;
    this.api.delPost(this.pId).subscribe({
      next: () => {
        this.r.navigate(['/home']);
      }
    });
  }


  addCmt() {
    if (!this.cmtTxt.trim()) return;
    this.addingCmt = true;

    this.api.makeCmt({ content: this.cmtTxt.trim(), post: this.pId }).subscribe({
      next: () => {
        this.addingCmt = false;
        this.cmtTxt = '';
        this.loadCmts();
      },
      error: () => {
        this.addingCmt = false;
      }
    });
  }

  startEditCmt(c: any) {
    this.editCId = c._id || c.id;
    this.editCTxt = c.content || '';
  }

  cancelCmt() {
    this.editCId = null;
    this.editCTxt = '';
  }

  saveCmt(cId: string) {
    if (!this.editCTxt.trim()) return;
    this.api.editCmt(cId, { content: this.editCTxt.trim() }).subscribe({
      next: () => {
        this.cancelCmt();
        this.loadCmts();
      }
    });
  }

  delCmt(cId: string) {
    if (!confirm('Delete comment?')) return;
    this.api.delCmt(cId).subscribe({
      next: () => {
        this.cmts = this.cmts.filter((x) => (x._id || x.id) !== cId);
      }
    });
  }

}

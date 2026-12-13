import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { BehaviorSubject, Observable } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class MyApiService {

  base = 'https://route-posts.routemisr.com';
  usrObj = new BehaviorSubject<any>(null);


  constructor(private http: HttpClient) {
    if (this.getTok()) {
      this.loadMe();
    }
  }


  getTok() {
    return localStorage.getItem('userTok');
  }

  saveTok(t: string) {
    localStorage.setItem('userTok', t);
  }

  clearTok() {
    localStorage.removeItem('userTok');
    this.usrObj.next(null);
  }

  isLogged(): boolean {
    return !!this.getTok();
  }


  loadMe() {
    this.getMyInfo().subscribe({
      next: (res: any) => {
        let u = res?.user || res?.data?.user || res?.data || null;
        this.usrObj.next(u);
      },
      error: () => {
        this.usrObj.next(null);
      }
    });
  }

  signup(body: any): Observable<any> {
    return this.http.post(`${this.base}/users/signup`, body);
  }

  signin(body: any): Observable<any> {
    return this.http.post(`${this.base}/users/signin`, body);
  }

  changePass(body: any): Observable<any> {
    return this.http.patch(`${this.base}/users/change-password`, body);
  }

  getMyInfo(): Observable<any> {
    return this.http.get(`${this.base}/users/profile-data`);
  }

  uploadPic(fd: FormData): Observable<any> {
    return this.http.put(`${this.base}/users/upload-photo`, fd);
  }


  getAllPosts(pg = 1, lmt = 20): Observable<any> {
    return this.http.get(`${this.base}/posts?page=${pg}&limit=${lmt}`);
  }

  getUserPosts(uId: string): Observable<any> {
    return this.http.get(`${this.base}/users/${uId}/posts`);
  }

  getOnePost(pId: string): Observable<any> {
    return this.http.get(`${this.base}/posts/${pId}`);
  }

  makePost(fd: FormData): Observable<any> {
    return this.http.post(`${this.base}/posts`, fd);
  }

  editPost(pId: string, fd: FormData): Observable<any> {
    return this.http.put(`${this.base}/posts/${pId}`, fd);
  }

  delPost(pId: string): Observable<any> {
    return this.http.delete(`${this.base}/posts/${pId}`);
  }


  getPostCmts(pId: string): Observable<any> {
    return this.http.get(`${this.base}/posts/${pId}/comments`);
  }

  makeCmt(data: any): Observable<any> {
    return this.http.post(`${this.base}/comments`, data);
  }

  editCmt(cId: string, data: any): Observable<any> {
    return this.http.put(`${this.base}/comments/${cId}`, data);
  }

  delCmt(cId: string): Observable<any> {
    return this.http.delete(`${this.base}/comments/${cId}`);
  }

}

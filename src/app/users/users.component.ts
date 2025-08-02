import { Component, ElementRef, Inject, Input, OnInit } from '@angular/core';
import { FileUpload } from '../model/fileupload';
import { AngularFireDatabase, AngularFireList } from '@angular/fire/compat/database';
import { AngularFireStorage } from '@angular/fire/compat/storage';
import { Router } from '@angular/router';
import { map } from 'rxjs';
import { FirebaseOperation } from '@angular/fire/compat/database/interfaces';

@Component({
  selector: 'app-users',
  templateUrl: './users.component.html',
  styleUrls: ['./users.component.css']
})
export class UsersComponent implements OnInit {

  private basePath = '/customers';
  @Input() fileUpload: FileUpload | undefined;
  elementRef: ElementRef;

  constructor(private db: AngularFireDatabase, private storage: AngularFireStorage, private router: Router, @Inject(ElementRef) elementRef: ElementRef) {
    this.elementRef = elementRef;
  }

  fileUploads: any[] | undefined;
  private i: any;

  ngOnInit() {
    this.getFileUploads(6).snapshotChanges().pipe(
      map(changes =>
        changes.map(c => ({ key: c.payload.key, ...c.payload.val() }))
      )
    ).subscribe(fileUploads => {
      this.fileUploads = fileUploads.reverse();
      this.i = fileUploads.length;
    });
  }
  getFileUploads(numberItems: number): AngularFireList<FileUpload> {
    return this.db.list(this.basePath, ref =>
      ref.limitToLast(numberItems).orderByChild('payment'));
  }
  //Delest
  deleteFileUpload(fileUpload: FileUpload) {
    if (fileUpload.key != undefined) {
      this.deleteFileDatabase(fileUpload.key)
        .then(() => {
          if (fileUpload.name != undefined) {
            this.deleteFileStorage(fileUpload.name);
          }
        })
        .catch(error => console.log(error));
    }
  }
  payment(fire: { key: FirebaseOperation; }) {
    let itemRef = this.db.list('customers');
    itemRef.update(fire.key, { payment: 'Paid' });
  }
  private deleteFileDatabase(key: string) {
    return this.db.list(this.basePath).remove(key);
  }

  private deleteFileStorage(name: string) {
    const storageRef = this.storage.ref(this.basePath);
    storageRef.child(name).delete();
  }
  register() {
    this.router.navigate(['users']);
  }
  monney() {
    return (this.i) * 650;
  }
  private img: any;
  ImgPopup(img: any) {
    this.img = img;
    this.elementRef.nativeElement.querySelector('#img').style.display = 'block';

  }
  imguser() {
    return this.img;
  }
}

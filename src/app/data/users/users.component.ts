import { Component, Input } from '@angular/core';
import { AngularFireDatabase, AngularFireList } from '@angular/fire/database';
import { AngularFireStorage } from '@angular/fire/storage';
import { FileUpload } from '../../model/fileupload';
import { map } from 'rxjs/operators';
import { Router } from '@angular/router';

@Component({
  selector: 'app-users',
  templateUrl: './users.component.html',
  styleUrls: ['./users.component.css']
})
export class UsersComponent {

  private basePath = '/customers';
  @Input() fileUpload: FileUpload;

  constructor(private db: AngularFireDatabase, private storage: AngularFireStorage, private router: Router) { }

  fileUploads: any[];
  private i;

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
  getFileUploads(numberItems): AngularFireList<FileUpload> {
    return this.db.list(this.basePath, ref =>
      ref.limitToLast(numberItems).orderByChild('payment'));
  }
  //Delest
  deleteFileUpload(fileUpload: FileUpload) {
    this.deleteFileDatabase(fileUpload.key)
      .then(() => {
        this.deleteFileStorage(fileUpload.name);
      })
      .catch(error => console.log(error));
  }
  payment(fire) {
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
  private img;
  ImgPopup(img) {
    this.img = img;
    document.getElementById('img').style.display = 'block'

  }
  imguser() {
    return this.img;
  }
}

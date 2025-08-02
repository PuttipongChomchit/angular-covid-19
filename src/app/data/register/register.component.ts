import { Component, Input } from '@angular/core';
import { AngularFireDatabase, AngularFireList } from '@angular/fire/database';
import { AngularFireStorage } from '@angular/fire/storage';

import { FileUpload } from '../../model/fileupload';
import { Observable } from 'rxjs';//เหมือนกับไฟล์ Text เวลาอ่านก็อ่านทีละบรรทัดตามการคีย์ค่าข้อมูล
import { finalize } from 'rxjs/operators';
import { map } from 'rxjs/operators';
import { Router } from '@angular/router';

@Component({
  selector: 'app-register',
  templateUrl: './register.component.html',
  styleUrls: ['./register.component.css']
})
export class RegisterComponent {

  private basePath = '/customers';
  register: Register = new Register();

  @Input() fileUpload: FileUpload;

  constructor(private db: AngularFireDatabase, private storage: AngularFireStorage, private router: Router) { }

  //from upload 
  selectedFiles: FileList;
  percentage: number;

  selectFile(event) {
    this.selectedFiles = event.target.files;
  }

  upload() {

    const file = this.selectedFiles.item(0);
    this.selectedFiles = undefined;

    this.fileUpload = new FileUpload(
      file, this.register.email, this.register.firstname, this.register.lastname,
      this.register.gerder, this.register.idCrad, this.register.birthday, this.register.tel, this.register.address
    );

    this.pushFileToStorage(this.fileUpload).subscribe(
      percentage => {
        this.percentage = Math.round(percentage);
      },
      error => {
        console.log(error);
      }
    );
  }
  pushFileToStorage(fileUpload: FileUpload): Observable<number> {
    const filePath = `${this.basePath}/${fileUpload.file.name}`;
    const storageRef = this.storage.ref(filePath);
    const uploadTask = this.storage.upload(filePath, fileUpload.file);

    uploadTask.snapshotChanges().pipe(
      finalize(() => {
        storageRef.getDownloadURL().subscribe(downloadURL => {
          console.log('File available at', downloadURL);
          fileUpload.url = downloadURL;
          fileUpload.name = fileUpload.file.name;
          this.saveFileData(fileUpload);
        });
      })
    ).subscribe();
    return uploadTask.percentageChanges();
  }
  private saveFileData(fileUpload: FileUpload) {
    this.db.list(this.basePath).push(fileUpload);
    this.register.email = "";
    this.register.firstname = "";
    this.register.lastname = ""
    this.register.gerder = "";
    this.register.idCrad = "";
    this.register.birthday = "";
    this.register.tel = "";
    this.register.address = "";
    this.router.navigate(['users']);
  }

  //list-Upload
  fileUploads: any[];

  ngOnInit() {
    this.getFileUploads(6).snapshotChanges().pipe(
      map(changes =>
        changes.map(c => ({ key: c.payload.key, ...c.payload.val() }))
      )
    ).subscribe(fileUploads => {
      this.fileUploads = fileUploads;
    });
  }
  getFileUploads(numberItems): AngularFireList<FileUpload> {
    return this.db.list(this.basePath, ref =>
      ref.limitToLast(numberItems));
  }

}
class Register {
  email = "";
  firstname = "";
  lastname = ""
  gerder = "";
  idCrad = "";
  birthday = "";
  tel = "";
  address = "";
}
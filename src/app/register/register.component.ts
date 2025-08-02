import { Component, ElementRef, Inject, HostListener, Input, OnInit } from '@angular/core';
import { AngularFireDatabase, AngularFireList } from '@angular/fire/compat/database';
import { AngularFireStorage } from '@angular/fire/compat/storage';
import { finalize, map } from 'rxjs/operators';
import { DOCUMENT } from '@angular/common';
import { Observable } from 'rxjs';
import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { FileUpload } from '../model/fileupload';
import { Router } from '@angular/router';

@Component({
  selector: 'app-register',
  templateUrl: './register.component.html',
  styleUrls: ['./register.component.css']
})
export class RegisterComponent implements OnInit {


  private basePath = '/customers';
  register: Register = new Register();

  @Input() fileUpload: FileUpload | undefined;

  constructor(private db: AngularFireDatabase, private storage: AngularFireStorage, private router: Router) { }

  //from upload 
  selectedFiles: FileList | undefined;
  percentage: number | undefined;

  selectFile(event: any) {
    this.selectedFiles = event.target.files;
  }

  upload() {
    if (this.selectedFiles) {
      const file = this.selectedFiles.item(0);

      this.selectedFiles = undefined;
      if (file) {

        this.fileUpload = new FileUpload(
          file, this.register.email, this.register.firstname, this.register.lastname,
          this.register.gerder, this.register.idCrad, this.register.birthday, this.register.tel, this.register.address
        );

        this.pushFileToStorage(this.fileUpload).subscribe(
          (percentage: any) => {
            this.percentage = Math.round(percentage);
          },
          (error: any) => {
            console.log(error);
          }
        );

      }
    }

  }
  pushFileToStorage(fileUpload: FileUpload): Observable<number | undefined> {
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
  fileUploads: any[] | undefined;

  ngOnInit() {
    this.getFileUploads(6).snapshotChanges().pipe(
      map((changes: any[]) =>
        changes.map(c => ({ key: c.payload.key, ...c.payload.val() }))
      )
    ).subscribe((fileUploads: any) => {
      this.fileUploads = fileUploads;
    });
  }

  getFileUploads(numberItems: number): AngularFireList<FileUpload> {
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
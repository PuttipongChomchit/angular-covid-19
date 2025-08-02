export class FileUpload {

  key!: string;
  name!: string;
  url!: string;
  file!: File;

  email: string;
  firstname: string;
  lastname: string;
  gerder: string;
  idCrad: string;
  birthday: string;
  tel: string;
  address: string;
  payment = "Waiting";

  constructor(file: File, email: string, firstname: string, lastname: string, gerder: string, idCrad: string, birthday: string, tel: string, address: string) {
    this.file = file;
    this.firstname = firstname;
    this.lastname = lastname;
    this.email = email;
    this.gerder = gerder;
    this.idCrad = idCrad;
    this.birthday = birthday;
    this.tel = tel;
    this.address = address;
  }
}
/*
  email: string;
  Fname: string;
  Lname: string;
  gerder: string;
  idCrad: string;
  birthday: string;
  tel:string;
  address:string;
*/
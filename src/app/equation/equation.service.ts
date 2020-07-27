import { Injectable } from '@angular/core';
import { AngularFirestore } from '@angular/fire/firestore';
import { Equation } from './equation.model';
import * as firebase from 'firebase'

@Injectable({
  providedIn: 'root'
})
export class EquationService {

  colletion: string = 'equations';

  constructor(private firestore: AngularFirestore) {
  }

  get() {
    return this.firestore.collection(this.colletion).snapshotChanges();
  }

  async getById(id: string) {
    let docRef = this.firestore.collection(this.colletion).doc(id);
    let doc = await docRef.get().toPromise();
    return this.fromFirestore(doc);
  }

  async create(equation: Equation) {
    delete equation.id;
    let eqRef = await this.firestore.collection(this.colletion).add(
      {
        createAt: firebase.firestore.FieldValue.serverTimestamp(),
        ...equation
      }
    );
    let doc = await eqRef.get();
    return this.fromFirestore(doc);
  }

  async update(equation: Equation) {
    let docRef = this.firestore.doc(this.colletion + '/' + equation.id)
    await docRef.update(this.toFirestore(equation));
    let doc = await docRef.get().toPromise();
    return this.fromFirestore(doc);
  }

  async merge(equation: Equation) {
    if (equation.id) {
      return await this.update(equation);
    }
    return await this.create(equation);
  }

  async delete(id: string) {
    return await this.firestore.doc(this.colletion + '/' + id).delete();
  }

  toFirestore(eq: Equation): firebase.firestore.DocumentData {
    return { ...eq };
  }

  fromFirestore(
    snapshot: firebase.firestore.QueryDocumentSnapshot
  ): Equation {
    const data = snapshot.data()!;
    return { id: snapshot.id, ...data as {} } as {} as Equation;
  }
}

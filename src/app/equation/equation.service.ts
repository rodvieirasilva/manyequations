import { Injectable } from '@angular/core';
import { AngularFirestore } from '@angular/fire/firestore';
import { Equation } from './equation.model';
import * as firebase from 'firebase/app';
import 'firebase/firestore';
import { _getOptionScrollPosition } from '@angular/material/core';


@Injectable({
  providedIn: 'root'
})
export class EquationService {

  colletion = 'equations';

  constructor(private angFirestore: AngularFirestore) {

  }

  async getById(id: string): Promise<Equation> {
    try {
      const docRef = this.angFirestore.collection(this.colletion).doc(id);
      const doc = await docRef.get().toPromise();
      return this.fromFirestore(doc);
    } catch (ex) {
      console.log('Not found', ex);
      return undefined;
    }
  }

  async create(equation: Equation): Promise<Equation> {
    const eq = equation.toStore();
    delete eq.id;
    eq.createAt = firebase.firestore.FieldValue.serverTimestamp();
    eq.updateAt = firebase.firestore.FieldValue.serverTimestamp();
    const eqRef = await this.angFirestore.collection(this.colletion).add(eq);
    const doc = await eqRef.get();
    return this.fromFirestore(doc);
  }

  async update(equation: Equation): Promise<Equation> {
    const docRef = this.angFirestore.doc(this.colletion + '/' + equation.id);
    const eq = equation.toStore();
    eq.updateAt = firebase.firestore.FieldValue.serverTimestamp();
    await docRef.update(eq);
    const doc = await docRef.get().toPromise();
    return this.fromFirestore(doc);
  }

  async merge(equation: Equation): Promise<Equation> {
    if (equation.id) {
      return await this.update(equation);
    }
    return await this.create(equation);
  }

  async delete(id: string): Promise<void> {
    return await this.angFirestore.doc(this.colletion + '/' + id).delete();
  }

  fromFirestore(
    snapshot: firebase.firestore.QueryDocumentSnapshot
  ): Equation {
    const data = { id: snapshot.id, ...snapshot.data() };
    return Equation.fromFirestore(data);
  }
}

import { Injectable, NgZone } from '@angular/core';
import { User } from "./user";
import * as firebase from 'firebase/app';
import { AngularFireAuth } from "@angular/fire/auth";
import { AngularFirestore, AngularFirestoreDocument } from '@angular/fire/firestore';
import { Router } from "@angular/router";
import 'firebase/firestore';

@Injectable({
  providedIn: 'root'
})

export class AuthService {
  userData: any; // Save logged in user data

  constructor(
    public afs: AngularFirestore,   // Inject Firestore service
    public afAuth: AngularFireAuth, // Inject Firebase auth service
    public router: Router,
    public ngZone: NgZone // NgZone service to remove outside scope warning
  ) {
    /* Saving user data in localstorage when
    logged in and setting up null when logged out */
    this.afAuth.authState.subscribe(user => {
      if (user) {
        this.userData = user;
        localStorage.setItem('user', JSON.stringify(this.userData));
        console.log("logged!");
      } else {
        localStorage.setItem('user', null);
        this.userData = {};
        console.log("not logged!");
      }
    });
  }

  // Sign in with email/password
  SignIn(email, password, navigateTo: Array<any> = []) {
    return this.afAuth.signInWithEmailAndPassword(email, password)
      .then((result) => {
        console.log(result.user.emailVerified);
        this.SetUserData(result.user);
        this.navigate(navigateTo);
      }).catch((error) => {
        window.alert(error.message);
      });
  }

  // Sign up with email/password
  SignUp(email, password, navigateTo: Array<any> = []) {
    return this.afAuth.createUserWithEmailAndPassword(email, password)
      .then((result) => {
        /* Call the SendVerificaitonMail() function when new user sign
        up and returns promise */
        this.SendVerificationMail();
        this.SetUserData(result.user);
        this.navigate(navigateTo);
      }).catch((error) => {
        window.alert(error.message);
      });
  }

  // Send email verfificaiton when new user sign up
  SendVerificationMail() {
    var user = this.afAuth.currentUser;
    return this.afAuth.currentUser.then(user => {
      user.sendEmailVerification()
        .then(() => {
          this.navigate(['verify-email-address']);
        });
    });
  }

  // Reset Forggot password
  ForgotPassword(passwordResetEmail) {
    return this.afAuth.sendPasswordResetEmail(passwordResetEmail)
      .then(() => {
        window.alert('Password reset email sent, check your inbox.');
      }).catch((error) => {
        window.alert(error);
      });
  }

  // Returns true when user is looged in and email is verified
  get isLoggedIn(): boolean {
    try {
      return (this.userData !== null && this.userData && this.userData.emailVerified);
    } catch (ex) {
      return false;
    }
  }


  // Sign in with Google
  GoogleAuth(navigateTo: Array<any> = []) {
    return this.AuthLogin(new firebase.auth.GoogleAuthProvider(), navigateTo);
  }

  // Auth logic to run auth providers
  AuthLogin(provider, navigateTo: Array<any> = []) {
    return this.afAuth.signInWithPopup(provider)
      .then((result) => {
        this.SetUserData(result.user);
        this.navigate(navigateTo);
      }).catch((error) => {
        window.alert(error);
      });
  }

  /* Setting up user data when sign in with username/password,
  sign up with username/password and sign in with social auth
  provider in Firestore database using AngularFirestore + AngularFirestoreDocument service */
  SetUserData(user) {
    const userRef: AngularFirestoreDocument<any> = this.afs.doc(`users/${user.uid}`);
    const userData = {
      uid: user.uid,
      email: user.email,
      displayName: user.displayName,
      photoURL: user.photoURL,
      emailVerified: user.emailVerified,
      createAt: firebase.firestore.FieldValue.serverTimestamp(),
    };
    return userRef.set(userData, {
      merge: true
    });
  }

  // Sign out
  SignOut() {
    return this.afAuth.signOut().then(() => {
      localStorage.removeItem('user');
      this.navigate(['sign-in']);
    });
  }

  FacebookAuth() {
    return true;
  }

  navigate(navigateTo) {
    if (navigateTo && navigateTo.length > 0) {
      if (typeof (navigateTo) === 'string') {
        navigateTo = [navigateTo];
      }
      this.ngZone.run(() => {
        this.router.navigate(navigateTo);
      });
    }
  }
}

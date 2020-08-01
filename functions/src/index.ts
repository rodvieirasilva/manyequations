import * as functions from 'firebase-functions';
import algoliasearch from 'algoliasearch';

const ALGOLIA_ID = functions.config().algolia.app_id;
const ALGOLIA_ADMIN_KEY = functions.config().algolia.api_key;

const algoliaClient = algoliasearch(ALGOLIA_ID, ALGOLIA_ADMIN_KEY);

const equationsIndexName = 'equations';//functions.config().projectId === 'PRODUCTION-PROJECT-NAME' ? 'COLLECTION_prod' : 'COLLECTION_dev';
const equationsIndex = algoliaClient.initIndex(equationsIndexName);


async function saveDocumentInAlgolia(snapshot: any) {
  if (snapshot.exists) {
    const record = snapshot.data();
    if (record) {
      record.objectID = snapshot.id;
      await equationsIndex.saveObject(record);
    }
  }
}

export const equationsOnCreate = functions.firestore.document('equations/{uid}').onCreate(async (snapshot, context) => {
  await saveDocumentInAlgolia(snapshot);
});

export const equationsOnUpdate = functions.firestore.document('equations/{uid}').onUpdate(async (change, context) => {
  await updateDocumentInAlgolia(change);
});

export const equationsOnDelete = functions.firestore.document('equations/{uid}').onDelete(async (snapshot, context) => {
  await deleteDocumentFromAlgolia(snapshot);
});

async function updateDocumentInAlgolia(change: functions.Change<FirebaseFirestore.DocumentSnapshot>) {
  const docBeforeChange = change.before.data()
  const docAfterChange = change.after.data()
  if (docBeforeChange && docAfterChange) {
    await saveDocumentInAlgolia(change.after);
  }
}

async function deleteDocumentFromAlgolia(snapshot: FirebaseFirestore.DocumentSnapshot) {
  if (snapshot.exists) {
    const objectID = snapshot.id;
    await equationsIndex.deleteObject(objectID);
  }
}

// // Start writing Firebase Functions
// // https://firebase.google.com/docs/functions/typescript
//
// export const helloWorld = functions.https.onRequest((request, response) => {
//   functions.logger.info("Hello logs!", {structuredData: true});
//   response.send("Hello from Firebase!");
// });

// Initialize Algolia, requires installing Algolia dependencies:
// https://www.algolia.com/doc/api-client/javascript/getting-started/#install
//
// App ID and API Key are stored in functions config variables
// const ALGOLIA_ID = functions.config().algolia.app_id;
// const ALGOLIA_ADMIN_KEY = functions.config().algolia.api_key;
// //const ALGOLIA_SEARCH_KEY = functions.config().algolia.search_key;

// const ALGOLIA_INDEX_NAME = 'notes';
// const client = algoliasearch(ALGOLIA_ID, ALGOLIA_ADMIN_KEY);
// exports.onEquationCreated = functions.firestore.document('equations/{equationId}').onCreate((snap, context) => {
//   // Get the note document
//   const equation = snap.data();

//   // Add an 'objectID' field which Algolia requires
//   equation.objectID = context.params.equationId;

//   // Write to the algolia index
//   const index = client.initIndex(ALGOLIA_INDEX_NAME);
//   return index.saveObject(equation);
// });

// exports.onEquationUpdate = functions.firestore.document('equations/{equationId}').onUpdate((snap, context) => {
//   // Get the note document
//   const equation = snap.data();

//   // Add an 'objectID' field which Algolia requires
//   equation.objectID = context.params.equationId;

//   // Write to the algolia index
//   const index = client.initIndex(ALGOLIA_INDEX_NAME);
//   return index.saveObject(equation);
// });

const admin = require('firebase-admin');

// Firebase Admin configuration WITH ALL YOUR VALUES
const serviceAccount = {
  type: "service_account",
  project_id: "coffee-spark-ai-barista-824ac",
  private_key_id: "2b68dbd0bef8fe39aebf4d509f96149d30c6dd13",
  private_key: "-----BEGIN PRIVATE KEY-----\nMIIEvgIBADANBgkqhkiG9w0BAQEFAASCBKgwggSkAgEAAoIBAQC4gdWctOv1yZXe\nWib2iqD4TuCkwHexoKvEtzzh8wOmKJEx4+u/rNSpOKXemKaoUZyZKhqIFXYzARFW\nTZJ/lI1lt8rc/Hds5evEl44NV0llvJ26DhEhoDIQwkY/CfUgmnwSISPiMVPiRxdg\ngCytkbViU7EF1XAfnpMjHnCerzd564U9gOdV02EwLqn9gcPik+FitgJDn1HCJ4Xc\nZewgSxeMnTPldAPV0NLqE+hS/Q45tuXy4qNT+ynPgGF9YXBuNwaqdXbFBwJ/RHwv\nOqdEDCCAWhf9XDmwaSx5cCLnCFVYO1J9I0q4D8ehZHU9BfUWP6/T3cMQ2TWbPtpG\nvCeyiJ0dAgMBAAECggEAErZEKjjlB0/S7bJ56h4EFjq1qK/GU9LmKLSmrYmeUJ8j\nnootcgp+pMzUcZ9Mo5xnQ9dTyoJWsvSERBro5Rx1PKAnqELIf9hPkWgHZY35KSK4\nYlKj5SOggDebtS/21sAkHhiTUZDMH5IzKjvFjDLPUPII7X0IeoR0Cqc/J7DAcRJH\n6+I5X11GgLXg702Rg2tJD4JvJm7k4KI7RO7N/XcaQVKM66H8wCXZAOVA+7RPziL4\nOv4SvdDPdfHML3bWXZhUaiZYF5eFxrlYKLBDbdTiLDEOFCi6Fh46JZ0bAosjFjXf\n+u+5/xH6dB4/RSJKoEn3YZVuAMhLWmRu9qYaHoRHZwKBgQDv967LJTJK0YWXbJ3H\nziXuFTXPWwXxaRxk8MAKqFMCBiHQtNMmeInjxP0hscbTslI4YnHwfNpEz3MRar25\nbQA7+p+gu6+KtPek06hQmkAeqMQzZQS9HL1LwjlGI7eZkM1z5xtHyOY9EzHSLK4D\npgdKXfjpYPQm7Ycjy30CVNPtcwKBgQDE1ZP5HgUjnrfMq7eZ+o3cs5HaP6n7+QSB\n6wJ1SNwc07v9U3NrclKUXxDPfXn1pOLm1vi17QraOZrgDoRyLaeRViis/+aUw7Cf\nbjKGMGF9V6nVhuHKO2sBeugwB6hB3GI1/L8y1lvN6sik0if/0jjVLP1OE2jzsMm0\noST2st6nLwKBgEttl0vTjVNnOI64XYAIlHOZxyg+fEe9umcgJb0z26OvOcHYlOZq\nzS0DJm4I625vhtiiWR42oIUwkALRgoFeecxgovxrAmqfJ5hvz2BGnBEHC2T8Q9kN\nx5KgolAhufxTP8FGy5Rs2bIo7mgaEziiX3hIwYzaJOR3lRrzQ4AQGe1xAoGBAJQM\nyWYhTGBEa58IseqhaL7OWjA8npCl9tv5djndeaI9KDMc572zmaV789r9WBSJ1xkm\nLKA6EWWe2n0YrkprSJSqp6GoQTk4D8t7SYlhLpLmsxmmgIJqOsw8NBScTdRr/Xr6\nBp4oWZkCtbQzVl63MoQ1eLmXI+PX3397jZ/5XjuFAoGBAMzBvxm3zdQCPqT3EjAC\nmtZOSNbyKFIQx77iHi84CqGmum4SKM9gl/aXv1Km8jBVFBgaxpKMLbigXjbd4L5y\nzyZcvoIqNf9iA9NkZ/GzE91SrpqdJgzF/G0L8MLghCoClsXVvswIYVqrzVR6TE8m\nD4vZ+OfKecKwqRPQraMs9Z0e\n-----END PRIVATE KEY-----\n",
  client_email: "firebase-adminsdk-fbsvc@coffee-spark-ai-barista-824ac.iam.gserviceaccount.com",
  client_id: "105111702137502881309",
  auth_uri: "https://accounts.google.com/o/oauth2/auth",
  token_uri: "https://oauth2.googleapis.com/token",
  auth_provider_x509_cert_url: "https://www.googleapis.com/oauth2/v1/certs",
  client_x509_cert_url: "https://www.googleapis.com/robot/v1/metadata/x509/firebase-adminsdk-fbsvc%40coffee-spark-ai-barista-824ac.iam.gserviceaccount.com"
};

try {
  // Initialize Firebase Admin
  admin.initializeApp({
    credential: admin.credential.cert(serviceAccount),
    databaseURL: "https://coffee-spark-ai-barista-824ac.firebaseio.com",
    storageBucket: "coffee-spark-ai-barista-824ac.appspot.com"
  });

  console.log('✅ Firebase Admin initialized successfully');
} catch (error) {
  console.error('❌ Firebase Admin initialization failed:', error.message);
  process.exit(1);
}

// Export services
const db = admin.firestore();
const auth = admin.auth();
const storage = admin.storage();

module.exports = { admin, db, auth, storage };
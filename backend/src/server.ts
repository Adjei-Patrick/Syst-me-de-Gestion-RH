import express, { Application } from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import { Server } from 'socket.io';
import { createServer } from 'http';
import dotenv from 'dotenv';
import passport from 'passport';
import { Strategy as LdapStrategy } from 'passport-ldapauth';

// Configuration
dotenv.config();

// Import des modules
import { connectDB, disconnectDB } from './config/database';
import { getLdapConfig } from './config/ldap.config';
import { testEmailConnection } from './config/email.config';
import { verifyAccessToken } from './config/jwt.config';
import routes from './routes';
import { errorHandler, notFound } from './middleware/error.middleware';
import { generalLimiter } from './middleware/rate-limit.middleware';
import notificationService from './services/notification.service';

// Initialisation de l'application
const app: Application = express();
const httpServer = createServer(app);
const io = new Server(httpServer, {
  cors: {
    origin: process.env.CORS_ORIGIN || 'http://localhost:3000',
    credentials: true,
  },
});

// Configuration Socket.IO pour les notifications
notificationService.setSocketIO(io);

// Authentification Socket.IO
io.use((socket, next) => {
  const token = socket.handshake.auth.token;
  
  if (!token) {
    return next(new Error('Authentication error'));
  }

  const decoded = verifyAccessToken(token);
  
  if (!decoded) {
    return next(new Error('Invalid token'));
  }

  (socket as any).user = decoded;
  next();
});

// Connexion Socket.IO
io.on('connection', (socket) => {
  const user = (socket as any).user;
  console.log(`✅ User connected: ${user.email}`);

  // Joindre la room de l'utilisateur
  socket.join(`user-${user.userId}`);

  socket.on('disconnect', () => {
    console.log(`❌ User disconnected: ${user.email}`);
  });
});

// Middlewares globaux
app.use(helmet()); // Sécurité des headers HTTP
app.use(cors({
  origin: process.env.CORS_ORIGIN || 'http://localhost:3000',
  credentials: true,
}));
app.use(morgan('dev')); // Logs des requêtes
app.use(express.json()); // Parser JSON
app.use(express.urlencoded({ extended: true })); // Parser URL-encoded
app.use(generalLimiter); // Rate limiting

// Servir les fichiers statiques (uploads)
app.use('/uploads', express.static(process.env.UPLOAD_DIR || './uploads'));

// Configuration Passport LDAP
const ldapConfig = getLdapConfig();
if (ldapConfig) {
  passport.use(new LdapStrategy(ldapConfig, (user: any, done: any) => {
    return done(null, user);
  }));
  app.use(passport.initialize());
  console.log('✅ LDAP authentication enabled');
} else {
  console.log('⚠️  LDAP authentication disabled');
}

// Routes API
app.use('/api', routes);

// Page d'accueil
app.get('/', (req, res) => {
  res.json({
    message: '🏢 Bienvenue sur l\'API AGROCI RH',
    version: '1.0.0',
    documentation: '/api/health',
  });
});

// Gestion des erreurs 404
app.use(notFound);

// Gestion globale des erreurs
app.use(errorHandler);

// Démarrage du serveur
const PORT = process.env.PORT || 5000;

const startServer = async () => {
  try {
    // Connexion à la base de données
    await connectDB();

    // Test de connexion email
    await testEmailConnection();

    // Initialisation des rôles par défaut
    await initializeRoles();

    // Initialisation des types d'absence par défaut
    await initializeAbsenceTypes();

    // Démarrage du serveur
    httpServer.listen(PORT, () => {
      console.log(`\n🚀 Server is running on port ${PORT}`);
      console.log(`📍 API URL: http://localhost:${PORT}`);
      console.log(`📍 Environment: ${process.env.NODE_ENV || 'development'}`);
      console.log(`\n✨ AGROCI RH System is ready!\n`);
    });
  } catch (error) {
    console.error('❌ Failed to start server:', error);
    process.exit(1);
  }
};

// Gestion de l'arrêt gracieux
process.on('SIGTERM', async () => {
  console.log('\n⚠️  SIGTERM signal received: closing HTTP server');
  httpServer.close(() => {
    console.log('✅ HTTP server closed');
  });
  await disconnectDB();
  process.exit(0);
});

process.on('SIGINT', async () => {
  console.log('\n⚠️  SIGINT signal received: closing HTTP server');
  httpServer.close(() => {
    console.log('✅ HTTP server closed');
  });
  await disconnectDB();
  process.exit(0);
});

// Fonction d'initialisation des rôles
async function initializeRoles() {
  const { prisma } = await import('./config/database');

  const roles = [
    {
      nomRole: 'EMPLOYE',
      description: 'Employé standard',
      permissions: ['view_own_profile', 'create_absence_request', 'view_own_absences'],
    },
    {
      nomRole: 'MANAGER',
      description: 'Manager / Supérieur hiérarchique',
      permissions: ['view_own_profile', 'create_absence_request', 'view_own_absences', 'validate_level_1', 'view_team'],
    },
    {
      nomRole: 'DIRECTEUR',
      description: 'Directeur de département',
      permissions: ['view_own_profile', 'create_absence_request', 'view_own_absences', 'validate_level_2', 'view_department'],
    },
    {
      nomRole: 'RH',
      description: 'Ressources Humaines',
      permissions: ['view_all_profiles', 'manage_absences', 'validate_level_3', 'view_all_stats', 'manage_evaluations'],
    },
    {
      nomRole: 'ADMIN',
      description: 'Administrateur système',
      permissions: ['all'],
    },
  ];

  for (const role of roles) {
    await prisma.role.upsert({
      where: { nomRole: role.nomRole as any },
      update: {},
      create: {
        nomRole: role.nomRole as any,
        description: role.description,
        permissions: role.permissions,
      },
    });
  }

  console.log('✅ Roles initialized');
}

// Fonction d'initialisation des types d'absence
async function initializeAbsenceTypes() {
  const { prisma } = await import('./config/database');

  const types = [
    {
      code: 'CONGE_ANNUEL',
      libelle: 'Congé annuel',
      description: 'Congé annuel payé',
      necessiteJustificatif: false,
      deduitSalaire: false,
      nombreJoursMax: 21,
      couleurAffichage: '#4CAF50',
    },
    {
      code: 'CONGE_MALADIE',
      libelle: 'Congé maladie',
      description: 'Congé pour raison de santé',
      necessiteJustificatif: true,
      deduitSalaire: false,
      nombreJoursMax: null,
      couleurAffichage: '#FF9800',
    },
    {
      code: 'CONGE_MATERNITE',
      libelle: 'Congé maternité',
      description: 'Congé de maternité',
      necessiteJustificatif: true,
      deduitSalaire: false,
      nombreJoursMax: 98,
      couleurAffichage: '#E91E63',
    },
    {
      code: 'CONGE_PATERNITE',
      libelle: 'Congé paternité',
      description: 'Congé de paternité',
      necessiteJustificatif: true,
      deduitSalaire: false,
      nombreJoursMax: 3,
      couleurAffichage: '#2196F3',
    },
    {
      code: 'ABSENCE_NON_PAYEE',
      libelle: 'Absence non payée',
      description: 'Absence sans solde',
      necessiteJustificatif: false,
      deduitSalaire: true,
      nombreJoursMax: null,
      couleurAffichage: '#9E9E9E',
    },
    {
      code: 'PERMISSION',
      libelle: 'Permission',
      description: 'Permission de quelques heures',
      necessiteJustificatif: false,
      deduitSalaire: false,
      nombreJoursMax: 1,
      couleurAffichage: '#00BCD4',
    },
    {
      code: 'DECES',
      libelle: 'Décès',
      description: 'Congé pour décès d\'un proche',
      necessiteJustificatif: true,
      deduitSalaire: false,
      nombreJoursMax: 5,
      couleurAffichage: '#607D8B',
    },
    {
      code: 'MARIAGE',
      libelle: 'Mariage',
      description: 'Congé pour mariage',
      necessiteJustificatif: true,
      deduitSalaire: false,
      nombreJoursMax: 3,
      couleurAffichage: '#FF5722',
    },
  ];

  for (const type of types) {
    await prisma.absenceType.upsert({
      where: { code: type.code },
      update: {},
      create: type,
    });
  }

  console.log('✅ Absence types initialized');
}

// Démarrer le serveur
startServer();

export { app, io };







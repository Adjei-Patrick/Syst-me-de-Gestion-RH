-- ==========================================
-- Script SQL pour créer un compte Admin
-- Base de données: rh_agroci
-- ==========================================

-- 1. Créer l'utilisateur Admin
-- Mot de passe: admin123 (hash bcrypt)
INSERT INTO users (
    id,
    matricule,
    email,
    "passwordHash",
    nom,
    prenoms,
    "statutCompte",
    "premiereConnexion",
    "createdAt",
    "updatedAt"
) VALUES (
    gen_random_uuid(),
    'ADM001',
    'admin@agroci.com',
    '$2a$10$rXGZqJKxVqvL2tqKbDKC1.jNFw8XJQh8qDYQ0I8bZDqGxqJKxVqvL', -- admin123
    'Admin',
    'Super',
    'ACTIF',
    false,
    NOW(),
    NOW()
)
ON CONFLICT (email) DO NOTHING
RETURNING id, email, nom;

-- 2. Lier l'utilisateur au rôle ADMIN
INSERT INTO user_roles (
    id,
    "userId",
    "roleId",
    "estActif",
    "dateAttribution",
    "createdAt",
    "updatedAt"
)
SELECT 
    gen_random_uuid(),
    (SELECT id FROM users WHERE email = 'admin@agroci.com'),
    (SELECT id FROM roles WHERE "nomRole" = 'ADMIN'),
    true,
    NOW(),
    NOW(),
    NOW()
WHERE EXISTS (SELECT 1 FROM users WHERE email = 'admin@agroci.com')
  AND EXISTS (SELECT 1 FROM roles WHERE "nomRole" = 'ADMIN')
  AND NOT EXISTS (
    SELECT 1 FROM user_roles 
    WHERE "userId" = (SELECT id FROM users WHERE email = 'admin@agroci.com')
  )
RETURNING id;

-- 3. Créer un solde de congés pour cet utilisateur
INSERT INTO leave_balances (
    id,
    "userId",
    annee,
    "typeConge",
    "joursAcquis",
    "joursPris",
    "joursRestants",
    "joursEnAttente",
    "dateDerniereMaj",
    "createdAt",
    "updatedAt"
)
SELECT 
    gen_random_uuid(),
    (SELECT id FROM users WHERE email = 'admin@agroci.com'),
    EXTRACT(YEAR FROM NOW())::INTEGER,
    'CONGE_ANNUEL',
    21,
    0,
    21,
    0,
    NOW(),
    NOW(),
    NOW()
WHERE EXISTS (SELECT 1 FROM users WHERE email = 'admin@agroci.com')
  AND NOT EXISTS (
    SELECT 1 FROM leave_balances 
    WHERE "userId" = (SELECT id FROM users WHERE email = 'admin@agroci.com')
    AND annee = EXTRACT(YEAR FROM NOW())::INTEGER
  )
RETURNING id;

-- 4. Vérification
SELECT 
    u.email,
    u.nom,
    u.prenoms,
    u."statutCompte",
    r."nomRole",
    ur."estActif" as "roleActif"
FROM users u
LEFT JOIN user_roles ur ON u.id = ur."userId"
LEFT JOIN roles r ON r.id = ur."roleId"
WHERE u.email = 'admin@agroci.com';

-- ==========================================
-- RÉSULTAT ATTENDU
-- ==========================================
-- Email: admin@agroci.com
-- Mot de passe: admin123
-- Rôle: ADMIN
-- ==========================================








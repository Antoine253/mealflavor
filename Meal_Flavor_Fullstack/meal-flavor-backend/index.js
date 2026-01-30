const express = require('express');
const { PrismaClient } = require('@prisma/client');
const cors = require('cors');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
require('dotenv').config();

const app = express();
const prisma = new PrismaClient();
const JWT_SECRET = "ton_secret_super_sur"; // Dans un vrai projet, mets ça dans le .env

app.use(cors());
app.use(express.json());

// --- ROUTE D'INSCRIPTION ---
app.post('/api/register', async (req, res) => {
  try {
    const { nom, phone, password, role } = req.body;

    // 1. Vérifier si l'utilisateur existe déjà
    const userExists = await prisma.user.findUnique({ where: { phone } });
    if (userExists) return res.status(400).json({ error: "Ce numéro est déjà utilisé" });

    // 2. Crypter le mot de passe
    const hashedPassword = await bcrypt.hash(password, 10);

    // 3. Créer l'utilisateur
    const user = await prisma.user.create({
      data: { nom, phone, password: hashedPassword, role }
    });

    res.status(201).json({ message: "Utilisateur créé !", userId: user.id });
  } catch (error) {
    res.status(500).json({ error: "Erreur lors de l'inscription" });
  }
});

// --- ROUTE DE CONNEXION ---
app.post('/api/login', async (req, res) => {
  try {
    const { phone, password } = req.body;

    // 1. Trouver l'utilisateur
    const user = await prisma.user.findUnique({ where: { phone } });
    if (!user) return res.status(400).json({ error: "Utilisateur non trouvé" });

    // 2. Vérifier le mot de passe
    const validPassword = await bcrypt.compare(password, user.password);
    if (!validPassword) return res.status(400).json({ error: "Mot de passe incorrect" });

    // 3. Créer un token (la clé de session)
    const token = jwt.sign({ id: user.id, role: user.role }, JWT_SECRET, { expiresIn: '24h' });

    res.json({ token, role: user.role, nom: user.nom });
  } catch (error) {
    res.status(500).json({ error: "Erreur lors de la connexion" });
  }
});

const PORT = 3000;
app.get('/', (req, res) => {
  res.send('Serveur Meal Flavor oppérationnel !');
});
app.listen(PORT, () => {
  console.log(`Serveur Auth actif sur http://localhost:${PORT}`);
});